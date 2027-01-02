// Pirms testa vides atjaunošanas: vai īpašnieks tieši tagad neaprobē. Jauna versija aktīvu sesiju nedrīkst pārtraukt bez brīdinājuma.
// Ja pēdējo 30 minūšu laikā sesijā kaut kas saglabāts un tā nav pabeigta, izvietošana apstājas. Apzināti turpina ar „[sesija-ok]” commit ziņā.
const token = (process.env.APROBACIJA_TOKEN || '').trim(), repo = process.env.APROBACIJA_REPO, MINUTES = 30;
const active = (docs, now = Date.now()) => docs.flatMap((d) => Object.values(d.sessions || {}).filter((s) => !s.end && now - Date.parse(s.last) < MINUTES * 60e3).map((s) => ({ ver: d.ver, ...s })));
module.exports = { active };
if (require.main === module) (async () => {
  if (!token || !repo) return console.log('Aprobācijas glabātuve nav pieslēgta; sesijas nepārbauda.');
  const get = async (p) => { const r = await fetch(`https://api.github.com/repos/${repo}/contents/${p}`, { headers: { authorization: `Bearer ${token}`, accept: 'application/vnd.github+json', 'x-github-api-version': '2022-11-28' } }); if (!r.ok) throw new Error('GitHub ' + r.status); return r.json(); };
  const files = (await get('aprobacija')).filter((f) => /^\d+\.\d+\.\d+\.json$/.test(f.name) && f.name !== '0.0.0.json').sort((a, b) => b.name.localeCompare(a.name, undefined, { numeric: true })).slice(0, 5);
  const now = active(await Promise.all(files.map(async (f) => JSON.parse(Buffer.from((await get(`aprobacija/${f.name}`)).content, 'base64')))));
  if (!now.length) return console.log('Aktīvas aprobācijas sesijas nav.');
  const text = `Testa vidē notiek aprobācija (versija ${now[0].ver}, solis ${now[0].step}).`;
  if ((process.env.MESSAGE || '').includes('[sesija-ok]')) return console.log(`::warning::${text} Izvieto ar [sesija-ok].`);
  console.log(`::error::${text} Izvietošana apturēta: palaid vēlreiz pēc ${MINUTES} minūtēm vai kad sesija pabeigta.`);
  process.exit(1);
})().catch((e) => console.log(`::warning::Aprobācijas sesijas pārbaudīt neizdevās (${e.message}); izvietošana turpinās.`));
