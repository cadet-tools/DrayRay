-- ADMIN sesijas (standarts S07): viena rinda katrai Cloudflare Access apliecībai. Pašu apliecību neglabā, tikai jaucējvērtību.
-- Anulētu sesiju serveris vairs nepieņem, arī kamēr Access apliecība vēl nav beigusies.
CREATE TABLE admin_sessions (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL,
  created INTEGER NOT NULL,
  seen INTEGER NOT NULL,
  expires INTEGER NOT NULL,
  revoked INTEGER
);
