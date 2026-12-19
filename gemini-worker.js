/* CleanCheck close-up check. Runs on Cloudflare Workers.
   The phone checks every photo itself first. When there is internet and the camper agrees, it also sends the photo here,
   and this asks Google Gemini to find the smaller items. The API key stays in a Cloudflare secret called GEMINI_KEY, never in this file.
   This Worker does not store photos. */
const SITES = ['https://ahmedalnidawi.github.io', 'http://localhost:8000'];
const MODELS = ['gemini-3.5-flash-lite', 'gemini-4-hydrogen', 'gemini-3.8-flash', 'gemini-3.6-flash']; // the fastest first
const EFFORT = ['minimal', 'low', '']; // finding things does not need long thinking. Some models only accept some of these
const TEST = 'https://raw.githubusercontent.com/AhmedAlNidawi/liwa-camp-checkout/main/test-photo.jpg';
const TYPES = ['bottle', 'can', 'cup', 'film', 'paper', 'cig', 'cap', 'glass', 'box', 'cutlery', 'metal', 'wood', 'cloth', 'food', 'other'];
const ASK = `You check campsites for litter. Find every separate piece of litter in this photo, including small, partly buried and half hidden pieces.
Rules:
- One box per piece. Draw it tight around that piece only. Never draw one box around a group.
- In a pile, box every piece you can tell apart, up to 80. Start with the clearest.
- Do not box sand, stones, shells, plants, animals, people, tents, vehicles or camping gear that is in use.
- If there is no litter, return an empty list.
Give each piece: box_2d as [ymin, xmin, ymax, xmax] from 0 to 1000, label as 1 to 3 simple English words, and type.
Types: bottle, can, cup, film (bags and wrappers), paper, cig (cigarette ends), cap, glass, box (containers), cutlery, metal, wood, cloth, food, other.`;
const SCHEMA = { type: 'ARRAY', items: { type: 'OBJECT', required: ['box_2d', 'label', 'type'], properties: { box_2d: { type: 'ARRAY', items: { type: 'INTEGER' } }, label: { type: 'STRING' }, type: { type: 'STRING', enum: TYPES } } } };

const reply = (body, status, origin) => new Response(JSON.stringify(body), { status, headers: {
  'content-type': 'application/json', 'access-control-allow-origin': SITES.includes(origin) ? origin : SITES[0],
  'access-control-allow-methods': 'POST, GET, OPTIONS', 'access-control-allow-headers': 'content-type', 'vary': 'origin' } });

async function ask(key, model, data, effort, ms) {
  const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
    method: 'POST', headers: { 'content-type': 'application/json', 'x-goog-api-key': key }, signal: AbortSignal.timeout(ms),
    body: JSON.stringify({
      contents: [{ role: 'user', parts: [{ inlineData: { mimeType: 'image/jpeg', data } }, { text: ASK }] }],
      generationConfig: { responseMimeType: 'application/json', responseSchema: SCHEMA, maxOutputTokens: 9000, ...(effort ? { thinkingConfig: { thinkingLevel: effort } } : {}) } }) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw Object.assign(Error(`${model}: ${r.status} ${(j.error && j.error.message || '').slice(0, 160)}`), { status: r.status });
  const text = ((j.candidates || [])[0]?.content?.parts || []).filter(p => p.text && !p.thought).map(p => p.text).join('');
  return clean(text);
}
// keep only boxes that make sense. If the answer was cut off, keep the pieces that arrived whole
function clean(text) {
  let list; try { list = JSON.parse(text) } catch { const at = text.lastIndexOf('}'); if (at < 0) throw Error('no answer'); list = JSON.parse(text.slice(text.indexOf('['), at + 1) + ']') }
  if (!Array.isArray(list)) throw Error('not a list');
  return list.map(x => { const [y0, x0, y1, x1] = (x.box_2d || []).map(v => Math.min(1000, Math.max(0, +v)) / 1000);
    return { b: [x0, y0, x1 - x0, y1 - y0], label: String(x.label || 'litter').slice(0, 28), k: TYPES.includes(x.type) ? x.type : 'other' } })
    .filter(x => x.b.every(Number.isFinite) && x.b[2] > .003 && x.b[3] > .003 && x.b[2] * x.b[3] < .7).slice(0, 80);
}
async function tryModel(env, model, data, ms) {
  const t = Date.now(); let last;
  for (const effort of EFFORT) try { const items = await ask(env.GEMINI_KEY, model, data, effort, Math.max(1000, ms - (Date.now() - t))); return { items, model, effort, ms: Date.now() - t } }
    catch (e) { last = e; if (e.status !== 400) break } // 400: this model does not accept that setting, try the next one
  throw Error(last.name === 'TimeoutError' ? `${model}: no answer in ${ms / 1000} seconds` : last.message);
}
// ask the fastest model first. If it is slow or busy, ask the next one as well and use whichever answers first
function check(env, data) {
  if (!env.GEMINI_KEY) return Promise.reject(Error('The GEMINI_KEY secret is missing'));
  return new Promise((yes, no) => { const went = []; let next = 0, done = false, timer;
    const go = () => { clearTimeout(timer); if (done || next >= MODELS.length) return; const m = MODELS[next++];
      tryModel(env, m, data, 20000).then(r => { done = true; clearTimeout(timer); yes(r) }, e => { went.push(e.message); if (went.length === MODELS.length) no(Error(went.join(' | '))); else go() });
      timer = setTimeout(go, 8000) };
    go() });
}
const b64 = buf => { const u = new Uint8Array(buf); let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode(...u.subarray(i, i + 32768)); return btoa(s) };
const seen = new Map(); // a light limit for each visitor, so one person cannot use up the free quota
function tooMany(ip) { const now = Date.now(), l = (seen.get(ip) || []).filter(t => now - t < 60000); l.push(now); seen.set(ip, l); if (seen.size > 5000) seen.clear(); return l.length > 30 }
let lastTest = null;

export default {
  async fetch(req, env) {
    const origin = req.headers.get('origin') || '', url = new URL(req.url);
    if (req.method === 'OPTIONS') return reply({}, 200, origin);
    try {
      if (req.method === 'GET') { // open the address to see if it works. ?test=1 checks the bottle photo in our repository
        if (!url.searchParams.has('test')) return reply({ ok: true, say: 'CleanCheck close-up check is on', key: !!env.GEMINI_KEY }, 200, origin);
        if (!lastTest || Date.now() - lastTest.at > 30000) { const p = await fetch(TEST, { signal: AbortSignal.timeout(6000) }); if (!p.ok) throw Error('photo ' + p.status); const d = b64(await p.arrayBuffer());
          const all = await Promise.all(MODELS.map(m => tryModel(env, m, d, 15000).catch(e => ({ model: m, error: e.message })))); lastTest = { at: Date.now(), all } }
        return reply(lastTest, 200, origin);
      }
      if (req.method !== 'POST' || !SITES.includes(origin)) return reply({ error: 'not allowed' }, 403, origin);
      if (tooMany(req.headers.get('cf-connecting-ip') || '')) return reply({ error: 'slow down' }, 429, origin);
      const { image } = await req.json();
      if (typeof image !== 'string' || image.length > 4e6 || !/^[A-Za-z0-9+/=]+$/.test(image)) return reply({ error: 'bad photo' }, 400, origin);
      const { items, model, ms } = await check(env, image);
      return reply({ items, model, ms }, 200, origin);
    } catch (e) { const t = url.searchParams.has('test'); return reply({ error: t ? String(e.message) : 'busy' }, t ? 200 : 502, origin) }
  }
};
