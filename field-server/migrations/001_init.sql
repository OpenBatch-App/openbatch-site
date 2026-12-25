-- OpenBatch Field Record pilot service, schema 1.
-- Every field observation is an entry. Each change is a new row in revisions; nothing is overwritten.
-- revisions, audit and transitions are append-only: triggers refuse UPDATE and DELETE.

CREATE TABLE IF NOT EXISTS schema_migrations (version INTEGER PRIMARY KEY, applied_at TEXT NOT NULL);

CREATE TABLE users (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL UNIQUE COLLATE NOCASE,
  name TEXT NOT NULL,
  pw_salt TEXT NOT NULL,
  pw_hash TEXT NOT NULL,
  disabled INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL
);

CREATE TABLE sessions (
  token_hash TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id),
  created_at TEXT NOT NULL,
  expires_at TEXT NOT NULL,
  revoked_at TEXT
);

CREATE TABLE projects (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  tz TEXT NOT NULL,
  created_at TEXT NOT NULL
);

-- A user's role comes only from membership. There is no self-service role choice.
CREATE TABLE memberships (
  user_id TEXT NOT NULL REFERENCES users(id),
  project_id TEXT NOT NULL REFERENCES projects(id),
  role TEXT NOT NULL CHECK (role IN ('plant','crew_lead','finisher','field_tech','lab','reviewer','approver')),
  created_at TEXT NOT NULL,
  PRIMARY KEY (user_id, project_id, role)
);

CREATE TABLE entries (
  id TEXT PRIMARY KEY,
  project_id TEXT NOT NULL REFERENCES projects(id),
  kind TEXT NOT NULL,
  rev INTEGER NOT NULL,
  data TEXT NOT NULL,
  created_by TEXT NOT NULL REFERENCES users(id),
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
CREATE INDEX entries_project_kind ON entries(project_id, kind);

CREATE TABLE revisions (
  entry_id TEXT NOT NULL,
  rev INTEGER NOT NULL,
  project_id TEXT NOT NULL,
  kind TEXT NOT NULL,
  data TEXT NOT NULL,
  author_id TEXT NOT NULL,
  reason TEXT,
  op_id TEXT,
  client_entered_at TEXT,
  server_at TEXT NOT NULL,
  PRIMARY KEY (entry_id, rev)
);

-- Server-side duplicate prevention: one row per client operation ID.
CREATE TABLE ops (
  op_id TEXT PRIMARY KEY,
  project_id TEXT NOT NULL,
  user_id TEXT NOT NULL,
  received_at TEXT NOT NULL,
  result TEXT NOT NULL
);

CREATE TABLE conflicts (
  id TEXT PRIMARY KEY,
  project_id TEXT NOT NULL,
  entry_id TEXT NOT NULL,
  base_rev INTEGER,
  current_rev INTEGER NOT NULL,
  incoming TEXT NOT NULL,
  author_id TEXT NOT NULL,
  reason TEXT,
  created_at TEXT NOT NULL,
  resolved_by TEXT,
  resolved_at TEXT,
  resolution TEXT,
  resolution_reason TEXT,
  resolved_rev INTEGER
);

CREATE TABLE attachments (
  id TEXT PRIMARY KEY,
  project_id TEXT NOT NULL,
  entry_id TEXT,
  sha256 TEXT NOT NULL,
  mime TEXT NOT NULL,
  bytes INTEGER NOT NULL,
  path TEXT NOT NULL,
  created_by TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE TABLE transitions (
  seq INTEGER PRIMARY KEY AUTOINCREMENT,
  project_id TEXT NOT NULL,
  pour_id TEXT NOT NULL,
  action TEXT NOT NULL,
  from_state TEXT NOT NULL,
  to_state TEXT NOT NULL,
  pour_rev INTEGER NOT NULL,
  by_user TEXT NOT NULL,
  by_role TEXT NOT NULL,
  reason TEXT,
  at TEXT NOT NULL
);

CREATE TABLE releases (
  id TEXT PRIMARY KEY,
  project_id TEXT NOT NULL,
  pour_id TEXT NOT NULL,
  version INTEGER NOT NULL,
  pour_rev INTEGER NOT NULL,
  dataset TEXT NOT NULL,
  approved_by TEXT NOT NULL,
  at TEXT NOT NULL,
  UNIQUE (pour_id, version)
);

CREATE TABLE audit (
  seq INTEGER PRIMARY KEY AUTOINCREMENT,
  at TEXT NOT NULL,
  user_id TEXT,
  project_id TEXT,
  action TEXT NOT NULL,
  target TEXT,
  detail TEXT
);

CREATE TRIGGER revisions_no_update BEFORE UPDATE ON revisions BEGIN SELECT RAISE(ABORT, 'revisions are append-only'); END;
CREATE TRIGGER revisions_no_delete BEFORE DELETE ON revisions BEGIN SELECT RAISE(ABORT, 'revisions are append-only'); END;
CREATE TRIGGER audit_no_update BEFORE UPDATE ON audit BEGIN SELECT RAISE(ABORT, 'audit is append-only'); END;
CREATE TRIGGER audit_no_delete BEFORE DELETE ON audit BEGIN SELECT RAISE(ABORT, 'audit is append-only'); END;
CREATE TRIGGER transitions_no_update BEFORE UPDATE ON transitions BEGIN SELECT RAISE(ABORT, 'transitions are append-only'); END;
CREATE TRIGGER transitions_no_delete BEFORE DELETE ON transitions BEGIN SELECT RAISE(ABORT, 'transitions are append-only'); END;
CREATE TRIGGER releases_no_update BEFORE UPDATE ON releases BEGIN SELECT RAISE(ABORT, 'releases are append-only'); END;
