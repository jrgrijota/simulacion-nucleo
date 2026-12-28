// Modo 4 · Reacción en cadena: una fisión de cerca, el núcleo del reactor y el reparto de neutrones (factor k).
(function () {
  'use strict';
  const W = 572, H = 376, G = 1.6, VIDA = 1.1, COLS = 11, FILAS = 6, BARRAS = [1.5, 3.5, 5.5, 7.5, 9.5];
  const gx = c => 70 + c * 43.2, gy = q => 74 + q * 45;
  const CANAL = [
    { a: [56, 141], b: [36, 92], n: 3, ta: i18n.t("bario-141"), tb: i18n.t("kriptón-92") },
    { a: [54, 140], b: [38, 94], n: 2, ta: i18n.t("xenón-140"), tb: i18n.t("estroncio-94") }
  ];
  const SIT = { arrancar: i18n.t("Arrancar"), estable: i18n.t("Potencia estable"), parada: i18n.t("Parada"), solo: i18n.t("Un núcleo solo") };
  let E, sitios, neu, hist, sucio = true;
  const rodAbs = () => E.agua ? 0.9 / .55 * E.bAct : .1 * E.bAct, resto = () => E.agua ? .5 : 2.15;
  const kAhora = () => E.sit == 'solo' ? 0 : Math.max(0, 2.4 - rodAbs() - resto());
  const tipY = () => 26 + 300 * E.bAct;
  const llegada = gen => Math.max(E.reloj + .35 * G, E.bt + (gen - E.bg) * G + (Math.random() - .5) * .6 * G);
  function creaSitios() {
    sitios = [];
    if (E.sit == 'solo') { sitios.push({ x: gx(5), y: gy(2.5), t: 99, a: 1 }); return; }
    for (let q = 0; q < FILAS; q++) for (let c = 0; c < COLS; c++) sitios.push({ x: gx(c), y: gy(q), t: 99, a: Math.random() * 3.14 });
  }
  function situacion(s) {
    E.sit = s; E.reloj = 0; E.bt = 0; E.bg = 0; E.scram = false; E.pausa = false; E.paso = 0; E.agua = true; neu = []; hist = [];
    E.b = E.bAct = s == 'arrancar' ? .30 : s == 'parada' ? 1 : s == 'solo' ? 0 : .55;
    creaSitios();
    if (s == 'estable' || s == 'parada') {
      [1, 2, 4, 7, 12, 19, 24, 26, 25, 26, 25, 26, 26].forEach((n, i) => hist.push({ n, k: i < 6 ? 1.4 : 1 }));
      hist.push({ n: 0, k: 1 });
      const libres = sitios.map((_, i) => i).sort(() => Math.random() - .5);
      E.bg = 15; E.bt = .55 * G;
      for (let i = 0; i < 25; i++) { const s0 = sitios[libres[i]]; s0.t = Math.random() * G; s0.a = Math.random() * 3.14; hist[13].n++; emite(s0, 15, true); }
    }
    sucio = true;
  }
  function ini() { E = { sit: 'estable', b: .55, bAct: .55, agua: true, pausa: false, paso: 0, scram: false, tv: 2.9, canal: 0, lanz: 0 }; situacion('estable'); }
  function libre() { const L = sitios.filter(s => s.t > VIDA + .4); return L.length ? L[Math.floor(Math.random() * L.length)] : null; }
  // una fisión en el sitio s emite 2 o 3 neutrones y decide el destino de cada uno según k
  function emite(s, gen, previo) {
    const nu = Math.random() < .4 ? 3 : 2, k = kAhora(); let sig = Math.min(nu, Math.floor(k + Math.random()));
    const pr = rodAbs() / Math.max(.01, rodAbs() + resto());
    for (let i = 0; i < nu; i++) {
      const lleg = llegada(gen), o = { x0: s.x, y0: s.y, gen, p: 0, d: lleg - E.reloj, dest: 'pierde' };
      if (previo) { o.d = G; o.p = clamp(1 - (lleg - E.reloj) / G, 0, .9); }
      if (i < sig) { const t = libre(); if (t && t !== s) { o.dest = 'fisiona'; o.t = t; o.x1 = t.x; o.y1 = t.y; t.t = VIDA + .5; t.res = true; } }
      if (o.dest == 'pierde' && Math.random() < pr && tipY() > 50) { const bx = gx(BARRAS[Math.floor(Math.random() * 5)]); o.dest = 'barra'; o.x1 = bx + (s.x < bx ? -8 : 8); o.y1 = 34 + Math.random() * (tipY() - 44); }
      if (o.dest == 'pierde') { const a = Math.random() * 6.283, L = (E.agua ? 110 + Math.random() * 120 : 380 + Math.random() * 200); o.x1 = s.x + Math.cos(a) * L; o.y1 = s.y + Math.sin(a) * L; if (!E.agua) o.d *= .7; }
      neu.push(o);
    }
  }
  function fisiona(s, gen) {
    s.t = 0; s.a = Math.random() * 3.14; s.res = false;
    while (hist.length < gen) hist.push({ n: 0, k: kAhora() });
    hist[gen - 1].n++; hist[gen - 1].k = kAhora(); sucio = true;
    emite(s, gen + 1);
  }
  function lanza() {
    const hay = neu.some(n => n.dest == 'fisiona'), gen = hay ? Math.max(...neu.map(n => n.gen)) : hist.length + 1, y0 = 60 + Math.random() * 250;
    if (!hay) { E.bg = gen; E.bt = E.reloj + .8 * G; }
    const o = { x0: 36, y0, gen, p: 0, d: Math.max(.5 * G, E.bt + (gen - E.bg) * G - E.reloj), dest: 'pierde', x1: 540, y1: y0 + (Math.random() - .5) * 120 };
    if (E.agua) { const t = libre(); if (t) { o.dest = 'fisiona'; o.t = t; o.x1 = t.x; o.y1 = t.y; t.t = VIDA + .5; t.res = true; } } else o.d *= .5;
    neu.push(o); E.tv = 0; E.canal = 1 - E.canal; MODOS.cadena.visor($('#vis'));
  }
  function avanza(dt) {
    E.reloj += dt; for (const s of sitios) s.t += dt;
    const vivos = [];
    for (const n of neu) {
      n.p += dt / n.d;
      if (n.p < 1) { vivos.push(n); continue; }
      if (n.dest == 'fisiona') fisiona(n.t, n.gen); else if (n.dest == 'barra') E.flash = { x: n.x1, y: n.y1, t: 0 };
    }
    neu = vivos.concat(neu.filter(n => n.p < 1 && !vivos.includes(n) && n.p === 0));
    if (E.flash) { E.flash.t += dt; if (E.flash.t > .5) E.flash = null; }
    if (!E.scram && neu.filter(n => n.dest == 'fisiona').length > 44) { E.scram = true; E.b = 1; aviso(i18n.t("Parada automática: la potencia subía demasiado deprisa."), 4000); pinta('m'); }
  }
  function dibuja() {
    const cv = $('#re-cv'); if (!cv) return;
    const c = lienzo(cv, W, H), pot = Math.min(1, neu.filter(n => n.dest == 'fisiona').length / 30);
    let g = c.createLinearGradient(20, 0, 552, 0); g.addColorStop(0, '#5d6b77'); g.addColorStop(.35, '#c3ced7'); g.addColorStop(.6, '#8c99a5'); g.addColorStop(1, '#3d4852');
    c.fillStyle = g; c.beginPath(); c.roundRect(20, 12, 532, 356, 16); c.fill();
    g = c.createRadialGradient(286, 205, 0, 286, 205, 340);
    if (E.agua) { g.addColorStop(0, `rgb(${Math.round(30 + 25 * pot)},${Math.round(105 + 50 * pot)},${Math.round(175 + 50 * pot)})`); g.addColorStop(.45, '#12466f'); g.addColorStop(1, '#081826'); }
    else { g.addColorStop(0, '#3a4048'); g.addColorStop(.5, '#22272d'); g.addColorStop(1, '#101317'); }
    c.fillStyle = g; c.beginPath(); c.roundRect(30, 22, 512, 336, 10); c.fill();
    c.save(); c.beginPath(); c.roundRect(30, 22, 512, 336, 10); c.clip();
    if (E.agua) { c.fillStyle = `rgba(95,195,255,${.08 + .12 * pot})`; c.beginPath(); c.ellipse(286, 225, 205, 108, 0, 0, 7); c.fill(); c.strokeStyle = 'rgba(190,230,255,.35)'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(30, 34); for (let x = 30; x <= 542; x += 16) c.quadraticCurveTo(x + 8, 34 + (x / 16 % 2 ? -2.5 : 2.5), x + 16, 34); c.stroke(); }
    // barras de control
    if (E.sit != 'solo') for (const b of BARRAS) {
      const bx = gx(b) - 8, h = tipY();
      c.shadowColor = 'rgba(0,0,0,.5)'; c.shadowBlur = 4; c.shadowOffsetY = 1;
      g = c.createLinearGradient(bx, 0, bx + 16, 0); g.addColorStop(0, '#4c5863'); g.addColorStop(.35, '#c9d3db'); g.addColorStop(.6, '#8c99a5'); g.addColorStop(1, '#333d46');
      c.fillStyle = g; c.beginPath(); c.roundRect(bx, 0, 16, h, [0, 0, 4, 4]); c.fill(); c.shadowColor = 'transparent';
      c.fillStyle = 'rgba(255,255,255,.28)'; c.fillRect(bx + 3, 26, 3, Math.max(0, h - 34));
      c.strokeStyle = '#1d2730'; c.lineWidth = 1; c.beginPath(); c.roundRect(bx + .5, 0, 15, h - .5, [0, 0, 4, 4]); c.stroke();
    }
    for (const s of sitios) {
      if (s.t < VIDA) {
        const a = s.t < .7 ? 1 - s.t / .7 : 0, sep = 7 + Math.min(1, s.t / .25) * 5, al = s.t > VIDA - .25 ? (VIDA - s.t) / .25 : 1;
        if (a > 0) resplandor(c, s.x, s.y, 32, a);
        c.globalAlpha = al; bola(c, s.x + Math.cos(s.a) * sep, s.y + Math.sin(s.a) * sep, 7.5, 'f'); bola(c, s.x - Math.cos(s.a) * sep, s.y - Math.sin(s.a) * sep, 6, 'f'); c.globalAlpha = 1;
      } else { const al = s.res ? 1 : Math.min(1, (s.t - VIDA) / .35); c.globalAlpha = al; c.shadowColor = 'rgba(0,0,0,.5)'; c.shadowBlur = 3; c.shadowOffsetY = 1; bola(c, s.x, s.y, 10.5, 'u'); c.shadowColor = 'transparent'; c.globalAlpha = 1; }
    }
    const quieto = E.pausa;
    for (const n of neu) {
      const x = lerp(n.x0, n.x1, n.p), y = lerp(n.y0, n.y1, n.p);
      c.globalAlpha = n.dest == 'pierde' ? clamp((1 - n.p) / .35, 0, 1) : 1; bola(c, x, y, 3.8, 'ne');
      if (quieto) { const a = Math.atan2(n.y1 - n.y0, n.x1 - n.x0), ex = x + Math.cos(a) * 15, ey = y + Math.sin(a) * 15; c.strokeStyle = '#bfeaff'; c.fillStyle = '#bfeaff'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(x + Math.cos(a) * 5, y + Math.sin(a) * 5); c.lineTo(ex, ey); c.stroke(); c.beginPath(); c.moveTo(ex + Math.cos(a) * 3, ey + Math.sin(a) * 3); c.lineTo(ex + Math.cos(a + 2.5) * 4.5, ey + Math.sin(a + 2.5) * 4.5); c.lineTo(ex + Math.cos(a - 2.5) * 4.5, ey + Math.sin(a - 2.5) * 4.5); c.fill(); }
      c.globalAlpha = 1;
    }
    if (E.flash) { c.strokeStyle = `rgba(255,255,255,${.9 * (1 - E.flash.t / .5)})`; c.lineWidth = 1.5; c.setLineDash([3, 3]); c.beginPath(); c.arc(E.flash.x, E.flash.y, 7 + E.flash.t * 14, 0, 7); c.stroke(); c.setLineDash([]); }
    c.restore();
    // cabezales de las barras
    if (E.sit != 'solo') for (const b of BARRAS) { const bx = gx(b) - 8; g = c.createLinearGradient(bx, 0, bx + 16, 0); g.addColorStop(0, '#4c5863'); g.addColorStop(.35, '#c9d3db'); g.addColorStop(.6, '#8c99a5'); g.addColorStop(1, '#333d46'); c.fillStyle = g; c.fillRect(bx, 4, 16, 20); c.strokeStyle = '#1d2730'; c.lineWidth = 1; c.strokeRect(bx + .5, 4, 15, 20); c.fillStyle = '#3d4852'; c.beginPath(); c.roundRect(bx - 5, 0, 26, 10, 3); c.fill(); }
    // leyenda
    c.fillStyle = 'rgba(6,18,29,.74)'; c.beginPath(); c.roundRect(40, 326, 492, 28, 14); c.fill();
    c.font = '500 15px Inter,"Segoe UI",system-ui,sans-serif'; c.fillStyle = CLA; c.textBaseline = 'middle';
    bola(c, 60, 340, 7, 'u'); c.fillText(i18n.t("uranio-235"), 72, 341); bola(c, 172, 340, 6, 'f'); bola(c, 184, 340, 5, 'f'); c.fillText(i18n.t("fragmentos"), 194, 341); bola(c, 296, 340, 4, 'ne'); c.fillText(i18n.t("neutrón"), 306, 341);
    g = c.createLinearGradient(382, 0, 390, 0); g.addColorStop(0, '#5d6b77'); g.addColorStop(.4, '#c3ced7'); g.addColorStop(1, '#3d4852'); c.fillStyle = g; c.beginPath(); c.roundRect(382, 333, 8, 15, 2); c.fill(); c.fillStyle = CLA; c.fillText(i18n.t("barra de control"), 396, 341);
    const ban = $('#re-ban'); if (ban) { const t = banda(); if (ban.__t !== t) { ban.__t = t; ban.hidden = !t; ban.className = i18n.t("banda {0}", { 0: (t && t[0] == '!' ? 'ro' : 'am') }); ban.innerHTML = t ? t.replace(/^!/, '') : ''; } }
  }
  function banda() {
    if (E.sit == 'solo') return i18n.t("Un núcleo solo: los neutrones que salen no encuentran a quién partir y la cadena no sigue.");
    if (!E.agua) return i18n.t("Sin agua los neutrones van demasiado rápidos y la reacción se apaga. Pero el combustible sigue caliente: hay que seguir enfriándolo.");
    if (E.scram) return i18n.t("!Parada: las barras han caído dentro del todo y absorben casi todos los neutrones.");
    return '';
  }
  const colK = k => k > 1.008 ? NAR : k < .992 ? AZ : VER;
  function gGen(Wd, Hd) {
    const x0 = 62, xb = Wd - 20, yb = Hd - 30, ya = 46, nb = 14, bw = (xb - x0 - 8) / nb, yy = n => yb - Math.min(40, n) / 40 * (yb - ya), ini = Math.max(0, hist.length - nb), k = kAhora();
    let d = T(22, 22, i18n.t("Fisiones en cada generación"), { w: 700 }) + T(Wd == 572 ? xb - 38 : xb, 22, k > 1.008 ? i18n.t("k &gt; 1: cada generación, más") : k < .992 ? i18n.t("k &lt; 1: cada generación, menos") : i18n.t("k = 1: se mantiene"), { a: 'end', f: colK(k), w: 650 });
    d += `<rect x="${x0}" y="${ya}" width="${xb - x0}" height="${yb - ya}" fill="${k > 1.008 ? '#fdeedd' : k < .992 ? '#e2f0f6' : '#e4f3ea'}" opacity=".6"/>`;
    d += `<line x1="${x0}" y1="${ya}" x2="${x0}" y2="${yb}" stroke="#7d8d9a" stroke-width="1.5"/><line x1="${x0}" y1="${yb}" x2="${xb}" y2="${yb}" stroke="#7d8d9a" stroke-width="1.5"/>`;
    [0, 10, 20, 30, 40].forEach(n => d += `<line x1="${x0 - 5}" y1="${yy(n)}" x2="${x0}" y2="${yy(n)}" stroke="#7d8d9a" stroke-width="1.5"/>` + (n % 20 == 0 || Hd > 300 ? T(x0 - 10, yy(n) + 5, n, { a: 'end', f: MUT }) : ''));
    for (let i = 0; i < nb; i++) { const h = hist[ini + i], cx = x0 + i * bw + bw / 2 + 4; d += T(cx, yb + 19, ini + i + 1, { a: 'middle', f: MUT }); if (h && h.n) d += `<rect x="${f1(cx - bw / 2 + 4.5)}" y="${f1(yy(h.n))}" width="${f1(bw - 9)}" height="${f1(yb - yy(h.n))}" rx="3" fill="${colK(h.k)}"/>` + (h.n > 40 ? T(cx, ya + 14, '▲', { a: 'middle', f: '#fff', s: 12 }) : ''); }
    return d;
  }
  function tira() {
    let d = T(22, 18, i18n.t("Combustible real: de cada 100 núcleos, solo 4 son de uranio-235."), { w: 600 });
    const verdes = new Set([7, 31, 58, 86]);
    for (let i = 0; i < 100; i++) d += `<circle cx="${26 + (i % 50) * 10.6}" cy="${30 + Math.floor(i / 50) * 10}" r="3.7" fill="url(#g${verdes.has(i) ? 'u' : 'g8'})"/>`;
    return d;
  }
  function pintaGraf() { const el = $('#re-sv'); if (el) html(el, `<svg width="572" height="232" viewBox="0 0 572 232" role="img" aria-label="${i18n.t('Diagrama')}">${tira()}<g transform="translate(0,50)">${gGen(572, 182)}</g></svg>`); if (S.amp) pintaAmp(); sucio = false; }
  /* visor: una fisión de cerca */
  function visorSVG() {
    const C = CANAL[E.canal], ra = Rn(C.a[1]), rb = Rn(C.b[1]);
    let v = i18n.t("<g id=\"fv-n0\"><circle cx=\"0\" cy=\"0\" r=\"7\" fill=\"url(#gne)\" filter=\"url(#som1)\"/><path d=\"M12 4L40 14\" stroke=\"#bfeaff\" stroke-width=\"2\" marker-end=\"url(#fb)\" opacity=\".9\"/></g><text id=\"fv-tn\" x=\"22\" y=\"72\" font-size=\"15\" fill=\"{0}\">neutrón</text>", { 0: CLA });
    v += `<circle id="fv-gl" cx="296" cy="150" r="96" fill="url(#glow)" opacity="0"/>`;
    v += `<g id="fv-u">${nucSVG(0, 0, 92, 143, 45, 4)}</g>` + `<g id="fv-l5">` + T(122, 196, i18n.t("uranio-235"), { a: 'middle', f: '#fff', w: 700 }) + T(122, 215, '92 p · 143 n', { a: 'middle', f: CLA }) + `</g><g id="fv-l6" opacity="0">` + T(122, 196, i18n.t("uranio-236"), { a: 'middle', f: '#fff', w: 700 }) + T(122, 215, i18n.t("absorbe el neutrón: inestable"), { a: 'middle', f: CLA }) + `</g>`;
    v += `<g id="fv-d" opacity="0"><path d="M176 128h34" stroke="#f4c36a" stroke-width="3" marker-end="url(#fy)"/>` + T(232, 58, C.ta, { a: 'middle', f: '#fff', w: 700 }) + T(338, 250, C.tb, { a: 'middle', f: '#fff', w: 700 }) + T(388, 136, i18n.t("{0} neutrones", { 0: C.n }), { a: 'end', f: CLA }) + T(388, 155, i18n.t("nuevos"), { a: 'end', f: CLA }) + `</g>`;
    v += `<g id="fv-a" opacity="0">${nucSVG(0, 0, C.a[0], C.a[1] - C.a[0], ra, 9)}</g><g id="fv-b" opacity="0">${nucSVG(0, 0, C.b[0], C.b[1] - C.b[0], rb, 12)}</g>`;
    for (let i = 0; i < C.n; i++) v += `<g id="fv-n${i + 1}" opacity="0"><circle cx="0" cy="0" r="7" fill="url(#gne)" filter="url(#som1)"/></g>`;
    return v;
  }
  const Rn = A => 6 + 4.75 * Math.cbrt(A);
  const SAL = [[352, 96, 24, -14], [236, 188, -22, 16], [290, 262, -4, 18]];
  function animaVisor() {
    const t = E.tv, at = (id, k, v) => { const e = document.getElementById(id); if (e) e.setAttribute(k, v); };
    if (!document.getElementById('fv-u')) return;
    const p1 = clamp(t / 1.2, 0, 1), w = t < 1.2 ? 0 : t < 1.9 ? suave((t - 1.2) / .7) : 1 - suave((t - 1.9) / .3), s = suave((t - 1.9) / .8);
    at('fv-n0', 'transform', `translate(${f1(lerp(34, 78, p1))},${f1(lerp(92, 110, p1))})`); at('fv-n0', 'opacity', t < 1.2 ? 1 : 0); at('fv-tn', 'opacity', t < 1.2 ? 1 : .0); at('fv-l5', 'opacity', t < 1.2 ? 1 : 0); at('fv-l6', 'opacity', t < 1.2 ? 0 : (1 - Math.min(1, s * 3)).toFixed(2));
    at('fv-u', 'transform', `translate(122,128) rotate(28) scale(${(1 + .24 * w).toFixed(3)},${(1 - .15 * w).toFixed(3)}) rotate(-28)`); at('fv-u', 'opacity', lerp(1, .22, s).toFixed(2));
    at('fv-gl', 'opacity', (s <= 0 ? 0 : s < .3 ? s / .3 : lerp(1, .5, (s - .3) / .7)).toFixed(2));
    at('fv-a', 'transform', `translate(${f1(lerp(122, 262, s))},${f1(lerp(128, 104, s))})`); at('fv-b', 'transform', `translate(${f1(lerp(122, 338, s))},${f1(lerp(128, 202, s))})`);
    at('fv-a', 'opacity', Math.min(1, s * 3).toFixed(2)); at('fv-b', 'opacity', Math.min(1, s * 3).toFixed(2)); at('fv-d', 'opacity', s.toFixed(2));
    const der = Math.max(0, t - 2.7);
    SAL.forEach(([x, y, dx, dy], i) => { at('fv-n' + (i + 1), 'transform', `translate(${f1(lerp(200, x, s) + dx * der * .5)},${f1(lerp(140, y, s) + dy * der * .5)})`); at('fv-n' + (i + 1), 'opacity', Math.min(1, s * 3).toFixed(2)); });
  }
  const estadoK = k => k > 1.5 ? [i18n.t("se dispara"), 'mal'] : k > 1.008 ? [i18n.t('crece'), 'sube'] : k < .992 ? [i18n.t("se apaga"), 'baja'] : [i18n.t('estable'), 'bien'];

  MODOS.cadena = {
    nombre: i18n.t("Reacción en cadena"), curso: i18n.t("4.º ESO"), hc: 372, ini,
    lee(p) { if (SIT[p.get('sit')]) situacion(p.get('sit')); if (p.get('barras') !== null && p.get('barras') !== '') { E.b = E.bAct = clamp(+p.get('barras') / 100, 0, 1); } if (p.get('agua') == '0') E.agua = false; },
    enlace: () => ({ sit: E.sit, barras: Math.round(E.b * 100), agua: E.agua ? '' : 0 }),
    titMan: () => i18n.t("Mandos del reactor"), titDia: () => i18n.t("El corazón del reactor"), notaDia: () => i18n.t("modelo: solo se dibuja el uranio-235"), notaCu: () => i18n.t("reparto de neutrones"),
    amplia: [{ id: 'gen', t: i18n.t("Fisiones en cada generación"), x: 532, y: 428, fn: (Wd, Hd) => gGen(Wd, Hd) }],
    barra: () => i18n.t("<span class=\"rot\">Situación</span>{0}<div class=\"ec\"><span>{1} + n → {2} + {3} + 3 n + energía</span></div>", { 0: Object.keys(SIT).map(k => chip('sit:' + k, SIT[k], E.sit == k)).join(''), 1: iso(92, 235), 2: iso(56, 141), 3: iso(36, 92) }),
    visor(el) {
      html(el, i18n.t("<svg viewBox=\"0 0 400 360\" role=\"img\" aria-label=\"Un neutrón parte un núcleo de uranio-235 en dos fragmentos y salen dos o tres neutrones\">{0}</svg><div class=\"vt\" style=\"top:8px\">Modelo: una fisión, de cerca</div>\n      <div class=\"vt oro\" style=\"top:272px\">Unos 200 MeV por fisión, casi todo en el movimiento de los fragmentos (acaba en calor), y 2 o 3 neutrones.</div>\n      <div class=\"vley\"><span><i style=\"background:radial-gradient(circle at 35% 30%,#ffc9a8,#e8632c 50%,#7c2606)\"></i>protón</span><span><i style=\"background:radial-gradient(circle at 35% 30%,#f4f8fb,#9fb2c2 50%,#3f5263)\"></i>neutrón</span><span><i style=\"background:radial-gradient(circle at 40% 35%,#fff,#bfeaff 60%,#5aaedb)\"></i>neutrón libre</span></div>", { 0: visorSVG() }));
      animaVisor();
    },
    mandos() {
      const solo = E.sit == 'solo';
      return i18n.t("<div class=\"fila\" style=\"justify-content:space-between;align-items:baseline\"><b>Barras de control</b><span class=\"mut\" id=\"re-bt\">metidas al {0} %</span></div>\n      <input type=\"range\" data-i=\"barras\" min=\"0\" max=\"100\" step=\"1\" value=\"{1}\" {2} aria-label=\"Barras de control: tanto por ciento metidas\" style=\"--pista:linear-gradient(90deg,#e2562f,#f0c34a 50%,#9cc3ea);margin-top:4px\"><div class=\"esc\"><span>fuera</span><span>dentro del todo</span></div>\n      <div class=\"fila\" style=\"margin-top:8px\"><button type=\"button\" class=\"btn pri f1\" data-a=\"lanza\">Lanzar un neutrón</button><button type=\"button\" class=\"btn\" data-a=\"pausa\">{3}</button><button type=\"button\" class=\"btn\" data-a=\"paso\">Paso ▸</button></div>\n      <div class=\"fila\" style=\"margin-top:8px;gap:6px\"><span class=\"mut\">Moderador</span>{4}{5}</div>\n      <div class=\"fila\" style=\"margin-top:8px\"><button type=\"button\" class=\"btn rojo f1\" data-a=\"scram\">Parada de emergencia</button></div>", { 0: Math.round(E.b * 100), 1: Math.round(E.b * 100), 2: solo ? 'disabled' : '', 3: E.pausa ? i18n.t("▶ Seguir") : i18n.t("❚❚ Pausa"), 4: chip('agua:1', i18n.t("Con agua"), E.agua), 5: chip('agua:0', i18n.t("Sin agua"), !E.agua) });
    },
    diag(el) {
      if (!$('#re-cv')) { el.__s = null; el.innerHTML = `<canvas id="re-cv" aria-label="${i18n.t('Núcleo del reactor')}"></canvas><div id="re-sv"></div><div class="banda" id="re-ban" style="top:40px" hidden></div>`; }
      dibuja(); pintaGraf();
    },
    cuenta() {
      const k = kAhora(), [et, ec] = estadoK(k), px = k <= .99 ? k / .99 * 140 : k <= 1.01 ? 140 + (k - .99) / .02 * 38 : 178 + Math.min(1, (k - 1.01) / .99) * 140;
      const caja = i18n.t("<div class=\"caja\"><b>Datos para valorarla</b><br>1 g de uranio-235 da la misma energía que <b>2,8 toneladas de carbón</b>, y sin emitir CO₂ al producirla. Deja residuos que siguen siendo radiactivos miles de años.</div>");
      if (E.sit == 'solo') return i18n.t("<div class=\"gran\">Sin cadena</div><div class=\"linea\" style=\"margin-top:4px\">De la fisión salen 2 o 3 neutrones, pero con un núcleo solo no tienen a quién partir: se escapan.</div><div class=\"nota\">Para que haya reacción en cadena hace falta mucho uranio-235 junto: así, al menos un neutrón de cada fisión encuentra otro núcleo.</div>");
      return i18n.t("<div class=\"fila\" style=\"justify-content:space-between;margin-bottom:4px\"><span class=\"gran\">k = {0}</span><span style=\"font-weight:700;color:var(--{1});background:var(--{2}bg);border-radius:6px;padding:2px 10px\">{3}</span></div>\n      <svg width=\"318\" height=\"34\" viewBox=\"0 0 318 34\" role=\"img\" aria-label=\"k = {4}: {5}\"><rect x=\"0\" y=\"6\" width=\"140\" height=\"12\" fill=\"#9cc3ea\"/><rect x=\"140\" y=\"6\" width=\"38\" height=\"12\" fill=\"#7fc79a\"/><rect x=\"178\" y=\"6\" width=\"140\" height=\"12\" fill=\"#e9825c\"/><path d=\"M{6} 15l7-12h-14z\" fill=\"#14212d\"/><text x=\"70\" y=\"32\" font-size=\"15\" text-anchor=\"middle\" fill=\"#4a5b68\">se apaga</text><text x=\"159\" y=\"32\" font-size=\"15\" text-anchor=\"middle\" fill=\"#4a5b68\">k = 1</text><text x=\"248\" y=\"32\" font-size=\"15\" text-anchor=\"middle\" fill=\"#4a5b68\">crece</text></svg>\n      <table class=\"cu\" style=\"margin-top:4px\"><tr><td>Neutrones que nacen por fisión</td><td class=\"n\">2,4</td></tr>\n      <tr><td>los absorben las barras</td><td class=\"n\">−{7}</td></tr>\n      <tr><td>{8}</td><td class=\"n\">−{9}</td></tr>\n      <tr class=\"t\"><td>Provocan otra fisión: <b>k</b></td><td class=\"n {10}\">{11}</td></tr></table>{12}", { 0: nf(k, 2), 1: ec, 2: ec, 3: et, 4: nf(k, 2), 5: et, 6: f1(px), 7: nf(rodAbs(), 1), 8: E.agua ? i18n.t("los absorbe el resto o escapan") : i18n.t("pasan de largo: van muy rápidos"), 9: nf(resto(), E.agua ? 1 : 2), 10: ec == 'mal' ? 'sube' : ec, 11: nf(k, 1), 12: caja });
    },
    preguntas: [
      { q: i18n.t("¿Para qué sirve el agua que rodea al combustible, además de enfriar?"), o: [i18n.t("Frena la reacción para que no se dispare"), i18n.t("Frena los neutrones para que haya más fisiones"), i18n.t("Absorbe los neutrones que sobran")], ok: 1, e: i18n.t("Un neutrón lento parte el uranio-235 mucho mejor que uno rápido. El agua es el moderador: frena los neutrones. Las que absorben son las barras."), pista: i18n.t("Pulsa «Sin agua» y mira qué le pasa a k."), b: ['agua:0', i18n.t("Probar sin agua")] },
      { q: i18n.t("¿Puede una central nuclear explotar como una bomba atómica?"), o: [i18n.t("Sí, si se sacan todas las barras"), i18n.t("No: su uranio solo tiene un 4 % de uranio-235"), i18n.t("Sí, si se queda sin agua")], ok: 1, e: i18n.t("Una bomba necesita más del 90 % de uranio-235. Con un 4 % la reacción no puede crecer tan deprisa. Los accidentes graves han sido de otro tipo: el combustible se funde por falta de refrigeración."), pista: i18n.t("Mira la tira de puntos que hay debajo del reactor.") },
      { q: i18n.t("Si el reactor se queda sin agua, ¿qué ocurre?"), o: [i18n.t("La reacción en cadena se dispara"), i18n.t("La reacción en cadena se apaga, pero el combustible sigue caliente"), i18n.t("No pasa nada: ya es seguro")], ok: 1, e: i18n.t("Sin moderador la cadena se corta. Pero los fragmentos de fisión son radiactivos y siguen dando calor mucho tiempo: por eso hay que seguir enfriando."), pista: i18n.t("Pulsa «Sin agua» y lee el aviso."), b: ['agua:0', i18n.t("Probar sin agua")] },
      { q: i18n.t("¿Qué sale por las torres grandes de una central nuclear?"), o: [i18n.t("Humo radiactivo"), i18n.t("Vapor de agua"), i18n.t("CO₂ de quemar el uranio")], ok: 1, e: i18n.t("Son torres de refrigeración: enfrían con aire el agua que se lleva el calor sobrante, y sale vapor de agua sin contacto con el combustible. El uranio no se quema: no hay combustión ni humo."), pista: i18n.t("En un reactor no hay fuego: la energía sale de las fisiones.") },
      { q: i18n.t("El cesio-137 de los residuos tiene una semivida de 30 años. ¿Cuánto tarda en quedar la octava parte?"), o: [i18n.t("30 años"), i18n.t("90 años"), i18n.t("240 años")], ok: 1, e: i18n.t("Tres semividas: ½ · ½ · ½ = ⅛, y 3 · 30 = 90 años. Otros residuos tienen semividas de miles de años."), pista: i18n.t("Cada semivida deja la mitad. ¿Cuántas hacen falta para llegar a un octavo?"), b: ['ir:semivida', i18n.t("Ir a Semivida")] }
    ],
    ayuda: i18n.t("<p>A la izquierda, <b>una fisión de cerca</b>: el uranio-235 absorbe un neutrón, el uranio-236 que se forma vibra, se deforma y se parte en dos fragmentos, y salen 2 o 3 neutrones nuevos. El neutrón no lo rompe de un golpe. En el centro, el <b>núcleo del reactor</b>: cada neutrón nuevo puede partir otro uranio, acabar en una barra de control o perderse.</p>\n    <ul><li>Las <b>barras de control</b> absorben neutrones. Mételas o sácalas y mira <b>k</b>, el número de fisiones nuevas que provoca cada fisión: con k &gt; 1 crece, con k = 1 se mantiene y con k &lt; 1 se apaga.</li>\n    <li><b>Lanzar un neutrón</b> arranca la cadena. <b>Pausa</b> y <b>Paso</b> la detienen o la avanzan una generación; en pausa, cada neutrón lleva una flecha que dice hacia dónde va.</li>\n    <li><b>Moderador</b>: el agua frena los neutrones. Sin agua, pasan de largo y la cadena se corta. Así son los reactores de agua, como los de España; otros diseños se comportan de otra manera.</li>\n    <li><b>Situación</b> prepara el reactor: arrancando, a potencia estable, parado o con un núcleo solo.</li>\n    <li>Si la potencia sube demasiado deprisa, salta la <b>parada automática</b>, como en un reactor real.</li></ul>\n    <p class=\"fino\">Es un modelo: solo se dibujan núcleos de uranio-235 (en el combustible real son 4 de cada 100) y los que se parten se reponen para poder seguir. El reparto de neutrones (0,9 a las barras con ellas al 55 % y 0,5 al resto) es orientativo. Cada fisión da fragmentos distintos; los 200 MeV son la media contando la desintegración posterior de los fragmentos. Equivalencia con el carbón: 29,3 MJ por kilogramo.</p>"),
    accion(a, r) {
      if (a == 'sit') { situacion(r[0]); pinta(); }
      else if (a == 'lanza') { if (E.pausa) { E.pausa = false; pinta('m'); } lanza(); }
      else if (a == 'pausa') { E.pausa = !E.pausa; E.paso = 0; pinta('m'); dibuja(); }
      else if (a == 'paso') { E.pausa = false; E.paso = G; pinta('m'); }
      else if (a == 'agua') { E.agua = r[0] == '1'; if (!E.agua) neu.forEach(n => { if (n.dest == 'fisiona') { n.dest = 'pierde'; n.t.res = false; const a = Math.atan2(n.y1 - n.y0, n.x1 - n.x0); n.x1 = n.x0 + Math.cos(a) * 480; n.y1 = n.y0 + Math.sin(a) * 480; } }); pinta('mc'); sucio = true; }
      else if (a == 'scram') { E.scram = true; E.b = 1; pinta('m'); }
    },
    entrada(k, v) { if (k == 'barras') { E.b = v / 100; if (v < 100) E.scram = false; pon('re-bt', i18n.t("metidas al {0} %", { 0: v })); } },
    tick(dt, dtr) {
      if (Math.abs(E.b - E.bAct) > .001) { E.bAct += clamp(E.b - E.bAct, -dtr * (E.scram ? 2.5 : 1.2), dtr * (E.scram ? 2.5 : 1.2)); pinta('c'); sucio = true; }
      if (!E.pausa) {
        avanza(dt); E.tv += dt; if (E.tv > 6.5 && neu.length) { E.tv = 0; E.canal = 1 - E.canal; this.visor($('#vis')); }
        if (E.paso > 0) { E.paso -= dt; if (E.paso <= 0) { E.pausa = true; pinta('m'); } }
        animaVisor();
      }
      dibuja(); if (sucio) pintaGraf();
    }
  };
  ini();
})();
