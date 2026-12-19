const CAMP = `<g class="camp"><g opacity=".96"><path d="M372 742c-4-40-2-70 4-96" stroke="#5b3a3a" stroke-width="7" fill="none" stroke-linecap="round"/><g fill="#2f6b55"><path d="M376 648c-18-16-38-12-46 2 16-4 30-4 46-2z"/><path d="M376 648c-10-24-30-30-42-20 18 2 30 8 42 20z"/><path d="M376 648c4-26 22-34 36-28-16 6-26 14-36 28z"/><path d="M376 648c18-14 36-8 42 6-16-6-28-8-42-6z"/><path d="M376 648c-2-18 4-32 14-38-2 14-6 26-14 38z"/></g></g>
<g fill="#a9663f"><path d="M268 706c2-18 14-26 28-27 4-15 18-17 24-1 14 1 24 9 25 23l1 9c-4 8-74 8-78-4z"/><path d="M276 704c-14-5-18-19-17-37-9 1-17 0-20-4 3-8 16-12 25-8 7 4 7 12 8 21 1 10 8 16 14 20z"/><path d="M273 706h7l-1 37h-5zM285 708h6l1 35h-6zM326 708h7v35h-6zM338 705h7l2 38h-6z"/></g><path d="M292 681c5-5 27-6 34 0l2 13h-37z" fill="#c8403a"/><path d="M292 690h36" stroke="#ffc531" stroke-width="2.500"/>
<path d="M30 742L98 618l70 120z" fill="#2c264e"/><path d="M98 618l-20 122 38-1z" fill="#ffc531"/><path d="M98 618l70 120-52 1z" fill="#3f376d"/><path d="M98 618v-14l14 5-14 5" fill="#ff5c3f"/>
<g><path d="M184 742l5-50c5-8 14-8 19 0l5 50z" fill="#f7f1e8"/><circle cx="198.500" cy="682" r="7" fill="#c98d63"/><path d="M190 683c0-13 17-13 17 0l3 17-6-11h-11l-6 11z" fill="#fff"/><path d="M190.500 677.500h16" stroke="#1d1a38" stroke-width="2.500"/></g>
<g><path d="M216 742l4-44c4-8 13-8 17 0l5 44z" fill="#221d38"/><path d="M220 692c0-14 17-14 17 0l1 12h-19z" fill="#221d38"/><circle cx="228.500" cy="691" r="5.500" fill="#d39a72"/></g>
<g><path d="M168 742l2-25c3-5 9-5 12 0l2 25z" fill="#2f8fd0"/><circle cx="176" cy="709" r="5.500" fill="#c98d63"/><path d="M170.500 707c1-7 10-7 11 0z" fill="#2a1d1a"/></g>
<g class="n"><circle cx="134" cy="760" r="44" fill="#ff9d3c" opacity=".22"/><path d="M120 768l28-7M120 761l28 7" stroke="#5a3327" stroke-width="5" stroke-linecap="round"/><path class="flame" d="M134 734c9 11 13 17 8 25-3 5-13 5-16 0-5-8 1-12 8-25z" fill="#ff7a2f"/><path class="flame" d="M134 745c5 6 6 10 3 14-2 3-6 3-8 0-2-4 2-7 5-14z" fill="#ffd257"/></g>
<g class="n"><g transform="rotate(72 252 776)"><rect x="247" y="764" width="9" height="20" rx="3" fill="#bfe1f2"/><rect x="249.500" y="759" width="4" height="5" fill="#ff5c3f"/></g><path d="M290 772c6-10 16-10 22 0l4 10c-8 5-24 5-30 0z" fill="#f3f3f7"/><rect x="66" y="772" width="10" height="15" rx="2" fill="#ff5c3f" transform="rotate(-24 70 780)"/><path d="M338 766l12 3-3 12-12-3z" fill="#f2c53a"/><g transform="rotate(-60 190 790)"><rect x="186" y="780" width="8" height="18" rx="3" fill="#bfe1f2"/></g></g></g>`;
const TABS = ['camp', 'guide', 'trips', 'ranger'],
  TI = {
    camp: '<path d="M3 19L12 5l9 14zM12 11l-3 8M12 11l3 8"/>',
    guide: '<path d="M5 5h5a2 2 0 0 1 2 2v12a2 2 0 0 0-2-2H5zM19 5h-5a2 2 0 0 0-2 2v12a2 2 0 0 1 2-2h5z"/>',
    trips: '<path d="M5 19V11M12 19V5M19 19v-5"/>',
    ranger: '<path d="M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6z"/><path d="M9 11.500l2.200 2.200L15.500 9.500"/>',
  };
function tabs(on) {
  let n = $('#tabs');
  if (!on) {
    n && n.remove();
    app.classList.remove('tabbed');
    return;
  }
  if (!n) {
    n = document.createElement('nav');
    n.id = 'tabs';
    app.append(n);
  }
  app.classList.add('tabbed');
  n.innerHTML = TABS.map(
    (k) =>
      `<button data-k="${k}"${k === on ? ' class="on" aria-current="page"' : ''}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${TI[k]}</svg>${t('tab_' + k)}</button>`,
  ).join('');
  n.querySelectorAll('button').forEach(
    (b) => (b.onclick = () => ({ camp: home, guide, trips, ranger: () => ranger() })[b.dataset.k]()),
  );
}
const COLORS = {
  bottle: '#2f8fd0',
  film: '#ff5c3f',
  can: '#8a94a6',
  cup: '#b57bd6',
  paper: '#d9b26a',
  cig: '#7a5c4a',
  cap: '#1aa39a',
  glass: '#4fae6d',
  box: '#e08a3c',
  cutlery: '#e86fa0',
  other: '#9a94b0',
};
const countKinds = (l) =>
  l.reduce((m, d) => {
    const k = d.mine ? 'other' : d.k;
    m[k] = (m[k] || 0) + 1;
    return m;
  }, {});
const topKind = (k) => Object.entries(k || {}).sort((a, b) => b[1] - a[1])[0]?.[0] || 'other';
const tipFor = (k) => T[L].tips[topKind(k)] || T[L].tips.other;
function saveTrip() {
  const l = mem.get('trips', []);
  l.unshift({ t: Date.now(), n: firstN(), k: S.k0 || {}, x: S.sample ? 1 : 0 });
  mem.set('trips', l.slice(0, 40));
}
const dayName = (d) =>
  new Date(d).toLocaleDateString(L === 'ar' ? 'ar-AE-u-nu-latn' : 'en-GB', { day: 'numeric', month: 'long' });
function trips() {
  setP(0.75);
  const l = mem.get('trips', []),
    sum = l.reduce((s, x) => s + x.n, 0);
  show(
    'trips',
    `${bar(`<b class="ttl">${t('tab_trips')}</b>`, langB())}<div class="day"><div><b>${l.length}</b><span>${t('trN')}</span></div><div><b>${sum}</b><span>${t('rItems')}</span></div><div><b>${l.length > 1 && l[1].n ? Math.round(((l[0].n - l[1].n) / l[1].n) * 100) + '%' : '–'}</b><span>${t('trC')}</span></div></div>
  <div class="list">${l.length ? l.map((x, i) => `<button class="row" data-i="${i}"><span class="dot" style="background:${COLORS[topKind(x.k)] || COLORS.other};color:#fff">${x.n}</span><span><b>${dayName(x.t)}</b><small>${x.n ? t('trTop', { k: kind(topKind(x.k)) }) : t('clean')}${x.x ? ' · ' + t('frS') : ''}</small></span></button>`).join('') : `<div class="home"><h1>${t('trE')}</h1><p>${t('trEP')}</p></div><button class="go" id="ex">${t('trX')}</button>`}</div>`,
  );
  tabs('trips');
  on('#ex', () => trip({ t: Date.now(), n: 9, k: { bottle: 5, film: 2, can: 1, cup: 1 } }, { n: 14 }, true));
  app.querySelectorAll('[data-i]').forEach((b) => (b.onclick = () => trip(l[+b.dataset.i], l[+b.dataset.i + 1])));
}
function trip(x, prev, example) {
  setP(1);
  const rows = Object.entries(x.k || {}).sort((a, b) => b[1] - a[1]),
    all = rows.reduce((s, r) => s + r[1], 0) || 1,
    top = topKind(x.k),
    re = rows.filter((r) => RECYCLE.has(r[0])).reduce((s, r) => s + r[1], 0),
    d = prev ? x.n - prev.n : 0,
    why = ['film', 'bottle', 'cap', 'cup', 'box', 'cutlery', 'cloth'].includes(top) ? 'camel' : 'sixty';
  show(
    'trip',
    `${bar(`<button class="round" id="cx" aria-label="${t('back')}">${ic('back')}</button>`, example ? `<span class="pill">${t('exa')}</span>` : '')}<div class="rep"><b>${x.n}</b><h1>${t('repH')}</h1></div>
  <div class="card page">${prev ? `<p class="cmp ${d < 0 ? 'good' : ''}">${t(d < 0 ? 'less' : d > 0 ? 'more2' : 'same2', { n: Math.abs(d) })}</p>` : ''}
  ${rows.length ? `<h2>${t('repW')}</h2><ul class="bars">${rows.map(([k, n]) => `<li><span>${esc(kind(k))}</span><i><u style="width:${Math.max(6, (n / rows[0][1]) * 100)}%;background:${COLORS[k] || COLORS.other}"></u></i><b>${n}</b></li>`).join('')}</ul><p class="sub">${re ? t('repB', { a: re, b: all - re }) + ' ' : ''}${t('repG')}</p>` : `<p class="sub">${t('repZ')}</p>`}
  ${rows.length ? `<div class="tipc"><h2>${t('repT')}</h2><p>${esc(T[L].tips[top] || T[L].tips.other)}</p></div><h2>${t('repY')}</h2><p class="sub">${t('why_' + why)} <a target="_blank" rel="noopener" href="${why === 'camel' ? 'https://hdl.handle.net/11250/2764304' : 'https://kvia.com/entertainment/cnn-style/2022/09/28/the-man-who-knows-every-sand-dune-in-the-desert/'}">${t('src')}</a></p>` : ''}
  ${!example && S.st === 'done' && S.base ? `<button class="go" id="sh">${ic('share')}${t('share')}</button>` : ''}<button class="txt" id="bk">${t(example ? 'back' : 'trAll')}</button></div>`,
  );
  tabs('trips');
  on('#cx', () => trips());
  on('#bk', () => trips());
  on('#sh', shareIt);
}
const PACK = ['bags', 'jug', 'cups', 'boxes', 'tin', 'light', 'aid', 'water', 'gauge', 'power'];
function guide() {
  setP(0.5);
  const pk = mem.get('pack', {}),
    done = PACK.filter((k) => pk[k]).length,
    G = T[L].g;
  show(
    'guide',
    `${bar(`<b class="ttl">${t('tab_guide')}</b>`, langB())}<div class="wx" id="wx"><p>${t('wxL')}</p></div><div class="card page">
  <details open><summary>${t('gPack')}<em>${done}/${PACK.length}</em></summary><ul class="pk">${PACK.map((k) => `<li><button data-k="${k}" class="${pk[k] ? 'on' : ''}" aria-pressed="${!!pk[k]}"><i>${ic('ok')}</i>${G.pack[k]}</button></li>`).join('')}</ul></details>
  <details><summary>${t('gRule')}</summary><table>${G.rules.map(([a, b]) => `<tr><td>${a}</td><td>${b}</td></tr>`).join('')}</table><p class="sub">${t('gRuleS')} <a target="_blank" rel="noopener" href="https://www.gulftoday.ae/news/2026/01/02/al-dhafra-municipality-urges-public-to-avoid-fines-on-camping-in-public-places">Gulf Today</a> · <a target="_blank" rel="noopener" href="https://gulfnews.com/living-in-uae/ask-us/abu-dhabi-cracks-down-on-littering-with-fines-up-to-dh4000-what-you-need-to-know-1.500040831">Gulf News</a></p></details>
  <details><summary>${t('gLeave')}</summary><ol class="stp">${G.leave.map((x) => `<li>${x}</li>`).join('')}</ol></details>
  <details><summary>${t('gLife')}</summary>${G.life.map(([a, b]) => `<div class="life"><b>${a}</b><p>${b}</p></div>`).join('')}</details>
  <details><summary>${t('gHelp')}</summary><div class="sos">${[
    ['999', 0],
    ['998', 1],
    ['997', 2],
    ['995', 3],
  ]
    .map(([n, i]) => `<a href="tel:${n}"><b>${n}</b>${G.sos[i]}</a>`)
    .join('')}</div></details></div>`,
  );
  tabs('guide');
  weather();
  app.querySelectorAll('.pk button').forEach(
    (b) =>
      (b.onclick = () => {
        const p = mem.get('pack', {});
        p[b.dataset.k] = !p[b.dataset.k];
        mem.set('pack', p);
        b.classList.toggle('on', p[b.dataset.k]);
        b.setAttribute('aria-pressed', !!p[b.dataset.k]);
        if (p[b.dataset.k]) tone(PACK.filter((k) => p[k]).length - 1);
        app.querySelector('summary em').textContent = PACK.filter((k) => p[k]).length + '/' + PACK.length;
      }),
  );
}
async function weather() {
  let w = mem.get('wx', null);
  const draw = () => {
    const e = $('#wx');
    if (!e) return;
    if (!w) {
      e.innerHTML = `<p>${t('wxN')}</p>`;
      return;
    }
    const g = w.gust;
    e.innerHTML = `<div><b>${w.now}°</b><span>${t('wxH')}</span></div><div><b>${w.low}°</b><span>${t('wxT')}</span></div><div><b>${g}</b><span>${t('wxG')}</span></div><p>${t(g >= 40 ? 'wxW' : w.low <= 10 ? 'wxC' : 'wxO')}</p>`;
  };
  if (w) draw();
  if (!w || Date.now() - w.at > 1800000)
    try {
      const j = await (
        await fetch(
          'https://api.open-meteo.com/v1/forecast?latitude=22.98&longitude=53.78&current=temperature_2m&daily=temperature_2m_min,wind_gusts_10m_max&timezone=Asia%2FDubai&forecast_days=2',
        )
      ).json();
      w = {
        now: Math.round(j.current.temperature_2m),
        low: Math.round(j.daily.temperature_2m_min[1]),
        gust: Math.round(j.daily.wind_gusts_10m_max[0]),
        at: Date.now(),
      };
      mem.set('wx', w);
    } catch {}
  draw();
}
function markedPhoto(cv, dets) {
  const c = document.createElement('canvas');
  c.width = cv.width;
  c.height = cv.height;
  const x = c.getContext('2d');
  x.drawImage(cv, 0, 0);
  x.lineWidth = Math.max(3, cv.width / 220);
  x.strokeStyle = '#ff5c3f';
  dets
    .filter((d) => !d.no)
    .forEach((d) => x.strokeRect(d.b[0] * cv.width, d.b[1] * cv.height, d.b[2] * cv.width, d.b[3] * cv.height));
  return c;
}
function report(cv, dets, was = 0) {
  S.sel = -1;
  let loc = '';
  show(
    'report',
    `${photo(cv, dets)}<div class="card"><div class="head"></div><ul class="kinds"></ul><button class="go soft" id="loc">${t('rpL')}</button><button class="go" id="main">${ic('share')}${t('rpS')}</button><p class="fine" style="color:var(--mute)">${t('rpT')}</p></div><button class="round" id="cx" aria-label="${t('back')}" style="position:absolute;top:max(14px,env(safe-area-inset-top));inset-inline-start:16px;z-index:4">${ic('x')}</button>`,
  );
  const cnt = () => dets.filter((d) => !d.no).length,
    upd = () => {
      const n = cnt();
      app.querySelector('.head').innerHTML =
        `<b class="n${n ? '' : ' ok'}" id="n">0</b><div><h2>${t('rpH')}</h2><p>${t('miss')}</p></div>`;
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
  on('#loc', () => {
    const b = $('#loc');
    b.textContent = t('rpW');
    navigator.geolocation
      ? navigator.geolocation.getCurrentPosition(
          (p) => {
            loc = `https://maps.google.com/?q=${p.coords.latitude.toFixed(5)},${p.coords.longitude.toFixed(5)}`;
            b.textContent = t('rpD');
          },
          () => (b.textContent = t('rpX')),
          { enableHighAccuracy: true, timeout: 15000 },
        )
      : (b.textContent = t('rpX'));
  });
  on('#main', async () => {
    const k = Object.entries(countKinds(dets.filter((d) => !d.no)))
        .sort((a, b) => b[1] - a[1])
        .map(([a, n]) => `${kind(a)} ×${n}`)
        .join(', '),
      txt = `${t('rpM', { n: cnt() })} ${k}${loc ? '\n' + loc : ''}`,
      blob = await new Promise((y) => markedPhoto(cv, dets).toBlob(y, 'image/jpeg', 0.88)),
      f = new File([blob], 'litter-report.jpg', { type: 'image/jpeg' });
    try {
      if (navigator.canShare && navigator.canShare({ files: [f] }) && matchMedia('(pointer:coarse)').matches) {
        await navigator.share({ files: [f], text: txt });
        return;
      }
    } catch (e) {
      if (e.name === 'AbortError') return;
    }
    const l = document.createElement('a');
    l.href = URL.createObjectURL(f);
    l.download = 'litter-report.jpg';
    l.click();
    setTimeout(() => URL.revokeObjectURL(l.href), 9000);
    window.open('https://wa.me/?text=' + encodeURIComponent(txt), '_blank', 'noopener');
  });
}
