-- Izmēģinājumus skaita arī ierīcei (nejauša atzīme pārlūkā), lai jauns konts tajā pašā pārlūkā nedotu jaunus.
ALTER TABLE trials ADD COLUMN device TEXT;
CREATE INDEX trials_device ON trials (device);
