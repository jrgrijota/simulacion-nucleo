// Modo 2 · Semivida: una muestra que se apaga al azar, la ley que la describe y la datación.
(function () {
  'use strict';
  const ANO = 31556926;
  const ISO = {
    C14: { Z: 6, A: 14, T: 5730, u: i18n.t("años"), seg: ANO, h: [7, 14], modo: 'b', bin: 1000, binT: i18n.t("cada 1000 años"), lu: i18n.t('a⁻¹'), ya: i18n.t("ya es nitrógeno-14"), uso: i18n.t("datación") },
    I131: { Z: 53, A: 131, T: 8.02, u: i18n.t("días"), seg: 86400, h: [54, 131], modo: 'b', bin: 2, binT: i18n.t("cada 2 días"), lu: 'd⁻¹', ya: i18n.t("ya es xenón-131"), uso: i18n.t("medicina") },
    Co60: { Z: 27, A: 60, T: 5.27, u: i18n.t("años"), seg: ANO, h: [28, 60], modo: 'b', bin: 1, binT: i18n.t("cada año"), lu: i18n.t('a⁻¹'), ya: i18n.t("ya es níquel-60"), uso: i18n.t("radioterapia") },
    Rn222: { Z: 86, A: 222, T: 3.82, u: i18n.t("días"), seg: 86400, h: [84, 218], modo: 'a', bin: 1, binT: i18n.t("cada día"), lu: 'd⁻¹', ya: i18n.t("ya no es radón-222"), uso: i18n.t("gas de los sótanos") },
    U238: { Z: 92, A: 238, T: 4.47e9, u: i18n.t("años"), seg: ANO, h: [90, 234], modo: 'a', bin: 1e9, binT: i18n.t("cada 1000 millones de años"), lu: i18n.t('a⁻¹'), ya: i18n.t("ya no es uranio-238"), uso: i18n.t("edad de la Tierra") }
  };
  const MUE = {
    madera: { n: i18n.t("Madera de un barco"), iso: 'C14', f: .25, t: i18n.t("queda el <b>25 %</b> del carbono-14 que tenía el árbol vivo."), fin: i18n.t("Dos semividas justas: 2 · 5730.") },
    hueso: { n: i18n.t("Hueso"), iso: 'C14', f: .70, t: i18n.t("queda el <b>70 %</b> del carbono-14 que tenía el animal vivo."), fin: i18n.t("Aproximadamente media semivida.") },
    roca: { n: i18n.t("Roca"), iso: 'C14', trampa: i18n.t("Una roca nunca estuvo viva: no tomó carbono-14 del aire, así que no hay nada que medir. Las rocas se datan con isótopos de semivida muy larga, como el uranio-238."), boton: ['datar:meteorito', i18n.t("Datarla con uranio-238")] },
    dino: { n: i18n.t("Hueso de dinosaurio"), iso: 'C14', trampa: i18n.t("Los últimos dinosaurios murieron hace 66 millones de años: más de 11 500 semividas del carbono-14. No queda ni un núcleo que medir. El carbono-14 solo sirve hasta unos 50 000 años (9 semividas: queda 1 de cada 500) y solo para lo que estuvo vivo.") },
    meteorito: { n: i18n.t("Roca"), iso: 'U238', f: .5, t: i18n.t("queda el <b>50 %</b> del uranio-238 que tenía al formarse."), fin: i18n.t("Una semivida: la edad de los meteoritos y de la Tierra.") }
  };
  const TAM = [16, 100, 400, 10000];
  let E, tau, evt, ord;
  const I = () => ISO[E.iso], lam = () => Math.LN2 / I().T;
  function sortea() {
    const r = rng(E.seed), n = E.n; tau = new Float64Array(n);
    for (let i = 0; i < n; i++) tau[i] = -Math.log(1 - r()) / Math.LN2;
    ord = Array.from({ length: n }, (_, i) => i).sort((a, b) => tau[a] - tau[b]);
    evt = Float64Array.from(ord, i => tau[i]);
  }
  function cuantos(ev, tt) { let a = 0, b = ev.length; while (a < b) { const m = a + b >> 1; if (ev[m] <= tt) a = m + 1; else b = m; } return a; }
  const quedan = () => E.n - cuantos(evt, E.t / I().T);
  function fT(t, corto) {
    const T = I().T;
    if (T > 1e6) return t ? sci(t, 2) + (corto ? '' : i18n.t(" años")) : '0' + (corto ? '' : i18n.t(" años"));
    if (T >= 1000) return miles(Math.round(t / 10) * 10) + (corto ? '' : ' ' + I().u);
    return nf(t, 2) + (corto ? '' : ' ' + I().u);
  }
  const fLam = () => { const l = lam(); return (l >= .01 ? nf(l, 4) : sci(l, 2)) + ' ' + I().lu; };
  const fLamN = () => { const l = lam(); return l >= .01 ? nf(l, 4) : sci(l, 2); };
  function ini() { E = { iso: 'C14', n: 400, seed: 77, t: 8000, marcha: false, obj: null, prev: [], marca: -1, real: false, datar: null }; sortea(); }
  function geo(n) {
    if (n == 16) return { c: 4, dx: 58, dy: 58, x0: 113, y0: 82, r: 22 };
    if (n == 100) return { c: 10, dx: 24.5, dy: 24.5, x0: 89.7, y0: 58, r: 9.5 };
    if (n == 400) return { c: 25, dx: 14.6, dy: 15.4, x0: 24.5, y0: 50, r: 5.7 };
    return { c: 125, dx: 2.9, dy: 3.05, x0: 20.2, y0: 48, r: 1.2 };
  }
  function dibujaVisor() {
    const cv = $('#sv-cv'); if (!cv) return;
    const c = lienzo(cv, 400, 360), g = geo(E.n), tt = E.t / I().T, k = cuantos(evt, tt);
    if (E.n <= 400) for (let j = Math.max(0, k - 3); j < k; j++) { const i = ord[j], x = g.x0 + (i % g.c) * g.dx, y = g.y0 + Math.floor(i / g.c) * g.dy; resplandor(c, x, y, g.r * 3); c.strokeStyle = '#ffe08a'; c.lineWidth = 1.6; c.beginPath(); c.arc(x, y, g.r + 3.8, 0, 7); c.stroke(); }
    if (E.n > 400) { for (let i = 0; i < E.n; i++) { c.fillStyle = tau[i] > tt ? '#35c3e6' : '#2a3a49'; c.fillRect(g.x0 + (i % g.c) * g.dx - 1.2, g.y0 + Math.floor(i / g.c) * g.dy - 1.2, 2.3, 2.3); } }
    else for (let i = 0; i < E.n; i++) bola(c, g.x0 + (i % g.c) * g.dx, g.y0 + Math.floor(i / g.c) * g.dy, g.r, tau[i] > tt ? 'c' : 'd');
    if (E.marca >= 0 && E.marca < E.n) { const i = E.marca, x = g.x0 + (i % g.c) * g.dx, y = g.y0 + Math.floor(i / g.c) * g.dy, r = Math.max(g.r + 5, 7); c.strokeStyle = '#fff'; c.lineWidth = 2; c.setLineDash([4, 3]); c.beginPath(); c.arc(x, y, r, 0, 7); c.stroke(); c.setLineDash([]); }
    const q = E.n - k;
    let pie = i18n.t("Quedan <span class=\"cian\">{0}</span> de {1}. Ninguno avisa antes.", { 0: miles(q), 1: miles(E.n) });
    if (E.marca >= 0) { const tm = tau[E.marca]; pie = tm > tt ? i18n.t("<b>Tu núcleo</b> sigue ahí tras {0} semividas.", { 0: nf(tt, 2) }) : i18n.t("<b>Tu núcleo</b> se desintegró a las {0} semividas.", { 0: nf(tm, 2) }); }
    pon('sv-pie', pie);
  }
  function dibujaCinta() {
    const cv = $('#sv-cinta'); if (!cv) return;
    const c = lienzo(cv, 374, 32), tt = E.t / I().T, k = cuantos(evt, tt);
    c.fillStyle = '#f5f1e4'; c.strokeStyle = '#d9cfae'; c.beginPath(); c.roundRect(.5, 2.5, 373, 27, 4); c.fill(); c.stroke();
    c.strokeStyle = INK; c.lineWidth = 1; c.globalAlpha = E.n > 400 ? .1 : E.n > 100 ? .75 : .9;
    c.beginPath(); for (let j = 0; j < k; j++) { const x = 4 + evt[j] / 4 * 366; c.moveTo(x, 6); c.lineTo(x, 22 + (ord[j] * 7919 % 40) / 10); } c.stroke(); c.globalAlpha = 1;
    const x = 4 + Math.min(4, tt) / 4 * 366; c.strokeStyle = '#b42318'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(x, 2); c.lineTo(x, 30); c.stroke();
  }
  function camino(ev, n, tmax, x, y) {
    const k = cuantos(ev, tmax); let s = `M${f1(x(0))} ${f1(y(n))}`;
    if (n <= 400) { let N = n; for (let j = 0; j < k; j++) { s += `H${f1(x(ev[j]))}`; N--; s += `V${f1(y(N))}`; } }
    else { const m = 320; for (let j = 1; j <= m; j++) { const t = tmax * j / m; s += `L${f1(x(t))} ${f1(y(n - cuantos(ev, t)))}`; } }
    return s + `H${f1(x(tmax))}`;
  }
  /* gráfica N-t en una caja W x H (el eje de abajo queda a H − 70) */
  function gNT(W, H) {
    const i = I(), n = E.n, tt = Math.min(4, E.t / i.T), xa = 62, xb = W - 20, yb = H - 70, ya = 44;
    const x = t => xa + t / 4 * (xb - xa), y = N => yb - N / n * (yb - ya), q = n - cuantos(evt, tt);
    const nReal = 1e-6 / nucl(i.Z, i.A).m * 6.02214e23, eR = Math.floor(Math.log10(nReal));
    let d = T(22, 24, E.real ? i18n.t("Núcleos que quedan en 1 µg (· 10{0})", { 0: sup(eR) }) : i18n.t("Núcleos que quedan"), { w: 700 });
    d += `<line x1="${xa}" y1="36" x2="${xa}" y2="${yb}" stroke="#7d8d9a" stroke-width="1.5"/><line x1="${xa}" y1="${yb}" x2="${xb}" y2="${yb}" stroke="#7d8d9a" stroke-width="1.5"/>`;
    [0, .25, .5, .75, 1].forEach(f => { const N = n * f; d += `<line x1="${xa - 5}" y1="${y(N)}" x2="${xa}" y2="${y(N)}" stroke="#7d8d9a" stroke-width="1.5"/>${T(xa - 10, y(N) + 5, E.real ? (f ? nf(nReal * f / 10 ** eR, 2) : '0') : miles(N), { a: 'end', f: MUT })}${f ? `<line x1="${xa}" y1="${y(N)}" x2="${xb}" y2="${y(N)}" stroke="#eef2f5"/>` : ''}`; });
    const gig = i.T > 1e6;
    [1, 2, 3, 4].forEach(k => { d += `<line x1="${x(k)}" y1="${yb}" x2="${x(k)}" y2="${yb + 6}" stroke="#7d8d9a" stroke-width="1.5"/>${T(x(k), yb + 23, gig ? nf(k * i.T / 1e9, 2) : i.T >= 1000 ? miles(k * i.T) : nf(k * i.T, 2), { a: k == 4 ? 'end' : 'middle', f: MUT })}`; });
    d += T(xa, yb + 23, '0', { a: 'middle', f: MUT }) + T(xb, yb + 46, gig ? i18n.t("tiempo (miles de millones de años)") : i18n.t('tiempo ({0})', { 0: i.u }), { a: 'end', f: MUT });
    [[1, i18n.t("la mitad")], [2, i18n.t("la cuarta parte")], [3, i18n.t("la octava")]].forEach(([k, t]) => { const N = n / 2 ** k; d += `<path d="M${xa} ${y(N)}H${x(k)}V${yb}" fill="none" stroke="${NAR}" stroke-width="1.5" stroke-dasharray="5 4"/><circle cx="${x(k)}" cy="${y(N)}" r="4.5" fill="#fff" stroke="${NAR}" stroke-width="2"/>${T(x(k) + 9, y(N) - 8, t, { f: NAR, w: 650 })}`; });
    d += `<path d="M${x(0)} ${yb + 42}H${x(1)}" stroke="${NAR}" stroke-width="2" marker-end="url(#fn)"/>` + T((x(0) + x(1)) / 2, yb + 62, i18n.t("1 semivida"), { a: 'middle', f: NAR, w: 650 });
    E.prev.forEach(p => { d += `<path d="${camino(p.ev, p.n, p.tm, x, y)}" fill="none" stroke="#b9c6d0" stroke-width="1.6" stroke-linejoin="round"/>`; });
    let p = ''; for (let k = 0; k <= 120; k++) { const t = k / 30; p += (k ? 'L' : 'M') + f1(x(t)) + ' ' + f1(y(n * 2 ** -t)); }
    d += `<path d="${p}" fill="none" stroke="#7d8d9a" stroke-width="2"/>` + T(x(1.82), y(n * .655), E.prev.length ? i18n.t("gris claro: tus tentativas anteriores") : i18n.t("curva gris: lo que predice la ley"), { f: MUT });
    if (E.datar && MUE[E.datar.m].f) { const f = MUE[E.datar.m].f; d += `<line x1="${xa}" y1="${y(n * f)}" x2="${xb}" y2="${y(n * f)}" stroke="${VER}" stroke-width="2.5" stroke-dasharray="8 5"/>` + T(xb - 4, y(n * f) + 19, i18n.t("lo que queda en la muestra: {0} %", { 0: nf(f * 100) }), { a: 'end', f: VER, w: 700 }); }
    d += `<path d="${camino(evt, n, tt, x, y)}" fill="none" stroke="#0a8fb5" stroke-width="3" stroke-linejoin="round"/>`;
    if (E.marca >= 0 && tau[E.marca] <= tt) { const tm = tau[E.marca]; d += `<circle cx="${f1(x(tm))}" cy="${f1(y(n - cuantos(evt, tm)))}" r="6" fill="#fff" stroke="${INK}" stroke-width="2" stroke-dasharray="3 2"/>`; }
    const px = x(tt), py = y(q), txt = E.real ? i18n.t("la ley: {0}", { 0: sci(nReal * 2 ** -tt, 2) }) : i18n.t("esta muestra: {0}", { 0: miles(q) }), w = txt.length * 8.6 + 22, izq = px + 16 + w > xb;
    d += `<circle cx="${f1(px)}" cy="${f1(py)}" r="12" fill="none" stroke="#0a8fb5" stroke-width="2" opacity=".4"/><circle cx="${f1(px)}" cy="${f1(py)}" r="6.5" fill="#0a8fb5" stroke="#fff" stroke-width="2"/>`;
    d += `<rect x="${f1(izq ? px - 16 - w : px + 16)}" y="${f1(py - 34)}" width="${f1(w)}" height="30" rx="7" fill="#e2f0f6"/>` + T(izq ? px - 16 - w + 11 : px + 27, f1(py - 14), txt, { f: AZ, w: 700 });
    return d;
  }
  /* actividad: desintegraciones por intervalo, en una caja W x H */
  function gAct(W, H) {
    const i = I(), n = E.n, tt = Math.min(4, E.t / i.T), xa = 62, xb = W - 20, yb = H - 28, ya = 36, b = i.bin / i.T;
    const esp = n * (1 - 2 ** -b), tick = paso(Math.max(1, esp * 1.3 / 3)), ymax = tick * 3;
    const x = t => xa + t / 4 * (xb - xa), y = a => yb - a / ymax * (yb - ya);
    let d = T(22, 24, i18n.t("Actividad"), { w: 700 }) + T(102, 24, i18n.t("desintegraciones {0}", { 0: i.binT }), { f: MUT });
    d += `<line x1="${xa}" y1="${ya}" x2="${xa}" y2="${yb}" stroke="#7d8d9a" stroke-width="1.5"/><line x1="${xa}" y1="${yb}" x2="${xb}" y2="${yb}" stroke="#7d8d9a" stroke-width="1.5"/>`;
    [0, 1, 2].forEach(k => { d += `<line x1="${xa - 5}" y1="${y(k * tick)}" x2="${xa}" y2="${y(k * tick)}" stroke="#7d8d9a" stroke-width="1.5"/>${T(xa - 10, y(k * tick) + 5, miles(k * tick), { a: 'end', f: MUT })}`; });
    for (let k = 0; k * b < tt; k++) { const c = cuantos(evt, Math.min(tt, (k + 1) * b)) - cuantos(evt, k * b), yy = Math.max(ya, y(c)); if (c) d += `<rect x="${f1(x(k * b) + 1.5)}" y="${f1(yy)}" width="${f1(x(b) - x(0) - 3)}" height="${f1(yb - yy)}" rx="2" fill="#0a8fb5" opacity=".85"/>`; }
    let p = ''; for (let k = 0; k <= 120; k++) { const t = k / 30; p += (k ? 'L' : 'M') + f1(x(t)) + ' ' + f1(y(n * 2 ** -t * (1 - 2 ** -b))); }
    d += `<path d="${p}" fill="none" stroke="#7d8d9a" stroke-width="2"/>` + T(x(1.78), ya + 16, 'A = λ · N', { w: 700 }) + T(x(1.78), ya + 37, i18n.t("con menos núcleos, menos actividad"), { f: MUT });
    [1, 2, 3, 4].forEach(k => { d += `<line x1="${x(k)}" y1="${yb}" x2="${x(k)}" y2="${yb + 6}" stroke="#7d8d9a" stroke-width="1.5"/>`; });
    return d;
  }
  function vivos() {
    const i = I();
    pon('sv-t', fT(E.t)); pon('sv-sem', i18n.t("{0} semividas", { 0: nf(E.t / i.T, 2) }));
    dibujaVisor(); dibujaCinta(); pinta('dc');
  }
  function datarComprueba() {
    const D = E.datar; if (!D) return; const m = MUE[D.m]; if (!m.f) return;
    if (Math.abs(2 ** -(E.t / I().T) - m.f) < .004 && !D.hecho) { D.hecho = true; E.t = Math.log(1 / m.f) / lam(); const s = $('[data-i="tiempo"]'); if (s) s.value = E.t / I().T * 1000; }
  }
  const ecuacion = () => { const i = I(), nu = S.nivel == 'bach'; return i.modo == 'b' ? `${iso(i.Z, i.A)} → ${iso(...i.h)} + e⁻${nu ? ' + ν̄' : ''}` : `${iso(i.Z, i.A)} → ${iso(...i.h)} + <sup>4</sup>He`; };

  MODOS.semivida = {
    nombre: i18n.t("Semivida"), curso: i18n.t("2.º Bach"), hc: 376, ini,
    lee(p) {
      if (ISO[p.get('iso')]) E.iso = p.get('iso'); if (TAM.includes(+p.get('n'))) E.n = +p.get('n');
      if (p.get('sem')) E.seed = +p.get('sem') | 0; if (p.get('t') !== null && S.modo == 'semivida') E.t = clamp(+p.get('t') || 0, 0, 4) * I().T; else if (E.iso != 'C14') E.t = 1.4 * I().T;
      E.real = p.get('real') == '1'; sortea();
      if (MUE[p.get('datar')]) this.accion('datar', [p.get('datar')]);
    },
    enlace: () => ({ iso: E.iso, n: E.n, sem: E.seed, t: +(E.t / I().T).toFixed(3), real: E.real ? 1 : '', datar: E.datar ? E.datar.m : '' }),
    titMan: () => i18n.t("Tiempo"), titDia: () => i18n.t("Cada vez se desintegran menos"),
    notaDia: () => `${I().modo == 'b' ? 'β⁻' : 'α'} · ${NOM[I().Z]}-${I().A} · ${I().uso}`,
    notaCu: () => E.datar ? i18n.t("datar una muestra") : chip('real:0', i18n.t("modelo"), !E.real) + ' ' + chip('real:1', i18n.t("1 µg real"), E.real),
    amplia: [{ id: 'nt', t: i18n.t("Núcleos que quedan"), x: 532, y: 8, fn: (W, H) => gNT(W, H) }, { id: 'act', t: i18n.t("Actividad"), x: 532, y: 414, fn: (W, H) => gAct(W, H) }],
    barra() {
      const i = I(), tb = `<div class="ec"><span>${ecuacion()}</span><span class="dh" style="background:var(--bajabg);color:var(--baja)">T<sub>½</sub> = ${i.T > 1e6 ? sci(i.T, 2) : nf(i.T, i.T < 100 ? 2 : 0)} ${i.u}</span></div>`;
      if (E.datar) return i18n.t("<span class=\"rot\">Muestra</span>") + ['madera', 'hueso', 'roca', 'dino'].map(k => chip('datar:' + k, MUE[k].n, E.datar.m == k || (k == 'roca' && E.datar.m == 'meteorito'))).join('') + chip('datar:', i18n.t("✕ Salir"), false) + tb;
      return i18n.t("<span class=\"rot\">Isótopo</span>{0}<button type=\"button\" class=\"chip reto\" data-a=\"datar:madera\">Datar una muestra</button>{1}", { 0: Object.keys(ISO).map(k => chip('iso:' + k, Mayus(NOM[ISO[k].Z]) + '-' + ISO[k].A, E.iso == k)).join(''), 1: tb });
    },
    visor(el) {
      const i = I();
      html(el, `<canvas id="sv-cv" data-a="toca" aria-label="${i18n.t('Muestra de núcleos')}"></canvas><div class="vt" style="top:8px" id="sv-tit"></div><button type="button" class="vbtn" style="right:10px;top:5px" data-a="marca">${E.marca >= 0 ? i18n.t("Soltar el núcleo") : i18n.t("Seguir a un núcleo")}</button><div class="vt" style="top:300px" id="sv-pie"></div>
      <div class="vley"><span><i style="background:radial-gradient(circle at 35% 30%,#d9fbff,#35c3e6 50%,#0a6f8f)"></i>${NOM[i.Z]}-${i.A}</span><span><i style="background:radial-gradient(circle at 35% 30%,#55687a,#2c3d4d 60%,#18242f)"></i>${i.ya}</span><span><i style="border:1.6px solid #ffe08a"></i>${i18n.t('ahora')}</span></div>`);
      pon('sv-tit', i18n.t("Modelo: {0} núcleos", { 0: miles(E.n) }));
      dibujaVisor();
    },
    mandos() {
      const fin = E.t >= 4 * I().T - 1e-9;
      const cab = `<div class="fila" style="align-items:baseline;gap:10px"><span class="gran" id="sv-t">${fT(E.t)}</span><span class="mut" id="sv-sem">${i18n.t('{0} semividas', { 0: nf(E.t / I().T, 2) })}</span></div>`;
      const cont = i18n.t("<div style=\"margin-top:10px;border:1px solid var(--lin);border-radius:8px;padding:5px 10px 4px\"><div class=\"fila\" style=\"justify-content:space-between\"><b>Contador</b><span class=\"mut\">cada raya, una desintegración</span><button type=\"button\" class=\"ampb\" data-a=\"sonido\" aria-pressed=\"{0}\" title=\"Sonido del contador\" aria-label=\"Sonido del contador\">{1}</button></div><canvas id=\"sv-cinta\" style=\"display:block;width:100%;height:32px\"></canvas></div>", { 0: S.sonido, 1: S.sonido ? '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/></svg>' : '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9v6h4l5 4V5L8 9z"/><path d="M17 9l5 6M22 9l-5 6"/></svg>' });
      if (E.datar) {
        const m = MUE[E.datar.m];
        return cab + (m.f ? i18n.t("<input type=\"range\" data-i=\"tiempo\" min=\"0\" max=\"4000\" step=\"1\" value=\"{0}\" aria-label=\"Tiempo transcurrido\"><div class=\"esc\"><span>0</span><span>mueve el tiempo</span><span>4 semividas</span></div><div style=\"margin-top:6px;line-height:1.3\">{1}</div>", { 0: Math.round(E.t / I().T * 1000), 1: E.datar.hecho ? i18n.t("<b class=\"bien\">¡Ahí está!</b> La curva pasa por lo que queda en la muestra.") : i18n.t("Busca el momento en que la ley deja el <b>{0} %</b>.", { 0: nf(m.f * 100) }) }) : i18n.t("<div style=\"margin-top:10px;line-height:1.35\" class=\"mut\">Esta muestra tiene trampa: lee «La cuenta».</div>")) + cont;
      }
      return i18n.t("{0}<div class=\"fila\" style=\"margin-top:8px\"><button type=\"button\" class=\"btn pri f1\" data-a=\"marcha\" {1}>{2}</button><button type=\"button\" class=\"btn\" data-a=\"mas\" {3}>+ 1 semivida</button><button type=\"button\" class=\"btn\" data-a=\"repite\">↺ Repetir</button></div>\n      <div class=\"fila\" style=\"margin-top:10px\"><span class=\"mut\">Núcleos</span>{4}</div>{5}", { 0: cab, 1: fin ? 'disabled' : '', 2: E.marcha ? i18n.t("❚❚ Pausa") : fin ? i18n.t("Fin: 4 semividas") : i18n.t("▶ Seguir"), 3: fin ? 'disabled' : '', 4: TAM.map(n => chip('n:' + n, miles(n), E.n == n)).join(''), 5: cont });
    },
    diag(el) { html(el, svgDia(gNT(572, 400) + `<line x1="12" y1="408" x2="560" y2="408" stroke="#e3e9ee"/><g transform="translate(0,408)">${gAct(572, 200)}</g>`)); dibujaCinta(); },
    cuenta() {
      const i = I(), n = E.n, tt = E.t / i.T, fac = 2 ** -tt, q = quedan(), TS = `T<sub>½</sub>`;
      const Ttxt = (i.T > 1e6 ? sci(i.T, 2) : nf(i.T, i.T < 100 ? 2 : 0)) + ' ' + i.u;
      if (E.datar) {
        const m = MUE[E.datar.m], D = E.datar;
        if (m.trampa) return `<div style="font-size:17px;font-weight:700">${m.n}</div><div class="nota" style="margin-top:8px">${m.trampa}</div>${m.boton ? `<div style="margin-top:10px"><button type="button" class="btn pri" data-a="${m.boton[0]}">${m.boton[1]}</button></div>` : ''}`;
        const edad = Math.log(1 / m.f) / lam();
        return i18n.t("<div><b style=\"font-size:17px\">{0}:</b> {1}</div>\n        <div class=\"linea\"><b>1 ·</b> Mueve el tiempo hasta ese tanto por ciento.</div>\n        <div class=\"res gris\"><span>La ley, ahora</span><b>{2} %</b></div>{3}", { 0: m.n, 1: m.t, 2: nf(fac * 100, 1), 3: (D.hecho ? i18n.t("\n        <div class=\"linea\"><b>2 ·</b> Ahora con la cuenta:<br>t = ln (N<sub>0</sub> / N) / λ<br>t = ln (100 / {0}) / {1}</div>\n        <div class=\"res ver\"><span>Edad</span><b>{2}</b></div><div style=\"margin-top:6px\" class=\"mut\">{3}</div>", { 0: nf(m.f * 100), 1: fLamN(), 2: fT(edad), 3: m.fin }) : i18n.t("<div class=\"linea mut\"><b>2 ·</b> Después aparecerá la cuenta con el logaritmo.</div>")) });
      }
      if (E.real) {
        const N0 = 1e-6 / nucl(i.Z, i.A).m * 6.02214e23, ls = Math.LN2 / (i.T * i.seg);
        return i18n.t("<table class=\"cu\"><tr><td>Masa de {0}-{1}</td><td class=\"n\">1 µg</td></tr>\n        <tr><td>N<sub>0</sub> <span class=\"mut\">= m · N<sub>A</sub> / M</span></td><td class=\"n\">{2}</td></tr>\n        <tr><td>λ <span class=\"mut\">= ln 2 / {3}, en segundos</span></td><td class=\"n\">{4} s⁻¹</td></tr>\n        <tr><td>A<sub>0</sub> <span class=\"mut\">= λ · N<sub>0</sub></span></td><td class=\"n\">{5} Bq</td></tr></table>\n        <div class=\"linea\">A los {6} <span class=\"mut\">({7} semividas):</span></div>\n        <div class=\"res gris\" style=\"margin-top:4px\"><span>Quedan N</span><b>{8}</b></div>\n        <div class=\"res azul\" style=\"margin-top:6px\"><span>Actividad A = λ · N</span><b>{9} Bq</b></div>\n        <div class=\"nota\">Con tantos núcleos el azar no se nota: la ley acierta de lleno. 1 Bq es una desintegración por segundo.</div>", { 0: NOM[i.Z], 1: i.A, 2: sci(N0, 2), 3: TS, 4: sci(ls, 2), 5: sci(ls * N0, 2), 6: fT(E.t), 7: nf(tt, 2), 8: sci(N0 * fac, 2), 9: sci(ls * N0 * fac, 2) });
      }
      const ley = n * fac, pv = E.prev.filter(p => p.n == n && p.tm >= tt - 1e-9).map(p => p.n - cuantos(p.ev, tt));
      const nota = pv.length ? i18n.t("<b>Tentativas a esta hora:</b> {0} y ahora {1}. La ley dice {2}: todas rondan ese valor.", { 0: pv.map(miles).join(', '), 1: miles(q), 2: miles(Math.round(ley)) }) :
        n == 16 ? i18n.t("<b>Con 16 núcleos</b> la escalera se aleja mucho de la curva. Pulsa «Repetir» varias veces y compara.") :
          n == 10000 ? i18n.t("<b>Con 10 000 núcleos</b> la muestra ya casi no se separa de la curva. Compárala con 16.") :
            Math.round(ley) == q ? i18n.t("<b>Esta vez coinciden.</b> Pulsa «Repetir»: no siempre pasa.") : i18n.t("<b>No coinciden, y está bien:</b> la ley acierta mejor cuantos más núcleos hay. Prueba con 16 y con 10 000.");
      return i18n.t("<table class=\"cu\"><tr><td>Semivida <span class=\"mut\">{0}</span></td><td class=\"n\">{1}</td></tr>\n      <tr><td>Constante <span class=\"mut\">λ = ln 2 / {2}</span></td><td class=\"n\">{3}</td></tr>\n      <tr><td>Núcleos al empezar <span class=\"mut\">N<sub>0</sub></span></td><td class=\"n\">{4}</td></tr></table>\n      <div class=\"linea\">N = N<sub>0</sub> · e<sup>−λ · t</sup><br>N = {5} · e<sup>−{6} · {7}</sup> = {8} · {9}</div>\n      <div class=\"res gris\"><span>La ley predice</span><b>{10} núcleos</b></div>\n      <div class=\"res azul\" style=\"margin-top:6px\"><span>En esta muestra</span><b>{11} núcleos</b></div>\n      <div class=\"nota\">{12}</div>", { 0: TS, 1: Ttxt, 2: TS, 3: fLam(), 4: miles(n), 5: miles(n), 6: fLamN(), 7: fT(E.t, 1), 8: miles(n), 9: nf(fac, 3), 10: miles(Math.round(ley)), 11: miles(q), 12: nota });
    },
    preguntas: [
      { q: i18n.t("Pasadas dos semividas, ¿cuántos núcleos quedan sin desintegrar?"), o: [i18n.t("Ninguno: dos mitades hacen el total"), i18n.t("Alrededor de la cuarta parte"), i18n.t("La mitad: la semivida no cambia")], ok: 1, e: i18n.t("En cada semivida se desintegra la mitad de los que quedan, no la mitad de los del principio: ½ · ½ = ¼."), pista: i18n.t("Pulsa «+ 1 semivida» dos veces desde cero y mira cuántos quedan.") },
      { q: i18n.t("Un núcleo lleva tres semividas sin desintegrarse. ¿Qué probabilidad tiene de hacerlo en la siguiente?"), o: [i18n.t("Casi segura: ya le toca"), i18n.t("La mitad, como siempre"), i18n.t("Muy baja: es de los resistentes")], ok: 1, e: i18n.t("Los núcleos no envejecen ni tienen memoria: en cada semivida, cada uno tiene la misma probabilidad, ½."), pista: i18n.t("Sigue a un núcleo varias veces: unas veces cae enseguida y otras aguanta mucho."), b: ['marca', i18n.t("Seguir a un núcleo")] },
      { q: i18n.t("Con 16 núcleos la escalera no sigue la curva. ¿Falla la ley de desintegración?"), o: [i18n.t("Sí: solo vale para el carbono-14"), i18n.t("No: es una ley estadística y acierta con muchos núcleos"), i18n.t("Sí: la simulación tiene un error")], ok: 1, e: i18n.t("La ley no dice cuándo se desintegra cada núcleo, sino qué fracción lo hace. En 1 µg hay 10¹⁶ núcleos y el azar ya no se nota."), pista: i18n.t("Compara 16 con 10 000 y pulsa «Repetir» varias veces.") },
      { q: i18n.t("Tienes 1 g de carbono-14 y pasa una semivida. ¿Qué masa tiene ahora la muestra?"), o: [i18n.t("Medio gramo: la otra mitad ha desaparecido"), i18n.t("Casi 1 g: la mitad se ha convertido en nitrógeno-14"), i18n.t("Nada: se ha gastado entera")], ok: 1, e: i18n.t("Los núcleos no desaparecen al desintegrarse: cada carbono-14 pasa a nitrógeno-14, que tiene casi la misma masa. Lo que se reduce a la mitad es el carbono-14, y con él la actividad."), pista: i18n.t("Mira la leyenda del modelo: ¿qué son los puntos oscuros?") },
      { q: i18n.t("Si calentamos la muestra a 1000 °C, ¿cambia la semivida?"), o: [i18n.t("Sí: se desintegra más deprisa"), i18n.t("No: el calor y las reacciones químicas no llegan al núcleo"), i18n.t("Sí: el calor la detiene")], ok: 1, e: i18n.t("La desintegración ocurre dentro del núcleo. Calentar, enfriar, mezclar o hacer reaccionar la sustancia cambia los átomos por fuera, no el núcleo: la semivida sigue igual."), pista: i18n.t("La semivida es propia de cada isótopo: cambia de isótopo y compara.") },
      { q: i18n.t("¿Se puede saber la edad de un hueso de dinosaurio con carbono-14?"), o: [i18n.t("Sí, como con cualquier hueso"), i18n.t("No: después de unos 50 000 años ya no queda carbono-14 que medir"), i18n.t("No: los dinosaurios no tenían carbono")], ok: 1, e: i18n.t("Tras 9 semividas queda 1 núcleo de cada 500. Para millones de años se usan isótopos de semivida larguísima, como el uranio-238, en las rocas."), pista: i18n.t("Abre «Datar una muestra» y elige el hueso de dinosaurio."), b: ['datar:dino', i18n.t("Datar una muestra")] }
    ],
    ayuda: i18n.t("<p>Cada punto del modelo es un núcleo radiactivo. Se desintegran <b>al azar</b>: la línea azul es lo que ocurre en esta muestra y la gris, lo que predice la ley N = N<sub>0</sub> · e<sup>−λ · t</sup>.</p>\n    <ul><li><b>Seguir / Pausa</b> hacen pasar el tiempo; <b>+ 1 semivida</b> avanza justo hasta la siguiente.</li>\n    <li><b>Repetir</b> sortea otra muestra y deja la anterior en gris claro (hasta cinco) para compararlas.</li>\n    <li><b>Núcleos</b>: con 16 la escalera se aleja mucho de la curva; con 10 000 casi no se separa.</li>\n    <li><b>Seguir a un núcleo</b> (o tocar uno): lo marca para ver cuándo se desintegra. No avisa y no envejece.</li>\n    <li>En «La cuenta», <b>1 µg real</b> hace el cálculo con una muestra de verdad: núcleos, λ en s⁻¹ y actividad en becquerelios.</li>\n    <li><b>Datar una muestra</b>: primero se busca la edad moviendo el tiempo y después aparece la cuenta con el logaritmo. Dos de las muestras tienen trampa.</li>\n    <li>El altavoz del contador enciende el clic de cada desintegración.</li></ul>\n    <p>El color es un código: los núcleos que se desintegran no se apagan ni desaparecen, se convierten en otro núcleo, y las sustancias radiactivas no brillan. La radiactividad también es natural: el carbono-14 de tu cuerpo da unas 3000 desintegraciones por segundo.</p>\n    <p class=\"fino\">El núcleo que resulta puede ser a su vez radiactivo (el polonio-218 del radón, el torio-234 del uranio): aquí solo se cuenta el isótopo elegido. En el eje del tiempo caben cuatro semividas.</p>"),
    accion(a, r, el, ev) {
      const i = I();
      if (a == 'iso') { E.iso = r[0]; E.t = 1.4 * I().T; E.marcha = false; E.prev = []; E.datar = null; pinta(); }
      else if (a == 'n') { E.n = +r[0]; E.prev = []; E.marca = -1; E.t = 0; sortea(); E.marcha = true; pinta(); }
      else if (a == 'marcha') { E.marcha = !E.marcha; E.obj = null; pinta('m'); }
      else if (a == 'mas') { E.obj = Math.min(4, Math.floor(E.t / i.T + 1e-6) + 1) * i.T; E.marcha = true; pinta('m'); }
      else if (a == 'repite') { E.prev.push({ ev: evt, n: E.n, tm: E.t / i.T }); if (E.prev.length > 5) E.prev.shift(); E.seed = Math.floor(Math.random() * 1e9); E.marca = -1; sortea(); E.t = 0; E.marcha = true; E.obj = null; pinta(); }
      else if (a == 'real') { E.real = r[0] == '1'; pinta('dc'); }
      else if (a == 'sonido') { S.sonido = !S.sonido; if (S.sonido) clic(); pinta('m'); dibujaCinta(); }
      else if (a == 'marca') { if (E.marca >= 0) E.marca = -1; else { const tt = E.t / i.T, v = []; for (let k = 0; k < E.n; k++) if (tau[k] > tt) v.push(k); E.marca = v.length ? v[Math.floor(Math.random() * v.length)] : -1; if (E.marca < 0) aviso(i18n.t("No queda ninguno: pulsa «Repetir».")); } pinta('vd'); }
      else if (a == 'toca') { const cv = $('#sv-cv'), b = cv.getBoundingClientRect(), g = geo(E.n), x = (ev.clientX - b.left) / b.width * 400, y = (ev.clientY - b.top) / b.height * 360, c = Math.round((x - g.x0) / g.dx), f = Math.round((y - g.y0) / g.dy), k = f * g.c + c; if (c >= 0 && c < g.c && f >= 0 && k < E.n) { E.marca = E.marca == k ? -1 : k; pinta('vd'); } }
      else if (a == 'datar') {
        if (!r[0]) { E.datar = null; E.t = 1.4 * I().T; } else { const m = MUE[r[0]]; E.datar = { m: r[0], hecho: false }; E.iso = m.iso; E.t = 0; E.real = false; if (!E.prev.length && E.n != 400) { E.n = 400; sortea(); } E.prev = []; }
        E.marcha = false; pinta();
      }
    },
    entrada(k, v) { if (k == 'tiempo') { E.t = v / 1000 * I().T; if (E.datar) { const h = E.datar.hecho; datarComprueba(); if (h != E.datar.hecho) pinta('m'); } vivos(); } },
    ajuste() { },
    tick(dt) {
      if (!E.marcha) return;
      const i = I(), antes = cuantos(evt, E.t / i.T);
      E.t += dt * i.T / 6 * (E.obj ? 4 : 1);
      if (E.obj && E.t >= E.obj) { E.t = E.obj; E.obj = null; E.marcha = false; pinta('m'); }
      if (E.t >= 4 * i.T) { E.t = 4 * i.T; E.marcha = false; E.obj = null; pinta('m'); }
      if (cuantos(evt, E.t / i.T) > antes) clic();
      vivos();
    }
  };
  ini();
})();
