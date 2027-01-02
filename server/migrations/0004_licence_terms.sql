-- Viena pilna licence un trīs termiņa veidi (CADET.LV standarts V1.1, S08 un S09). Esošās licences un to termiņi nemainās.
-- term: 'activation' (dienas no pirmās saņemšanas), 'fixed' (starts līdz until), 'forever' (beztermiņa).
-- Kolonna role paliek kā vēsture: visas licences dod to pašu.
ALTER TABLE licences ADD COLUMN term TEXT NOT NULL DEFAULT 'activation';
ALTER TABLE licences ADD COLUMN starts INTEGER;                    -- fiksētam periodam
ALTER TABLE licences ADD COLUMN activated INTEGER;                 -- faktiskā aktivizācija, ieraksta vienreiz
ALTER TABLE licences ADD COLUMN email TEXT;                        -- piešķirta pirms reģistrācijas
ALTER TABLE licences ADD COLUMN revoke_reason TEXT NOT NULL DEFAULT '';
UPDATE licences SET term = 'forever' WHERE days = 0 OR (used IS NOT NULL AND until IS NULL);
UPDATE licences SET activated = used WHERE used IS NOT NULL;
CREATE INDEX licences_email ON licences (email) WHERE user_id IS NULL;

-- Regulējami izmēģinājumi (S11). Sāktam izmēģinājumam limits un beigas paliek pie lietotāja; vēlāka noteikumu maiņa tos nesaīsina.
ALTER TABLE users ADD COLUMN trial_limit INTEGER;                  -- noteikumu limits pirmajā reizē
ALTER TABLE users ADD COLUMN trial_ends INTEGER;                   -- NULL: bez termiņa
ALTER TABLE users ADD COLUMN trial_extra INTEGER NOT NULL DEFAULT 0;
UPDATE users SET trial_limit = 2 WHERE id IN (SELECT user_id FROM trials);
