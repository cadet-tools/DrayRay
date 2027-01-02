-- Lietotāja iekšējais DRYRAY ID (docs/CLOUDFLARE_D1.md): licences, izmēģinājumi, beta statuss un anketas pieder tam,
-- nevis Google numuram vai e-pastam. Google ir viens identitātes sniedzējs. Esošie dati paliek.
-- Konti netiek apvienoti pēc e-pasta: identitāti atpazīst tikai pēc (provider, subject).
CREATE TABLE identities (
  provider TEXT NOT NULL,            -- 'google'; vēlāk arī citi
  subject TEXT NOT NULL,             -- konta numurs pie sniedzēja
  user_id TEXT NOT NULL,             -- users.id
  email TEXT NOT NULL DEFAULT '',
  created INTEGER NOT NULL,
  seen INTEGER NOT NULL,
  PRIMARY KEY (provider, subject)
);
CREATE INDEX identities_user ON identities (user_id);
INSERT INTO identities (provider, subject, user_id, email, created, seen)
  SELECT 'google', sub, 'u_' || lower(hex(randomblob(16))), email, created, seen FROM users;

UPDATE licences SET sub = (SELECT user_id FROM identities WHERE provider = 'google' AND subject = licences.sub) WHERE sub IS NOT NULL;
UPDATE trials SET sub = (SELECT user_id FROM identities WHERE provider = 'google' AND subject = trials.sub);
UPDATE uses SET sub = (SELECT user_id FROM identities WHERE provider = 'google' AND subject = uses.sub);
UPDATE exemptions SET sub = (SELECT user_id FROM identities WHERE provider = 'google' AND subject = exemptions.sub);
UPDATE attempts SET sub = (SELECT user_id FROM identities WHERE provider = 'google' AND subject = attempts.sub);
-- Atbildes ierīces numurs sākas ar lietotāju: lai vēlāk atkārtoti sūtīta atbilde nedubultotos.
UPDATE responses SET sub = (SELECT user_id FROM identities WHERE provider = 'google' AND subject = responses.sub),
  client = (SELECT user_id FROM identities WHERE provider = 'google' AND subject = responses.sub) || substr(client, instr(client, ':'));
UPDATE audit SET target = (SELECT user_id FROM identities WHERE provider = 'google' AND subject = audit.target)
  WHERE action IN ('block', 'unblock', 'beta', 'unbeta', 'exempt') AND target IN (SELECT subject FROM identities WHERE provider = 'google');
UPDATE users SET sub = (SELECT user_id FROM identities WHERE provider = 'google' AND subject = users.sub);

ALTER TABLE users RENAME COLUMN sub TO id;
ALTER TABLE licences RENAME COLUMN sub TO user_id;
ALTER TABLE trials RENAME COLUMN sub TO user_id;
ALTER TABLE uses RENAME COLUMN sub TO user_id;
ALTER TABLE responses RENAME COLUMN sub TO user_id;
ALTER TABLE exemptions RENAME COLUMN sub TO user_id;
ALTER TABLE attempts RENAME COLUMN sub TO user_id;
