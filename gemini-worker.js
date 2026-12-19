const SITES = ['https://ahmedalnidawi.github.io', 'http://localhost:8000'];
const MODELS = [
  'gemini-3.5-flash-lite',
  'gemini-3.1-flash-lite',
  'gemini-4-hydrogen',
  'gemini-3.8-flash',
  'gemini-3-flash-preview',
];
const EFFORT = ['minimal', 'low', ''];
const TEST = 'https://raw.githubusercontent.com/AhmedAlNidawi/liwa-camp-checkout/main/test-photo.jpg';
const TYPES = [
  'bottle',
  'can',
  'cup',
  'film',
  'paper',
  'cig',
  'cap',
  'glass',
  'box',
  'cutlery',
  'metal',
  'wood',
  'cloth',
  'food',
  'other',
];
const ASK = `You check campsites for litter. Find every separate piece of litter in this photo, including small, partly buried and half hidden pieces.
Rules:
- One box per piece. Draw it tight around that piece only. Never draw one box around a group.
- In a pile, box every piece you can tell apart, up to 80. Start with the clearest.
- Do not box sand, stones, shells, plants, animals, people, tents, vehicles or camping gear that is in use.
- If there is no litter, return an empty list.
Give each piece: box_2d as [ymin, xmin, ymax, xmax] from 0 to 1000, label as 1 to 3 simple English words, and type.
Types: bottle, can, cup, film (bags and wrappers), paper, cig (cigarette ends), cap, glass, box (containers), cutlery, metal, wood, cloth, food, other.`;
const SCHEMA = {
  type: 'ARRAY',
  items: {
    type: 'OBJECT',
    required: ['box_2d', 'label', 'type'],
    properties: {
      box_2d: { type: 'ARRAY', items: { type: 'INTEGER' } },
      label: { type: 'STRING' },
      type: { type: 'STRING', enum: TYPES },
    },
  },
};

const ASK2 =
  `Photo 1 shows a campsite before cleaning. Photo 2 was taken afterwards, and the litter may have been picked up.
Find the litter in photo 2 only, using the rules below. Also answer:
- same_place: compare the ground, stones, plants, tracks and objects that stay. "yes" if photo 2 shows the same place, "no" only if it is clearly somewhere else, "unsure" if you cannot tell.
- screen: true only if photo 2 is clearly a photo of a screen or a printed picture.

` + ASK;
const SCHEMA2 = {
  type: 'OBJECT',
  required: ['same_place', 'screen', 'items'],
  properties: {
    same_place: { type: 'STRING', enum: ['yes', 'no', 'unsure'] },
    screen: { type: 'BOOLEAN' },
    items: SCHEMA,
  },
};

const reply = (body, status, origin) =>
  new Response(JSON.stringify(body), {
    status,
    headers: {
      'content-type': 'application/json',
      'access-control-allow-origin': SITES.includes(origin) ? origin : SITES[0],
      'access-control-allow-methods': 'POST, GET, OPTIONS',
      'access-control-allow-headers': 'content-type',
      vary: 'origin',
    },
  });

async function ask(key, model, data, effort, ms, before) {
  const photo = (d) => ({ inlineData: { mimeType: 'image/jpeg', data: d } });
  const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-goog-api-key': key },
    signal: AbortSignal.timeout(ms),
    body: JSON.stringify({
      contents: [
        {
          role: 'user',
          parts: before
            ? [{ text: 'Photo 1:' }, photo(before), { text: 'Photo 2:' }, photo(data), { text: ASK2 }]
            : [photo(data), { text: ASK }],
        },
      ],
      generationConfig: {
        responseMimeType: 'application/json',
        responseSchema: before ? SCHEMA2 : SCHEMA,
        maxOutputTokens: 9000,
        ...(effort ? { thinkingConfig: { thinkingLevel: effort } } : {}),
      },
    }),
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok)
    throw Object.assign(Error(`${model}: ${r.status} ${((j.error && j.error.message) || '').slice(0, 160)}`), {
      status: r.status,
    });
  const text = ((j.candidates || [])[0]?.content?.parts || [])
    .filter((p) => p.text && !p.thought)
    .map((p) => p.text)
    .join('');
  if (!before) return { items: clean(text) };
  const o = JSON.parse(text);
  return {
    items: clean(JSON.stringify(o.items || [])),
    same_place: ['yes', 'no'].includes(o.same_place) ? o.same_place : 'unsure',
    screen: o.screen === true,
  };
}

function clean(text) {
  let list;
  try {
    list = JSON.parse(text);
  } catch {
    const at = text.lastIndexOf('}');
    if (at < 0) throw Error('no answer');
    list = JSON.parse(text.slice(text.indexOf('['), at + 1) + ']');
  }
  if (!Array.isArray(list)) throw Error('not a list');
  return list
    .map((x) => {
      const [y0, x0, y1, x1] = (x.box_2d || []).map((v) => Math.min(1000, Math.max(0, +v)) / 1000);
      return {
        b: [x0, y0, x1 - x0, y1 - y0],
        label: String(x.label || 'litter').slice(0, 28),
        k: TYPES.includes(x.type) ? x.type : 'other',
      };
    })
    .filter((x) => x.b.every(Number.isFinite) && x.b[2] > 0.003 && x.b[3] > 0.003 && x.b[2] * x.b[3] < 0.7)
    .slice(0, 80);
}
async function tryModel(env, model, data, ms, before) {
  const t = Date.now();
  let last;
  for (const effort of EFFORT)
    try {
      const got = await ask(env.GEMINI_KEY, model, data, effort, Math.max(1000, ms - (Date.now() - t)), before);
      return { ...got, model, effort, ms: Date.now() - t };
    } catch (e) {
      last = e;
      if (e.status !== 400 || /location is not supported/i.test(e.message)) break;
    }
  throw Error(last.name === 'TimeoutError' ? `${model}: no answer in ${ms / 1000} seconds` : last.message);
}

function check(env, data, before) {
  if (!env.GEMINI_KEY) return Promise.reject(Error('The GEMINI_KEY secret is missing'));
  const order = Math.random() < 0.5 ? MODELS : [MODELS[1], MODELS[0], ...MODELS.slice(2)];
  return new Promise((yes, no) => {
    const went = [];
    let next = 0,
      done = false,
      timer;
    const go = () => {
      clearTimeout(timer);
      if (done || next >= order.length) return;
      const m = order[next++];
      tryModel(env, m, data, 20000, before).then(
        (r) => {
          done = true;
          clearTimeout(timer);
          yes(r);
        },
        (e) => {
          went.push(e.message);
          if (/location is not supported/i.test(e.message)) {
            done = true;
            clearTimeout(timer);
            no(Error('region'));
          } else if (went.length === MODELS.length) no(Error(went.join(' | ')));
          else go();
        },
      );
      timer = setTimeout(go, 6000);
    };
    go();
  });
}
const b64 = (buf) => {
  const u = new Uint8Array(buf);
  let s = '';
  for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode(...u.subarray(i, i + 32768));
  return btoa(s);
};

async function sign(env, d) {
  const enc = new TextEncoder(),
    key = await crypto.subtle.importKey(
      'raw',
      enc.encode('cleancheck-pass:' + env.GEMINI_KEY),
      { name: 'HMAC', hash: 'SHA-256' },
      false,
      ['sign'],
    );
  const mac = new Uint8Array(await crypto.subtle.sign('HMAC', key, enc.encode([d.id, d.n, d.same, d.at].join('|'))));
  return btoa(String.fromCharCode(...mac.slice(0, 18)))
    .replace(/\+/g, '-')
    .replace(/\//g, '_');
}
const seen = new Map();
function tooMany(ip) {
  const now = Date.now(),
    l = (seen.get(ip) || []).filter((t) => now - t < 60000);
  l.push(now);
  seen.set(ip, l);
  if (seen.size > 5000) seen.clear();
  return l.length > 30;
}
let lastTest = null;

export default {
  async fetch(req, env) {
    const origin = req.headers.get('origin') || '',
      url = new URL(req.url);
    if (req.method === 'OPTIONS') return reply({}, 200, origin);
    try {
      if (req.method === 'GET') {
        if (!url.searchParams.has('test'))
          return reply(
            { ok: true, say: 'CleanCheck close-up check is on', key: !!env.GEMINI_KEY, from: req.cf && req.cf.colo },
            200,
            origin,
          );
        if (!lastTest || Date.now() - lastTest.at > 30000) {
          const p = await fetch(TEST, { signal: AbortSignal.timeout(6000) });
          if (!p.ok) throw Error('photo ' + p.status);
          const d = b64(await p.arrayBuffer());
          const all = await Promise.all(
            MODELS.map((m) => tryModel(env, m, d, 15000).catch((e) => ({ model: m, error: e.message }))),
          );
          lastTest = { at: Date.now(), all };
        }
        return reply(lastTest, 200, origin);
      }
      if (req.method !== 'POST' || !SITES.includes(origin)) return reply({ error: 'not allowed' }, 403, origin);
      if (tooMany(req.headers.get('cf-connecting-ip') || '')) return reply({ error: 'slow down' }, 429, origin);
      const { image, before, id, verify } = await req.json();
      if (verify)
        return reply(
          {
            valid:
              typeof verify.seal === 'string' &&
              verify.seal ===
                (await sign(env, { id: String(verify.id), n: +verify.n, same: String(verify.same), at: +verify.at })),
          },
          200,
          origin,
        );
      if (typeof image !== 'string' || image.length > 4e6 || !/^[A-Za-z0-9+/=]+$/.test(image))
        return reply({ error: 'bad photo' }, 400, origin);
      if (
        before !== undefined &&
        (typeof before !== 'string' || before.length > 4e6 || !/^[A-Za-z0-9+/=]+$/.test(before))
      )
        return reply({ error: 'bad photo' }, 400, origin);
      const { effort, ...got } = await check(env, image, before);
      if (before && /^[a-z0-9]{6}$/.test(id)) {
        got.at = Math.round(Date.now() / 60000);
        got.seal = await sign(env, { id, n: got.items.length, same: got.same_place, at: got.at });
      }
      return reply(got, 200, origin);
    } catch (e) {
      const t = url.searchParams.has('test');
      return reply({ error: t ? String(e.message) : 'busy' }, t ? 200 : 502, origin);
    }
  },
};
