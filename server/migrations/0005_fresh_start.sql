-- Jānis 02.01.2027. (L48): pārejas perioda nav; testa vides vecos kontu un licenču datus dzēš, lai pārbaude sāktos no nulles.
-- Anketu paraugi, iestatījumi un īpašnieka darbību žurnāls paliek. Jaunā (tukšā) datubāzē šī migrācija neko nedara.
INSERT INTO audit (at, action, target) SELECT CAST(strftime('%s', 'now') AS INTEGER) * 1000, 'freshStart', 'users:' || COUNT(*) FROM users HAVING COUNT(*) > 0;
DELETE FROM responses;
DELETE FROM exemptions;
DELETE FROM uses;
DELETE FROM trials;
DELETE FROM attempts;
DELETE FROM licences;
DELETE FROM usage_daily;
DELETE FROM identities;
DELETE FROM users;
