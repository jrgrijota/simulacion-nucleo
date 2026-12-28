// Modo 1 · Desintegraciones: α, β⁻, β⁺ y γ; la ecuación se completa sola, cada emisión es un salto en el mapa de núcleos
// y la franja «¿Qué la detiene?» compara el poder de penetración.
(function () {
  'use strict';
  const INI = { U238: [92, 238], C14: [6, 14], F18: [9, 18], Tc99m: [43, 99] };
  const MOD = {
    a: { s: 'α', n: i18n.t("alfa"), dZ: -2, dA: -4, d: i18n.t("2 protones + 2 neutrones"), regla: i18n.t("Sale un núcleo de helio-4. <b>A baja 4 y Z baja 2</b> (1.ª ley de Soddy y Fajans).") },
    b: { s: 'β⁻', n: i18n.t("beta menos"), dZ: 1, dA: 0, d: i18n.t("un neutrón pasa a protón"), regla: i18n.t("Un neutrón pasa a protón y se crea un electrón. <b>A no cambia y Z sube 1</b> (2.ª ley de Soddy y Fajans).") },
    p: { s: 'β⁺', n: i18n.t("beta más"), dZ: -1, dA: 0, d: i18n.t("un protón pasa a neutrón"), regla: i18n.t("Un protón pasa a neutrón y se crea un positrón. <b>A no cambia y Z baja 1</b>.") },
    g: { s: 'γ', n: i18n.t("gamma"), dZ: 0, dA: 0, d: i18n.t("sale un fotón"), regla: i18n.t("Sale un fotón de mucha energía, radiación como la luz pero mucho más energética. El núcleo se queda con los mismos protones y neutrones: <b>A y Z no cambian</b>.") }
  };
  const COL = { s: ['#14212d', '#fff'], b: ['#cfe6f7', INK], p: ['#fde0c2', INK], a: ['#f6e9a2', INK], f: ['#d3efbf', INK], x: ['#e6ebef', INK] };
  const COLM = { s: '#14212d', b: '#3b8fd0', p: '#e8873a', a: '#d4b106', f: '#4f9d3a', x: '#b5c0c9' };
  const NOMM = { s: i18n.t('estable'), b: 'β⁻', p: 'β⁺', a: 'α', f: i18n.t("fisión"), x: i18n.t("otros") };
  const DUR = 2.3;
  let E, parts = [], reloj = 0, mini = null;
  const cur = () => E.hist[E.hist.length - 1], N = () => nucl(cur().Z, cur().A);
  const real = () => cur().exc ? 'g' : ({ a: 'a', b: 'b', p: 'p' })[N().modo] || null;
  const Rv = A => 12 + 9.5 * Math.cbrt(A);
  function pone(Z, A, exc) { E.hist = [{ Z, A, exc: !!exc }]; E.tipos = tiposDe(Z, A - Z, 7); E.anim = null; E.ult = null; E.vn = Math.max(-1, A - Z - 9); E.vz = Math.max(-1, Z - 3); }
  function ini() { E = { reto: null, fuente: 'a', lam: { papel: false, alu: false, plomo: false }, ok: 0, tot: 0, clave: 'U238' }; pone(92, 238); parts = []; }
  function emite(m) {
    const c = cur(), M = MOD[m], Z = c.Z + M.dZ, A = c.A + M.dA;
    if (E.anim && E.anim.t < DUR) return;
    if (!nucl(Z, A) || A < 1 || Z < 0) { aviso(i18n.t("Ese núcleo no existe: prueba otra emisión.")); return; }
    const esReal = real() == m, an = { m, t: 0, de: c };
    if (m == 'b' || m == 'p') {
      const { pts } = racimo(c.A, Rv(c.A), 7), busca = m == 'b' ? 'n' : 'p', cand = pts.filter(p => E.tipos[p.i] == busca).sort((a, b) => a.rr - b.rr)[0];
      if (!cand) { aviso(m == 'b' ? i18n.t("No le quedan neutrones.") : i18n.t("No le quedan protones.")); return; }
      an.i = cand.i; an.x = cand.x; an.y = cand.y; E.tipos[cand.i] = m == 'b' ? 'p' : 'n';
    } else if (m == 'a') E.tipos = tiposDe(Z, A - Z, 7);
    E.hist.push({ Z, A, exc: false, m, esReal }); E.anim = an; E.ult = { m, de: c, a: { Z, A }, esReal }; E.fuente = m == 'p' ? 'b' : m;
    pinta('bmc'); pintaMapa();
  }
  /* ---------- visor ---------- */
  function visorSVG() {
    const c = cur(), n = N(), R = Rv(c.A), cx = 150, cy = 158, an = E.anim, t = an ? an.t : 9;
    const { rn, pts } = racimo(c.A, R, 7);
    let v = '';
    if (c.exc || (an && an.m == 'g' && t < .6)) v += `<circle cx="${cx}" cy="${cy}" r="${R + 24 + 5 * Math.sin(reloj * 5)}" fill="url(#glow)" opacity="${an && an.m == 'g' ? Math.max(0, 1 - t / .6) : .8}"/>`;
    if (an && (an.m == 'a') && t < .5) v += `<circle cx="${cx}" cy="${cy}" r="${R + 30}" fill="url(#glow)" opacity="${(1 - t / .5).toFixed(2)}"/>`;
    const sx = an && an.m == 'a' && t < .35 ? Math.sin(t * 60) * 2.5 * (1 - t / .35) : 0;
    v += nucSVG(cx - sx, cy, c.Z, c.A - c.Z, R, 7, E.tipos);
    if (an && (an.m == 'b' || an.m == 'p')) {
      const px = cx + an.x, py = cy + an.y, viejo = an.m == 'b' ? 'n' : 'p', ep = an.m == 'b' ? 'e' : 'ep';
      if (t < .9) v += `<circle cx="${f1(px)}" cy="${f1(py)}" r="${f1(rn)}" fill="url(#g${viejo})" opacity="${t < .6 ? 1 : (1 - (t - .6) / .3).toFixed(2)}"/>`;
      if (t < 1.3) v += `<circle cx="${f1(px)}" cy="${f1(py)}" r="${f1(rn + 4 + 2 * Math.sin(t * 14))}" fill="none" stroke="#fff" stroke-width="2" opacity="${t < .9 ? 1 : (1 - (t - .9) / .4).toFixed(2)}"/>`;
      if (t > .55 && t < 1.2) v += `<circle cx="${f1(px)}" cy="${f1(py)}" r="${f1(rn * 3)}" fill="url(#glow)" opacity="${(1 - Math.abs(t - .85) / .35).toFixed(2)}"/>`;
      if (t >= .85) {
        const s = suave((t - .85) / 1.2), ex = lerp(px, 338, s), ey = lerp(py, 84, s);
        v += `<circle cx="${f1(ex)}" cy="${f1(ey)}" r="5.5" fill="url(#g${ep})" filter="url(#som1)"/>`;
        if (s > .9) v += T(338, 62, an.m == 'b' ? i18n.t("electrón (β⁻)") : i18n.t("positrón (β⁺)"), { a: 'middle', f: '#fff', w: 700 });
        if (S.nivel == 'bach') { const nx = lerp(px, 330, s), ny = lerp(py, 236, s); v += `<circle cx="${f1(nx)}" cy="${f1(ny)}" r="4" fill="none" stroke="${CLA}" stroke-width="1.5" stroke-dasharray="2 2"/>` + (s > .9 ? T(330, 262, an.m == 'b' ? i18n.t("antineutrino") : i18n.t("neutrino"), { a: 'middle', f: CLA }) : ''); }
      }
    }
    if (an && an.m == 'a') {
      const s = suave((t - .1) / 1.3), ax = lerp(cx + R * .8, 336, s), ay = lerp(cy, 110, s);
      v += `<g opacity="${Math.min(1, t / .15).toFixed(2)}">${nucSVG(ax, ay, 2, 2, 13, 3)}</g>`;
      if (s > .9) v += T(336, 76, i18n.t("partícula α"), { a: 'middle', f: '#fff', w: 700 }) + T(336, 145, '2 p + 2 n', { a: 'middle', f: CLA });
    }
    if (an && an.m == 'g' && t > .3) {
      const s = clamp((t - .3) / 1.2, 0, 1), x0 = cx + R + 6, x1 = lerp(x0, 372, s), xi = Math.max(x0, x1 - 90); let d = '';
      for (let x = xi; x <= x1; x += 2) d += (d ? 'L' : 'M') + f1(x) + ' ' + f1(lerp(cy, 96, (x - x0) / (372 - x0)) + Math.sin((x - x1) * .35) * 7);
      v += `<path d="${d}" fill="none" stroke="#ffe08a" stroke-width="2.5" stroke-linecap="round"/>` + (s > .9 ? T(330, 72, i18n.t("fotón γ"), { a: 'middle', f: '#fff', w: 700 }) : '');
    }
    v += T(cx, cy + R + 26, n.nom + (c.exc ? i18n.t(" excitado") : ''), { a: 'middle', f: '#fff', w: 700 }) + T(cx, cy + R + 45, `${c.Z} p · ${c.A - c.Z} n`, { a: 'middle', f: CLA });
    return v;
  }
  const PIE = {
    a: i18n.t("Salen juntos 2 protones y 2 neutrones: un núcleo de helio."),
    b: i18n.t("El electrón no estaba dentro: se crea al pasar el neutrón a protón."),
    p: i18n.t("El positrón se crea cuando un protón pasa a neutrón."),
    g: i18n.t("Sale un fotón γ: el núcleo pierde energía y conserva sus nucleones.")
  };
  function pintaVisor() {
    const el = $('#vis'), u = E.ult;
    html(el, i18n.t("<svg viewBox=\"0 0 400 360\" role=\"img\" aria-label=\"Núcleo de {0}\">{1}</svg><div class=\"vt\" style=\"top:8px\">Modelo: un núcleo y lo que emite</div>\n    <div class=\"vt oro\" style=\"top:{2}px\">{3}</div>\n    <div class=\"vley\"><span><i style=\"background:radial-gradient(circle at 35% 30%,#ffc9a8,#e8632c 50%,#7c2606)\"></i>protón</span><span><i style=\"background:radial-gradient(circle at 35% 30%,#f4f8fb,#9fb2c2 50%,#3f5263)\"></i>neutrón</span><span><i style=\"width:10px;height:10px;background:radial-gradient(circle at 35% 30%,#e8f4ff,#4f9dff 50%,#143c96)\"></i>electrón</span></div>", { 0: N().nom, 1: visorSVG(), 2: u ? 284 : 303, 3: u ? PIE[u.m] : i18n.t("Pulsa una emisión y mira qué cambia.") }));
  }
  /* ---------- mapa de núcleos ---------- */
  function miniURL() {
    if (mini) return mini;
    const cv = document.createElement('canvas'); cv.width = 180; cv.height = 120; const c = cv.getContext('2d');
    for (const k in IDX) { const [z, a] = k.split('-').map(Number); if (!z) continue; c.fillStyle = COLM[IDX[k][3]]; c.fillRect(a - z, 119 - z, 1, 1); }
    return mini = cv.toDataURL();
  }
  const CEL = 34, GX = 50, GY = 30;
  function gRejilla() {
    const c = cur(), vn = E.vn, vz = E.vz, X = n => GX + (n - vn) * CEL, Y = z => GY + (7 - (z - vz)) * CEL, r = real();
    let d = T(22, 20, i18n.t("Cada emisión es un salto de casilla"), { w: 700 }) + `<defs><clipPath id="cg"><rect x="${GX}" y="${GY}" width="${15 * CEL}" height="${8 * CEL}"/></clipPath></defs><rect x="${GX}" y="${GY}" width="${15 * CEL}" height="${8 * CEL}" fill="#f5f8fa"/><g clip-path="url(#cg)">`;
    for (let z = Math.floor(vz) - 1; z <= vz + 9; z++) for (let n = Math.floor(vn) - 1; n <= vn + 16; n++) {
      const q = IDX[z + '-' + (z + n)]; if (!q || z < 1) continue; const col = COL[q[3]];
      d += `<rect x="${f1(X(n) + 1.5)}" y="${f1(Y(z) + 1.5)}" width="${CEL - 3}" height="${CEL - 3}" rx="4" fill="${col[0]}"/><text x="${f1(X(n) + CEL / 2)}" y="${f1(Y(z) + 15)}" font-size="15" text-anchor="middle" fill="${col[1]}" opacity=".85">${z + n}</text><text x="${f1(X(n) + CEL / 2)}" y="${f1(Y(z) + 30)}" font-size="15" font-weight="700" text-anchor="middle" fill="${col[1]}">${SIM[z]}</text>`;
    }
    const cx = n => X(n) + CEL / 2, cy = z => Y(z) + CEL / 2;
    for (let i = 1; i < E.hist.length; i++) { const a = E.hist[i - 1], b = E.hist[i]; if (a.A == b.A && a.Z == b.Z) continue; const x1 = cx(a.A - a.Z), y1 = cy(a.Z), x2 = cx(b.A - b.Z), y2 = cy(b.Z), L = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / L, uy = (y2 - y1) / L; d += `<path d="M${f1(x1 + ux * 12)} ${f1(y1 + uy * 12)}L${f1(x2 - ux * 15)} ${f1(y2 - uy * 15)}" stroke="#fff" stroke-width="7" stroke-linecap="round"/><path d="M${f1(x1 + ux * 12)} ${f1(y1 + uy * 12)}L${f1(x2 - ux * 15)} ${f1(y2 - uy * 15)}" stroke="${NAR}" stroke-width="3.5" marker-end="url(#fn)"/>`; }
    d += `<rect x="${f1(X(c.A - c.Z))}" y="${f1(Y(c.Z))}" width="${CEL}" height="${CEL}" rx="5" fill="none" stroke="#fff" stroke-width="5"/><rect x="${f1(X(c.A - c.Z))}" y="${f1(Y(c.Z))}" width="${CEL}" height="${CEL}" rx="5" fill="none" stroke="${NAR}" stroke-width="3"/>`;
    if (r && r != 'g' && (!E.anim || E.anim.t >= DUR)) { const z = c.Z + MOD[r].dZ, n = c.A + MOD[r].dA - z; d += `<rect x="${f1(X(n) + 1)}" y="${f1(Y(z) + 1)}" width="${CEL - 2}" height="${CEL - 2}" rx="5" fill="none" stroke="#fff" stroke-width="5"/><rect x="${f1(X(n) + 1)}" y="${f1(Y(z) + 1)}" width="${CEL - 2}" height="${CEL - 2}" rx="5" fill="none" stroke="${VER}" stroke-width="3" stroke-dasharray="6 3"/>`; }
    d += `</g><rect x="${GX}" y="${GY}" width="${15 * CEL}" height="${8 * CEL}" fill="none" stroke="${GR}"/>`;
    for (let k = 0; k < 8; k++) { const z = Math.round(vz) + 7 - k; if (z >= 1 && z <= 118 && Math.abs(vz - Math.round(vz)) < .02) d += T(GX - 6, GY + k * CEL + 15, SIM[z], { a: 'end', w: 700 }) + T(GX - 6, GY + k * CEL + 30, z, { a: 'end', f: AZ }); }
    for (let k = 0; k < 15; k++) { const n = Math.round(vn) + k; if (n >= 0 && Math.abs(vn - Math.round(vn)) < .02) d += T(GX + k * CEL + CEL / 2, GY + 8 * CEL + 17, n, { a: 'middle', f: MUT }); }
    d += T(12, GY + 8 * CEL + 17, 'N →', { f: MUT });
    let lx = 50; d += Object.keys(NOMM).map(k => { const o = `<rect x="${lx}" y="${GY + 8 * CEL + 28}" width="14" height="14" rx="3" fill="${COL[k][0]}" stroke="${k == 's' ? 'none' : '#b9c6d0'}"/>` + T(lx + 19, GY + 8 * CEL + 40, NOMM[k], { f: MUT }); lx += 30 + NOMM[k].length * 8.2; return o; }).join('');
    d += `<rect x="${lx}" y="${GY + 8 * CEL + 28}" width="14" height="14" rx="3" fill="none" stroke="${VER}" stroke-width="2.5" stroke-dasharray="4 2"/>` + T(lx + 19, GY + 8 * CEL + 40, i18n.t("adonde va"), { f: MUT });
    return d;
  }
  function caminoMapa(x0, y0, s) {
    let d = '', pts = E.hist.map(h => [x0 + (h.A - h.Z + .5) * s, y0 + (119.5 - h.Z) * s]);
    if (pts.length > 1) d += `<path d="${pts.map((p, i) => (i ? 'L' : 'M') + f1(p[0]) + ' ' + f1(p[1])).join('')}" fill="none" stroke="#fff" stroke-width="${s > 2 ? 6 : 4}"/><path d="${pts.map((p, i) => (i ? 'L' : 'M') + f1(p[0]) + ' ' + f1(p[1])).join('')}" fill="none" stroke="${NAR}" stroke-width="${s > 2 ? 3 : 2}"/>`;
    const p = pts[pts.length - 1]; d += `<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${s > 2 ? 11 : 8}" fill="none" stroke="#fff" stroke-width="5"/><circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${s > 2 ? 11 : 8}" fill="none" stroke="${NAR}" stroke-width="2.5"/>`;
    return d;
  }
  function gMapa(W, H) {
    const s = Math.min((W - 420) / 180, (H - 70) / 120), x0 = 70, y0 = 24, c = cur();
    let d = `<rect x="${x0}" y="${y0}" width="${180 * s}" height="${120 * s}" fill="#f5f8fa" stroke="${GR}"/><image href="${miniURL()}" x="${x0}" y="${y0}" width="${180 * s}" height="${120 * s}" style="image-rendering:pixelated" preserveAspectRatio="none"/>`;
    d += `<line x1="${x0}" y1="${y0 + 120 * s}" x2="${x0 + 119 * s}" y2="${y0 + s}" stroke="${GR}" stroke-dasharray="6 5"/>` + T(x0 + 96 * s, y0 + 20 * s, 'N = Z', { f: MUT, a: 'end' });
    [0, 20, 40, 60, 80, 100].forEach(z => d += T(x0 - 8, y0 + (119.5 - z) * s + 5, z, { a: 'end', f: MUT })); [0, 40, 80, 120, 160].forEach(n => d += T(x0 + (n + .5) * s, y0 + 120 * s + 20, n, { a: 'middle', f: MUT }));
    d += i18n.t("{0}<text transform=\"translate(22,{1}) rotate(-90)\" font-size=\"15\" text-anchor=\"middle\" fill=\"{2}\">número de protones Z</text>", { 0: T(x0 + 180 * s, y0 + 120 * s + 40, i18n.t("número de neutrones N"), { a: 'end', f: MUT }), 1: y0 + 60 * s, 2: MUT });
    d += T(x0 + 128 * s, y0 + 104 * s, i18n.t("sobran neutrones: β⁻"), { f: '#1f6aa8', w: 650 }) + T(x0 + 6 * s, y0 + 60 * s, i18n.t("faltan neutrones: β⁺"), { f: '#a8520c', w: 650 }) + T(x0 + 60 * s, y0 + 12 * s, i18n.t("demasiado grandes: α"), { f: '#7d6800', w: 650 });
    d += caminoMapa(x0, y0, s);
    const tx = x0 + 180 * s + 34; let y = 50;
    d += T(tx, y, i18n.t("Todos los núcleos conocidos"), { w: 700, s: 17 }); y += 12;
    Object.keys(NOMM).forEach(k => { y += 26; d += `<rect x="${tx}" y="${y - 13}" width="16" height="16" rx="3" fill="${COLM[k]}"/>` + T(tx + 24, y, k == 's' ? 'estable' : i18n.t("se desintegra por {0}", { 0: (k == 'p' ? i18n.t("β⁺ o captura de un electrón") : k == 'f' ? i18n.t("fisión espontánea") : k == 'x' ? i18n.t("otras vías") : NOMM[k]) }), { f: INK }); });
    y += 40;[i18n.t("Los estables (en negro) forman una franja"), i18n.t("estrecha: la franja de estabilidad."), '', i18n.t("Al principio sigue la recta N = Z;"), i18n.t("los núcleos grandes necesitan más"), i18n.t("neutrones que protones."), '', i18n.t("Cada emisión acerca el núcleo a la franja.")].forEach(l => { d += T(tx, y, l, { f: l ? INK : MUT }); y += l ? 21 : 10; });
    y += 20; d += `<circle cx="${tx + 9}" cy="${y - 5}" r="9" fill="none" stroke="${NAR}" stroke-width="2.5"/>` + T(tx + 26, y, i18n.t('ahora: {0}', { 0: N().nom }) + (E.hist.length > 1 ? i18n.t(E.hist.length > 2 ? ', tras {0} emisiones' : ', tras {0} emisión', { 0: E.hist.length - 1 }) : ''), { w: 650 });
    return d;
  }
  function pintaMapa() { const el = $('#de-map'); if (el) html(el, `<svg width="572" height="350" viewBox="0 0 572 350" role="img" aria-label="${i18n.t('Mapa de núcleos alrededor de {0}', { 0: N().nom })}">${gRejilla()}</svg>`); if (S.amp) pintaAmp(); }
  /* ---------- ¿Qué la detiene? ---------- */
  const LAM = { papel: { x: 122, w: 5, n: i18n.t("Papel"), g: 'papel', bw: 58 }, alu: { x: 194, w: 11, n: i18n.t("Aluminio"), g: 'alu', bw: 84 }, plomo: { x: 264, w: 30, n: i18n.t("Plomo"), g: 'plomo', bw: 66 } };
  const pasa = (f, k) => f == 'a' ? 0 : f == 'b' ? (k == 'papel' ? 1 : 0) : (k == 'plomo' ? .15 : 1);
  const llega = () => Object.keys(LAM).reduce((a, k) => a * (E.lam[k] ? pasa(E.fuente, k) : 1), 1);
  function gFranja() {
    const f = E.fuente, yc = 112, ll = llega();
    let d = `<line x1="12" y1="0" x2="560" y2="0" stroke="#e3e9ee"/>` + T(22, 26, i18n.t("¿Qué la detiene?"), { w: 700 }) + T(160, 26, i18n.t("Fuente"), { f: MUT });
    [['a', 'α'], ['b', 'β'], ['g', 'γ']].forEach(([k, t], i) => { const x = 214 + i * 46, on = f == k; d += `<g class="toca" data-a="fuente:${k}" tabindex="0" role="button" aria-pressed="${on}" aria-label="${i18n.t('Fuente {0}', { 0: t })}"><rect x="${x}" y="6" width="40" height="30" rx="15" fill="${on ? INK : '#fff'}" stroke="${on ? INK : '#cfd8e0'}"/><text x="${x + 20}" y="27" font-size="17" font-weight="700" text-anchor="middle" fill="${on ? '#fff' : INK}">${t}</text></g>`; });
    // mesa
    d += `<rect x="14" y="176" width="360" height="8" rx="3" fill="#c9b08a"/><rect x="14" y="184" width="360" height="4" fill="#a98f68"/>`;
    // fuente: castillete de plomo con su abertura
    d += `<g filter="url(#som1)"><rect x="20" y="78" width="56" height="98" rx="6" fill="url(#plomo)"/><rect x="60" y="${yc - 9}" width="16" height="18" fill="#1a2027"/><rect x="24" y="82" width="4" height="90" rx="2" fill="#fff" opacity=".18"/></g><circle cx="46" cy="${yc}" r="15" fill="#f4c21b" stroke="#14212d" stroke-width="1.5"/>` + [0, 120, 240].map(a => `<path d="M46 ${yc}L${f1(46 + 12 * Math.cos((a - 30) * Math.PI / 180))} ${f1(yc + 12 * Math.sin((a - 30) * Math.PI / 180))}A12 12 0 0 1 ${f1(46 + 12 * Math.cos((a + 30) * Math.PI / 180))} ${f1(yc + 12 * Math.sin((a + 30) * Math.PI / 180))}z" fill="#14212d"/>`).join('') + `<circle cx="46" cy="${yc}" r="3.6" fill="#f4c21b"/><circle cx="46" cy="${yc}" r="2" fill="#14212d"/>`;
    // láminas
    for (const k in LAM) {
      const L = LAM[k], on = E.lam[k], x = L.x, w = L.w, bx = x + w / 2 - L.bw / 2;
      d += on ? `<g filter="url(#som1)"><rect x="${x}" y="58" width="${w}" height="118" rx="${Math.min(3, w / 2)}" fill="url(#${L.g})" stroke="#5b6672" stroke-width=".8"/><rect x="${x + 1}" y="60" width="${Math.max(1, w * .22)}" height="114" fill="#fff" opacity=".35"/></g><rect x="${x - 5}" y="170" width="${w + 10}" height="7" rx="2" fill="#5b6672"/>` : `<rect x="${x}" y="58" width="${w}" height="118" rx="${Math.min(3, w / 2)}" fill="none" stroke="#b9c6d0" stroke-dasharray="4 4"/>`;
      d += `<g class="toca" data-a="lam:${k}" tabindex="0" role="button" aria-pressed="${on}" aria-label="${L.n}: ${on ? 'quitar' : 'poner'}"><rect x="${bx}" y="196" width="${L.bw}" height="32" rx="8" fill="${on ? INK : '#fff'}" stroke="${on ? INK : '#b9c6d0'}"/><text x="${bx + L.bw / 2}" y="217" font-size="15" font-weight="600" text-anchor="middle" fill="${on ? '#fff' : INK}">${L.n}</text></g>`;
    }
    // contador
    d += `<g filter="url(#som1)"><rect x="318" y="${yc - 17}" width="52" height="34" rx="6" fill="url(#acero)"/><rect x="310" y="${yc - 10}" width="10" height="20" rx="3" fill="#2b323a"/><rect x="330" y="130" width="28" height="46" fill="#3d4852"/></g>`;
    for (const p of parts) {
      if (p.f == 'a') d += `<g opacity="${p.o}"><circle cx="${f1(p.x - 2.6)}" cy="${f1(p.y - 2.2)}" r="3.2" fill="url(#gp)"/><circle cx="${f1(p.x + 2.6)}" cy="${f1(p.y - 2.2)}" r="3.2" fill="url(#gn)"/><circle cx="${f1(p.x - 2.6)}" cy="${f1(p.y + 2.2)}" r="3.2" fill="url(#gn)"/><circle cx="${f1(p.x + 2.6)}" cy="${f1(p.y + 2.2)}" r="3.2" fill="url(#gp)"/></g>`;
      else if (p.f == 'b') d += `<circle cx="${f1(p.x)}" cy="${f1(p.y)}" r="3" fill="url(#ge)" opacity="${p.o}"/>`;
      else { let s = ''; for (let k = 0; k <= 18; k += 2) s += (k ? 'L' : 'M') + f1(p.x - k) + ' ' + f1(p.y + Math.sin((p.x - k) * .7) * 3.5); d += `<path d="${s}" fill="none" stroke="#d99a00" stroke-width="2" stroke-linecap="round" opacity="${p.o}"/>`; }
    }
    d += T(344, 62, i18n.t('llega'), { a: 'middle', f: MUT }) + T(344, 84, ll == 1 ? i18n.t("todo") : ll == 0 ? i18n.t("nada") : i18n.t('un 15 %'), { a: 'middle', w: 700, f: ll == 0 ? VER : ll == 1 ? NAR : INK, s: 17 });
    const txt = { a: i18n.t("α: la para una hoja de papel (y unos centímetros de aire)."), b: i18n.t("β: atraviesa el papel; la para una lámina fina de aluminio."), g: i18n.t("γ: atraviesa el papel y el aluminio; el plomo grueso solo la atenúa.") }[f];
    d += `<rect x="388" y="8" width="172" height="118" rx="6" fill="#f5f8fa" stroke="#cfd8e0"/><image href="${miniURL()}" x="392" y="12" width="164" height="110" style="image-rendering:pixelated" preserveAspectRatio="none"/>` + `<g transform="translate(392,12) scale(${164 / 180},${110 / 120})">${caminoMapa(0, 0, 1)}</g>` + T(474, 146, i18n.t("todos los núcleos:"), { a: 'middle', f: MUT }) + T(474, 165, i18n.t("la franja de estabilidad"), { a: 'middle', f: MUT });
    d += T(22, 250, txt, { w: 600 });
    return d;
  }
  function pintaFranja() { const el = $('#de-str'); if (el) html(el, `<svg width="572" height="258" viewBox="0 0 572 258" role="img" aria-label="${i18n.t('Diagrama')}">${gFranja()}</svg>`); }
  function mueveParts(dt) {
    E.tp = (E.tp || 0) - dt; const f = E.fuente;
    if (E.tp <= 0) { E.tp = .16 + Math.random() * .22; const y = 112 + (Math.random() - .5) * 12; let fin = 318, muere = false; for (const k of ['papel', 'alu', 'plomo']) if (E.lam[k] && Math.random() >= pasa(f, k)) { fin = LAM[k].x + (f == 'g' ? LAM[k].w * Math.random() : f == 'b' ? Math.min(LAM[k].w, 4) : 0) - (f == 'a' ? 6 : 0); muere = true; break; } parts.push({ f, x: 74, y, fin, muere, o: 1, v: f == 'a' ? 130 : f == 'b' ? 260 : 340 }); }
    for (const p of parts) { if (p.x < p.fin) { p.x = Math.min(p.fin, p.x + p.v * dt); if (p.x >= p.fin && !p.muere && S.modo == 'desint') { p.o = 0; clic(); } } else p.o -= dt * 4; }
    parts = parts.filter(p => p.o > 0);
  }
  /* ---------- ecuación y reto ---------- */
  function ecuacion(de, m, a, hueco) {
    const M = MOD[m], h = k => k && hueco == k ? '<span class="hueco">?</span>' : null, nu = S.nivel == 'bach';
    const X = (A, Z, s, kA, kZ, kS) => `<span style="white-space:nowrap"><span class="az"><i>${h(kA) || A}</i><i>${h(kZ) || String(Z).replace('-', '−')}</i></span>${h(kS) || s}</span>`;
    const part = hueco == 'part' ? '<span class="hueco">?</span>' : m == 'a' ? X(4, 2, 'He') : m == 'b' ? X(0, -1, 'e') + (nu ? ' + ν̄' : '') : m == 'p' ? X(0, '+1', 'e') + (nu ? ' + ν' : '') : X(0, 0, 'γ');
    return `${X(de.A + (de.exc ? 'm' : ''), de.Z, SIM[de.Z])} → ${X(a.A, a.Z, SIM[a.Z], 'Ah', 'Zh', 'hijo')} + ${part}`;
  }
  const RETOS = [[92, 238, 'a'], [88, 226, 'a'], [84, 210, 'a'], [86, 222, 'a'], [95, 241, 'a'], [6, 14, 'b'], [53, 131, 'b'], [27, 60, 'b'], [38, 90, 'b'], [55, 137, 'b'], [1, 3, 'b'], [9, 18, 'p'], [11, 22, 'p'], [15, 30, 'p']];
  function nuevoReto() {
    let r; do { r = RETOS[Math.floor(Math.random() * RETOS.length)]; } while (E.reto && E.reto.de.Z == r[0] && RETOS.length > 1);
    const [Z, A, m] = r, a = { Z: Z + MOD[m].dZ, A: A + MOD[m].dA }, h = ['Ah', 'Zh', 'part', 'hijo'][Math.floor(Math.random() * 4)];
    let ok, ops;
    if (h == 'part') { ok = MOD[m].s; ops = ['α', 'β⁻', 'β⁺', 'γ']; }
    else if (h == 'hijo') { ok = SIM[a.Z]; ops = [...new Set([SIM[Z - 2], SIM[Z - 1], SIM[Z], SIM[Z + 1]])].filter(Boolean); }
    else { ok = h == 'Ah' ? a.A : a.Z; const base = h == 'Ah' ? A : Z; ops = [...new Set([ok, base, base - 4, base - 2, base - 1, base + 1])].filter(x => x >= 0).slice(0, 4); if (!ops.includes(ok)) ops[0] = ok; ops.sort((x, y) => x - y); }
    E.reto = { de: { Z, A }, m, a, h, ok: String(ok), ops: ops.map(String), r: null };
  }

  MODOS.desint = {
    nombre: i18n.t("Desintegraciones"), curso: i18n.t("ESO · Bach"), hc: 384, ini,
    lee(p) { const k = p.get('nuc'); if (INI[k]) { E.clave = k; pone(...INI[k], k == 'Tc99m'); } else if (p.get('dZ') && nucl(+p.get('dZ'), +p.get('dA'))) { E.clave = ''; pone(+p.get('dZ'), +p.get('dA')); } if (p.get('reto') == '1') nuevoReto(); if ('abg'.includes(p.get('fuente') || '-')) E.fuente = p.get('fuente'); (p.get('laminas') || '').split('-').forEach(k => { if (k in E.lam) E.lam[k] = true; }); },
    enlace: () => ({ nuc: E.hist.length == 1 ? E.clave : '', dZ: E.hist.length > 1 || !E.clave ? cur().Z : '', dA: E.hist.length > 1 || !E.clave ? cur().A : '', reto: E.reto ? 1 : '', fuente: E.fuente, laminas: Object.keys(E.lam).filter(k => E.lam[k]).join('-') }),
    titMan: () => i18n.t("Emisiones"), titDia: () => i18n.t("El mapa de núcleos"), notaDia: () => i18n.t("filas: elementos · columnas: neutrones"), notaCu: () => E.reto ? i18n.t("aciertos: {0} de {1}", { 0: E.ok, 1: E.tot }) : i18n.t("A arriba, Z abajo"),
    amplia: [{ id: 'mapa', t: i18n.t("Mapa de núcleos"), x: 532, y: 2, fn: (W, H) => gMapa(W, H) }],
    barra() {
      const u = E.ult, ec = u ? `${iso(u.de.Z, u.de.A, u.de.exc ? 'm' : '')} → ${iso(u.a.Z, u.a.A)} + ${u.m == 'a' ? '<sup>4</sup>He' : u.m == 'b' ? 'e⁻' : u.m == 'p' ? 'e⁺' : 'γ'}` : `${iso(cur().Z, cur().A, cur().exc ? 'm' : '')} · ${N().nom}`;
      return i18n.t("<span class=\"rot\">Empezar con</span>{0}<button type=\"button\" class=\"chip reto{1}\" data-a=\"reto\" aria-pressed=\"{2}\">Completa la ecuación</button><div class=\"ec\"><span>{3}</span></div>", { 0: [['U238', i18n.t("Uranio-238")], ['C14', i18n.t("Carbono-14")], ['F18', i18n.t("Flúor-18")], ['Tc99m', i18n.t("Tecnecio-99m")]].map(([k, t]) => chip('nuc:' + k, t, !E.reto && E.clave == k)).join(''), 1: E.reto ? ' on' : '', 2: !!E.reto, 3: ec });
    },
    visor() { pintaVisor(); },
    mandos() {
      const n = N(), c = cur(), r = real(), ocupado = E.anim && E.anim.t < DUR;
      return `<div class="fila" style="align-items:baseline;gap:10px"><span class="gran">${Mayus(n.nom)}${c.exc ? '<span style="font-size:17px">m</span>' : ''}</span><span class="mut">Z = ${c.Z} · N = ${c.A - c.Z}</span></div>
      <div class="mut" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${c.exc ? i18n.t("De verdad: γ · T<sub>½</sub> = 6,01 h") : r ? i18n.t("De verdad: {0} · T<sub>½</sub> = {1}", { 0: MOD[r].s, 1: tiempoTxt(n.t) }) : n.t ? i18n.t("Radiactivo de otro tipo · T<sub>½</sub> = {0}", { 0: tiempoTxt(n.t) }) : i18n.t("Estable: de verdad no emite nada")}</div>
      <div class="emi">${['a', 'b', 'p', 'g'].map(m => `<button type="button" class="btn${r == m ? ' real' : ''}" data-a="emite:${m}" title="${i18n.t('Emisión {0}', { 0: MOD[m].n })}${r == m ? i18n.t(": la que hace este núcleo de verdad") : ''}"><b>${MOD[m].s}</b><small>${MOD[m].d}</small></button>`).join('')}</div>
      <div class="fila" style="margin-top:8px"><button type="button" class="btn pri f1" data-a="real" ${r ? '' : 'disabled'}>${r ? i18n.t("Lo que hace de verdad: {0} ▸", { 0: MOD[r].s }) : i18n.t("No se desintegra")}</button><button type="button" class="btn" data-a="deshace" ${E.hist.length > 1 ? '' : 'disabled'} aria-label="${i18n.t('Deshacer la última emisión')}">${i18n.t('↶ Deshacer')}</button></div>`;
    },
    diag(el) {
      if (!$('#de-map')) { el.__s = null; el.innerHTML = `<div id="de-map"></div><div id="de-str"></div>`; }
      pintaMapa(); pintaFranja();
    },
    cuenta() {
      if (E.reto) {
        const R = E.reto, hecho = R.r !== null, ok = R.r === R.ok, M = MOD[R.m];
        return i18n.t("<div class=\"mut\" style=\"margin-bottom:6px\">¿Qué falta en el hueco?</div><div class=\"ecg\">{0}</div>\n        <div class=\"fila\" style=\"margin-top:12px;flex-wrap:wrap\">{1}</div>\n        {2}\n        <div class=\"fila\" style=\"margin-top:12px\"><button type=\"button\" class=\"btn {3} f1\" data-a=\"otro\">Otra ecuación ›</button><button type=\"button\" class=\"btn\" data-a=\"reto\">Salir</button></div>", { 0: ecuacion(R.de, R.m, R.a, hecho && ok ? null : R.h), 1: R.ops.map(o => `<button type="button" class="btn" style="min-width:64px;font-size:17px${hecho && o === R.ok ? ';border-color:var(--bien);background:var(--bienbg);color:var(--bien)' : hecho && o === R.r ? ';border-color:var(--sube);background:var(--subebg);color:var(--sube)' : ''}" data-a="resp:${o}" ${hecho && ok ? 'disabled' : ''}>${o}</button>`).join(''), 2: hecho ? `<div class="exp"><b class="${ok ? 'bien' : 'sube'}">${ok ? i18n.t("Eso es.") : i18n.t("No.")}</b> ${ok ? `A: ${R.de.A} = ${R.a.A} + ${R.m == 'a' ? 4 : 0}. Z: ${R.de.Z} = ${R.a.Z} + ${R.m == 'a' ? 2 : R.m == 'b' ? '(−1)' : R.m == 'p' ? 1 : 0}.` : i18n.t("Suma por separado los números de arriba (A) y los de abajo (Z): tienen que dar lo mismo a los dos lados.")}</div>` : i18n.t("<div class=\"caja\">A (arriba) y Z (abajo) se conservan: suman lo mismo antes y después de la flecha.</div>"), 3: hecho && ok ? 'pri' : '' });
      }
      const u = E.ult, c = cur(), n = E.hist.length - 1;
      if (!u) return i18n.t("<div class=\"ecg\">{0} → <span class=\"hueco\">?</span> + <span class=\"hueco\">?</span></div>\n      <div class=\"linea\">Pulsa <b>α</b>, <b>β⁻</b>, <b>β⁺</b> o <b>γ</b>: la ecuación se completa sola.</div>\n      <div class=\"caja\"><span class=\"sube\"><b>Arriba, A:</b></span> número másico, protones más neutrones.<br><span class=\"baja\"><b>Abajo, Z:</b></span> número atómico, los protones. Es la carga y decide qué elemento es.</div>\n      <div class=\"nota\">En una emisión, la suma de los números de arriba y la de los de abajo no cambian.</div>", { 0: isoAZ(c.A + (c.exc ? 'm' : ''), c.Z, SIM[c.Z]) });
      const M = MOD[u.m], pa = u.m == 'a' ? 4 : 0, pz = u.m == 'a' ? 2 : u.m == 'b' ? -1 : u.m == 'p' ? 1 : 0, na = E.hist.filter(h => h.m == 'a').length, nb = E.hist.filter(h => h.m == 'b').length, np = E.hist.filter(h => h.m == 'p').length;
      const i0 = E.hist[0], plomo = c.Z == 82 && c.A == 206 && i0.Z == 92 && i0.A == 238;
      return i18n.t("<div class=\"ecg\">{0}</div>\n      <table class=\"cu\" style=\"margin-top:8px\"><tr><td class=\"sube\">Se conserva A</td><td class=\"n sube\">{1} = {2} + {3} ✓</td></tr><tr><td class=\"baja\">Se conserva Z</td><td class=\"n baja\">{4} = {5} + {6} ✓</td></tr></table>\n      <div class=\"caja\"><b>Emisión {7}.</b> {8}</div>\n      {9}\n      {10}", { 0: ecuacion(u.de, u.m, u.a), 1: u.de.A, 2: u.a.A, 3: pa, 4: u.de.Z, 5: u.a.Z, 6: pz < 0 ? '(−1)' : pz, 7: M.s, 8: M.regla, 9: u.esReal ? '' : i18n.t("<div class=\"nota\"><b>Ejercicio de ecuación:</b> en la naturaleza el {0} no emite {1}{2}.</div>", { 0: nucl(u.de.Z, u.de.A).nom, 1: M.s, 2: u.m == 'g' ? i18n.t(" si no está excitado") : '' }), 10: n > 1 || plomo ? `<div class="res ${plomo ? 'ver' : 'gris'}" style="font-size:15px;display:block">${plomo ? i18n.t("<b>Plomo-206: estable.</b> Fin de la serie del uranio-238: {0} α y {1} β⁻. A baja {2} · 4 = {3}; Z baja {4} · 2 − {5} = {6}.", { 0: na, 1: nb, 2: na, 3: na * 4, 4: na, 5: nb, 6: na * 2 - nb }) : i18n.t("Llevas {0} emisiones: {1}. De {2} a {3}.", { 0: n, 1: [na ? na + ' α' : '', nb ? nb + ' β⁻' : '', np ? np + ' β⁺' : ''].filter(Boolean).join(', ') || i18n.t("solo γ"), 2: iso(i0.Z, i0.A), 3: iso(c.Z, c.A) })}</div>` : '' });
    },
    preguntas: [
      { q: i18n.t("En la emisión β⁻ sale un electrón del núcleo. ¿De dónde viene?"), o: [i18n.t("De la corteza del átomo"), i18n.t("Estaba guardado dentro del núcleo"), i18n.t("Se crea cuando un neutrón pasa a protón")], ok: 2, e: i18n.t("En el núcleo no hay electrones. Un neutrón se convierte en protón y en ese instante se crean el electrón y un antineutrino, que salen disparados."), pista: i18n.t("Pulsa β⁻ y fíjate en el nucleón que cambia de color."), b: ['emite:b', i18n.t("Ver una emisión β⁻")] },
      { q: i18n.t("La radiación α no atraviesa ni una hoja de papel. ¿Es inofensiva?"), o: [i18n.t("Sí: no puede hacer daño a nadie"), i18n.t("Fuera del cuerpo apenas daña, pero respirada o tragada es la que más"), i18n.t("Solo es peligrosa si atraviesa el plomo")], ok: 1, e: i18n.t("La piel la para. Pero si la fuente entra en el cuerpo, como el radón que se respira, la α deja toda su energía en muy poco espacio, junto a las células."), pista: i18n.t("Penetrar poco no es lo mismo que dañar poco: ¿dónde deja su energía?") },
      { q: i18n.t("Te hacen una radiografía. ¿Te vuelves radiactivo?"), o: [i18n.t("Sí, durante unas horas"), i18n.t("No: recibir radiación no te convierte en fuente"), i18n.t("Solo si es en los huesos")], ok: 1, e: i18n.t("Irradiar no es contaminar. Los rayos X o γ te atraviesan o los absorbes, pero no dejan nada dentro. Contaminarse es otra cosa: llevar encima o dentro sustancia radiactiva."), pista: i18n.t("En «¿Qué la detiene?» la lámina para la radiación, pero no se convierte en fuente.") },
      { q: i18n.t("Un núcleo emite una partícula α. ¿Cómo quedan A y Z?"), o: [i18n.t("A baja 4 y Z baja 2"), i18n.t("A baja 2 y Z baja 4"), i18n.t("A no cambia y Z sube 1")], ok: 0, e: i18n.t("La partícula α es un núcleo de helio: 2 protones y 2 neutrones. Se lleva 4 nucleones, de los que 2 son protones."), pista: i18n.t("Pulsa α y mira los números de la ecuación.") },
      { q: i18n.t("¿Qué radiación atraviesa una hoja de papel pero no una lámina de aluminio?"), o: ['α', 'β', 'γ'], ok: 1, e: i18n.t("La α no pasa del papel; la β atraviesa el papel y se queda en el aluminio; la γ atraviesa los dos y solo el plomo grueso la atenúa."), pista: i18n.t("Pruébalo en «¿Qué la detiene?»: cambia la fuente y pon láminas.") }
    ],
    ayuda: i18n.t("<p>Un núcleo inestable emite una partícula o energía y se convierte en otro. Pulsa <b>α</b>, <b>β⁻</b>, <b>β⁺</b> o <b>γ</b>: el modelo lo enseña, <b>la ecuación se completa sola</b> y el núcleo salta a otra casilla del mapa.</p>\n    <ul><li>El punto verde marca <b>lo que hace de verdad</b> ese núcleo. Las otras emisiones se pueden probar como ejercicio de ecuación; «La cuenta» avisa de que no ocurren.</li>\n    <li>Con «Lo que hace de verdad ▸» pulsado una y otra vez desde el uranio-238 se recorre su <b>serie radiactiva</b> hasta el plomo-206: 8 emisiones α y 6 β⁻.</li>\n    <li>En el <b>mapa</b> cada fila es un elemento (Z) y cada columna un número de neutrones (N). Con ⤢ se ve el mapa entero, con la franja de estabilidad.</li>\n    <li><b>¿Qué la detiene?</b>: elige la fuente y pon o quita las láminas de papel, aluminio y plomo.</li>\n    <li><b>Completa la ecuación</b> propone ecuaciones con un hueco.</li>\n    <li>En ⚙, el nivel de 4.º de ESO quita los neutrinos de las ecuaciones.</li></ul>\n    <p class=\"fino\">Muchos núcleos quedan excitados tras una emisión α o β y emiten después radiación γ; aquí solo se marca como excitado el tecnecio-99m, que se usa en medicina. «β⁺ o captura» agrupa la emisión de un positrón y la captura de un electrón, que llevan al mismo núcleo. La radiación γ no se detiene del todo: cada centímetro de plomo deja pasar una fracción.</p>"),
    accion(a, r) {
      if (a == 'nuc') { E.reto = null; E.clave = r[0]; pone(...INI[r[0]], r[0] == 'Tc99m'); pinta(); }
      else if (a == 'emite') { if (E.reto) { E.reto = null; } emite(r[0]); }
      else if (a == 'real') { const m = real(); if (m) emite(m); }
      else if (a == 'deshace') { if (E.hist.length > 1) { E.hist.pop(); const c = cur(); E.tipos = tiposDe(c.Z, c.A - c.Z, 7); E.anim = null; const i = E.hist.length - 1; E.ult = i > 0 ? { m: c.m, de: E.hist[i - 1], a: c, esReal: c.esReal } : null; pinta(); } }
      else if (a == 'fuente') { E.fuente = r[0]; parts = []; pintaFranja(); }
      else if (a == 'lam') { E.lam[r[0]] = !E.lam[r[0]]; parts = parts.filter(p => p.x > LAM[r[0]].x + 30); pintaFranja(); }
      else if (a == 'reto') { if (E.reto) E.reto = null; else { E.ok = 0; E.tot = 0; nuevoReto(); } pinta('bc'); }
      else if (a == 'otro') { nuevoReto(); pinta('c'); }
      else if (a == 'resp') { const R = E.reto; if (R.r === null) { E.tot++; if (r[0] === R.ok) E.ok++; } R.r = r.join(':'); pinta('c'); }
    },
    ajuste() { },
    tick(dt, dtr) {
      reloj += dtr;
      const c = cur(), tn = Math.max(-1, c.A - c.Z - 9), tz = Math.max(-1, c.Z - 3);
      if (E.vn != tn || E.vz != tz) { const k = Math.min(1, dtr * 5); E.vn = Math.abs(tn - E.vn) < .02 ? tn : E.vn + (tn - E.vn) * k; E.vz = Math.abs(tz - E.vz) < .02 ? tz : E.vz + (tz - E.vz) * k; pintaMapa(); }
      if (E.anim && E.anim.t < DUR) { E.anim.t += dt; pintaVisor(); if (E.anim.t >= DUR) { pinta('m'); pintaMapa(); } } else if (c.exc) pintaVisor();
      mueveParts(dt); pintaFranja();
    }
  };
  ini();
})();
