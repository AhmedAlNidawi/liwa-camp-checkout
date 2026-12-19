const ORT = new URL('./', self.location.href).href;
const MODELS = [
  {
    file: 'litter-model-ours.onnx',
    bytes: 6440341,
    size: 640,
    min: 0.32,
    more: 0.2,
    types: ['bottle', 'can', 'cup', 'film', 'paper', 'cig', 'glass', 'other'],
  },

  {
    file: 'litter-model-beach.onnx',
    bytes: 5379362,
    size: 640,
    min: 0.75,
    more: 0.75,
    types: [
      'film',
      'bottle',
      'cap',
      'cup',
      'other',
      'other',
      'other',
      'film',
      'film',
      'other',
      'bit',
      'bit',
      'other',
      'other',
    ],
  },

  {
    file: 'litter-model-bottles.onnx',
    bytes: 5048760,
    size: 640,
    min: 0.4,
    more: 0.25,
    types: { 39: 'bottle', 40: 'cup', 41: 'cup' },
  },
];

const OVERLAP = 0.55,
  INSIDE = 0.8;
let sessions = null;

async function get(name, tick) {
  let store = null;
  try {
    store = await caches.open('cleancheck-models-3');
    caches.delete('cleancheck-models-2');
  } catch {}
  const hit = store && (await store.match(name));
  if (hit) {
    const b = await hit.arrayBuffer();
    tick(b.byteLength);
    return b;
  }
  const r = await fetch(name);
  if (!r.ok) throw Error(name + ' ' + r.status);
  let buf;
  if (r.body) {
    const rd = r.body.getReader(),
      parts = [];
    let n = 0;
    for (;;) {
      const { done, value } = await rd.read();
      if (done) break;
      parts.push(value);
      n += value.length;
      tick(value.length);
    }
    buf = new Uint8Array(n);
    let at = 0;
    for (const p of parts) {
      buf.set(p, at);
      at += p.length;
    }
    buf = buf.buffer;
  } else {
    buf = await r.arrayBuffer();
    tick(buf.byteLength);
  }
  if (store) store.put(name, new Response(buf.slice(0))).catch(() => {});
  return buf;
}
async function load() {
  if (sessions) return;
  if (!self.ort) importScripts(ORT + 'ort.wasm.min.js');
  ort.env.wasm.wasmPaths = { mjs: ORT + 'ort-wasm.js', wasm: ORT + 'ort-wasm.wasm' };
  ort.env.wasm.numThreads = 1;
  const total = MODELS.reduce((s, m) => s + m.bytes, 0);
  let got = 0,
    last = 0;
  const out = [];
  for (const m of MODELS) {
    const buf = await get(m.file, (n) => {
      got += n;
      const p = Math.min(1, got / total);
      if (p - last > 0.01 || p === 1) {
        last = p;
        postMessage({ type: 'progress', p });
      }
    });
    out.push(await ort.InferenceSession.create(buf, { executionProviders: ['wasm'], graphOptimizationLevel: 'all' }));
  }
  sessions = out;
}
const iou = (a, b) => {
  const w = Math.max(0, Math.min(a[0] + a[2], b[0] + b[2]) - Math.max(a[0], b[0])),
    h = Math.max(0, Math.min(a[1] + a[3], b[1] + b[3]) - Math.max(a[1], b[1]));
  const i = w * h;
  return i / (a[2] * a[3] + b[2] * b[3] - i + 1e-9);
};
const inside = (a, b) => {
  const w = Math.max(0, Math.min(a[0] + a[2], b[0] + b[2]) - Math.max(a[0], b[0])),
    h = Math.max(0, Math.min(a[1] + a[3], b[1] + b[3]) - Math.max(a[1], b[1]));
  return (w * h) / (Math.min(a[2] * a[3], b[2] * b[3]) + 1e-9);
};
function nms(l) {
  l.sort((a, b) => b.c - a.c);
  const keep = [];
  for (const x of l) if (!keep.some((k) => iou(k.b, x.b) > OVERLAP || inside(k.b, x.b) > INSIDE)) keep.push(x);
  return keep;
}
async function one(m, s, px) {
  const n = m.size,
    res = await s.run({ [s.inputNames[0]]: new ort.Tensor('float32', px, [1, 3, n, n]) });
  const o = res[s.outputNames[0]],
    [, rows, N] = o.dims,
    v = o.data,
    l = [];
  for (let j = 0; j < N; j++) {
    let no = 1,
      best = 0,
      t = 0;
    for (let r = 4; r < rows; r++) {
      if (!m.types[r - 4]) continue;
      const q = v[r * N + j];
      no *= 1 - q;
      if (q > best) {
        best = q;
        t = r - 4;
      }
    }
    const c = 1 - no;
    if (c < m.more || !m.types[t]) continue;
    const w = v[2 * N + j] / n,
      h = v[3 * N + j] / n;
    if (w * h > 0.65) continue;
    l.push({ k: m.types[t], c, sure: c >= m.min, b: [v[j] / n - w / 2, v[N + j] / n - h / 2, w, h] });
  }
  return nms(l);
}
onmessage = async (e) => {
  const q = e.data;
  try {
    if (q.type === 'load') {
      await load();
      postMessage({ type: 'ready' });
      return;
    }
    await load();
    const t0 = performance.now(),
      all = [];
    for (let i = 0; i < MODELS.length; i++) all.push(...(await one(MODELS[i], sessions[i], q.px[MODELS[i].size])));

    const sure = nms(all.filter((x) => x.sure)),
      best = sure.length ? sure[0].c : 0,
      clear = sure.filter((x) => x.c >= best * 0.45);
    postMessage({
      type: 'done',
      id: q.id,
      dets: clear.length < 2 ? clear : nms(all),
      ms: Math.round(performance.now() - t0),
    });
  } catch (err) {
    sessions = null;
    postMessage({ type: 'error', id: q.id, message: String((err && err.message) || err) });
  }
};
