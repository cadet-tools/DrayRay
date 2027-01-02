-- Beta programma (docs/BETA_PROGRAMMA.md): licences apturēšana, nosacījumu apstiprinājums, lietošanas reizes,
-- anketas ar versijām, atbildes un izņēmumi. 0001 dati paliek.
ALTER TABLE licences ADD COLUMN paused INTEGER NOT NULL DEFAULT 0;
ALTER TABLE users ADD COLUMN terms INTEGER;                -- kad pieņēma beta programmas nosacījumus
CREATE TABLE uses (sub TEXT NOT NULL, event TEXT NOT NULL, at INTEGER NOT NULL, PRIMARY KEY (sub, event));
-- Viena rinda ir viena anketas versija. Versiju, kurai ir atbildes, nemaina: labojums rada nākamo.
CREATE TABLE surveys (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  family INTEGER NOT NULL,           -- visām vienas anketas versijām tas pats
  version INTEGER NOT NULL,
  title TEXT NOT NULL,
  questions TEXT NOT NULL,           -- JSON
  audience TEXT NOT NULL CHECK (audience IN ('beta', 'paid', 'all')),
  required INTEGER NOT NULL DEFAULT 0,
  blocks INTEGER NOT NULL DEFAULT 0, -- neaizpildīta liedz sākt jaunu sesiju (tikai beta licencei)
  first_uses INTEGER NOT NULL DEFAULT 0,
  repeat_days INTEGER NOT NULL DEFAULT 0,
  repeat_uses INTEGER NOT NULL DEFAULT 0,
  deadline INTEGER,                  -- līdz šim brīdim vēl neierobežo
  active INTEGER NOT NULL DEFAULT 0,
  created INTEGER NOT NULL,
  UNIQUE (family, version)
);
CREATE TABLE responses (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  client TEXT NOT NULL UNIQUE,       -- ierīces piešķirts numurs, lai atkārtota sūtīšana nedubultotu
  survey INTEGER NOT NULL REFERENCES surveys (id),
  family INTEGER NOT NULL,
  sub TEXT NOT NULL,
  answers TEXT NOT NULL,             -- JSON
  uses INTEGER NOT NULL,             -- lietošanas reizes atbildēšanas brīdī
  version TEXT NOT NULL,             -- programmas versija
  at INTEGER NOT NULL
);
CREATE INDEX responses_family ON responses (family, sub, at);
-- family 0: visas anketas.
CREATE TABLE exemptions (sub TEXT NOT NULL, family INTEGER NOT NULL DEFAULT 0, until INTEGER, PRIMARY KEY (sub, family));
CREATE TABLE settings (key TEXT PRIMARY KEY, value TEXT NOT NULL);
