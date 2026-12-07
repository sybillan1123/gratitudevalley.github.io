CREATE TABLE draws (
  owner TEXT NOT NULL,
  question TEXT NOT NULL,
  PRIMARY KEY (owner,question)
);
