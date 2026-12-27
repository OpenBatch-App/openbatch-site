-- OpenTerms: the only doors into the data. Each function works out who is calling from the verified session, never from what
-- the page sends, checks what that person may do, and writes the audit record. All run with an empty search_path.
-- PTxxx codes become HTTP xxx in PostgREST.

-- ---------- helpers (private) ----------
create function openterms.stop(code int, message text) returns void language plpgsql set search_path = '' as $$
begin raise exception using errcode = 'PT' || code, message = message; end $$;

create function openterms.actor() returns uuid language plpgsql stable security definer set search_path = '' as $$
declare me uuid := auth.uid();
begin
  if me is null then perform openterms.stop(401, 'Please sign in first.'); end if;
  if not exists (select 1 from auth.users u where u.id = me and u.email_confirmed_at is not null) then perform openterms.stop(403, 'Please confirm your email address first.'); end if;
  return me;
end $$;

create function openterms.has(variadic wanted text[]) returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from openterms.roles r join auth.users u on u.id = r.user_id where r.user_id = auth.uid() and u.email_confirmed_at is not null and r.role = any (wanted)) $$;

create function openterms.need(variadic wanted text[]) returns uuid language plpgsql stable security definer set search_path = '' as $$
declare me uuid := openterms.actor();
begin
  if not openterms.has(variadic wanted) then perform openterms.stop(403, 'Your account can’t do this.'); end if;
  return me;
end $$;

create function openterms.why(reason text) returns text language plpgsql immutable set search_path = '' as $$
begin
  if reason is null or length(btrim(reason)) < 3 then perform openterms.stop(400, 'Please give a reason. It goes in the record.'); end if;
  return left(btrim(reason), 1000);
end $$;

create function openterms.log(p_action text, p_term text, p_version uuid, p_target text, p_reason text, p_detail jsonb default null) returns void language sql security definer set search_path = '' as $$
  insert into openterms.events (action, term_id, version_id, target, actor, reason, detail) values (p_action, p_term, p_version, p_target, auth.uid(), p_reason, p_detail) $$;

create function openterms.links(urls text[]) returns text[] language plpgsql immutable set search_path = '' as $$
declare u text; kept text[] := '{}';
begin
  foreach u in array coalesce(urls, '{}') loop
    u := btrim(u); continue when u = '';
    if length(u) > 500 or u !~* '^https?://([a-z0-9-]+\.)+[a-z]{2,24}(:[0-9]+)?([/?#][^\s<>"]*)?$' then perform openterms.stop(400, 'Check the link. It should start with https:// and lead to a public page.'); end if;
    kept := kept || u;
  end loop;
  if cardinality(kept) > 5 then perform openterms.stop(400, 'Please send up to five links.'); end if;
  return kept;
end $$;

create function openterms.writer() returns uuid language plpgsql security definer set search_path = '' as $$
declare me uuid := openterms.actor(); s openterms.settings;
begin
  select * into s from openterms.settings;
  if not s.writes_open then perform openterms.stop(503, 'Feedback is temporarily unavailable.'); end if;
  return me;
end $$;

-- one post allowance shared by contributions, suggestions and reports. The lock stops two tabs from passing the limit together.
create function openterms.post_allowance(me uuid) returns void language plpgsql security definer set search_path = '' as $$
declare n int; lim int;
begin
  perform pg_advisory_xact_lock(hashtextextended('openterms-post-' || me, 0));
  select posts_per_hour into lim from openterms.settings;
  select (select count(*) from openterms.contributions where author_id = me and created_at > now() - interval '1 hour')
       + (select count(*) from openterms.suggestions where author_id = me and created_at > now() - interval '1 hour')
       + (select count(*) from openterms.reports where reporter_id = me and created_at > now() - interval '1 hour') into n;
  if n >= lim then perform openterms.stop(429, 'That’s a lot at once. Please try again in an hour.'); end if;
end $$;

-- approved now = the latest decision is an approval
create function openterms.reviewed(v uuid) returns jsonb language sql stable security definer set search_path = '' as $$
  select case when r.decision = 'approve' then jsonb_build_object('on', r.created_at::date, 'scope', r.scope) end
  from openterms.reviews r where r.version_id = v order by r.created_at desc, r.id limit 1 $$;

create function openterms.tally(v uuid) returns jsonb language sql stable security definer set search_path = '' as $$
  with s as (select * from openterms.settings),
  n as (select count(*) filter (where vote = 1) up, count(*) filter (where vote = -1) down, count(*) total from openterms.votes where version_id = v and valid),
  g as (select count(distinct p.industry_role) groups from openterms.votes x join openterms.profiles p using (user_id) where x.version_id = v and x.valid and p.industry_role <> 'not_disclosed'),
  t as (select t.revision_needed, coalesce((d.content #>> '{quality,source_conflict}')::boolean, false) conflict,
          exists (select 1 from openterms.contributions c where c.version_id = v and c.type = 'technical_correction' and c.state in ('pending', 'held', 'visible', 'under_review')) objection
        from openterms.versions d join openterms.terms t on t.id = d.term_id where d.id = v)
  select jsonb_build_object('up', up, 'down', down, 'total', total, 'min', s.min_votes,
    'percent', case when total >= s.min_votes then round(100.0 * up / total) end,
    'supported', total >= s.min_votes and 100.0 * up >= s.min_percent * total and g.groups >= s.min_role_groups and not t.revision_needed and not t.conflict and not t.objection)
  from n, s, g, t $$;

-- what the public may see of a version: an allowlist, so a new private field stays private
create function openterms.public_version(v openterms.versions) returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('id', v.id, 'number', v.number, 'definition', v.definition, 'provenance', v.provenance, 'changeNote', v.change_note, 'sample', v.is_fixture,
    'created', v.created_at::date, 'researched', case when v.provenance = 'ai_research' then left(coalesce(v.content #>> '{research,researched_at}', v.content ->> 'researched_at'), 10) end,
    'published', (select max(e.at)::date from openterms.events e where e.version_id = v.id and e.action = 'publish'),
    'plain', v.content ->> 'plain_language', 'categories', coalesce(v.content -> 'categories', '[]'), 'aliases', coalesce(v.content -> 'aliases', '[]'),
    'related', coalesce((select jsonb_agg(jsonb_build_object('label', r ->> 'label', 'id', r ->> 'term_id', 'relationship', r ->> 'relationship'))
       from jsonb_array_elements(coalesce(v.content -> 'related_terms', '[]')) r where r ->> 'relationship' <> 'candidate_duplicate'), '[]'),
    'senses', coalesce((select jsonb_agg(jsonb_build_object('domain', s ->> 'domain', 'meaning', s ->> 'meaning', 'usage', s ->> 'usage_type', 'example', s ->> 'example', 'qualification', s ->> 'qualification'))
       from jsonb_array_elements(coalesce(v.content -> 'senses', '[]')) s), '[]'),
    'sources', coalesce((select jsonb_agg(jsonb_build_object('url', s ->> 'url', 'title', s ->> 'title', 'organization', s ->> 'organization', 'document', s ->> 'document_identifier', 'edition', s ->> 'edition',
         'access', s ->> 'access_state', 'checked', s ->> 'verification_state' = 'claim_support_checked', 'accessed', left(s ->> 'accessed_at', 10), 'limitations', s ->> 'limitations'))
       from jsonb_array_elements(coalesce(v.content -> 'sources', '[]')) s where s ->> 'verification_state' in ('claim_support_checked', 'partial_support')), '[]'),
    'conflict', coalesce((v.content #>> '{quality,source_conflict}')::boolean, false),
    'reviewed', openterms.reviewed(v.id)) $$;

create function openterms.public_contribution(c openterms.contributions) returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('id', c.id, 'type', c.type, 'body', c.body, 'proposed', c.proposed_text, 'context', c.context, 'urls', c.urls, 'state', c.state, 'reply', c.decision_reason,
    'version', (select number from openterms.versions where id = c.version_id), 'role', c.role_at_submission, 'at', c.created_at,
    'name', coalesce((select display_name from openterms.profiles where user_id = c.author_id), 'OpenTerminology member')) $$;

-- ---------- anyone ----------
create function public.ot_term(p_term text) returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare t openterms.terms; me uuid := auth.uid();
begin
  select * into t from openterms.terms where id = p_term;
  if not found then return null; end if;
  return jsonb_build_object('id', t.id, 'label', t.label, 'discipline', t.discipline, 'aliases', t.aliases,
    'revisionNeeded', t.revision_needed, 'revisionReason', t.revision_reason,
    'version', (select openterms.public_version(v) from openterms.versions v where v.id = t.current_version_id),
    'votes', case when t.current_version_id is not null then openterms.tally(t.current_version_id) end,
    'myVote', (select jsonb_build_object('vote', vote, 'reason', reason) from openterms.votes where version_id = t.current_version_id and user_id = me),
    'mine', coalesce((select jsonb_agg(openterms.public_contribution(c) order by c.created_at desc) from openterms.contributions c where c.term_id = t.id and c.author_id = me and c.public_at is null and c.state <> 'withdrawn'), '[]'),
    'feedbackCount', (select count(*) from openterms.contributions c where c.term_id = t.id and c.public_at is not null and c.state <> 'withdrawn'),
    'history', coalesce((select jsonb_agg(openterms.public_version(v) || jsonb_build_object('votes', openterms.tally(v.id), 'current', v.id is not distinct from t.current_version_id) order by v.number desc)
       from openterms.versions v where v.term_id = t.id and exists (select 1 from openterms.events e where e.version_id = v.id and e.action = 'publish')), '[]'));
end $$;

create function public.ot_feedback(p_term text, p_offset int default 0) returns jsonb language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(openterms.public_contribution(c) order by c.created_at desc, c.id), '[]') from (
    select * from openterms.contributions where term_id = p_term and public_at is not null and state <> 'withdrawn' order by created_at desc, id limit 10 offset greatest(p_offset, 0)) c $$;

-- everything the site needs to show definitions with no live service
create function public.ot_snapshot() returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('refreshed', now(),
    'entries', coalesce((select jsonb_agg(jsonb_build_object('id', t.id, 'revisionNeeded', t.revision_needed, 'version', openterms.public_version(v), 'votes', openterms.tally(v.id),
        'history', (select jsonb_agg(jsonb_build_object('number', h.number, 'definition', h.definition, 'changeNote', h.change_note, 'created', h.created_at::date) order by h.number desc)
           from openterms.versions h where h.term_id = t.id and h.id <> v.id and exists (select 1 from openterms.events e where e.version_id = h.id and e.action = 'publish'))) order by t.id)
      from openterms.terms t join openterms.versions v on v.id = t.current_version_id), '[]'),
    'newTerms', coalesce((select jsonb_agg(jsonb_build_object('id', id, 'term', label, 'slug', slug, 'discipline', discipline, 'aliases', aliases) order by id) from openterms.terms where origin = 'community'), '[]')) $$;

-- ---------- members ----------
create function public.ot_me() returns jsonb language sql stable security definer set search_path = '' as $$
  select case when auth.uid() is not null then jsonb_build_object('name', p.display_name, 'role', coalesce(p.industry_role, 'not_disclosed'),
    'access', coalesce((select jsonb_agg(r.role order by r.role) from openterms.roles r where r.user_id = auth.uid()), '[]'),
    'suggestions', coalesce((select jsonb_agg(jsonb_build_object('id', s.id, 'label', s.label, 'state', s.state, 'reply', s.decision_reason) order by s.created_at desc) from openterms.suggestions s where s.author_id = auth.uid()), '[]')) end
  from (select 1) one left join openterms.profiles p on p.user_id = auth.uid() $$;

create function public.ot_save_profile(p_name text, p_role text) returns jsonb language plpgsql security definer set search_path = '' as $$
declare me uuid := openterms.writer(); n text := nullif(left(btrim(coalesce(p_name, '')), 80), '');
begin
  if n ~ '@|https?:' then perform openterms.stop(400, 'Please use a name, not an email address or link. It will be public.'); end if;
  insert into openterms.profiles (user_id, display_name, industry_role) values (me, n, coalesce(p_role, 'not_disclosed'))
  on conflict (user_id) do update set display_name = excluded.display_name, industry_role = excluded.industry_role;
  return public.ot_me();
end $$;

-- p_vote: 1 accurate, -1 needs work, null takes the vote back
create function public.ot_vote(p_version uuid, p_vote int, p_reason text default null) returns jsonb language plpgsql security definer set search_path = '' as $$
declare me uuid := openterms.writer(); n int; lim int;
begin
  if not exists (select 1 from openterms.terms where current_version_id = p_version) then perform openterms.stop(409, 'This definition has changed. Reload the page to vote on the new one.'); end if;
  if p_vote is not null and p_vote not in (-1, 1) then perform openterms.stop(400, 'Choose Accurate or Needs work.'); end if;
  perform pg_advisory_xact_lock(hashtextextended('openterms-vote-' || me, 0));
  delete from openterms.vote_log where user_id = me and at < now() - interval '1 day';
  select count(*) into n from openterms.vote_log where user_id = me and at > now() - interval '1 hour';
  select votes_per_hour into lim from openterms.settings;
  if n >= lim then perform openterms.stop(429, 'That’s a lot of votes at once. Please try again in an hour.'); end if;
  insert into openterms.vote_log (user_id) values (me);
  if p_vote is null then delete from openterms.votes where version_id = p_version and user_id = me and valid;
  else
    -- a vote set aside by a moderator stays set aside, whatever its owner presses next
    insert into openterms.votes (version_id, user_id, vote, reason) values (p_version, me, p_vote, case when p_vote = -1 then nullif(p_reason, '') end)
    on conflict (version_id, user_id) do update set vote = excluded.vote, reason = excluded.reason, updated_at = now();
  end if;
  return jsonb_build_object('votes', openterms.tally(p_version), 'myVote', (select jsonb_build_object('vote', vote, 'reason', reason) from openterms.votes where version_id = p_version and user_id = me));
end $$;

create function public.ot_contribute(p_key uuid, p_term text, p_version uuid, p_type text, p_body text, p_proposed text default null, p_context text default null, p_urls text[] default '{}') returns jsonb
language plpgsql security definer set search_path = '' as $$
declare me uuid := openterms.writer(); c openterms.contributions; u text[] := openterms.links(p_urls);
begin
  select * into c from openterms.contributions where author_id = me and client_key = p_key;
  if found then return openterms.public_contribution(c); end if;
  if not exists (select 1 from openterms.terms where id = p_term) then perform openterms.stop(404, 'That term isn’t on the list.'); end if;
  if p_version is not null and not exists (select 1 from openterms.terms where id = p_term and current_version_id = p_version) then perform openterms.stop(409, 'This definition has changed. Read the new one, then send your contribution again.'); end if;
  if p_type = 'source_reference' and cardinality(u) = 0 then perform openterms.stop(400, 'Please add the link to your source.'); end if;
  if exists (select 1 from openterms.contributions x where x.author_id = me and x.term_id = p_term and x.body = btrim(p_body) and x.state <> 'withdrawn') then perform openterms.stop(409, 'You already sent this.'); end if;
  perform openterms.post_allowance(me);
  insert into openterms.contributions (term_id, version_id, author_id, type, body, proposed_text, context, urls, role_at_submission, client_key)
  values (p_term, p_version, me, p_type, btrim(p_body), nullif(btrim(p_proposed), ''), nullif(btrim(p_context), ''), u, coalesce((select industry_role from openterms.profiles where user_id = me), 'not_disclosed'), p_key) returning * into c;
  return openterms.public_contribution(c);
end $$;

create function public.ot_withdraw(p_contribution uuid) returns void language plpgsql security definer set search_path = '' as $$
declare me uuid := openterms.actor();
begin
  update openterms.contributions set state = 'withdrawn', updated_at = now() where id = p_contribution and author_id = me and state in ('pending', 'held', 'visible', 'under_review');
  if not found then perform openterms.stop(409, 'This can’t be withdrawn any more.'); end if;
end $$;

create function public.ot_suggest_term(p_key uuid, p_label text, p_context text, p_definition text default null, p_urls text[] default '{}') returns jsonb language plpgsql security definer set search_path = '' as $$
declare me uuid := openterms.writer(); s openterms.suggestions; u text[] := openterms.links(p_urls); same text[];
begin
  select * into s from openterms.suggestions where author_id = me and client_key = p_key;
  if not found then
    perform openterms.post_allowance(me);
    select coalesce(array_agg(id), '{}') into same from openterms.terms where norm = regexp_replace(lower(p_label), '[^a-z0-9]+', '', 'g') and norm <> '';
    insert into openterms.suggestions (author_id, label, context, definition, urls, duplicates, client_key) values (me, btrim(p_label), btrim(p_context), nullif(btrim(p_definition), ''), u, same, p_key) returning * into s;
  end if;
  return jsonb_build_object('id', s.id, 'label', s.label, 'state', s.state, 'duplicates', s.duplicates);
end $$;

create function public.ot_report(p_type text, p_id uuid, p_reason text) returns void language plpgsql security definer set search_path = '' as $$
declare me uuid := openterms.writer();
begin
  if not (case p_type when 'version' then exists (select 1 from openterms.terms where current_version_id = p_id) when 'contribution' then exists (select 1 from openterms.contributions where id = p_id and public_at is not null) else false end)
    then perform openterms.stop(404, 'That isn’t here any more.'); end if;
  if exists (select 1 from openterms.reports where reporter_id = me and target_id = p_id and state = 'open') then return; end if;
  perform openterms.post_allowance(me);
  insert into openterms.reports (reporter_id, target_type, target_id, reason) values (me, p_type, p_id, openterms.why(p_reason));
end $$;

-- takes the person out of OpenTerms: profile, votes and access go, published contributions stay without a name.
-- The sign-in itself is removed by an administrator, or by the person if the site later adds that to an account page.
create function public.ot_leave() returns void language plpgsql security definer set search_path = '' as $$
declare me uuid := openterms.actor();
begin
  if exists (select 1 from openterms.roles where user_id = me and role = 'admin') and (select count(*) from openterms.roles where role = 'admin') = 1 then perform openterms.stop(409, 'You are the only administrator. Name another one first.'); end if;
  delete from openterms.contributions where author_id = me and public_at is null;
  delete from openterms.suggestions where author_id = me and state <> 'accepted';
  update openterms.contributions set author_id = null where author_id = me;
  update openterms.suggestions set author_id = null where author_id = me;
  update openterms.reports set reporter_id = null where reporter_id = me;
  delete from openterms.votes where user_id = me; delete from openterms.vote_log where user_id = me;
  delete from openterms.roles where user_id = me; delete from openterms.profiles where user_id = me;
end $$;

-- ---------- moderators and editors ----------
create function public.ot_queue(p_kind text, p_offset int default 0) returns jsonb language plpgsql stable security definer set search_path = '' as $$
begin
  perform openterms.need('moderator', 'editor', 'admin');
  return case p_kind
    when 'contributions' then (select coalesce(jsonb_agg(openterms.public_contribution(c) || jsonb_build_object('term', c.term_id, 'label', t.label, 'public', c.public_at is not null) order by c.created_at), '[]')
      from (select * from openterms.contributions where state in ('pending', 'held', 'visible', 'under_review') order by created_at limit 25 offset greatest(p_offset, 0)) c join openterms.terms t on t.id = c.term_id)
    when 'suggestions' then (select coalesce(jsonb_agg(jsonb_build_object('id', s.id, 'label', s.label, 'context', s.context, 'definition', s.definition, 'urls', s.urls, 'duplicates', s.duplicates, 'state', s.state, 'at', s.created_at) order by s.created_at), '[]')
      from (select * from openterms.suggestions where state in ('pending', 'held') order by created_at limit 25 offset greatest(p_offset, 0)) s)
    when 'reports' then (select coalesce(jsonb_agg(jsonb_build_object('id', r.id, 'type', r.target_type, 'reason', r.reason, 'at', r.created_at, 'target', r.target_id,
        'text', case r.target_type when 'version' then (select definition from openterms.versions where id = r.target_id) else (select body from openterms.contributions where id = r.target_id) end) order by r.created_at), '[]')
      from (select * from openterms.reports where state = 'open' order by created_at limit 25 offset greatest(p_offset, 0)) r)
  end;
end $$;

create function public.ot_resolve(p_contribution uuid, p_state text, p_reason text, p_public boolean, p_version uuid default null) returns void language plpgsql security definer set search_path = '' as $$
declare c openterms.contributions; why text := openterms.why(p_reason);
begin
  perform openterms.need('moderator', 'editor', 'admin');
  if p_state not in ('held', 'visible', 'under_review', 'accepted', 'partially_accepted', 'declined', 'duplicate') then perform openterms.stop(400, 'Unknown decision.'); end if;
  if p_state in ('accepted', 'partially_accepted') then perform openterms.need('editor'); end if;
  select * into c from openterms.contributions where id = p_contribution for update;
  if not found or c.state = 'withdrawn' then perform openterms.stop(409, 'This contribution was withdrawn.'); end if;
  if p_version is not null and not exists (select 1 from openterms.versions where id = p_version and term_id = c.term_id) then perform openterms.stop(400, 'That version belongs to another term.'); end if;
  update openterms.contributions set state = p_state, decision_reason = why, resolved_version_id = p_version, updated_at = now(),
    public_at = case when p_public and p_state <> 'held' then coalesce(public_at, now()) end where id = c.id;
  perform openterms.log('contribution_' || p_state, c.term_id, c.version_id, c.id::text, why, jsonb_build_object('from', c.state, 'public', p_public));
end $$;

create function public.ot_resolve_suggestion(p_id uuid, p_state text, p_reason text, p_discipline text default null) returns text language plpgsql security definer set search_path = '' as $$
declare s openterms.suggestions; why text := openterms.why(p_reason); new_id text; base text; sl text; i int := 1;
begin
  perform openterms.need('editor');
  if p_state not in ('held', 'accepted', 'declined', 'duplicate') then perform openterms.stop(400, 'Unknown decision.'); end if;
  select * into s from openterms.suggestions where id = p_id for update;
  if not found or s.state not in ('pending', 'held') then perform openterms.stop(409, 'This suggestion was already settled.'); end if;
  if p_state = 'accepted' then
    if not exists (select 1 from openterms.terms where discipline = p_discipline) then perform openterms.stop(400, 'Choose one of the existing disciplines.'); end if;
    lock table openterms.terms in share row exclusive mode;
    select 'CL-' || case when n < 10000 then lpad(n::text, 4, '0') else n::text end into new_id from (select max(substr(id, 4)::int) + 1 n from openterms.terms) x;
    base := btrim(regexp_replace(lower(s.label), '[^a-z0-9]+', '-', 'g'), '-'); if base = '' then base := 'term'; end if; sl := base;
    while exists (select 1 from openterms.terms where slug = sl) loop i := i + 1; sl := base || '-' || i; end loop;
    insert into openterms.terms (id, label, slug, discipline, origin) values (new_id, s.label, sl, p_discipline, 'community');
  end if;
  update openterms.suggestions set state = p_state, decision_reason = why, term_id = new_id where id = p_id;
  perform openterms.log('suggestion_' || p_state, new_id, null, p_id::text, why);
  return new_id;
end $$;

create function public.ot_resolve_report(p_id uuid, p_uphold boolean, p_reason text) returns void language plpgsql security definer set search_path = '' as $$
declare r openterms.reports; why text := openterms.why(p_reason);
begin
  perform openterms.need('moderator', 'editor', 'admin');
  update openterms.reports set state = case when p_uphold then 'upheld' else 'dismissed' end, resolution = why where id = p_id and state = 'open' returning * into r;
  if not found then perform openterms.stop(409, 'This report was already settled.'); end if;
  if p_uphold and r.target_type = 'contribution' then update openterms.contributions set public_at = null, state = 'held', decision_reason = why, updated_at = now() where id = r.target_id; end if;
  if p_uphold and r.target_type = 'version' then update openterms.terms set revision_needed = true, revision_reason = why, updated_at = now() where current_version_id = r.target_id; end if;
  perform openterms.log('report_' || r.state, null, null, r.target_type || ' ' || r.target_id, why);
end $$;

-- sets aside, or restores, votes cast on one version during a burst. The votes stay on file and nobody's name is shown.
create function public.ot_void_votes(p_version uuid, p_since timestamptz, p_until timestamptz, p_valid boolean, p_reason text) returns int language plpgsql security definer set search_path = '' as $$
declare n int; why text := openterms.why(p_reason);
begin
  perform openterms.need('moderator', 'admin');
  update openterms.votes set valid = p_valid where version_id = p_version and updated_at between p_since and p_until and valid <> p_valid;
  get diagnostics n = row_count;
  perform openterms.log(case when p_valid then 'votes_restored' else 'votes_set_aside' end, null, p_version, null, why, jsonb_build_object('count', n, 'since', p_since, 'until', p_until));
  return n;
end $$;

-- p_content uses the field names of schema/research-result.schema.json. An editor who marks a source as checked has opened it.
create function public.ot_create_version(p_term text, p_definition text, p_content jsonb, p_note text, p_based_on uuid default null, p_contributions uuid[] default '{}', p_result uuid default null) returns uuid
language plpgsql security definer set search_path = '' as $$
declare me uuid := openterms.need('editor'); id uuid; n int; res openterms.research_results; s jsonb;
begin
  perform 1 from openterms.terms t where t.id = p_term for update;
  if not found then perform openterms.stop(404, 'That term isn’t on the list.'); end if;
  if exists (select 1 from unnest(p_contributions) c where not exists (select 1 from openterms.contributions x where x.id = c and x.term_id = p_term)) then perform openterms.stop(400, 'A linked contribution belongs to another term.'); end if;
  if p_result is not null then
    select * into res from openterms.research_results r where r.id = p_result and r.term_id = p_term;
    if not found then perform openterms.stop(400, 'That research belongs to another term.'); end if;
  end if;
  if jsonb_typeof(coalesce(p_content -> 'sources', '[]')) <> 'array' or jsonb_typeof(coalesce(p_content -> 'senses', '[]')) <> 'array' then perform openterms.stop(400, 'Sources and senses must be lists.'); end if;
  for s in select * from jsonb_array_elements(coalesce(p_content -> 'sources', '[]')) loop perform openterms.links(array[s ->> 'url']); end loop;
  select coalesce(max(number), 0) + 1 into n from openterms.versions where term_id = p_term;
  insert into openterms.versions (term_id, number, definition, content, provenance, is_fixture, research_result_id, based_on, contribution_ids, created_by, change_note)
  values (p_term, n, btrim(p_definition), p_content, case when p_result is not null then 'ai_research' when cardinality(p_contributions) > 0 then 'community' else 'editor' end,
    coalesce(res.is_fixture, false), p_result, p_based_on, p_contributions, me, openterms.why(p_note)) returning versions.id into id;
  perform openterms.log('create_version', p_term, id, null, p_note);
  return id;
end $$;

create function openterms.samples_allowed() returns boolean language sql stable set search_path = '' as $$ select coalesce(current_setting('openterms.allow_samples', true), '') = 'on' $$;

-- also how an earlier version is brought back: publish it again, with a reason
create function public.ot_publish(p_version uuid, p_reason text) returns void language plpgsql security definer set search_path = '' as $$
declare v openterms.versions; why text := openterms.why(p_reason);
begin
  perform openterms.need('editor');
  select * into v from openterms.versions where id = p_version;
  if not found then perform openterms.stop(404, 'That version doesn’t exist.'); end if;
  if v.is_fixture and not openterms.samples_allowed() then perform openterms.stop(409, 'This is a practice result. It can’t be published.'); end if;
  if not exists (select 1 from jsonb_array_elements(coalesce(v.content -> 'sources', '[]')) s where s ->> 'verification_state' = 'claim_support_checked') then perform openterms.stop(409, 'Publishing needs at least one source that someone has opened and checked against the definition.'); end if;
  if coalesce((v.content #>> '{quality,source_conflict}')::boolean, false) then perform openterms.stop(409, 'The sources disagree. Settle that in a new version first.'); end if;
  update openterms.terms set current_version_id = v.id, revision_needed = false, revision_reason = null, updated_at = now() where id = v.term_id;
  perform openterms.log('publish', v.term_id, v.id, null, why);
end $$;

create function public.ot_unpublish(p_term text, p_reason text) returns void language plpgsql security definer set search_path = '' as $$
declare old uuid; why text := openterms.why(p_reason);
begin
  perform openterms.need('editor', 'admin');
  select current_version_id into old from openterms.terms where id = p_term for update;
  if old is null then perform openterms.stop(409, 'This term has no published definition.'); end if;
  update openterms.terms set current_version_id = null, updated_at = now() where id = p_term;
  perform openterms.log('unpublish', p_term, old, null, why);
end $$;

create function public.ot_flag(p_term text, p_needed boolean, p_reason text) returns void language plpgsql security definer set search_path = '' as $$
declare why text := openterms.why(p_reason);
begin
  perform openterms.need('moderator', 'editor', 'technical_reviewer', 'admin');
  update openterms.terms set revision_needed = p_needed, revision_reason = case when p_needed then why end, updated_at = now() where id = p_term;
  perform openterms.log(case when p_needed then 'revision_needed' else 'revision_cleared' end, p_term, null, null, why);
end $$;

-- ---------- technical reviewers ----------
create function public.ot_review(p_version uuid, p_decision text, p_rationale text, p_scope text, p_conflict text) returns void language plpgsql security definer set search_path = '' as $$
declare me uuid := openterms.need('technical_reviewer'); v openterms.versions;
begin
  select * into v from openterms.versions where id = p_version;
  if not found then perform openterms.stop(404, 'That version doesn’t exist.'); end if;
  if v.created_by = me or exists (select 1 from openterms.contributions c where c.id = any (v.contribution_ids) and c.author_id = me) then perform openterms.stop(409, 'Someone else has to review wording you wrote or proposed.'); end if;
  if v.is_fixture and not openterms.samples_allowed() then perform openterms.stop(409, 'This is a practice result. It can’t be reviewed.'); end if;
  if p_decision = 'approve' and not exists (select 1 from jsonb_array_elements(coalesce(v.content -> 'sources', '[]')) s where s ->> 'verification_state' = 'claim_support_checked') then perform openterms.stop(409, 'Approval needs at least one checked source.'); end if;
  if length(btrim(coalesce(p_conflict, ''))) < 2 then perform openterms.stop(400, 'Please state any conflict of interest, or write “None”.'); end if;
  insert into openterms.reviews (version_id, reviewer_id, decision, rationale, scope, qualification, conflict)
  select p_version, me, p_decision, btrim(p_rationale), btrim(p_scope), r.qualification, btrim(p_conflict) from openterms.roles r where r.user_id = me and r.role = 'technical_reviewer';
  if p_decision = 'decline' then update openterms.terms set revision_needed = true, revision_reason = 'A technical reviewer asked for changes.', updated_at = now() where current_version_id = p_version; end if;
  perform openterms.log('review_' || p_decision, v.term_id, v.id, null, p_rationale);
end $$;

-- ---------- the review desk ----------
create function public.ot_dashboard() returns jsonb language plpgsql stable security definer set search_path = '' as $$
begin
  perform openterms.need('moderator', 'editor', 'technical_reviewer', 'admin');
  return jsonb_build_object('at', now(),
    'terms', (select jsonb_build_object('total', count(*), 'awaiting', count(*) filter (where t.current_version_id is null), 'aiResearched', count(*) filter (where v.provenance = 'ai_research'),
       'community', count(*) filter (where v.provenance = 'community'), 'editor', count(*) filter (where v.provenance = 'editor'),
       'reviewed', count(*) filter (where v.id is not null and openterms.reviewed(v.id) is not null), 'supported', count(*) filter (where v.id is not null and (openterms.tally(v.id) ->> 'supported')::boolean),
       'underRevision', count(*) filter (where t.revision_needed)) from openterms.terms t left join openterms.versions v on v.id = t.current_version_id),
    'jobs', (select coalesce(jsonb_object_agg(state, n), '{}') from (select state, count(*) n from openterms.research_jobs group by state) x),
    'outcomes', (select coalesce(jsonb_object_agg(outcome, n), '{}') from (select outcome, count(*) n from openterms.research_results group by outcome) x),
    'runs', (select coalesce(jsonb_agg(to_jsonb(r) order by r.started_at desc), '[]') from (select * from openterms.research_runs order by started_at desc limit 10) r),
    'waiting', jsonb_build_object('contributions', (select count(*) from openterms.contributions where state in ('pending', 'held', 'visible', 'under_review')), 'suggestions', (select count(*) from openterms.suggestions where state in ('pending', 'held')),
       'reports', (select count(*) from openterms.reports where state = 'open'), 'review', (select count(*) from openterms.terms t where t.current_version_id is not null and openterms.reviewed(t.current_version_id) is null)),
    'sameName', (select coalesce(jsonb_agg(ids), '[]') from (select jsonb_agg(id || ' ' || label order by id) ids from openterms.terms where norm <> '' group by norm having count(*) > 1) d),
    'bursts', (select coalesce(jsonb_agg(jsonb_build_object('version', version_id, 'label', t.label, 'votes', n, 'since', since, 'until', until)), '[]') from
       (select version_id, count(*) n, min(updated_at) since, max(updated_at) until from openterms.votes where valid and updated_at > now() - interval '1 hour' group by version_id having count(*) >= (select burst_votes from openterms.settings)) b
       join openterms.versions v on v.id = b.version_id join openterms.terms t on t.id = v.term_id),
    'settings', (select to_jsonb(s) - 'one' from openterms.settings s));
end $$;

create function public.ot_research(p_outcome text default null, p_offset int default 0) returns jsonb language plpgsql stable security definer set search_path = '' as $$
begin
  perform openterms.need('editor', 'technical_reviewer', 'admin');
  return (select coalesce(jsonb_agg(jsonb_build_object('id', r.id, 'term', r.term_id, 'label', t.label, 'outcome', r.outcome, 'sample', r.is_fixture, 'result', r.result, 'used', exists (select 1 from openterms.versions v where v.research_result_id = r.id)) order by r.created_at, r.term_id), '[]')
    from (select * from openterms.research_results where p_outcome is null or outcome = p_outcome order by created_at, term_id limit 25 offset greatest(p_offset, 0)) r join openterms.terms t on t.id = r.term_id);
end $$;

-- every version of a term, published or not, with its reviews
create function public.ot_versions(p_term text) returns jsonb language plpgsql stable security definer set search_path = '' as $$
begin
  perform openterms.need('moderator', 'editor', 'technical_reviewer', 'admin');
  return (select coalesce(jsonb_agg(jsonb_build_object('id', v.id, 'number', v.number, 'definition', v.definition, 'content', v.content, 'provenance', v.provenance, 'note', v.change_note, 'at', v.created_at, 'current', v.id = t.current_version_id, 'mine', v.created_by = auth.uid(),
    'reviews', (select coalesce(jsonb_agg(jsonb_build_object('decision', r.decision, 'rationale', r.rationale, 'scope', r.scope, 'conflict', r.conflict, 'at', r.created_at) order by r.created_at desc), '[]') from openterms.reviews r where r.version_id = v.id)) order by v.number desc), '[]')
    from openterms.versions v join openterms.terms t on t.id = v.term_id where v.term_id = p_term);
end $$;

create function public.ot_request_research(p_terms text[], p_reason text) returns int language plpgsql security definer set search_path = '' as $$
declare n int; why text := openterms.why(p_reason);
begin
  perform openterms.need('editor', 'admin');
  update openterms.terms set research_requested_at = now() where id = any (p_terms); get diagnostics n = row_count;
  perform openterms.log('research_requested', null, null, null, why, to_jsonb(p_terms));
  return n;
end $$;

-- pauses, resumes or cancels. It can't start a run, raise a limit or spend anything new.
create function public.ot_run_control(p_run uuid, p_action text, p_reason text) returns void language plpgsql security definer set search_path = '' as $$
declare why text := openterms.why(p_reason); s text := case p_action when 'pause' then 'paused' when 'resume' then 'running' when 'cancel' then 'canceled' end;
begin
  perform openterms.need('admin');
  if s is null then perform openterms.stop(400, 'Choose pause, resume or cancel.'); end if;
  update openterms.research_runs set status = s, status_reason = why, ended_at = case when s = 'canceled' then now() end where id = p_run and status in ('running', 'paused');
  if not found then perform openterms.stop(409, 'This run has already ended.'); end if;
  if s = 'canceled' then update openterms.research_jobs set state = 'canceled', updated_at = now() where run_id = p_run and state in ('queued', 'retry_wait'); end if;
  perform openterms.log('run_' || p_action, null, null, p_run::text, why);
end $$;

create function public.ot_audit(p_term text default null, p_offset int default 0) returns jsonb language plpgsql stable security definer set search_path = '' as $$
begin
  perform openterms.need('admin', 'editor');
  return (select coalesce(jsonb_agg(jsonb_build_object('at', e.at, 'action', e.action, 'term', e.term_id, 'target', e.target, 'reason', e.reason, 'detail', e.detail, 'by', (select display_name from openterms.profiles where user_id = e.actor)) order by e.id desc), '[]')
    from (select * from openterms.events where p_term is null or term_id = p_term order by id desc limit 50 offset greatest(p_offset, 0)) e);
end $$;

-- ---------- administrators ----------
create function public.ot_find_member(p_email text) returns jsonb language plpgsql stable security definer set search_path = '' as $$
begin
  perform openterms.need('admin');
  return (select jsonb_build_object('id', u.id, 'name', p.display_name, 'confirmed', u.email_confirmed_at is not null, 'access', coalesce((select jsonb_agg(role) from openterms.roles where user_id = u.id), '[]'))
    from auth.users u left join openterms.profiles p on p.user_id = u.id where lower(u.email) = lower(btrim(p_email)));
end $$;

create function public.ot_set_role(p_user uuid, p_role text, p_on boolean, p_reason text, p_qualification text default null) returns void language plpgsql security definer set search_path = '' as $$
declare me uuid := openterms.need('admin'); why text := openterms.why(p_reason);
begin
  if p_user = me then perform openterms.stop(409, 'Another administrator has to change your access.'); end if;
  if p_on then
    if p_role = 'technical_reviewer' and length(btrim(coalesce(p_qualification, ''))) < 4 then perform openterms.stop(400, 'Record the reviewer’s qualification first.'); end if;
    insert into openterms.roles (user_id, role, qualification, granted_by) values (p_user, p_role, nullif(btrim(p_qualification), ''), me)
    on conflict (user_id, role) do update set qualification = excluded.qualification, granted_by = me, granted_at = now();
  else delete from openterms.roles where user_id = p_user and role = p_role; end if;
  perform openterms.log(case when p_on then 'role_granted' else 'role_removed' end, null, null, p_user::text, why, jsonb_build_object('role', p_role));
end $$;

create function public.ot_set_settings(p_values jsonb, p_reason text) returns jsonb language plpgsql security definer set search_path = '' as $$
declare why text := openterms.why(p_reason); old jsonb; new openterms.settings;
begin
  perform openterms.need('admin');
  select to_jsonb(s) into old from openterms.settings s;
  new := jsonb_populate_record(null::openterms.settings, old || (p_values - 'one'));
  update openterms.settings set min_votes = new.min_votes, min_percent = new.min_percent, min_role_groups = new.min_role_groups, writes_open = new.writes_open, votes_per_hour = new.votes_per_hour, posts_per_hour = new.posts_per_hour, burst_votes = new.burst_votes;
  perform openterms.log('settings', null, null, null, why, jsonb_build_object('from', old - 'one', 'to', to_jsonb(new) - 'one'));
  return to_jsonb(new) - 'one';
end $$;

-- ---------- who may call what ----------
-- Supabase lets everyone run new functions in "public" unless told otherwise, so start from nothing.
do $$ declare f record; begin
  for f in select p.oid::regprocedure sig, n.nspname, p.proname from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'openterms' or (n.nspname = 'public' and p.proname like 'ot\_%') loop
    execute format('revoke all on function %s from public, anon, authenticated', f.sig);
    if f.nspname = 'public' then
      execute format('grant execute on function %s to authenticated', f.sig);
      if f.proname in ('ot_term', 'ot_feedback', 'ot_snapshot') then execute format('grant execute on function %s to anon', f.sig); end if;
    end if;
  end loop;
end $$;
