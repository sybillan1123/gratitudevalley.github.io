CREATE TABLE entries (
  owner TEXT NOT NULL,
  id TEXT NOT NULL,
  question TEXT NOT NULL,
  answer TEXT NOT NULL,
  created TEXT NOT NULL,
  PRIMARY KEY (owner,id)
);
--> statement-breakpoint
CREATE INDEX entries_owner_created ON entries (owner,created DESC);
