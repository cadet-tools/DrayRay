// Beta programmas anketas (docs/BETA_PROGRAMMA.md). Lietotājs redz tikai savas; īpašnieka darbības pārbauda worker.mjs.
const DAY = 86400000;
const TYPES = ['text', 'one', 'many', 'scale', 'yesno'];
const fail = (code, status = 400) => Object.assign(new Error(code), { code, status });
const int = (v, max) => Math.min(max, Math.max(0, Math.round(Number(v) || 0)));
const str = (v, max) => String(v ?? '').trim().slice(0, max);

export function cleanQuestions(list) {
  if (!Array.isArray(list) || !list.length || list.length > 50) throw fail('questions');
  const seen = new Set();
  return list.map((q, i) => {
    const type = TYPES.includes(q?.type) ? q.type : null;
    const id = /^[\w-]{1,20}$/.test(q?.id || '') ? q.id : `q${i + 1}`;
    const text = str(q?.text, 500);
    const options = type === 'one' || type === 'many' ? [...new Set((Array.isArray(q.options) ? q.options : []).map((o) => str(o, 200)).filter(Boolean))].slice(0, 20) : undefined;
    if (!type || !text || seen.has(id) || (options && options.length < 2)) throw fail('questions');
    seen.add(id);
    return { id, type, text, required: q.required === true, ...(options ? { options } : {}) };
  });
}

// Atbildes pret jautājumiem: lieko izmet, trūkstošu obligāto noraida.
export function cleanAnswers(questions, answers) {
  const out = {};
  for (const q of questions) {
    const v = answers?.[q.id];
    let value;
    if (q.type === 'text') value = str(v, 4000) || undefined;
    else if (q.type === 'one') value = q.options.includes(v) ? v : undefined;
    else if (q.type === 'many') { const picked = Array.isArray(v) ? q.options.filter((o) => v.includes(o)) : []; value = picked.length ? picked : undefined; }
    else if (q.type === 'scale') value = Number.isInteger(v) && v >= 1 && v <= 5 ? v : undefined;
    else value = typeof v === 'boolean' ? v : undefined;
    if (value === undefined && q.required) throw fail('answers');
    if (value !== undefined) out[q.id] = value;
  }
  return out;
}

const fits = (audience, kind) => audience === 'all' || audience === kind;

// Lietotāja anketas. kind: 'beta' (beta licence), 'paid' (cita licence) vai 'none'.
// pending: jāaizpilda; blocking: liedz sākt jaunu sesiju. Maksas lietotājam anketa vienmēr ir brīvprātīga.
export async function userSurveys(db, user, kind, now) {
  if (kind === 'none') return [];
  const uses = (await db.prepare('SELECT COUNT(*) AS n FROM uses WHERE user_id = ?1').bind(user).first()).n;
  const { results } = await db.prepare('SELECT * FROM surveys WHERE active = 1 ORDER BY family').all();
  const exempt = (await db.prepare('SELECT family FROM exemptions WHERE user_id = ?1 AND (until IS NULL OR until > ?2)').bind(user, now).all()).results.map((r) => r.family);
  const out = [];
  for (const s of results) {
    if (!fits(s.audience, kind)) continue;
    const last = await db.prepare('SELECT at, uses FROM responses WHERE family = ?1 AND user_id = ?2 ORDER BY at DESC LIMIT 1').bind(s.family, user).first();
    const due = last
      ? (s.repeat_days > 0 && now - last.at >= s.repeat_days * DAY) || (s.repeat_uses > 0 && uses - last.uses >= s.repeat_uses)
      : uses >= s.first_uses;
    if (!due) continue;
    const required = kind === 'beta' && !!s.required && !exempt.includes(0) && !exempt.includes(s.family);
    out.push({ id: s.id, family: s.family, version: s.version, title: s.title, questions: JSON.parse(s.questions), required, blocks: !!s.blocks, deadline: s.deadline, blocking: required && !!s.blocks && !(s.deadline && now < s.deadline) });
  }
  return out;
}

export const SURVEY_ACTIONS = {
  // Lietošanas reize (pabeigta sērija vai nodarbība); ar to pašu numuru divreiz neskaita.
  async use({ env, user, body, now }) {
    if (!/^[\w-]{4,64}$/.test(body.eventId || '')) throw fail('request');
    await env.DB.prepare('INSERT OR IGNORE INTO uses (user_id, event, at) VALUES (?1, ?2, ?3)').bind(user.id, body.eventId, now).run();
    return {};
  },

  // Atbildes var pienākt vēlāk (bez interneta aizpildītas); der arī tad, ja anketa pa to laiku mainīta vai izslēgta.
  async answer({ env, user, body, now }) {
    if (!/^[\w-]{8,64}$/.test(body.client || '')) throw fail('request');
    const s = await env.DB.prepare('SELECT * FROM surveys WHERE id = ?1').bind(Number(body.survey)).first();
    if (!s) throw fail('request');
    const answers = cleanAnswers(JSON.parse(s.questions), body.answers);
    const uses = (await env.DB.prepare('SELECT COUNT(*) AS n FROM uses WHERE user_id = ?1').bind(user.id).first()).n;
    await env.DB.prepare('INSERT OR IGNORE INTO responses (client, survey, family, user_id, answers, uses, version, at) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8)')
      .bind(`${user.id}:${body.client}`, s.id, s.family, user.id, JSON.stringify(answers), uses, str(body.version, 20), now).run();
    return {};
  }
};

// Licences stāvoklis vienam vārdam: derīga beta, cita derīga, gaida sākumu, apturēta, atsaukta, beigusies vai nav.
export const STATUS = (col, now) => {
  const at = Math.round(now);
  const over = `(l.until IS NOT NULL AND l.until <= ${at})`;
  const waits = `((l.term = 'fixed' AND l.starts > ${at}) OR (l.term = 'activation' AND l.activated IS NULL))`;
  return `COALESCE((SELECT CASE WHEN l.revoked = 1 THEN 'revoked' WHEN l.paused = 1 THEN 'paused' WHEN ${over} THEN 'expired' WHEN ${waits} THEN 'pending' WHEN l.billing = 'beta' THEN 'beta' ELSE 'other' END
  FROM licences l WHERE l.user_id = ${col} ORDER BY l.revoked, l.paused, ${over}, ${waits}, l.used DESC LIMIT 1), 'none')`;
};

export const SURVEY_OWNER_ACTIONS = {
  // Beta testētāju saraksts: licence, pēdējā aktivitāte, aizpildītās un neaizpildītās anketas.
  async testers({ env, now }) {
    const { results } = await env.DB.prepare(`SELECT u.id, u.email, u.seen, u.blocked, ${STATUS('u.id', now)} AS status,
      (SELECT l.until FROM licences l WHERE l.user_id = u.id AND l.billing = 'beta' ORDER BY l.used DESC LIMIT 1) AS until,
      (SELECT COUNT(*) FROM responses r WHERE r.user_id = u.id) AS answered,
      (SELECT COUNT(*) FROM exemptions e WHERE e.user_id = u.id AND (e.until IS NULL OR e.until > ${Math.round(now)})) AS exempt
      FROM users u WHERE u.beta = 1 ORDER BY u.seen DESC LIMIT 200`).all();
    const testers = [];
    for (const u of results) {
      const kind = u.status === 'beta' ? 'beta' : u.status === 'other' ? 'paid' : 'none';
      testers.push({ ...u, pending: u.blocked ? [] : (await userSurveys(env.DB, u.id, kind, now)).map((s) => s.title) });
    }
    return { testers };
  },

  async surveys({ env }) {
    const { results } = await env.DB.prepare('SELECT s.*, (SELECT COUNT(*) FROM responses r WHERE r.survey = s.id) AS answers FROM surveys s ORDER BY family, version DESC').all();
    return { surveys: results.map((s) => ({ ...s, questions: JSON.parse(s.questions) })) };
  },

  // Bez id: jauna anketa. Ar id: labo versiju; ja tai jau ir atbildes, rodas nākamā versija un vecā paliek.
  // Ar copy: atsevišķas, neaktīvas anketas kopija.
  async saveSurvey({ env, body, now }) {
    const db = env.DB;
    const old = body.id ? await db.prepare('SELECT * FROM surveys WHERE id = ?1').bind(Number(body.id)).first() : null;
    if (body.id && !old) throw fail('request');
    const title = str(body.title, 200);
    if (!title) throw fail('questions');
    const deadline = Number(body.deadline) > 0 ? Math.round(Number(body.deadline)) : null;
    const values = [title, JSON.stringify(cleanQuestions(body.questions)), ['beta', 'paid', 'all'].includes(body.audience) ? body.audience : 'beta',
      body.required ? 1 : 0, body.blocks ? 1 : 0, int(body.first_uses, 10000), int(body.repeat_days, 3660), int(body.repeat_uses, 10000), deadline, body.active ? 1 : 0];
    const answered = old && (await db.prepare('SELECT COUNT(*) AS n FROM responses WHERE survey = ?1').bind(old.id).first()).n > 0;
    if (old && !body.copy && !answered) {
      await db.prepare('UPDATE surveys SET title = ?1, questions = ?2, audience = ?3, required = ?4, blocks = ?5, first_uses = ?6, repeat_days = ?7, repeat_uses = ?8, deadline = ?9, active = ?10 WHERE id = ?11').bind(...values, old.id).run();
      if (body.active) await db.prepare('UPDATE surveys SET active = 0 WHERE family = ?1 AND id <> ?2').bind(old.family, old.id).run();
      return { id: old.id };
    }
    const family = old && !body.copy ? old.family : (await db.prepare('SELECT COALESCE(MAX(family), 0) + 1 AS n FROM surveys').first()).n;
    const version = old && !body.copy ? (await db.prepare('SELECT MAX(version) + 1 AS n FROM surveys WHERE family = ?1').bind(family).first()).n : 1;
    // Aktīva ir ne vairāk kā viena versija.
    if (body.active && !body.copy) await db.prepare('UPDATE surveys SET active = 0 WHERE family = ?1').bind(family).run();
    await db.prepare('INSERT INTO surveys (family, version, title, questions, audience, required, blocks, first_uses, repeat_days, repeat_uses, deadline, active, created) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?12, ?13)')
      .bind(family, version, ...values.slice(0, 9), body.copy ? 0 : values[9], now).run();
    return { id: (await db.prepare('SELECT id FROM surveys WHERE family = ?1 AND version = ?2').bind(family, version).first()).id };
  },

  async exempt({ env, body }) {
    const family = int(body.family, 1e9);
    if (body.value === false) await env.DB.prepare('DELETE FROM exemptions WHERE user_id = ?1 AND family = ?2').bind(String(body.id), family).run();
    else await env.DB.prepare('INSERT OR REPLACE INTO exemptions (user_id, family, until) VALUES (?1, ?2, ?3)').bind(String(body.id), family, Number(body.until) > 0 ? Number(body.until) : null).run();
    return {};
  },

  // Atbildes ar filtriem; CSV veido panelis. Nodarbību dalībnieku datu šeit nav.
  async responses({ env, body, now }) {
    await purge(env.DB, now);
    const { results } = await env.DB.prepare(
      `SELECT r.id, r.at, r.version AS app, r.answers, s.family, s.version, s.title, s.questions, u.email, ${STATUS('r.user_id', now)} AS status FROM responses r JOIN surveys s ON s.id = r.survey LEFT JOIN users u ON u.id = r.user_id
       WHERE (?1 = 0 OR r.family = ?1) AND r.at >= ?2 AND r.at <= ?3 ORDER BY r.at DESC LIMIT 2000`
    ).bind(int(body.family, 1e9), int(body.from, 1e15), int(body.to, 1e15) || 1e15).all();
    return { responses: results.map((r) => ({ ...r, answers: JSON.parse(r.answers), questions: JSON.parse(r.questions) })) };
  },

  // Dzēš vienu lietotāju, vienu atbildi vai vecākas par norādīto dienu skaitu.
  async removeResponses({ env, body, now }) {
    if (body.id) await env.DB.prepare('DELETE FROM responses WHERE id = ?1').bind(Number(body.id)).run();
    else if (body.user) await env.DB.prepare('DELETE FROM responses WHERE user_id = ?1').bind(String(body.user)).run();
    else if (int(body.olderDays, 3660)) await env.DB.prepare('DELETE FROM responses WHERE at < ?1').bind(now - int(body.olderDays, 3660) * DAY).run();
    else throw fail('request');
    return {};
  },

  // Glabāšanas termiņš dienās; 0: līdz dzēš ar roku.
  async retention({ env, body }) {
    if (body.days !== undefined) await env.DB.prepare("INSERT OR REPLACE INTO settings (key, value) VALUES ('retention', ?1)").bind(String(int(body.days, 3660))).run();
    return { days: Number((await env.DB.prepare("SELECT value FROM settings WHERE key = 'retention'").first())?.value || 0) };
  }
};

// Termiņu izpilda, kad īpašnieks vai lietotājs nāk klāt (atsevišķa pulksteņa nav).
export async function purge(db, now) {
  const days = Number((await db.prepare("SELECT value FROM settings WHERE key = 'retention'").first())?.value || 0);
  if (days) await db.prepare('DELETE FROM responses WHERE at < ?1').bind(now - days * DAY).run();
}
