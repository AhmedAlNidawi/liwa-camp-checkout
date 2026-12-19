const CLOSER = 'https://withered-art-49f7.nidawi-a15.workers.dev/',
  SITE = 'TM-A-014',
  SEE = 0.5;
const $ = (q) => document.querySelector(q),
  esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const mem = {
  get(k, d) {
    try {
      return JSON.parse(localStorage.getItem('cc5_' + k)) ?? d;
    } catch {
      return d;
    }
  },
  set(k, v) {
    try {
      localStorage.setItem('cc5_' + k, JSON.stringify(v));
    } catch {}
  },
};
let L = mem.get('lang', (navigator.language || '').startsWith('ar') ? 'ar' : 'en');
const t = (k, v = {}) => String(T[L][k]).replace(/\{(\w)\}/g, (_, x) => v[x]),
  kind = (k) => T[L].k[k] || T[L].k.other;
const I = {
  cam: '<path d="M4 8h3l2-3h6l2 3h3a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z"/><circle cx="12" cy="13.5" r="3.7"/>',
  x: '<path d="M6 6l12 12M18 6L6 18"/>',
  img: '<rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="8.5" cy="9.5" r="1.6"/><path d="M4 18l5.5-5 3.500 3 3-2.500 4.500 4"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5.500M12 7.600v.1"/>',
  ok: '<path d="M5 12.500l4.500 4.500L19 7.500"/>',
  share: '<path d="M12 15V4M8 7.500L12 3.500l4 4M5 12v7h14v-7"/>',
  back: '<path d="M14.500 5.500L8 12l6.500 6.500"/>',
};
const ic = (n) =>
  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"${n === 'back' && L === 'ar' ? ' style="transform:scaleX(-1)"' : ''}>${I[n]}</svg>`;
const logo = `<svg viewBox="0 0 26 26" aria-hidden="true"><path d="M13 3L2.500 22h21z" fill="var(--sun)"/><path d="M8.600 15.600l3.400 3.400 6-6.600" fill="none" stroke="#1d1a38" stroke-width="2.700" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

const S = {
  scr: '',
  st: 'idle',
  base: null,
  dets: [],
  after: null,
  left: null,
  not: 0,
  id: '',
  sel: -1,
  how: '',
  sample: false,
};
const alive = () => S.dets.filter((d) => !d.no),
  togo = () => alive().filter((d) => !d.got).length;

let W = null,
  ready = false,
  loadP = 0,
  job = null,
  nid = 0;
function worker() {
  if (W) return W;
  W = new Worker('litter-worker.js');
  W.onmessage = ({ data: m }) => {
    if (m.type === 'progress') {
      loadP = m.p;
      if ($('#say')) say();
    } else if (m.type === 'ready') {
      ready = true;
      say();
    } else if (m.type === 'done' && job && m.id === job.id) {
      ready = true;
      const j = job;
      job = null;
      j.yes(m);
    } else if (m.type === 'error') {
      const j = job;
      job = null;
      stopW();
      j && j.no(Error(m.message));
    }
  };
  W.onerror = () => {
    const j = job;
    job = null;
    stopW();
    j && j.no(Error('worker'));
  };
  return W;
}
function stopW() {
  try {
    W && W.terminate();
  } catch {}
  W = null;
  ready = false;
  loadP = 0;
}
function say() {
  const e = $('#say');
  if (e) e.textContent = ready ? t('look') : loadP ? t('waitN', { p: Math.round(loadP * 100) }) : t('wait0');
}
function prep(src, w, h, n = 640) {
  const c = document.createElement('canvas');
  c.width = c.height = n;
  const x = c.getContext('2d', { willReadFrequently: true }),
    r = Math.min(n / w, n / h),
    nw = Math.round(w * r),
    nh = Math.round(h * r),
    ox = Math.floor((n - nw) / 2),
    oy = Math.floor((n - nh) / 2);
  x.fillStyle = 'rgb(114,114,114)';
  x.fillRect(0, 0, n, n);
  x.imageSmoothingQuality = 'high';
  x.drawImage(src, ox, oy, nw, nh);
  const p = x.getImageData(0, 0, n, n).data,
    m = n * n,
    o = new Float32Array(3 * m);
  for (let i = 0; i < m; i++) {
    o[i] = p[4 * i] / 255;
    o[m + i] = p[4 * i + 1] / 255;
    o[2 * m + i] = p[4 * i + 2] / 255;
  }
  return {
    o,
    back: (b) => {
      const X = (b[0] * n - ox) / nw,
        Y = (b[1] * n - oy) / nh,
        x0 = Math.max(0, X),
        y0 = Math.max(0, Y);
      return [x0, y0, Math.min(1, X + (b[2] * n) / nw) - x0, Math.min(1, Y + (b[3] * n) / nh) - y0];
    },
  };
}
async function phoneCheck(cv) {
  const { o, back } = prep(cv, cv.width, cv.height),
    m = await new Promise((yes, no) => {
      job = { id: ++nid, yes, no };
      worker().postMessage({ type: 'run', id: nid, px: { 640: o } });
    });
  return m.dets.map((d) => ({ k: d.k, c: d.c, b: back(d.b) })).filter((d) => d.b[2] > 0.004 && d.b[3] > 0.004);
}
const jpg = (cv, x, y, w, h, max) => {
  const r = Math.min(1.6, max / Math.max(w, h)),
    c = document.createElement('canvas');
  c.width = w * r;
  c.height = h * r;
  const g = c.getContext('2d');
  g.imageSmoothingQuality = 'high';
  g.drawImage(cv, x, y, w, h, 0, 0, c.width, c.height);
  return c.toDataURL('image/jpeg', 0.85).split(',')[1];
};
async function online(body, tries = 3) {
  for (let n = 1; ; n++) {
    let res;
    try {
      res = await fetch(CLOSER, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(body),
        signal: AbortSignal.timeout ? AbortSignal.timeout(34000) : undefined,
      });
    } catch (e) {
      if (n >= tries) throw e;
    }
    if (res && res.ok) {
      const j = await res.json();
      if (Array.isArray(j.items)) return j;
    }
    if (n >= tries || (res && res.status === 400)) throw Error('closer ' + (res && res.status));
    await new Promise((y) => setTimeout(y, 900 * n));
  }
}
const read = (j) => j.items.map((d) => ({ k: d.k, c: null, b: d.b, label: d.label }));
async function askGemini(cv, x = 0, y = 0, w = cv.width, h = cv.height) {
  return read(await online({ image: jpg(cv, x, y, w, h, 1280) }));
}

async function quarters(cv, have) {
  const W = cv.width,
    H = cv.height,
    w = Math.round(W * 0.58),
    h = Math.round(H * 0.58),
    e = 0.012;
  const parts = await Promise.allSettled(
    [
      [0, 0],
      [W - w, 0],
      [0, H - h],
      [W - w, H - h],
    ].map(async ([x, y]) =>
      (await askGemini(cv, x, y, w, h))
        .filter((d) => {
          const [a, b, c, f] = d.b;
          return !((x && a < e) || (y && b < e) || (!x && a + c > 1 - e) || (!y && b + f > 1 - e));
        })
        .map((d) => ({ ...d, b: [(x + d.b[0] * w) / W, (y + d.b[1] * h) / H, (d.b[2] * w) / W, (d.b[3] * h) / H] })),
    ),
  );
  const out = [...have];
  for (const p of parts)
    if (p.status === 'fulfilled') for (const d of p.value) if (!out.some((o) => same(o.b, d.b))) out.push(d);
  return out;
}
const share = (a, b) => {
  const w = Math.max(0, Math.min(a[0] + a[2], b[0] + b[2]) - Math.max(a[0], b[0])),
    h = Math.max(0, Math.min(a[1] + a[3], b[1] + b[3]) - Math.max(a[1], b[1])),
    i = w * h;
  return { iou: i / (a[2] * a[3] + b[2] * b[3] - i + 1e-9), ins: i / (Math.min(a[2] * a[3], b[2] * b[3]) + 1e-9) };
};

const same = (a, b) => {
  const s = share(a, b),
    A = a[2] * a[3],
    B = b[2] * b[3];
  return s.iou > 0.3 || (s.ins > 0.7 && Math.min(A, B) / Math.max(A, B) > 0.3);
};

const merge = (g, p, after) => [
  ...g,
  ...p.filter((d) => (!after || d.c >= SEE) && !g.some((x) => same(x.b, d.b) || share(x.b, d.b).ins > 0.8)),
];
const byPlace = (l) => l.sort((a, b) => a.b[1] + a.b[3] / 2 - (b.b[1] + b.b[3] / 2));

async function toCanvas(src, max = 1600) {
  let w = src.videoWidth || src.naturalWidth || src.width,
    h = src.videoHeight || src.naturalHeight || src.height;
  const r = Math.min(1, max / Math.max(w, h)),
    c = document.createElement('canvas');
  c.width = Math.round(w * r);
  c.height = Math.round(h * r);
  const x = c.getContext('2d');
  x.imageSmoothingQuality = 'high';
  x.drawImage(src, 0, 0, c.width, c.height);
  c.url = c.toDataURL('image/jpeg', 0.86);
  return c;
}
const loadImg = (u) =>
  new Promise((y, n) => {
    const i = new Image();
    i.onload = () => y(i);
    i.onerror = n;
    i.src = u;
  });
async function fromFile(f) {
  const u = URL.createObjectURL(f);
  try {
    return await toCanvas(await loadImg(u));
  } finally {
    URL.revokeObjectURL(u);
  }
}
function crop(cv, b, n = 108) {
  const c = document.createElement('canvas');
  c.width = c.height = n;
  const s = Math.max(b[2] * cv.width, b[3] * cv.height, 24) * 1.25,
    x = (b[0] + b[2] / 2) * cv.width - s / 2,
    y = (b[1] + b[3] / 2) * cv.height - s / 2;
  c.getContext('2d').drawImage(cv, x, y, s, s, 0, 0, n, n);
  return c;
}

const sky = (
  i,
) => `<svg class="sky" viewBox="0 0 400 820" preserveAspectRatio="${i === 1 ? 'none' : 'xMidYMax slice'}" aria-hidden="true"><defs>
<linearGradient id="sn${i}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1d1a38"/><stop offset=".42" stop-color="#553768"/><stop offset=".68" stop-color="#c25a5f"/><stop offset=".8" stop-color="#f08a5a"/></linearGradient>
<linearGradient id="sd${i}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2d63a8"/><stop offset=".45" stop-color="#6aa9d8"/><stop offset=".8" stop-color="#ffe2a8"/></linearGradient></defs>
<rect width="400" height="820" fill="url(#sn${i})"/><rect class="d" width="400" height="820" fill="url(#sd${i})"/>
<g class="n" fill="#fff"><circle cx="52" cy="104" r="1.600"/><circle cx="120" cy="62" r="1.200"/><circle cx="208" cy="126" r="1.500"/><circle cx="300" cy="80" r="1.800"/><circle cx="352" cy="170" r="1.200"/><circle cx="78" cy="214" r="1.200"/><circle cx="262" cy="222" r="1.300"/><circle cx="160" cy="190" r="1"/><circle cx="330" cy="268" r="1"/></g>
<g class="sun"><circle cx="292" cy="436" r="78" fill="#ffd666" opacity=".25"/><circle cx="292" cy="436" r="50" fill="#ffd257"/></g>
<path d="M0 596C70 560 120 520 190 520c64 0 92 46 210 22v278H0z" fill="#b5654f"/><path class="d" d="M0 596C70 560 120 520 190 520c64 0 92 46 210 22v278H0z" fill="#dd9d5c"/>
<path d="M190 520c-30 34-20 62-74 92 60-8 130-34 284-30v-40c-118 24-146-22-210-22z" fill="#8d4a4d"/><path class="d" d="M190 520c-30 34-20 62-74 92 60-8 130-34 284-30v-40c-118 24-146-22-210-22z" fill="#c67f45"/>
<path d="M0 668c96-44 190-14 262-34 58-16 96-30 138-24v210H0z" fill="#7a3f49"/><path class="d" d="M0 668c96-44 190-14 262-34 58-16 96-30 138-24v210H0z" fill="#efb873"/>
${CAMP}</svg>`;
const setP = (p) => document.documentElement.style.setProperty('--p', p);

const app = $('#app');
let cleanup = null;
function show(name, html) {
  cleanup && cleanup();
  cleanup = null;
  S.scr = name;
  app.querySelectorAll('.conf').forEach((c) => c.remove());
  app.dataset.done = name === 'home' && S.st === 'done' ? '1' : '';
  const s = app.querySelector('.scr');
  s.className = 'scr in';
  s.id = name === 'cam' ? 'cam' : 'scr';
  s.innerHTML = html;
  s.scrollTop = 0;
  void s.offsetWidth;
  tabs(null);
  const k = name === 'home' ? s.querySelector('.card') : name === 'welcome' ? s.querySelector('.low') : null;
  app.style.setProperty('--card', k ? Math.max(0, k.offsetHeight + (name === 'home' ? 36 : -34)) + 'px' : '0px');
}
const bar = (l, r = '') => `<div class="bar">${l}<span style="display:flex;gap:8px">${r}</span></div>`;
const langB = () => `<button class="pill" data-do="lang" lang="${L === 'ar' ? 'en' : 'ar'}">${t('lang')}</button>`;
const on = (q, f) => {
  const e = app.querySelector(q);
  e && (e.onclick = f);
  return e;
};
const RECYCLE = new Set(['bottle', 'can', 'glass', 'paper', 'box', 'metal']);

let AC = null;
const NOTES = [262, 294, 330, 392, 440, 523, 587, 659, 784, 880];
function tone(i, end) {
  if (!mem.get('sound', true)) return;
  try {
    AC = AC || new (window.AudioContext || window.webkitAudioContext)();
    AC.resume();
    const play = (f, at, len = 0.18) => {
      const o = AC.createOscillator(),
        g = AC.createGain(),
        t0 = AC.currentTime + at;
      o.type = 'triangle';
      o.frequency.value = f;
      g.gain.setValueAtTime(0, t0);
      g.gain.linearRampToValueAtTime(0.16, t0 + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0008, t0 + len);
      o.connect(g).connect(AC.destination);
      o.start(t0);
      o.stop(t0 + len + 0.02);
    };
    if (end) [523, 659, 784, 1047].forEach((f, n) => play(f, n * 0.09, 0.42));
    else play(NOTES[Math.min(NOTES.length - 1, Math.max(0, i))], 0);
  } catch {}
}
const buzz = (p) => {
  try {
    navigator.vibrate && navigator.vibrate(p);
  } catch {}
};

function welcome() {
  setP(0);
  show(
    'welcome',
    `${bar(`<span class="logo">${logo}CleanCheck</span>`, langB())}<div class="hero"><h1>${esc(t('wh')).replace('\n', '<br>')}</h1><p>${t('wp')}</p></div><div class="low"><button class="go" id="start">${t('start')}</button><p class="fine">${t('practice')}</p></div>`,
  );
  on('#start', () => {
    mem.set('met', 1);
    home();
  });
}

const arr = () => mem.get('arr', null);
function home() {
  const st = S.st,
    A = arr(),
    last = mem.get('trips', []).find((x) => x.n),
    n = alive().length,
    g = n - togo(),
    p = { idle: 0, pick: n ? 0.08 + (0.62 * g) / n : 0.1, wait: 0.82, no: 0.4, done: 1 }[st];
  setP(st === 'done' ? 1 : p * 0.8);
  const h = {
      idle: ['idle', 'idleP'],
      pick: ['pickH', 'pickP'],
      wait: ['waitH', 'waitP'],
      no: ['noH', 'noP'],
      done: ['doneH', 'doneP'],
    }[st],
    v = { n: st === 'done' ? firstN() : togo() };
  const step = { idle: 0, pick: 1, no: 1, wait: 2, done: 3 }[st],
    C = 2 * Math.PI * 54;
  show(
    'home',
    `${bar(`<span class="logo">${logo}CleanCheck</span>`, `${langB()}<button class="round" data-do="info" aria-label="${t('infoH')}">${ic('info')}</button>`)}
  <div class="home"><div class="dep"><svg viewBox="0 0 120 120" fill="none" stroke-width="9" stroke-linecap="round"><circle class="tr" cx="60" cy="60" r="54"/><circle class="fg" cx="60" cy="60" r="54" stroke-dasharray="${C}" stroke-dashoffset="${C}" ${p ? '' : 'stroke-opacity="0"'}/></svg><div><b>100</b><span>${t('aed')}</span></div></div><h1>${t(h[0], v)}</h1><p>${st === 'idle' && A ? t(A.n ? (A.n === 1 ? 'arrN1' : 'arrN') : 'arr0', { n: A.n }) : t(h[1], v)}</p></div>
  <div class="card"><ul class="steps">${['s1', 's2', 's3'].map((k, i) => `<li class="${i < step ? 'on' : i === step ? 'now' : ''}"><i></i>${t(k)}</li>`).join('')}</ul>
  ${
    st === 'idle'
      ? `${last ? `<p class="next"><b>${t('next')}</b> ${esc(tipFor(last.k))}</p>` : ''}<button class="go" id="main">${ic('cam')}${t('check')}</button><div class="tiles">${A ? '' : `<button class="go soft" id="arrive">${t('arrive')}</button>`}<button class="go soft" id="repo">${t('repBtn')}</button></div><button class="txt" id="samp">${t('sample')}</button>`
      : st === 'pick'
        ? `<button class="go" id="main">${t('resume')}</button><button class="txt" id="new">${t('again')}</button>`
        : st === 'no'
          ? `<button class="go" id="main">${ic('cam')}${t('after')}</button><button class="txt" id="new">${t('again')}</button>`
          : st === 'wait'
            ? `<button class="go" id="main">${t('show')}</button><button class="txt" id="new">${t('again')}</button>`
            : `<button class="go" id="main">${t('seeRep')}</button><button class="txt" id="new">${t('again')}</button>`
  }</div>`,
  );
  tabs('camp');
  requestAnimationFrame(() =>
    requestAnimationFrame(() => {
      const f = app.querySelector('.fg');
      f && (f.style.strokeDashoffset = C * (1 - p));
    }),
  );
  on(
    '#main',
    {
      idle: () => camera(false),
      pick: () => pick(),
      no: () => camera(true),
      wait: pass,
      done: () => {
        const l = mem.get('trips', []);
        trip(l[0], l[1]);
      },
    }[st],
  );
  on('#samp', () => sample(false));
  on('#arrive', () => camera('arr'));
  on('#repo', () => camera('rep'));
  on('#new', reset);
  if (st === 'done') confetti();
  side();
}
function reset() {
  if (S.st === 'done') mem.set('arr', null);
  Object.assign(S, {
    st: 'idle',
    base: null,
    dets: [],
    after: null,
    first: null,
    not: 0,
    id: '',
    sel: -1,
    how: '',
    sample: false,
  });
  S.run = (S.run || 0) + 1;
  home();
}
function confetti() {
  const c = document.createElement('div');
  c.className = 'conf';
  c.innerHTML = Array.from(
    { length: 34 },
    (_, i) =>
      `<i style="left:${(i * 37) % 100}%;background:${['#ffc531', '#ff5c3f', '#fff', '#2fbf83'][i % 4]};animation-delay:${((i * 53) % 900) / 1000}s"></i>`,
  ).join('');
  app.append(c);
  setTimeout(() => c.remove(), 4200);
}

async function camera(mode) {
  const after = mode === true;
  show(
    'cam',
    `<video playsinline muted autoplay></video><div class="fr" hidden><i></i><i></i><i></i><i></i></div>${bar(`<button class="round" id="cx" aria-label="${t('back')}">${ic('x')}</button>`)}<p class="say">${t(after ? 'camA' : mode === 'arr' ? 'camR' : mode === 'rep' ? 'camL' : 'camH')}</p>
  <div class="shoot"><label class="gal"><span class="round">${ic('img')}</span>${t('gallery')}<input type="file" accept="image/*" id="file" class="vh"></label><button class="shut" id="shut" aria-label="${t('take')}" disabled><i></i></button><span></span></div>`,
  );
  worker().postMessage({ type: 'load' });
  on('#cx', () => home());
  $('#file').onchange = async (e) => {
    const f = e.target.files[0];
    if (!f) return;
    try {
      S.src = 'file';
      check(await fromFile(f), mode);
    } catch {
      e.target.value = '';
    }
  };
  const v = app.querySelector('video');
  let stream = null,
    gone = false;
  cleanup = () => {
    gone = true;
    stream && stream.getTracks().forEach((x) => x.stop());
  };
  try {
    stream = await navigator.mediaDevices.getUserMedia({
      audio: false,
      video: { facingMode: { ideal: 'environment' }, width: { ideal: 1920 }, height: { ideal: 1440 } },
    });
    if (gone) {
      stream.getTracks().forEach((x) => x.stop());
      return;
    }
    v.srcObject = stream;
    await v.play();
    app.querySelector('.fr').hidden = false;
    const b = $('#shut');
    b.disabled = false;
    b.onclick = async () => {
      b.disabled = true;
      buzz(20);

      const r = v.getBoundingClientRect(),
        vw = v.videoWidth,
        vh = v.videoHeight,
        k = Math.max(r.width / vw, r.height / vh),
        w = r.width / k,
        h = r.height / k,
        c = document.createElement('canvas');
      c.width = w;
      c.height = h;
      c.getContext('2d').drawImage(v, (vw - w) / 2, (vh - h) / 2, w, h, 0, 0, w, h);
      S.src = 'cam';
      check(await toCanvas(c), mode);
    };
  } catch {
    if (gone) return;
    v.remove();
    $('#shut').hidden = true;
    const l = document.createElement('div');
    l.className = 'nocam';
    l.innerHTML = `<p>${t('nocam')}</p><button class="go">${ic('img')}${t('choose')}</button><button class="txt">${t('sample')}</button>`;
    $('#cam').append(l);
    $('#cam .bar').style.zIndex = 3;
    app.querySelector('.say').hidden = app.querySelector('.shoot').hidden = true;
    l.children[1].onclick = () => $('#file').click();
    if (mode === 'arr' || mode === 'rep') l.children[2].remove();
    else l.children[2].onclick = () => sample(after);
  }
}
async function sample(after) {
  try {
    const c = await toCanvas(await loadImg(after ? 'sample-after.jpg' : 'sample-before.jpg'));
    S.sample = true;
    S.src = 'sample';
    check(c, after);
  } catch {
    home();
  }
}

function photo(cv, dets, o = {}) {
  const many = dets.length > 14;
  return `<div class="ph"><div class="bd" style="background-image:url(${cv.url})"></div><div class="box${many ? ' many' : ''}" style="--r:${(cv.width / cv.height).toFixed(4)}"><img src="${cv.url}" alt="" draggable="false">${o.marks === false ? '' : marks(dets, o)}${o.scan ? '<div class="scan"></div>' : ''}</div></div>`;
}
function marks(dets, o = {}) {
  const vis = dets.map((d, i) => ({ d, i })).filter((x) => !x.d.no),
    lit = vis.filter((x) => !x.d.got),
    fast = Math.min(90, 1400 / (vis.length || 1));
  const pad = 0.008;
  const R = (x, c, a = '') => {
    const [a0, b0, w, h] = x.d.b;
    return `<rect class="${c}" x="${((a0 - pad) * 100).toFixed(2)}" y="${((b0 - pad) * 100).toFixed(2)}" width="${((w + 2 * pad) * 100).toFixed(2)}" height="${((h + 2 * pad) * 100).toFixed(2)}" rx="1.600" ${a}/>`;
  };
  return `<svg class="mk" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><mask id="mm"><rect width="100" height="100" fill="#fff"/>${lit.map((x, n) => R(x, 'hole', `fill="#000" style="animation-delay:${o.still ? 0 : n * fast}ms${o.still ? ';animation-duration:.01s' : ''}"`)).join('')}</mask><rect class="dim" width="100" height="100" fill="#120e2c" opacity="${lit.length ? 0.56 : 0}" mask="url(#mm)"/>${lit.map((x, n) => R(x, 'hole out', `style="animation-delay:${o.still ? 0 : n * fast}ms${o.still ? ';animation-duration:.01s' : ''}"`)).join('')}</svg>
  ${vis.map((x, n) => `<button class="pin${x.d.got ? ' got' : ''}${x.d.mine ? ' mine' : ''}${x.i === S.sel ? ' sel' : ''}" data-i="${x.i}" style="left:${(Math.min(0.965, x.d.b[0] + x.d.b[2] + pad) * 100).toFixed(2)}%;top:${(Math.max(0.03, x.d.b[1] - pad) * 100).toFixed(2)}%;animation-delay:${o.still ? 0 : n * fast}ms${o.still ? ';animation-duration:.01s' : ''}" aria-label="${n + 1}. ${esc(kind(x.d.k))}"><i>${x.d.got ? '✓' : n + 1}</i></button>`).join('')}`;
}
const redraw = (dets, o) => {
  const b = app.querySelector('.box');
  if (!b) return;
  b.querySelectorAll('.mk,.pin').forEach((e) => e.remove());
  b.insertAdjacentHTML('beforeend', marks(dets, { still: true, ...o }));
  b.classList.toggle('many', dets.filter((d) => !d.no).length > 14);
};
function countUp(e, n) {
  const a = +e.dataset.v || 0;
  e.dataset.v = n;
  const t0 = performance.now(),
    D = Math.min(1300, 250 + n * 60);
  const f = (now) => {
    if (!e.isConnected || +e.dataset.v !== n) return;
    const p = Math.min(1, (now - t0) / D);
    e.textContent = Math.round(a + (n - a) * p);
    if (p < 1) requestAnimationFrame(f);
  };
  requestAnimationFrame(f);
  setTimeout(() => {
    if (+e.dataset.v === n) e.textContent = n;
  }, D + 80);
}
function kinds(cv, dets) {
  const m = new Map();
  dets
    .filter((d) => !d.no && !d.got)
    .forEach((d) => {
      const k = d.mine ? 'added' : d.k;
      m.has(k) ? m.get(k).push(d) : m.set(k, [d]);
    });
  return [...m].sort((a, b) => b[1].length - a[1].length);
}
function drawKinds(cv, dets) {
  const u = app.querySelector('.kinds');
  if (!u) return;
  const l = kinds(cv, dets);
  u.innerHTML = l.map(([k, d]) => `<li><span></span>${esc(kind(k))} <b>×${d.length}</b></li>`).join('');
  u.hidden = !l.length;
  [...u.children].forEach((li, i) => li.firstChild.replaceWith(crop(cv, l[i][1][0].b, 76)));
}

function tip(cv, d, acts) {
  const old = app.querySelector('.tip');
  old && old.remove();
  if (!d) return;
  const e = document.createElement('div');
  e.className = 'tip';
  e.append(crop(cv, d.b));
  const name = d.label && L === 'en' ? d.label[0].toUpperCase() + d.label.slice(1) : kind(d.k);
  e.insertAdjacentHTML(
    'beforeend',
    `<div>${esc(d.mine ? kind('added') : name)}${d.c ? `<small>${t('sure', { p: Math.round(d.c * 100) })}</small>` : ''}</div>`,
  );
  acts.forEach(([x, f]) => {
    const b = document.createElement('button');
    b.textContent = x;
    b.onclick = f;
    e.append(b);
  });
  app.querySelector('.ph').append(e);
}
function taps(cv, dets, opt) {
  const box = app.querySelector('.box');
  box.onclick = (ev) => {
    const p = ev.target.closest('.pin');
    if (p) {
      opt.pin(+p.dataset.i);
      return;
    }
    {
      const r = box.getBoundingClientRect(),
        x = (ev.clientX - r.left) / r.width,
        y = (ev.clientY - r.top) / r.height;
      let hit = -1,
        area = 9;
      dets.forEach((d, i) => {
        const [a, b, w, h] = d.b;
        if (!d.no && x > a - 0.01 && x < a + w + 0.01 && y > b - 0.01 && y < b + h + 0.01 && w * h < area) {
          hit = i;
          area = w * h;
        }
      });
      if (hit >= 0) {
        opt.pin(hit);
        return;
      }
    }
    if (app.querySelector('.tip')) {
      S.sel = -1;
      tip();
      redraw(dets);
      return;
    }
    if (!opt.add) return;
    const r = box.getBoundingClientRect(),
      x = (ev.clientX - r.left) / r.width,
      y = (ev.clientY - r.top) / r.height,
      s = 0.085,
      h = (s * cv.width) / cv.height;
    if (x < 0 || y < 0 || x > 1 || y > 1) return;
    dets.push({
      k: 'other',
      mine: true,
      c: null,
      b: [Math.min(1 - s, Math.max(0, x - s / 2)), Math.min(1 - h, Math.max(0, y - h / 2)), s, h],
    });
    buzz(15);
    opt.add();
  };
}

async function check(cv, mode) {
  const after = mode === true,
    arrive = mode === 'arr' || mode === 'rep';
  show(
    'scan',
    `${photo(cv, [], { marks: false, scan: true })}<div class="card"><div class="more" id="say" role="status"></div><div class="meter"><i id="ld"></i></div></div>`,
  );
  say();
  const ld = setInterval(() => {
    const e = $('#ld');
    if (e) e.style.width = (ready ? 100 : 8 + loadP * 92) + '%';
  }, 200);
  const my = (S.run = (S.run || 0) + 1);
  let dets;
  try {
    dets = byPlace(await phoneCheck(cv));
  } catch (e) {
    clearInterval(ld);
    if (S.run !== my || S.scr !== 'scan') return;
    app.querySelector('.scan').remove();
    app.querySelector('.card').innerHTML = `<p>${t('err')}</p><button class="go" id="re">${t('errBtn')}</button>`;
    on('#re', () => check(cv, mode));
    return;
  }
  clearInterval(ld);
  if (S.run !== my || S.scr !== 'scan') return;
  if (arrive) S.src = 'cam';
  else if (after) {
    S.after = cv;
    S.t2 = Date.now();
    S.same = '';
    S.screen = false;
    S.odd = 0;
    S.seal = null;
  } else {
    S.base = cv;
    S.after = null;
    S.first = null;
    S.t1 = S.t2 = Date.now();
    S.id = newId();
    S.same = '';
    S.odd = 0;
  }
  let how = 'onlyPhone',
    go = !!CLOSER && navigator.onLine && mem.get('closer', null);
  const draw = (first, was) =>
    after
      ? resultAfter(cv, dets, first)
      : arrive
        ? (mode === 'rep' ? report : arrival)(cv, dets, was)
        : result(cv, dets, first, was);
  draw(true);
  if (CLOSER && navigator.onLine && go === null) {
    go = await askCloser();
    mem.set('closer', go);
  }
  if (!go || S.run !== my) {
    S.how = 'onlyPhone';
    return;
  }
  const stamp = JSON.stringify(dets.map((d) => [d.no, d.mine, d.got])),
    busy = document.createElement('div');
  busy.className = 'more';
  busy.textContent = t('closer');
  busy.setAttribute('role', 'status');
  const card = app.querySelector('.card');
  card && card.prepend(busy);
  const ph = app.querySelector('.box');
  ph && ph.insertAdjacentHTML('beforeend', '<div class="scan"></div>');
  const own = dets.filter((d) => !d.mine);
  const put = (g) => {
    how = 'both';

    const mineD = dets.filter((d) => d.mine && !d.no),
      gone = dets.filter((d) => d.no && !d.mine),
      m = merge(
        g,
        own.filter((d) => !d.no),
        after,
      ).map((d) => (gone.some((x) => share(x.b, d.b).iou > 0.3) ? { ...d, no: true } : d));
    dets = byPlace([...m, ...mineD.filter((d) => !m.some((x) => share(x.b, d.b).ins > 0.5))]);
    S.how = how;
    if (S.scr === 'result' || S.scr === 'after' || S.scr === 'arrival' || S.scr === 'report') {
      const was = S.was;
      draw(false, was);
    }
  };
  const here = () =>
    S.run === my && (S.scr === 'result' || S.scr === 'after' || S.scr === 'arrival' || S.scr === 'report');
  try {
    let g;
    if (after) {
      const j = await online({
        image: jpg(cv, 0, 0, cv.width, cv.height, 1280),
        before: jpg(firstBase(), 0, 0, firstBase().width, firstBase().height, 800),
        id: S.id,
      });
      g = read(j);
      S.same = j.same_place || '';
      S.screen = !!j.screen;
      S.seal = j.seal ? { n: j.items.length, g: j.same_place, t: j.at, z: j.seal } : null;
    } else g = await askGemini(cv);
    if (!here()) return;
    put(g);
    if (after && (S.same === 'no' || S.screen)) odd();
    if (Math.max(g.length, own.length) >= 3) {
      const c = app.querySelector('.card');
      busy.textContent = t('pile');
      c && c.prepend(busy);
      g = await quarters(cv, g);
      if (here()) put(g);
      busy.remove();
    }
  } catch (e) {
    busy.remove();
    const sc = app.querySelector('.scan');
    sc && sc.remove();
    S.how = 'onlyPhone';
    const q = app.querySelector('.head p');
    q && q.insertAdjacentHTML('afterend', `<p>${t('noNet')}</p>`);
  }
}

function odd() {
  const v = sheet(
    `<h2>${t(S.screen ? 'scrH' : 'oddH')}</h2><p>${t('oddP')}</p><button class="go" data-y>${ic('cam')}${t('oddA')}</button><button class="txt" data-n>${t('oddB')}</button>`,
    null,
    true,
  );
  v.querySelector('[data-y]').onclick = () => {
    v.remove();
    S.run++;
    S.sample ? sample(true) : camera(true);
  };
  v.querySelector('[data-n]').onclick = () => {
    S.odd = 1;
    v.remove();
  };
}
function askCloser() {
  return new Promise((y) => {
    const v = sheet(
      `<h2>${t('askH')}</h2><p>${t('askP')}</p><button class="go" data-y>${t('yes')}</button><button class="txt" data-n>${t('only')}</button>`,
      () => y(false),
      true,
    );
    v.querySelector('[data-y]').onclick = () => {
      v.remove();
      y(true);
    };
    v.querySelector('[data-n]').onclick = () => {
      v.remove();
      y(false);
    };
  });
}

function head(n, after) {
  const bad = n > 0;
  return after
    ? bad
      ? `<b class="n" id="n">0</b><div><h2>${t(n === 1 ? 'still1' : 'still')}</h2><p>${t('stillP')}</p></div>`
      : `<b class="n ok">0</b><div><h2>${t('all')}</h2><p>${t('allP')}</p></div>`
    : bad
      ? `<b class="n" id="n">0</b><div><h2>${t(n === 1 ? 'left1' : 'left')}</h2><p>${arr() && arr().n ? t(arr().n === 1 ? 'leftA1' : 'leftA', { n: arr().n }) : t('leftP')}</p></div>`
      : `<b class="n ok">0</b><div><h2>${t('clean')}</h2><p>${t('cleanP')}</p></div>`;
}
function result(cv, dets, first, was = 0) {
  S.dets = dets;
  S.sel = -1;
  S.st = 'idle';
  show(
    'result',
    `${photo(cv, dets)}<div class="card"><div class="head"></div><ul class="kinds"></ul><p class="fine" id="miss" style="color:var(--mute)">${t('miss')}</p><button class="go" id="main"></button></div><button class="round" id="cx" aria-label="${t('back')}" style="position:absolute;top:max(14px,env(safe-area-inset-top));inset-inline-start:16px;z-index:4">${ic('x')}</button>`,
  );
  const upd = () => {
    const n = alive().length;
    app.querySelector('.head').innerHTML = head(n);
    const e = $('#n');
    if (e) {
      e.dataset.v = S.was || 0;
      countUp(e, n);
    }
    S.was = n;
    drawKinds(cv, dets);
    $('#miss').hidden = !n;
    const b = $('#main');
    b.textContent = t(n ? 'begin' : 'send');
    b.onclick = n
      ? () => {
          S.k0 = countKinds(alive());
          S.st = 'pick';
          S.sel = -1;
          dets.forEach((d) => (d.got = false));
          pick();
        }
      : () => {
          S.k0 = {};
          S.left = 0;
          submit();
        };
  };
  S.was = was;
  upd();
  if (dets.length) buzz([15, 40, 15]);
  taps(cv, dets, {
    add() {
      S.sel = -1;
      redraw(dets);
      upd();
    },
    pin(i) {
      S.sel = i;
      redraw(dets);
      tip(cv, dets[i], [
        [
          t(dets[i].mine ? 'rm' : 'notlit'),
          () => {
            if (dets[i].mine) dets.splice(i, 1);
            else dets[i].no = true;
            S.sel = -1;
            tip();
            redraw(dets);
            upd();
          },
        ],
      ]);
    },
  });
  on('#cx', reset);
}

function arrival(cv, dets, was = 0) {
  S.sel = -1;
  show(
    'arrival',
    `${photo(cv, dets)}<div class="card"><div class="head"></div><ul class="kinds"></ul><button class="go" id="main">${t('arrSave')}</button></div><button class="round" id="cx" aria-label="${t('back')}" style="position:absolute;top:max(14px,env(safe-area-inset-top));inset-inline-start:16px;z-index:4">${ic('x')}</button>`,
  );
  const cnt = () => dets.filter((d) => !d.no).length,
    upd = () => {
      const n = cnt();
      app.querySelector('.head').innerHTML =
        `<b class="n${n ? '' : ' ok'}" id="n">0</b><div><h2>${t(n ? 'arrH' : 'arrC')}</h2><p>${t(n ? 'arrP' : 'arrCP')}</p></div>`;
      const e = $('#n');
      e.dataset.v = was;
      countUp(e, n);
      was = S.was = n;
      drawKinds(cv, dets);
    };
  upd();
  taps(cv, dets, {
    add() {
      S.sel = -1;
      redraw(dets);
      upd();
    },
    pin(i) {
      S.sel = i;
      redraw(dets);
      tip(cv, dets[i], [
        [
          t(dets[i].mine ? 'rm' : 'notlit'),
          () => {
            if (dets[i].mine) dets.splice(i, 1);
            else dets[i].no = true;
            S.sel = -1;
            tip();
            redraw(dets);
            upd();
          },
        ],
      ]);
    },
  });
  on('#cx', home);
  on('#main', () => {
    S.run++;
    const r = Math.min(1, 460 / Math.max(cv.width, cv.height)),
      c = document.createElement('canvas');
    c.width = cv.width * r;
    c.height = cv.height * r;
    c.getContext('2d').drawImage(cv, 0, 0, c.width, c.height);
    mem.set('arr', { n: cnt(), t: Date.now(), img: c.toDataURL('image/jpeg', 0.7) });
    tone(3);
    home();
  });
}

function pick() {
  const cv = S.base,
    dets = S.dets;
  S.st = 'pick';
  show(
    'pick',
    `${photo(cv, dets, { still: true })}<div class="card"><div class="head"><b class="n" id="n"></b><div><h2></h2><p></p></div></div><div class="meter"><i></i></div><button class="go" id="main">${ic('cam')}${t('after')}</button>${alive().length > 5 ? `<button class="txt" id="all">${t('allgot')}</button>` : ''}</div><button class="round" id="cx" aria-label="${t('back')}" style="position:absolute;top:max(14px,env(safe-area-inset-top));inset-inline-start:16px;z-index:4">${ic('back')}</button>`,
  );
  const upd = () => {
    const n = togo(),
      a = alive().length,
      h = app.querySelector('.head'),
      N = $('#n');
    N.textContent = n;
    N.className = 'n' + (n ? '' : ' ok');
    h.querySelector('h2').textContent = n ? t('tapH') : t('got');
    h.querySelector('p').textContent =
      n && S.how !== 'both'
        ? t('pickP')
        : n
          ? t('bags', {
              a: alive().filter((d) => !d.got && RECYCLE.has(d.k)).length,
              b: alive().filter((d) => !d.got && !RECYCLE.has(d.k)).length,
            })
          : t('gotP');
    app.querySelector('.meter i').style.width = (a ? ((a - n) / a) * 100 : 100) + '%';
    $('#main').classList.toggle('wait', !!n);
    const al = $('#all');
    al && (al.style.visibility = n ? '' : 'hidden');
    setP((a ? (a - n) / a : 1) * 0.6);
  };
  upd();
  taps(cv, dets, {
    pin(i) {
      const d = dets[i];
      d.got = !d.got;
      buzz(d.got ? 25 : 10);
      if (d.got) tone(alive().length - togo() - 1, !togo());
      if (d.got && !togo()) buzz([30, 60, 60]);
      redraw(dets);
      upd();
    },
  });
  on('#main', () => (S.sample ? sample(true) : camera(true)));
  on('#all', () => {
    dets.forEach((d) => {
      if (!d.no) d.got = true;
    });
    buzz([30, 60, 60]);
    tone(4, true);
    redraw(dets);
    upd();
  });
  on('#cx', home);
}

function resultAfter(cv, dets) {
  S.left = dets;
  S.sel = -1;
  const upd = () => {
    const n = dets.filter((d) => !d.no).length;
    app.querySelector('.head').innerHTML = head(n, true);
    const e = $('#n');
    if (e) {
      e.dataset.v = 0;
      countUp(e, n);
    }
    drawKinds(cv, dets);
    if (!n) {
      clean();
      return;
    }
  };
  const clean = () => {
    S.not = dets.filter((d) => d.no && !d.mine).length;
    S.st = 'pick';
    setP(0.75);
    show(
      'after',
      `<div class="ph">${slider(S.base, S.after)}</div><div class="card"><div class="head">${head(0, true)}</div><button class="go" id="main">${t('send')}</button></div>`,
    );
    slide();
    on('#main', () => {
      S.left = 0;
      submit();
    });
  };
  if (!dets.filter((d) => !d.no).length) {
    clean();
    return;
  }
  show(
    'after',
    `${photo(cv, dets)}<div class="card"><div class="head"></div><ul class="kinds"></ul><button class="go" id="main">${t('cont')}</button><button class="txt" id="wr">${t('wrong')}</button></div>`,
  );
  upd();
  taps(cv, dets, {
    add() {
      redraw(dets);
      upd();
    },
    pin(i) {
      S.sel = i;
      redraw(dets);
      tip(cv, dets[i], [
        [
          t(dets[i].mine ? 'rm' : 'notlit'),
          () => {
            if (dets[i].mine) dets.splice(i, 1);
            else dets[i].no = true;
            S.sel = -1;
            tip();
            redraw(dets);
            upd();
          },
        ],
      ]);
    },
  });
  on('#main', () => pickAgain(cv, dets));
  on('#wr', () => {
    dets.forEach((d) => (d.no = true));
    S.left = 0;
    clean();
  });
}

function pickAgain(cv, dets) {
  S.first = S.first || { base: S.base, n: alive().length };
  S.dets = dets.map((d) => ({ ...d, got: false }));
  S.base = cv;
  S.after = null;
  pick();
}
const firstBase = () => (S.first ? S.first.base : S.base),
  firstN = () => (S.first ? S.first.n : alive().length);
function slider(a, b) {
  return `<div class="ba" style="--x:50%"><img src="${b.url}" alt="${t('afterL')}"><img class="b" src="${(S.first ? S.first.base : a).url}" alt="${t('before')}"><div class="ln"></div><span class="l">${t('before')}</span><span class="r">${t('afterL')}</span><input type="range" min="0" max="100" value="50" aria-label="${t('allP')}"></div>`;
}
function slide() {
  const b = app.querySelector('.ba'),
    i = b.querySelector('input');
  let moved = false;
  i.oninput = () => {
    moved = true;
    b.style.setProperty('--x', i.value + '%');
  };
  const t0 = performance.now();
  (function f(now) {
    if (moved || !b.isConnected) return;
    const p = Math.min(1, (now - t0) / 2200);
    b.style.setProperty('--x', 50 + 38 * Math.sin(p * Math.PI * 2) * (1 - p * 0.4) + '%');
    if (p < 1) requestAnimationFrame(f);
    else b.style.setProperty('--x', '50%');
  })(t0);
}

const b64u = (s) =>
    btoa(unescape(encodeURIComponent(s)))
      .replace(/\+/g, '-')
      .replace(/\//g, '_')
      .replace(/=+$/, ''),
  un64 = (s) => decodeURIComponent(escape(atob(s.replace(/-/g, '+').replace(/_/g, '/'))));
const codeOf = (id) => {
  let h = 2166136261;
  for (const c of 'clean-' + id) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return String(((h >>> 0) % 9000) + 1000);
};
const newId = () =>
  Array.from(crypto.getRandomValues(new Uint8Array(6)), (b) => 'abcdefghjkmnpqrstuvwxyz23456789'[b % 31]).join('');
function submit() {
  S.at = Date.now();
  S.st = 'wait';
  pass();
}
const passData = () => ({
  i: S.id,
  s: SITE,
  t: Math.round(S.at / 60000),
  f: firstN(),
  l: 0,
  n: S.dets.filter((d) => d.no && !d.mine).length + S.not,
  a: S.dets.filter((d) => d.mine && !d.no).length,
  x: S.after ? 1 : 0,
  c: { cam: 1, file: 2, sample: 3 }[S.src] || 0,
  m: Math.round((S.t2 - S.t1) / 60000),
  g: S.odd ? 'd' : { yes: 'y', no: 'n', unsure: 'u' }[S.same] || '',
  b: arr() ? arr().n : -1,
  ...(S.seal ? { z: S.seal.z, zn: S.seal.n, zt: S.seal.t, zg: S.seal.g[0] } : {}),
});
const passLink = () => location.href.split('#')[0].split('?')[0] + '#p=' + b64u(JSON.stringify(passData()));
const qr = (x) => {
  const q = qrcode(0, 'M');
  q.addData(x);
  q.make();
  return q.createSvgTag({ cellSize: 4, margin: 0, scalable: true });
};
function pass() {
  setP(0.8);
  const p = passData();
  show(
    'pass',
    `${bar(`<button class="round" id="cx" aria-label="${t('back')}">${ic('back')}</button>`)}<div class="home" style="padding-top:0"><h1>${t('passH')}</h1><p>${t('passP')}</p></div>
  <div class="pass"><div class="q">${qr(passLink())}</div><div class="cut"></div><div class="s"><div><b>${p.f}</b><span>${t('found')}</span></div><div><b>${p.f - p.l}</b><span>${t('picked')}</span></div><div><b>${p.l}</b><span>${t('remain')}</span></div></div></div>
  <div class="card"><p style="text-align:center;font-weight:700" id="cl">${t('codeH')}</p><div class="code">${[0, 1, 2, 3].map((i) => `<input inputmode="numeric" maxlength="1" autocomplete="off" aria-label="${t('codeH')} ${i + 1}">`).join('')}</div><button class="txt" id="alone">${t('alone')}</button></div>`,
  );
  on('#cx', home);
  on('#alone', () => {
    const r = take(passData());
    ranger(r.i);
  });
  const f = [...app.querySelectorAll('.code input')];
  f.forEach((e, i) => {
    e.oninput = () => {
      e.value = e.value
        .replace(/[٠-٩]/g, (d) => '٠١٢٣٤٥٦٧٨٩'.indexOf(d))
        .replace(/\D/g, '')
        .slice(-1);
      if (e.value && f[i + 1]) f[i + 1].focus();
      const v = f.map((x) => x.value).join('');
      if (v.length === 4) {
        if (v === codeOf(S.id)) approved();
        else {
          const c = app.querySelector('.code');
          c.classList.remove('no');
          void c.offsetWidth;
          c.classList.add('no');
          buzz([60, 40, 60]);
          $('#cl').textContent = t('badcode');
          f.forEach((x) => (x.value = ''));
          f[0].focus();
        }
      }
    };
    e.onkeydown = (k) => {
      if (k.key === 'Backspace' && !e.value && f[i - 1]) f[i - 1].focus();
    };
    e.onpaste = (ev) => {
      const s = (ev.clipboardData.getData('text') || '').replace(/\D/g, '').slice(0, 4);
      if (s.length === 4) {
        ev.preventDefault();
        f.forEach((x, j) => (x.value = s[j]));
        f[3].oninput();
      }
    };
  });
}
function approved() {
  S.st = 'done';
  saveTrip();
  buzz([40, 60, 40, 60, 120]);
  tone(0, true);
  home();
}

const inbox = () => mem.get('inbox', []);
function take(d) {
  const l = inbox(),
    o = l.find((x) => x.i === d.i);
  if (o) return o;
  const r = { ...d, st: 'new', in: Date.now() };
  l.unshift(r);
  mem.set('inbox', l.slice(0, 60));
  return r;
}
const setPass = (id, st) => {
  const l = inbox(),
    r = l.find((x) => x.i === id);
  if (r) {
    r.st = st;
    mem.set('inbox', l);
  }
  return r;
};
const ago = (m) => {
  const n = Math.max(0, Math.round(Date.now() / 60000 - m));
  return n < 1 ? t('now') : n < 60 ? t('min', { n }) : t('hour', { n: Math.round(n / 60) });
};
function ranger(id) {
  setP(0.3);
  const rank = (x) => (x.st === 'new' ? (worry(x) ? 0 : 1) : 2),
    l = inbox().sort((a, b) => rank(a) - rank(b) || b.t - a.t);
  if (id) return rangerOne(id);
  const ok = l.filter((x) => x.st === 'ok');
  show(
    'ranger',
    `${bar(`<b style="font-size:19px;font-weight:800;margin-inline-end:auto">${t('rTitle')}</b>`, langB())}<div class="day"><div><b>${l.length}</b><span>${t('rPass')}</span></div><div><b>${ok.length}</b><span>${t('rOk')}</span></div><div><b>${ok.reduce((s, x) => s + x.f, 0)}</b><span>${t('rItems')}</span></div></div>
  <div class="list">${l.length ? l.map((x) => `<button class="row ${x.st === 'ok' ? 'ok' : x.st === 'no' ? 'no' : ''}" data-p="${esc(x.i)}"><span class="dot">${x.st === 'ok' ? '✓' : x.st === 'no' ? '!' : x.f}</span><span><b>${esc(x.s)}</b><small>${t('sFound', { a: x.f, b: x.l })} · ${ago(x.t)}</small></span>${x.st === 'new' && worry(x) ? `<em>${t('look1')}</em>` : ''}</button>`).join('') + `<button class="txt" id="csv" style="color:#fff">${t('csv')}</button>` : `<div class="home" style="padding-top:12vh"><h1>${t('rEmpty')}</h1><p>${t('rEmptyP')}</p></div>`}</div>`,
  );
  tabs('ranger');
  on('#csv', exportList);
  app.querySelectorAll('[data-p]').forEach((b) => (b.onclick = () => ranger(b.dataset.p)));
}

async function verify(r) {
  let k = 'netO';
  try {
    const x = await fetch(CLOSER, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        verify: { id: r.i, n: r.zn, same: { y: 'yes', n: 'no' }[r.zg] || 'unsure', at: r.zt, seal: r.z },
      }),
    });
    const j = await x.json();
    if (typeof j.valid === 'boolean') k = j.valid ? (r.zn ? 'netL' : 'netY') : 'netB';
  } catch {}
  const e = $('#seal');
  if (e) {
    e.textContent = t(k, { n: r.zn });
    e.style.color = k === 'netY' ? 'var(--ok)' : k === 'netB' || k === 'netL' ? '#c1341a' : '';
  }
}
const worry = (r) => r.l > 0 || r.n > 0 || r.g === 'n' || r.g === 'd' || (!r.x && r.f > 0);
function exportList() {
  const H = [
      'site',
      'time',
      'found',
      'left',
      'already there on arrival',
      'marks removed by camper',
      'items added by camper',
      'same place',
      'decision',
    ],
    rows = inbox().map((x) => [
      x.s,
      new Date(x.t * 60000).toISOString(),
      x.f,
      x.l,
      x.b >= 0 ? x.b : '',
      x.n,
      x.a,
      { y: 'yes', n: 'no', u: 'unsure', d: 'no, camper disagrees' }[x.g] || 'not checked',
      { ok: 'approved', no: 'sent back' }[x.st] || 'waiting',
    ]);
  const l = document.createElement('a');
  l.href = URL.createObjectURL(
    new Blob(
      ['\ufeff' + [H, ...rows].map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\r\n')],
      { type: 'text/csv' },
    ),
  );
  l.download = 'cleancheck-passes.csv';
  l.click();
  setTimeout(() => URL.revokeObjectURL(l.href), 9000);
}
function rangerOne(id) {
  const r = inbox().find((x) => x.i === id);
  if (!r) return ranger();
  const here = S.id === id && S.base,
    old = Date.now() / 60000 - r.t > 60;
  if (r.st === 'ok' || r.st === 'no') {
    const ok = r.st === 'ok';
    show(
      'ranger1',
      `${bar(`<button class="round" id="cx" aria-label="${t('back')}">${ic('back')}</button>`)}<div class="home" style="padding-top:8vh"><h1 style="font-size:34px">${t(ok ? 'okH' : 'noDone')}</h1><p>${t(ok ? (here ? 'okHere' : 'okP') : 'noDoneP')}</p></div>${ok ? `<div class="pass" style="padding:22px"><p class="big">${codeOf(id)}</p></div>` : ''}<div class="low"><button class="go" id="main">${here ? t(ok ? 'start' : 'back') : t('back')}</button></div>`,
    );
    if (here && ok) $('#main').textContent = t('doneH');
    on('#cx', () => ranger());
    on('#main', () => {
      if (here) {
        if (ok) approved();
        else {
          S.st = 'no';
          home();
        }
      } else ranger();
    });
    return;
  }
  show(
    'ranger1',
    `${bar(`<button class="round" id="cx" aria-label="${t('back')}">${ic('back')}</button><b style="font-size:19px;font-weight:800;margin-inline-end:auto">${esc(r.s)}</b>`)}${here ? '' : `<div class="home" style="padding-top:5vh"><div class="dep"><svg viewBox="0 0 120 120" fill="none" stroke-width="9"><circle cx="60" cy="60" r="54" stroke="${r.l ? '#ff5c3f' : '#2fbf83'}"/></svg><div><b>${r.f - r.l}</b><span>${t('picked')}</span></div></div></div>`}${here ? `<div class="ph" style="margin-top:12px">${S.after ? slider(S.base, S.after) : `<div class="two" style="grid-template-columns:1fr"><figure><img src="${S.base.url}" alt=""></figure></div>`}</div>` : ''}
  <div class="card"><div class="facts">${r.b >= 0 ? `<div>${t('onArr')}<b>${r.b}</b></div>` : ''}<div>${t('found')}<b>${r.f}</b></div><div>${t('remain')}<b>${r.l}</b></div>${r.n ? `<div>${t('fNot')}<b>${r.n}</b></div>` : ''}${r.a ? `<div>${t('fAdd')}<b>${r.a}</b></div>` : ''}${r.x ? `<div>${t('place')}<b>${t({ y: 'plY', n: 'plN', u: 'plU', d: 'plD' }[r.g] || 'plX')}</b></div><div>${t('gap')}<b>${t('mins', { n: r.m })}</b></div>` : ''}${r.c ? `<div>${t('from')}<b>${t({ 1: 'frC', 2: 'frF', 3: 'frS' }[r.c] || 'frF')}</b></div>` : ''}<div>${t('net')}<b id="seal">${t(r.z ? 'netW' : 'netN')}</b></div><div>${t('sent')}<b>${ago(r.t)}</b></div></div>
  ${r.g === 'd' || r.g === 'n' ? `<p class="warn">${t('plW')}</p>` : ''}
  ${old ? `<p class="warn">${t('old')}</p>` : ''}${!r.x && r.f ? `<p class="warn">${t('fNone')}</p>` : ''}${here ? '' : `<p class="fine" style="color:var(--mute)">${t('photos')}</p>`}<button class="go" id="yes">${ic('ok')}${t('approve')}</button><button class="txt" id="no">${t('refuse')}</button></div>`,
  );
  if (here && S.after) slide();
  if (r.z) verify(r);
  on('#cx', () => ranger());
  on('#yes', () => {
    setPass(id, 'ok');
    buzz(40);
    rangerOne(id);
  });
  on('#no', () => {
    setPass(id, 'no');
    rangerOne(id);
  });
}

async function shareIt() {
  const a = firstBase(),
    b = S.after || S.base,
    W2 = 1080,
    H2 = 1350,
    c = document.createElement('canvas');
  c.width = W2;
  c.height = H2;
  const x = c.getContext('2d');
  const fit = (im, X, Y, w, h) => {
    const k = Math.max(w / im.width, h / im.height);
    x.save();
    x.beginPath();
    x.rect(X, Y, w, h);
    x.clip();
    x.drawImage(im, X + (w - im.width * k) / 2, Y + (h - im.height * k) / 2, im.width * k, im.height * k);
    x.restore();
  };
  fit(a, 0, 0, 537, 1050);
  fit(b, 543, 0, 537, 1050);
  x.fillStyle = '#1d1a38';
  x.fillRect(0, 1050, W2, 300);
  x.direction = T[L].dir;
  x.textAlign = 'center';
  x.fillStyle = '#ffc531';
  x.font = '800 120px Alexandria,sans-serif';
  x.fillText(String(firstN()), 540, 1190);
  x.fillStyle = '#fff';
  x.font = '700 42px Alexandria,sans-serif';
  x.fillText(t('rItems'), 540, 1256);
  x.font = '600 30px Alexandria,sans-serif';
  x.globalAlpha = 0.8;
  x.fillText('CleanCheck', 540, 1312);
  x.globalAlpha = 1;
  [
    [t('before'), 268],
    [t('afterL'), 811],
  ].forEach(([s, X]) => {
    x.font = '700 34px Alexandria,sans-serif';
    x.fillStyle = 'rgba(20,16,46,.7)';
    const w = x.measureText(s).width + 48;
    x.fillRect(X - w / 2, 968, w, 60);
    x.fillStyle = '#fff';
    x.fillText(s, X, 1010);
  });
  const blob = await new Promise((y) => c.toBlob(y, 'image/jpeg', 0.9)),
    f = new File([blob], 'cleancheck.jpg', { type: 'image/jpeg' });
  try {
    if (navigator.canShare && navigator.canShare({ files: [f] }) && matchMedia('(pointer:coarse)').matches) {
      await navigator.share({ files: [f] });
      return;
    }
  } catch (e) {
    if (e.name === 'AbortError') return;
  }
  const l = document.createElement('a');
  l.href = URL.createObjectURL(f);
  l.download = 'cleancheck.jpg';
  l.click();
  setTimeout(() => URL.revokeObjectURL(l.href), 9000);
}

function sheet(html, onclose, stay) {
  const v = document.createElement('div');
  v.className = 'veil';
  v.innerHTML = `<div class="card" role="dialog" aria-modal="true">${html}</div>`;
  v.onclick = (e) => {
    if (e.target === v && !stay) {
      v.remove();
      onclose && onclose();
    }
  };
  app.append(v);
  const b = v.querySelector('button');
  b && b.focus({ preventScroll: true });
  return v;
}
function info() {
  const c = mem.get('closer', false);
  const v = sheet(
    `<h2>${t('infoH')}</h2><dl>${T[L].info.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl><button class="row" style="background:#f4eee2" data-c><span style="flex:1"><b>${t('online')}</b></span><b>${t(c ? 'on' : 'off')}</b></button><button class="row" style="background:#f4eee2" data-m><span style="flex:1"><b>${t('snd')}</b></span><b>${t(mem.get('sound', true) ? 'on' : 'off')}</b></button><button class="row" style="background:#f4eee2" data-r><span><b>${t('dRb')}</b></span></button><a href="about.html" style="text-align:center;padding:8px">${t('more')}</a><button class="go dark" data-x>${t('close')}</button>`,
  );
  v.querySelector('[data-c]').onclick = () => {
    mem.set('closer', !c);
    v.remove();
    info();
  };
  v.querySelector('[data-m]').onclick = () => {
    mem.set('sound', !mem.get('sound', true));
    v.remove();
    info();
  };
  v.querySelector('[data-r]').onclick = () => {
    v.remove();
    ranger();
  };
  v.querySelector('[data-x]').onclick = () => v.remove();
}
function side() {
  const l = $('.side.l'),
    r = $('.side.r');
  if (!l) return;
  l.innerHTML = `<h1>${t('dH')}</h1><p>${t('dP')}</p><div class="with"><div class="qr">${qr(location.href.split('#')[0])}</div><span>${t('dQ')}</span></div><a href="about.html">${t('more')}</a>`;
  r.innerHTML = `<div class="panel"><h2>${t('dR')}</h2><p>${t('dRp')}</p><button class="go dark" id="rs">${t('dRb')}</button></div>`;
  $('#rs').onclick = () => ranger();
}
function setLang() {
  document.documentElement.lang = L;
  document.documentElement.dir = T[L].dir;
  mem.set('lang', L);
}
const again = {
  welcome,
  home,
  guide,
  trips,
  trip: trips,
  result: () => result(S.base, S.dets),
  pick,
  pass,
  ranger: () => ranger(),
};
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-do]');
  if (!b) return;
  if (b.dataset.do === 'lang') {
    L = L === 'ar' ? 'en' : 'ar';
    setLang();
    side();
    (again[S.scr] || home)();
  } else info();
});
function route() {
  const m = location.hash.match(/^#p=([\w-]+)/);
  if (!m) return false;
  try {
    const d = JSON.parse(un64(m[1]));
    if (!/^[a-z0-9]{4,8}$/.test(d.i)) return false;
    const n = (v) => Math.max(0, Math.min(999, +v || 0));
    history.replaceState(null, '', location.pathname);
    ranger(
      take({
        i: d.i,
        s: String(d.s).slice(0, 12),
        t: +d.t || 0,
        f: n(d.f),
        l: n(d.l),
        n: n(d.n),
        a: n(d.a),
        x: d.x ? 1 : 0,
        c: n(d.c),
        m: n(d.m),
        g: /^[dynu]$/.test(d.g) ? d.g : '',
        b: d.b >= 0 ? n(d.b) : -1,
        z: /^[\w-]{16,48}$/.test(d.z) ? d.z : '',
        zn: n(d.zn),
        zt: +d.zt || 0,
        zg: /^[ynu]$/.test(d.zg) ? d.zg : 'u',
      }).i,
    );
    return true;
  } catch {
    return false;
  }
}
window.addEventListener('hashchange', route);
$('.bgsky').innerHTML = sky(1);
$('#app').insertAdjacentHTML('afterbegin', sky(2));
setLang();
side();
if (!route()) (mem.get('met', 0) ? home : welcome)();
if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost'))
  navigator.serviceWorker.register('sw.js').catch(() => {});
