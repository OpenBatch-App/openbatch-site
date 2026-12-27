-- OpenTerms: tables and the rules the database itself enforces.
-- Everything lives in the private schema "openterms". The website never touches these tables: it can only call the
-- public.ot_* functions in the next migration. Row-level security is on with no policies, so a mistaken grant still shows nothing.
-- Nothing here drops or rewrites existing data.
create schema if not exists openterms;
revoke all on schema openterms from public;

create table openterms.settings (
  one boolean primary key default true check (one),
  min_votes int not null default 10 check (min_votes >= 1),
  min_percent int not null default 80 check (min_percent between 1 and 100),
  min_role_groups int not null default 2 check (min_role_groups >= 1),
  writes_open boolean not null default true,
  votes_per_hour int not null default 60,
  posts_per_hour int not null default 10,
  burst_votes int not null default 8
);
insert into openterms.settings default values;

-- one row per term. The ID never changes. Names are imported from src/_data/openTerms.json exactly as written.
create table openterms.terms (
  id text primary key check (id ~ '^CL-[0-9]{4,}$'),
  label text not null check (length(label) between 1 and 300),
  slug text not null unique check (slug ~ '^[a-z0-9-]+$'),
  discipline text not null,
  aliases text not null default '',
  norm text generated always as (regexp_replace(lower(label), '[^a-z0-9]+', '', 'g')) stored,
  origin text not null default 'glossary' check (origin in ('glossary', 'community')),
  current_version_id uuid,
  revision_needed boolean not null default false,
  revision_reason text,
  research_requested_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index on openterms.terms (norm);

create table openterms.research_runs (
  id uuid primary key default gen_random_uuid(),
  provider text not null check (provider in ('mock', 'serpapi_google_ai_mode')),
  approved_by text,
  budget_usd numeric(10,4),
  price_per_call_usd numeric(10,6) not null default 0 check (price_per_call_usd >= 0),
  max_calls int not null check (max_calls >= 0),
  calls int not null default 0,
  spend_usd numeric(10,4) not null default 0,
  status text not null default 'running' check (status in ('running', 'paused', 'canceled', 'done')),
  status_reason text,
  started_at timestamptz not null default now(),
  ended_at timestamptz,
  -- a live run cannot exist without a named approver and a budget, and can never pass its limits
  constraint live_needs_approval check (provider = 'mock' or (approved_by is not null and budget_usd is not null)),
  constraint within_calls check (calls <= max_calls),
  constraint within_budget check (budget_usd is null or spend_usd <= budget_usd)
);

create table openterms.research_jobs (
  id uuid primary key default gen_random_uuid(),
  run_id uuid not null references openterms.research_runs,
  term_id text not null references openterms.terms,
  prompt_version text not null,
  search_policy_version text not null,
  input_hash text not null,
  position int not null default 0,
  state text not null default 'queued' check (state in ('queued', 'running', 'retry_wait', 'complete', 'needs_review', 'failed', 'skipped', 'canceled')),
  attempts int not null default 0 check (attempts between 0 and 3),
  lease_owner text,
  lease_expires_at timestamptz,
  retry_after timestamptz,
  last_error text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (term_id, prompt_version, search_policy_version, input_hash)
);
create index on openterms.research_jobs (run_id, state, position);

create table openterms.research_calls (
  id bigint generated always as identity primary key,
  job_id uuid not null references openterms.research_jobs,
  attempt int not null,
  provider text not null,
  query text not null,
  request_id text,
  outcome text,
  cost_usd numeric(10,6) not null default 0,
  at timestamptz not null default now()
);

-- private. Only an approved extract ever becomes a version.
create table openterms.research_results (
  id uuid primary key default gen_random_uuid(),
  job_id uuid not null unique references openterms.research_jobs,
  term_id text not null references openterms.terms,
  outcome text not null,
  result jsonb not null,
  evidence jsonb,
  is_fixture boolean not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- the text of a definition. A row is never changed or removed: an edit is a new row with the next number.
create table openterms.versions (
  id uuid primary key default gen_random_uuid(),
  term_id text not null references openterms.terms,
  number int not null,
  definition text not null check (length(definition) between 10 and 1500),
  content jsonb not null default '{}',
  provenance text not null check (provenance in ('ai_research', 'community', 'editor')),
  is_fixture boolean not null default false,
  research_result_id uuid references openterms.research_results,
  based_on uuid references openterms.versions,
  contribution_ids uuid[] not null default '{}',
  created_by uuid,
  change_note text not null,
  created_at timestamptz not null default now(),
  unique (term_id, number),
  unique (id, term_id)
);
alter table openterms.terms add constraint current_version_is_ours foreign key (current_version_id, id) references openterms.versions (id, term_id);

create table openterms.profiles (
  user_id uuid primary key references auth.users on delete cascade,
  display_name text check (length(display_name) between 1 and 80),
  industry_role text not null default 'not_disclosed' check (industry_role in ('concrete_finisher', 'contractor', 'concrete_producer', 'cement_producer',
    'engineer', 'architect', 'specifier', 'qc_lab_technician', 'inspector', 'researcher_educator', 'equipment_operator', 'other', 'not_disclosed')),
  created_at timestamptz not null default now()
);

-- what someone is allowed to do. Nothing a person says about their trade ever adds a row here.
create table openterms.roles (
  user_id uuid not null references auth.users on delete cascade,
  role text not null check (role in ('moderator', 'editor', 'technical_reviewer', 'admin')),
  qualification text,
  granted_by uuid,
  granted_at timestamptz not null default now(),
  primary key (user_id, role),
  constraint reviewers_have_a_qualification_on_record check (role <> 'technical_reviewer' or length(qualification) > 3)
);

create table openterms.votes (
  version_id uuid not null references openterms.versions,
  user_id uuid not null references auth.users on delete cascade,
  vote smallint not null check (vote in (-1, 1)),
  reason text check (reason in ('inaccurate', 'incomplete', 'ambiguous', 'nonstandard', 'not_applicable', 'other')),
  valid boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (version_id, user_id),
  constraint reason_only_for_needs_work check (reason is null or vote = -1)
);
create index on openterms.votes (user_id, updated_at);
-- one line per press, so changing a vote over and over still counts against the hourly limit. Kept for a day.
create table openterms.vote_log (user_id uuid not null references auth.users on delete cascade, at timestamptz not null default now());
create index on openterms.vote_log (user_id, at);

create table openterms.contributions (
  id uuid primary key default gen_random_uuid(),
  term_id text not null references openterms.terms,
  version_id uuid,
  author_id uuid references auth.users on delete set null,
  type text not null check (type in ('suggested_improvement', 'technical_correction', 'alternative_or_regional_usage', 'source_reference', 'general_comment')),
  body text not null check (length(body) between 3 and 1800),
  proposed_text text check (length(proposed_text) <= 1500),
  context text check (length(context) <= 300),
  urls text[] not null default '{}',
  role_at_submission text not null default 'not_disclosed',
  state text not null default 'pending' check (state in ('pending', 'held', 'visible', 'under_review', 'accepted', 'partially_accepted', 'declined', 'duplicate', 'withdrawn')),
  public_at timestamptz,
  decision_reason text,
  resolved_version_id uuid references openterms.versions,
  client_key uuid not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (author_id, client_key),
  foreign key (version_id, term_id) references openterms.versions (id, term_id)
);
create index on openterms.contributions (term_id, created_at desc);
create index on openterms.contributions (state, created_at);

create table openterms.suggestions (
  id uuid primary key default gen_random_uuid(),
  author_id uuid references auth.users on delete set null,
  label text not null check (length(label) between 2 and 110),
  context text not null check (length(context) between 3 and 1800),
  definition text check (length(definition) <= 1500),
  urls text[] not null default '{}',
  duplicates text[] not null default '{}',
  state text not null default 'pending' check (state in ('pending', 'held', 'accepted', 'declined', 'duplicate', 'withdrawn')),
  decision_reason text,
  term_id text references openterms.terms,
  client_key uuid not null,
  created_at timestamptz not null default now(),
  unique (author_id, client_key)
);

create table openterms.reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid references auth.users on delete set null,
  target_type text not null check (target_type in ('version', 'contribution')),
  target_id uuid not null,
  reason text not null check (length(reason) between 3 and 1000),
  state text not null default 'open' check (state in ('open', 'upheld', 'dismissed')),
  resolution text,
  created_at timestamptz not null default now()
);

-- decisions of qualified reviewers. Votes and AI research cannot write here.
create table openterms.reviews (
  id uuid primary key default gen_random_uuid(),
  version_id uuid not null references openterms.versions,
  reviewer_id uuid not null,
  decision text not null check (decision in ('approve', 'decline')),
  rationale text not null check (length(rationale) >= 10),
  scope text not null check (length(scope) >= 3),
  qualification text not null,
  conflict text not null,
  created_at timestamptz not null default now()
);

-- the audit record: publishing, moderation, roles, settings and research control in one place
create table openterms.events (
  id bigint generated always as identity primary key,
  action text not null,
  term_id text,
  version_id uuid,
  target text,
  actor uuid,
  reason text,
  detail jsonb,
  at timestamptz not null default now()
);
create index on openterms.events (term_id, at);

create function openterms.keep_forever() returns trigger language plpgsql set search_path = '' as $$
begin
  raise exception 'openterms.% keeps its history: add a new row instead', tg_table_name;
end $$;
create trigger keep before update or delete on openterms.versions for each row execute function openterms.keep_forever();
create trigger keep before update or delete on openterms.reviews for each row execute function openterms.keep_forever();
create trigger keep before update or delete on openterms.events for each row execute function openterms.keep_forever();

do $$ declare t text; begin
  for t in select tablename from pg_tables where schemaname = 'openterms' loop
    execute format('alter table openterms.%I enable row level security', t);
    execute format('revoke all on openterms.%I from public, anon, authenticated', t);
  end loop;
end $$;
