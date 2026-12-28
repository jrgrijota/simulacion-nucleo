// El núcleo atómico · base común: utilidades, datos de núclidos, dibujo y armazón de la página.
'use strict';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const INK = '#14212d', MUT = '#4a5b68', GR = '#8a98a4', NAR = '#a84a00', AZ = '#005a80', VER = '#17663f', CLA = '#c9d6e0';
const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), lerp = (a, b, t) => a + (b - a) * t;
const suave = t => t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t);
function rng(s) { return () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

/* ---------- números ---------- */
const SUPS = '⁰¹²³⁴⁵⁶⁷⁸⁹';
const sup = n => String(n).replace(/-/g, '⁻').replace(/\d/g, d => SUPS[d]);
const nf = (x, d = 0) => (Object.is(+x.toFixed(d), -0) ? 0 : x).toFixed(d).replace('.', i18n.lang === 'en' ? '.' : ',').replace('-', '−');
const miles = n => { const s = String(Math.round(Math.abs(n))); return (n < 0 ? '−' : '') + (s.length > 4 ? s.replace(/\B(?=(\d{3})+(?!\d))/g, ' ') : s); };
function sci(x, d = 2) { if (!x) return '0'; let e = Math.floor(Math.log10(Math.abs(x))), m = x / 10 ** e; if (+Math.abs(m).toFixed(d) >= 10) { m /= 10; e++; } return nf(m, d) + ' · 10' + sup(e); }
const masa = x => { const [a, b] = x.toFixed(6).split('.'); return a + (i18n.lang === 'en' ? '.' : ',') + b.slice(0, 3) + ' ' + b.slice(3); };
function paso(v) { const p = 10 ** Math.floor(Math.log10(v)), f = v / p; return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 5 ? 5 : 10) * p; }

/* ---------- núclidos ---------- */
const SIM = 'n H He Li Be B C N O F Ne Na Mg Al Si P S Cl Ar K Ca Sc Ti V Cr Mn Fe Co Ni Cu Zn Ga Ge As Se Br Kr Rb Sr Y Zr Nb Mo Tc Ru Rh Pd Ag Cd In Sn Sb Te I Xe Cs Ba La Ce Pr Nd Pm Sm Eu Gd Tb Dy Ho Er Tm Yb Lu Hf Ta W Re Os Ir Pt Au Hg Tl Pb Bi Po At Rn Fr Ra Ac Th Pa U Np Pu Am Cm Bk Cf Es Fm Md No Lr Rf Db Sg Bh Hs Mt Ds Rg Cn Nh Fl Mc Lv Ts Og'.split(' ');
const NOM = i18n.t("neutrón hidrógeno helio litio berilio boro carbono nitrógeno oxígeno flúor neón sodio magnesio aluminio silicio fósforo azufre cloro argón potasio calcio escandio titanio vanadio cromo manganeso hierro cobalto níquel cobre zinc galio germanio arsénico selenio bromo kriptón rubidio estroncio itrio circonio niobio molibdeno tecnecio rutenio rodio paladio plata cadmio indio estaño antimonio telurio yodo xenón cesio bario lantano cerio praseodimio neodimio prometio samario europio gadolinio terbio disprosio holmio erbio tulio iterbio lutecio hafnio tántalo wolframio renio osmio iridio platino oro mercurio talio plomo bismuto polonio astato radón francio radio actinio torio protactinio uranio neptunio plutonio americio curio berkelio californio einstenio fermio mendelevio nobelio lawrencio rutherfordio dubnio seaborgio bohrio hasio meitnerio darmstatio roentgenio copernicio nihonio flerovio moscovio livermorio teneso oganesón").split(' ');
const ME = 0.000549, MP = 1.007276, MN = 1.008665, MH = 1.007825, UMEV = 931.5;
const IDX = { '0-1': [1, 1.008665, 609.8, 'b'] };
for (const z in NUCLIDOS) for (const r of NUCLIDOS[z]) IDX[z + '-' + r[0]] = r;
function nucl(Z, A) {
  const r = IDX[Z + '-' + A]; if (!r) return null;
  const N = A - Z, B = Z ? (Z * 1.007825032 + N * 1.008664916 - r[1]) * 931.494 : 0;
  return { Z, A, N, m: r[1], t: r[2], modo: r[3], B, BA: A > 1 ? B / A : 0, sim: SIM[Z], nom: NOM[Z] + '-' + A };
}
// masa del núcleo: la del átomo menos la de sus Z electrones (se desprecia la energía de enlace de los electrones, como en los libros)
const mnuc = n => n.m - n.Z * 0.00054858;
// para cada A, el isóbaro de menor masa (el estable frente a beta)
const MEJOR = [];
for (const k in IDX) { const [z] = k.split('-').map(Number), r = IDX[k]; if (z && (!MEJOR[r[0]] || r[1] < MEJOR[r[0]].m)) MEJOR[r[0]] = nucl(z, r[0]); }
const Mayus = s => s[0].toUpperCase() + s.slice(1);
const iso = (Z, A, m = '') => `<sup>${A}${m}</sup>${SIM[Z]}`;
const isoU = (Z, A) => sup(A) + SIM[Z];
const isoAZ = (A, Z, s) => `<span style="white-space:nowrap"><span class="az"><i>${A}</i><i>${String(Z).replace('-', '−')}</i></span>${s}</span>`;
function tiempoTxt(s) {
  if (s < 0) return i18n.t("no medida");
  const a = s / 31556926;
  if (s < 1e-3) return sci(s, 1) + ' s';
  if (s < 1) return nf(s * 1000, s < .01 ? 1 : 0) + ' ms';
  if (s < 120) return nf(s, s < 10 ? 2 : 1) + ' s';
  if (s < 7200) return nf(s / 60, 1) + ' min';
  if (s < 172800) return nf(s / 3600, 1) + ' h';
  if (a < 2) return i18n.t("{0} días", { 0: nf(s / 86400, s < 8640000 ? 2 : 0) });
  if (a < 100) return i18n.t("{0} años", { 0: nf(a, 2) });
  if (a < 1e6) return i18n.t("{0} años", { 0: miles(+a.toPrecision(3)) });
  if (a < 1e13) { const m = a / 1e6; return i18n.t("{0} millones de años", { 0: (m < 100 ? nf(m, m < 10 ? 2 : 1) : miles(+m.toPrecision(3))) }); }
  return i18n.t("{0} años", { 0: sci(a, 1) });
}

/* ---------- dibujo ---------- */
const GRAD = {
  p: ['#ffc9a8', '#e8632c', '#7c2606'], n: ['#f4f8fb', '#9fb2c2', '#3f5263'], c: ['#d9fbff', '#35c3e6', '#0a6f8f'],
  d: ['#55687a', '#2c3d4d', '#18242f'], u: ['#e6ffd2', '#6fbf4a', '#2a5f18'], f: ['#fff1c4', '#e0a52c', '#7a5206'],
  ne: ['#ffffff', '#bfeaff', '#5aaedb'], e: ['#e8f4ff', '#4f9dff', '#143c96'], ep: ['#ffe6f3', '#ff6aa9', '#8c1650'], g8: ['#d7dee4', '#8a98a4', '#4a5b68']
};
const DEFS = Object.entries(GRAD).map(([k, c]) => `<radialGradient id="g${k}" cx="35%" cy="30%" r="75%"><stop offset="0" stop-color="${c[0]}"/><stop offset=".5" stop-color="${c[1]}"/><stop offset="1" stop-color="${c[2]}"/></radialGradient>`).join('') + `
<radialGradient id="glow" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#ffe9a0" stop-opacity=".95"/><stop offset=".4" stop-color="#ffb347" stop-opacity=".45"/><stop offset="1" stop-color="#ffb347" stop-opacity="0"/></radialGradient>
<linearGradient id="acero" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#5d6b77"/><stop offset=".35" stop-color="#c3ced7"/><stop offset=".6" stop-color="#8c99a5"/><stop offset="1" stop-color="#3d4852"/></linearGradient>
<linearGradient id="laton" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f1d58a"/><stop offset=".5" stop-color="#c79a3a"/><stop offset="1" stop-color="#7d5a14"/></linearGradient>
<linearGradient id="latonh" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8a651a"/><stop offset=".4" stop-color="#f1d58a"/><stop offset="1" stop-color="#8a651a"/></linearGradient>
<linearGradient id="papel" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fffdf5"/><stop offset="1" stop-color="#d9d2bd"/></linearGradient>
<linearGradient id="alu" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#f2f5f7"/><stop offset=".5" stop-color="#b4bfc8"/><stop offset="1" stop-color="#77848f"/></linearGradient>
<linearGradient id="plomo" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#7c8794"/><stop offset=".5" stop-color="#4d5762"/><stop offset="1" stop-color="#2b323a"/></linearGradient>
<filter id="som" x="-30%" y="-30%" width="160%" height="170%"><feDropShadow dx="0" dy="3" stdDeviation="3" flood-color="#000" flood-opacity=".45"/></filter>
<filter id="som1" x="-30%" y="-30%" width="160%" height="170%"><feDropShadow dx="0" dy="1" stdDeviation="1.2" flood-color="#000" flood-opacity=".5"/></filter>
` + [['fn', NAR], ['fa', AZ], ['fv', VER], ['fg', GR], ['fy', '#f4c36a'], ['fi', INK], ['fb', '#bfeaff']].map(([i, c]) => `<marker id="${i}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L10 5L0 10z" fill="${c}"/></marker>`).join('');
const T = (x, y, t, o = {}) => `<text x="${x}" y="${y}" font-size="${o.s || 15}" font-weight="${o.w || 500}" fill="${o.f || INK}" text-anchor="${o.a || 'start'}" ${o.x || ''}>${t}</text>`;
const f1 = x => (+x).toFixed(1);
// racimo de nucleones: posiciones fijas por (n, semilla); los tipos se dan aparte para poder cambiarlos uno a uno
function racimo(n, R, seed = 1) {
  const rn = Math.max(2.2, Math.min(R * .5, R * 1.18 / Math.sqrt(n))), pts = [];
  for (let i = 0; i < n; i++) { const rr = n == 1 ? 0 : (R - rn) * Math.sqrt((i + .5) / n), th = i * 2.39996 + seed; pts.push({ x: rr * Math.cos(th), y: rr * Math.sin(th), rr, i }); }
  return { rn, pts };
}
function tiposDe(Z, N, seed = 1) { const r = rng(seed), t = []; for (let i = 0; i < Z + N; i++) t.push(i < Z ? 'p' : 'n'); for (let i = t.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1));[t[i], t[j]] = [t[j], t[i]]; } return t; }
function nucSVG(cx, cy, Z, N, R, seed = 1, tipos) {
  const { rn, pts } = racimo(Z + N, R, seed); tipos = tipos || tiposDe(Z, N, seed);
  return `<g filter="url(#som)">` + [...pts].sort((a, b) => b.rr - a.rr).map(p => `<circle cx="${f1(cx + p.x)}" cy="${f1(cy + p.y)}" r="${f1(rn)}" fill="url(#g${tipos[p.i]})" stroke="#0a131c" stroke-opacity=".35" stroke-width=".6"/>`).join('') + `</g>`;
}
// lienzos nítidos aunque la página esté escalada
function lienzo(cv, w, h) {
  const q = Math.min(3, (window.devicePixelRatio || 1) * (window.__k || 1)), W = Math.round(w * q), H = Math.round(h * q);
  if (cv.width != W || cv.height != H) { cv.width = W; cv.height = H; }
  const c = cv.getContext('2d'); c.setTransform(q, 0, 0, q, 0, 0); c.clearRect(0, 0, w, h); c.q = q; return c;
}
const SPR = {};
function bola(c, x, y, r, tipo) {
  const q = c.q || 1, k = tipo + ':' + Math.round(r * q * 4);
  let s = SPR[k];
  if (!s) { const d = Math.ceil(r * q * 2) + 2; s = SPR[k] = document.createElement('canvas'); s.width = s.height = d; const g = s.getContext('2d'), R = r * q, o = d / 2, G = GRAD[tipo], gr = g.createRadialGradient(o - R * .3, o - R * .4, 0, o - R * .3, o - R * .4, R * 1.5); gr.addColorStop(0, G[0]); gr.addColorStop(.5, G[1]); gr.addColorStop(1, G[2]); g.fillStyle = gr; g.beginPath(); g.arc(o, o, R, 0, 7); g.fill(); s.d = d / q; }
  c.drawImage(s, x - s.d / 2, y - s.d / 2, s.d, s.d);
}
function resplandor(c, x, y, r, a = 1) { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(255,233,160,${.95 * a})`); g.addColorStop(.4, `rgba(255,179,71,${.45 * a})`); g.addColorStop(1, 'rgba(255,179,71,0)'); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }

/* ---------- sonido del contador ---------- */
let AC = null, ultClic = 0;
function clic() {
  if (!S.sonido) return;
  try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); const t = AC.currentTime; if (t - ultClic < .025) return; ultClic = t; const o = AC.createOscillator(), g = AC.createGain(); o.type = 'square'; o.frequency.value = 1700; g.gain.setValueAtTime(.07, t); g.gain.exponentialRampToValueAtTime(.0001, t + .03); o.connect(g).connect(AC.destination); o.start(t); o.stop(t + .04); } catch (e) { }
}

/* ---------- estado y armazón ---------- */
const P = new URLSearchParams(location.search);
const S = { modo: 'semivida', nivel: 'bach', vel: 1, sonido: false, masas: 'nuc', valle: false, preg: {}, amp: null };
const MODOS = {}, ORDEN = ['desint', 'semivida', 'enlace', 'cadena'];
const M = () => MODOS[S.modo];
const movil = () => document.documentElement.classList.contains('movil');
function html(el, s) {
  if (el.__s === s) return; el.__s = s;
  const a = document.activeElement; let sel = null;
  if (a && a !== document.body && el.contains(a)) sel = a.dataset.a ? `[data-a="${a.dataset.a}"]` : a.dataset.i ? `[data-i="${a.dataset.i}"]` : null;
  el.innerHTML = s;
  if (sel) { const n = el.querySelector(sel); if (n) n.focus({ preventScroll: true }); }
}
const pon = (id, t) => { const e = document.getElementById(id); if (e && e.__t !== t) { e.__t = t; e.innerHTML = t; } };
const chip = (a, t, on, x = '') => `<button type="button" class="chip${on ? ' on' : ''}" data-a="${a}" aria-pressed="${!!on}" ${x}>${t}</button>`;
const AMPI = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M14 4h6v6M10 20H4v-6M20 4l-7 7M4 20l7-7"/></svg>';

function pinta(q = 'bvmdcp') {
  const m = M();
  if (q.includes('b')) html($('#barra'), m.barra());
  if (q.includes('v')) m.visor($('#vis'));
  if (q.includes('m')) { html($('#man'), m.mandos()); pon('t-man', m.titMan()); pon('n-man', m.notaMan ? m.notaMan() : ''); }
  if (q.includes('d')) {
    pon('t-dia', m.titDia()); pon('n-dia', m.notaDia());
    m.diag($('#dia'));
    html($('#dia-bot'), (m.amplia || []).map(g => `<button type="button" class="ampb" style="left:${g.x}px;top:${g.y}px" data-a="amp:${g.id}" title="${i18n.t('Ampliar la gráfica')}" aria-label="${i18n.t('Ampliar la gráfica: {0}', { 0: g.t })}">${AMPI}</button>`).join(''));
    if (S.amp) pintaAmp();
  }
  if (q.includes('c')) { html($('#cu'), m.cuenta()); pon('n-cu', m.notaCu()); }
  if (q.includes('p')) pintaPiensa();
}
const svgDia = (inner, W = 572, H = 608) => `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${i18n.t('Diagrama')}">${inner}</svg>`;
function pintaAmp() {
  const m = M(), g = (m.amplia || []).find(g => g.id == S.amp), el = $('#amp');
  if (!g) { S.amp = null; el.hidden = true; return; }
  el.hidden = false;
  html(el, `<div class="pc"><h2>${g.t}</h2><button type="button" class="btn peq" data-a="amp:">${i18n.t('Cerrar ✕')}</button></div>` + svgDia(g.fn(1340, 606), 1340, 606));
}
function pintaPiensa() {
  const m = M(), L = m.preguntas, e = S.preg[S.modo] = S.preg[S.modo] || { i: 0, r: -1 }, p = L[e.i];
  pon('n-pi', i18n.t("{0} de {1}", { 0: e.i + 1, 1: L.length }));
  let h = `<p>${p.q}</p>`;
  if (e.r < 0) h += p.o.map((o, k) => `<button type="button" class="op" data-a="op:${k}"><i></i><span>${o}</span></button>`).join('');
  else {
    const ok = e.r == p.ok;
    h += `<div class="exp" style="margin-top:0"><b class="${ok ? 'bien' : 'sube'}">${ok ? i18n.t("Eso es.") : i18n.t("No.")}</b> ${ok ? p.e : (p.p && p.p[e.r]) || p.pista || i18n.t("Míralo en la simulación y prueba otra vez.")}</div>
    <div class="pnav">${ok ? '' : i18n.t("<button type=\"button\" class=\"btn\" data-a=\"op:-1\">Probar otra vez</button>")}${ok && p.b ? `<button type="button" class="btn" data-a="${p.b[0]}">${p.b[1]}</button>` : ''}<span class="f1"></span><button type="button" class="btn${ok ? ' pri' : ''}" data-a="preg:1">Siguiente ›</button></div>`;
  }
  html($('#pi'), h);
}
function aviso(t, ms = 2600) { const a = $('#aviso'); a.textContent = t; a.hidden = false; clearTimeout(aviso.t); aviso.t = setTimeout(() => a.hidden = true, ms); }
function dialogo(t, c) { const d = $('#dlg'); $('#dlg-t').textContent = t; $('#dlg-c').innerHTML = c; d.style.zoom = movil() ? 1 : Math.max(1, window.__k || 1); if (!d.open) d.showModal(); }
function ajustesHTML() {
  const f = (t, k, ops) => `<div class="aj"><b>${t}</b>${ops.map(([v, n]) => chip(`aj:${k}:${v}`, n, String(S[k]) == String(v))).join('')}</div>`;
  return i18n.t("{0}<p class=\"fino\">La velocidad lenta sirve de cámara lenta en todos los modos. En Reacción en cadena hay además «Pausa» y «Paso»; en Semivida, «+ 1 semivida»; en Desintegraciones, cada emisión es un paso.</p>", { 0: f(i18n.t("Nivel de las ecuaciones"), 'nivel', [['eso', i18n.t("4.º ESO (sin neutrinos)")], ['bach', i18n.t("2.º Bachillerato")]]) +
    f(i18n.t("Velocidad"), 'vel', [[.4, i18n.t("Lenta")], [1, i18n.t("Normal")], [2.5, i18n.t("Rápida")]]) +
    f(i18n.t("Sonido del contador"), 'sonido', [[false, i18n.t("Apagado")], [true, i18n.t("Encendido")]]) +
    f(i18n.t("Masas en «La cuenta»"), 'masas', [['nuc', i18n.t("Del núcleo")], ['ato', i18n.t("Del átomo (las de las tablas)")]]) +
    f(i18n.t("Curva de energía de enlace"), 'valle', [[false, i18n.t("Como en los libros")], [true, i18n.t("Como un valle")]]) });
}
const AYUDA_PIE = i18n.t("<p class=\"fino\">Datos: masas atómicas de la evaluación AME2020 y semividas y modos de desintegración de NUBASE2020 (3557 núclidos, incluidos en la simulación). Se usan, como en los libros de texto, 5730 años para el carbono-14 y 4,47 · 10⁹ años para el uranio-238 (NUBASE2020 da 5700 y 4,46 · 10⁹); 1 u equivale a 931,5 MeV. Los modelos no están a escala y los colores son un código: los nucleones no tienen color.</p>");
function enlaceURL() {
  const q = new URLSearchParams({ modo: S.modo }), e = M().enlace();
  for (const k in e) if (e[k] !== undefined && e[k] !== null && e[k] !== '') q.set(k, e[k]);
  if (S.nivel != 'bach') q.set('nivel', S.nivel); if (S.valle) q.set('valle', 1); if (S.masas != 'nuc') q.set('masas', S.masas);
  return location.origin + location.pathname + '?' + q;
}
function cambiaModo(k) {
  if (!MODOS[k]) return;
  if (M() && M().sale) M().sale();
  S.modo = k; S.amp = null; $('#amp').hidden = true;
  const m = M();
  $('#p-cu').style.height = m.hc + 'px'; $('#p-pi').style.top = (118 + m.hc) + 'px'; $('#p-pi').style.height = (638 - m.hc) + 'px';
  html($('#modos'), ORDEN.map(o => `<button type="button" data-a="modo:${o}" aria-pressed="${o == k}">${MODOS[o].nombre}</button>`).join(''));
  $('#vis').innerHTML = ''; $('#vis').__s = null; $('#dia').innerHTML = ''; $('#dia').__s = null;
  if (m.entra) m.entra();
  pon('curso', m.curso);
  pinta();
}
function accion(el, ev) {
  const [a, ...r] = el.dataset.a.split(':');
  switch (a) {
    case 'modo': cambiaModo(r[0]); break;
    case 'ayuda': dialogo(i18n.t("Cómo se usa · {0}", { 0: M().nombre }), M().ayuda + AYUDA_PIE); break;
    case 'ajustes': dialogo(i18n.t("Ajustes"), ajustesHTML()); break;
    case 'aj': { const k = r[0], v = r[1]; S[k] = v == 'true' ? true : v == 'false' ? false : isNaN(v) ? v : +v; $('#dlg-c').innerHTML = ajustesHTML(); const b = $(`#dlg-c [data-a="${el.dataset.a}"]`); b && b.focus(); if (M().ajuste) M().ajuste(k); pinta(); break; }
    case 'reinicia': M().ini(); S.preg[S.modo] = { i: 0, r: -1 }; cambiaModo(S.modo); break;
    case 'completa': if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen && document.documentElement.requestFullscreen().catch(() => { }); break;
    case 'enlace': { const u = enlaceURL(); (navigator.clipboard ? navigator.clipboard.writeText(u) : Promise.reject()).then(() => aviso(i18n.t("Enlace copiado: abre la simulación tal como está ahora.")), () => dialogo(i18n.t("Enlace para clase"), i18n.t("<p>Copia esta dirección: abre la simulación tal como está ahora.</p><p style=\"word-break:break-all\"><b>{0}</b></p>", { 0: u.replace(/&/g, '&amp;') }))); break; }
    case 'amp': S.amp = r[0] || null; if (S.amp) { pintaAmp(); const b = $('#amp button'); b && b.focus(); } else { $('#amp').hidden = true; } break;
    case 'op': S.preg[S.modo].r = +r[0]; pintaPiensa(); { const b = $('#pi .btn.pri') || $('#pi .btn') || $('#pi .op'); b && b.focus({ preventScroll: true }); } break;
    case 'preg': { const e = S.preg[S.modo]; e.i = (e.i + +r[0] + M().preguntas.length) % M().preguntas.length; e.r = -1; pintaPiensa(); const b = $('#pi .op'); b && b.focus({ preventScroll: true }); break; }
    case 'ir': cambiaModo(r[0]); break;
    default: M().accion(a, r, el, ev);
  }
}
function ajusta() {
  // clientWidth: ancho real de la pantalla del móvil (innerWidth crece con el #app de 1366 px y nunca entraba en modo móvil)
  const iw = document.documentElement.clientWidth || innerWidth, ih = document.documentElement.clientHeight || innerHeight;
  const mov = iw <= 760, app = $('#app');
  document.documentElement.classList.toggle('movil', mov);
  if (mov) { window.__k = 1; app.style.transform = ''; app.style.left = ''; app.style.top = ''; document.documentElement.style.setProperty('--zv', Math.min(1, (iw - 18) / 400)); }
  else { const k = Math.min(iw / 1366, ih / 768); window.__k = k; app.style.transform = `scale(${k})`; app.style.left = Math.max(0, (iw - 1366 * k) / 2) + 'px'; app.style.top = Math.max(0, (ih - 768 * k) / 2) + 'px'; }
  if (M()) pinta('vd');
}
