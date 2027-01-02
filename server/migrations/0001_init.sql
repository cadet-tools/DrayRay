-- DRYRAY centrālie dati (docs/CLOUDFLARE_D1.md). Treniņu rezultātu un dalībnieku datu te nav. Laiki: ms.
CREATE TABLE users (
  sub TEXT PRIMARY KEY,            -- Google konta numurs
  email TEXT NOT NULL,
  created INTEGER NOT NULL,
  seen INTEGER NOT NULL,
  blocked INTEGER NOT NULL DEFAULT 0,
  beta INTEGER NOT NULL DEFAULT 0   -- beta testētājs; administratora tiesības un testa vides frāzi nedod
);
CREATE TABLE licences (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  code_hash TEXT NOT NULL UNIQUE,  -- aktivizācijas kodu neglabā, tikai jaucējvērtību
  code_hint TEXT NOT NULL,         -- pēdējās 4 zīmes, lai īpašnieks kodu atpazīst
  sub TEXT,                        -- NULL: kods vēl nav aktivizēts
  role TEXT NOT NULL CHECK (role IN ('personal', 'leader')),
  billing TEXT NOT NULL CHECK (billing IN ('paid', 'free', 'discount', 'beta')),
  discount INTEGER NOT NULL DEFAULT 0,
  days INTEGER NOT NULL,           -- 0: bez termiņa; beta licencei vienmēr ar termiņu
  created INTEGER NOT NULL,
  used INTEGER,
  until INTEGER,                   -- NULL: bez termiņa vai nav aktivizēts
  paid INTEGER NOT NULL DEFAULT 0,
  revoked INTEGER NOT NULL DEFAULT 0,
  note TEXT NOT NULL DEFAULT ''
);
CREATE INDEX licences_sub ON licences (sub);
CREATE TABLE trials (sub TEXT NOT NULL, event TEXT NOT NULL, at INTEGER NOT NULL, PRIMARY KEY (sub, event));
CREATE TABLE usage_daily (day TEXT NOT NULL, feature TEXT NOT NULL, version TEXT NOT NULL, count INTEGER NOT NULL, PRIMARY KEY (day, feature, version));
CREATE TABLE attempts (sub TEXT NOT NULL, at INTEGER NOT NULL);
CREATE INDEX attempts_sub ON attempts (sub, at);
CREATE TABLE audit (id INTEGER PRIMARY KEY AUTOINCREMENT, at INTEGER NOT NULL, action TEXT NOT NULL, target TEXT NOT NULL);
