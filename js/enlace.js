// Modo 3 · Energía de enlace: defecto de masa en la balanza, curva B/A, fusión y fisión.
(function () {
  'use strict';
  const ATAJOS = [[1, 2], [2, 4], [6, 12], [26, 56], [28, 62], [92, 235]];
  const D2 = nucl(1, 2), T3 = nucl(1, 3), HE4 = nucl(2, 4), NEU = nucl(0, 1), U235 = nucl(92, 235), BA = nucl(56, 141), KR = nucl(36, 92);
  const LIG = [[1, 2], [1, 3], [2, 3], [2, 4], [3, 6], [3, 7], [4, 9], [5, 10], [5, 11], [6, 12], [7, 14], [8, 16]].map(a => nucl(...a));
  let E;
  function ini() { E = { Z: 2, A: 4, ver: 'defecto', v: S.valle ? 1 : 0, ang: 0, fl: 1 }; }
  const N = () => nucl(E.Z, E.A);
  const mm = n => +(S.masas == 'ato' ? n.m : mnuc(n)).toFixed(6);
  function defecto(n) { const mp = S.masas == 'ato' ? MH : MP, pz = +(n.Z * mp).toFixed(6), pn = +(n.N * MN).toFixed(6), piezas = +(pz + pn).toFixed(6), m = mm(n), dm = +(piezas - m).toFixed(6), En = dm * UMEV; return { mp, pz, pn, piezas, m, dm, En, pct: dm / piezas * 100 }; }
  // reacciones: lado ligero (después) y lado pesado (antes)
  const REAC = {
    fusion: { antes: [D2, T3], despues: [HE4, NEU], ec: () => `${iso(1, 2)} + ${iso(1, 3)} → ${iso(2, 4)} + n` },
    fision: { antes: [U235, NEU], despues: [BA, KR, NEU, NEU, NEU], ec: () => `${iso(92, 235)} + n → ${iso(56, 141)} + ${iso(36, 92)} + 3 n` }
  };
  function reaccion(k) { const R = REAC[k], s = L => +L.reduce((a, n) => a + mm(n), 0).toFixed(6), ma = s(R.antes), md = s(R.despues), dm = +(ma - md).toFixed(6); return { ma, md, dm, En: dm * UMEV, pct: dm / ma * 100 }; }
  const pctAhora = () => E.ver == 'fusion' || E.ver == 'fision' ? reaccion(E.ver).pct : E.A > 1 ? defecto(N()).pct : 0;
  const angDe = pct => pct <= 0 ? 0 : Math.min(9.5, 8 * Math.sqrt(pct / .95));
  const Rn = A => A == 1 ? 9 : 8.5 + 4.5 * Math.cbrt(A);

  function montón(cx, base, lista, suelto) {
    // lista de núclidos sobre un platillo: se reparten a lo ancho y se encogen si no caben
    const rs = lista.map(n => n.A == 1 ? 8 : Rn(n.A) * (suelto ? 1.3 : 1)), tot = rs.reduce((a, r) => a + 2 * r + 4, -4), k = Math.min(1, 100 / tot);
    let x = cx - tot * k / 2, o = '';
    lista.forEach((n, i) => {
      const r = rs[i] * k; x += r;
      if (n.A == 1) o += `<circle cx="${f1(x)}" cy="${f1(base - r)}" r="${f1(r)}" fill="url(#g${n.Z ? 'p' : 'n'})" filter="url(#som1)"/>`;
      else if (suelto) { const { rn, pts } = racimo(n.A, r, 3), t = tiposDe(n.Z, n.N, 5); o += `<g filter="url(#som1)">` + pts.map(p => `<circle cx="${f1(x + p.x)}" cy="${f1(base - r * .62 + p.y * .62)}" r="${f1(Math.max(1.6, rn * .66))}" fill="url(#g${t[p.i]})"/>`).join('') + `</g>`; }
      else o += nucSVG(x, base - r, n.Z, n.N, r, 3);
      x += r + 4 * k;
    });
    return o;
  }
  function balanza() {
    const px = 200, py = 118, L = 128, ang = E.ang, rad = ang * Math.PI / 180, ax = px - L * Math.cos(rad), ay = py - L * Math.sin(rad), bx = px + L * Math.cos(rad), by = py + L * Math.sin(rad);
    let v = `<ellipse cx="200" cy="296" rx="92" ry="9" fill="#000" opacity=".35"/><path d="M130 292q70-22 140 0v6h-140z" fill="url(#laton)" stroke="#5c420e"/><rect x="193" y="${py - 4}" width="14" height="${282 - py}" rx="3" fill="url(#latonh)" stroke="#5c420e"/><rect x="186" y="270" width="28" height="12" rx="3" fill="url(#latonh)" stroke="#5c420e"/><rect x="196" y="${py + 6}" width="2.5" height="${250 - py}" fill="#fff" opacity=".35"/>`;
    v += `<path d="M176 250a26 26 0 0 1 48 0" fill="#f3ead0" stroke="#5c420e"/>` + [-20, -10, 0, 10, 20].map(a => `<line x1="200" y1="262" x2="200" y2="${a ? 232 : 228}" stroke="#5c420e" stroke-width="1" transform="rotate(${a} 200 262)"/>`).join('') + `<line x1="200" y1="262" x2="200" y2="231" stroke="#b42318" stroke-width="2" transform="rotate(${f1(ang * 1.6)} 200 262)"/>`;
    v += `<g filter="url(#som)"><path d="M${f1(ax)} ${f1(ay - 4)}L${f1(bx)} ${f1(by - 4)}L${f1(bx)} ${f1(by + 4)}L${f1(ax)} ${f1(ay + 4)}z" fill="url(#laton)" stroke="#5c420e"/><circle cx="${px}" cy="${py}" r="9" fill="url(#latonh)" stroke="#5c420e"/><circle cx="${px}" cy="${py}" r="3" fill="#3a2a08"/></g>`;
    const plato = (x, y) => `<path d="M${f1(x)} ${f1(y)}L${f1(x - 44)} ${f1(y + 92)}M${f1(x)} ${f1(y)}L${f1(x + 44)} ${f1(y + 92)}" stroke="#d8c27a" stroke-width="1.4" fill="none"/><circle cx="${f1(x)}" cy="${f1(y)}" r="4" fill="#f1d58a" stroke="#5c420e"/><path d="M${f1(x - 52)} ${f1(y + 92)}h104q-8 18-52 18t-52-18z" fill="url(#laton)" stroke="#5c420e" filter="url(#som)"/><ellipse cx="${f1(x)}" cy="${f1(y + 92)}" rx="52" ry="6" fill="#f6e3a6" stroke="#5c420e"/>`;
    v += plato(ax, ay) + plato(bx, by);
    let izq, der, ti, td, mi, md, pie;
    if (E.ver == 'fusion' || E.ver == 'fision') {
      const R = REAC[E.ver], r = reaccion(E.ver);
      izq = montón(ax, ay + 91, R.despues); der = montón(bx, by + 91, R.antes);
      ti = i18n.t("después"); td = i18n.t('antes'); mi = r.md; md = r.ma;
      pie = i18n.t("La masa baja un {0} %: la balanza lo exagera.", { 0: nf(r.pct, 2) });
    } else {
      const n = N(), d = defecto(n), piezas = []; for (let i = 0; i < n.Z; i++) piezas.push(nucl(1, 1)); for (let i = 0; i < n.N; i++) piezas.push(NEU);
      izq = montón(ax, ay + 91, [n]); der = n.A <= 4 ? montón(bx, by + 91, n.A == 4 ? [piezas[0], NEU, piezas[1], NEU] : piezas) : montón(bx, by + 91, [n], true);
      ti = S.masas == 'ato' ? i18n.t('átomo de {0}', { 0: isoU(n.Z, n.A) }) : i18n.t('núcleo de {0}', { 0: isoU(n.Z, n.A) }); td = n.A == 1 ? i18n.t("un protón suelto") : i18n.t('{0} p + {1} n sueltos', { 0: n.Z, 1: n.N }); mi = d.m; md = d.piezas;
      pie = n.A == 1 ? i18n.t("Un protón solo: no hay nada que unir.") : i18n.t("La masa baja un {0} %: la balanza lo exagera.", { 0: nf(d.pct, 2) });
    }
    v += izq + der;
    v += T(f1(ax), f1(ay - 16), ti, { a: 'middle', f: CLA }) + T(f1(ax), f1(ay - 36), masa(mi) + ' u', { a: 'middle', f: '#fff', w: 700, s: 17 });
    const tx = Math.min(bx, 392 - Math.max(td.length * 4.1, 62)); v += T(f1(tx), f1(by - 16), td, { a: 'middle', f: CLA }) + T(f1(tx), f1(by - 36), masa(md) + ' u', { a: 'middle', f: '#fff', w: 700, s: 17 });
    v += T(200, 322, pie, { a: 'middle', f: '#f4c36a', w: 600 });
    return v;
  }
  function gCurva(W, H) {
    const v = suave(E.v), xa = 62, xb = W - 20, yb = H - 42, ya = 78, x = A => xa + A / 240 * (xb - xa), y = B => lerp(yb - B / 9 * (yb - ya), ya + B / 9 * (yb - ya), v), val = v > .5, sg = val ? '−' : '';
    let d = T(22, 24, val ? i18n.t("Energía de cada nucleón dentro del núcleo (MeV)") : i18n.t("Energía de enlace por nucleón (MeV)"), { w: 700 }) + T(22, 45, val ? i18n.t("respecto a estar suelto: cuanto más abajo, más unido está") : i18n.t("la que hay que dar para separar el núcleo, repartida entre sus nucleones"), { f: MUT });
    d += `<rect x="${xa}" y="${ya}" width="${x(60) - xa}" height="${yb - ya}" fill="#fdeedd" opacity=".55"/><rect x="${x(60)}" y="${ya}" width="${x(240) - x(60)}" height="${yb - ya}" fill="#e2f0f6" opacity=".55"/>`;
    [0, 2, 4, 6, 8].forEach(B => { d += `<line x1="${xa - 5}" y1="${y(B)}" x2="${xa}" y2="${y(B)}" stroke="#7d8d9a" stroke-width="1.5"/>${T(xa - 10, y(B) + 5, (B ? sg : '') + B, { a: 'end', f: MUT })}${B ? `<line x1="${xa}" y1="${y(B)}" x2="${xb}" y2="${y(B)}" stroke="#fff" stroke-width="1.5"/>` : ''}`; });
    d += `<line x1="${xa}" y1="${ya}" x2="${xa}" y2="${yb}" stroke="#7d8d9a" stroke-width="1.5"/><line x1="${xa}" y1="${yb}" x2="${xb}" y2="${yb}" stroke="#7d8d9a" stroke-width="1.5"/>`;
    if (v > .02) d += `<line x1="${xa}" y1="${y(0)}" x2="${xb}" y2="${y(0)}" stroke="${INK}" stroke-width="1.5" stroke-dasharray="5 4" opacity="${v}"/>` + (val ? T(xb - 4, y(0) - 7, i18n.t("0: nucleones sueltos"), { a: 'end', f: MUT }) : '');
    [0, 40, 80, 120, 160, 200, 240].forEach(A => { d += `<line x1="${x(A)}" y1="${yb}" x2="${x(A)}" y2="${yb + 6}" stroke="#7d8d9a" stroke-width="1.5"/>${T(x(A), yb + 23, A, { a: 'middle', f: MUT })}`; });
    d += T(xb, yb + 38, i18n.t("número másico A"), { a: 'end', f: MUT });
    let p = ''; for (let A = 1; A <= 240; A++) if (MEJOR[A]) p += (p ? 'L' : 'M') + f1(x(A)) + ' ' + f1(y(MEJOR[A].BA));
    d += `<path d="${p}" fill="none" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>`;
    const ty = val ? ya + 20 : yb - 28;
    d += T(x(3) + 28, ty, i18n.t("fusión:"), { f: NAR, w: 700 }) + T(x(3) + 28, ty + 19, val ? i18n.t("unir baja") : i18n.t("unir libera"), { f: NAR, w: 650 }) + T(xb - 8, ty + 19, val ? i18n.t("fisión: partir baja") : i18n.t("fisión: partir libera"), { a: 'end', f: AZ, w: 700 });
    const py = y(8.795);
    d += `<path d="M${x(60)} ${py - 7}v-12" stroke="${INK}" stroke-width="1.5"/>` + T(x(60) - 4, py + (val ? -26 : -25), i18n.t("los más estables: ⁵⁶Fe y ⁶²Ni (8,79)"), { w: 650 });
    // ampliación de los núcleos ligeros
    const sc = W / 572, iw = 300, ih = 222, ix = x(64) - 2, iy = lerp(yb - 266, ya + 60, v), zx = A => ix + 34 + A / 17 * (iw - 52), zy = B => lerp(iy + ih - 28 - B / 8.5 * (ih - 74), iy + 44 + B / 8.5 * (ih - 74), v);
    d += `<path d="M${x(18)} ${y(8.4)}L${ix} ${val ? iy + ih : iy}M${x(18)} ${y(0.2)}L${ix} ${val ? iy : iy + ih}" stroke="#98a8b5" stroke-dasharray="4 4"/><rect x="${x(0)}" y="${Math.min(y(8.4), y(.2))}" width="${x(18) - x(0)}" height="${Math.abs(y(.2) - y(8.4))}" fill="none" stroke="#98a8b5" stroke-dasharray="4 4"/>`;
    d += `<rect x="${ix}" y="${iy}" width="${iw}" height="${ih}" rx="10" fill="#fff" stroke="#98a8b5" stroke-width="1.5" filter="url(#som1)"/>` + T(ix + 12, iy + 22, i18n.t("Ampliación: los núcleos ligeros"), { w: 700 });
    d += `<line x1="${zx(0)}" y1="${zy(0)}" x2="${zx(17)}" y2="${zy(0)}" stroke="#7d8d9a"/><line x1="${zx(0)}" y1="${zy(0)}" x2="${zx(0)}" y2="${zy(8.3)}" stroke="#7d8d9a"/>`;
    [0, 4, 8].forEach(B => d += T(zx(0) - 6, zy(B) + 5, (B ? sg : '') + B, { a: 'end', f: MUT })); [4, 8, 12, 16].forEach(A => d += `<line x1="${zx(A)}" y1="${zy(0)}" x2="${zx(A)}" y2="${zy(0) + (val ? -4 : 4)}" stroke="#7d8d9a"/>` + T(zx(A), zy(0) + (val ? -8 : 19), A, { a: 'middle', f: MUT }));
    d += `<path d="${LIG.filter(n => !(n.Z == 2 && n.A == 3) && !(n.Z == 3 && n.A == 6) && !(n.Z == 5 && n.A == 10)).map((n, i) => (i ? 'L' : 'M') + f1(zx(n.A)) + ' ' + f1(zy(n.BA))).join('')}" fill="none" stroke="#b9c6d0" stroke-width="2"/>`;
    const fus = E.ver == 'fusion', fis = E.ver == 'fision', s = val ? -1 : 1;
    if (fus) {
      const a = suave(E.fl);
      d += `<g opacity="${a}"><path d="M${zx(2) + 3} ${zy(1.112) - 7 * s}Q${zx(2.4)} ${zy(5)} ${zx(4) - 7} ${zy(7.074) + 6 * s}" fill="none" stroke="${NAR}" stroke-width="2.5" marker-end="url(#fn)"/><path d="M${zx(3) + 5} ${zy(2.827) - 6 * s}Q${zx(3.9)} ${zy(4.6)} ${zx(4) - 2} ${zy(7.074) + 9 * s}" fill="none" stroke="${NAR}" stroke-width="2.5" marker-end="url(#fn)"/>` + T(zx(6.6), zy(2.3), '²H + ³H → ⁴He + n', { f: NAR, w: 650 }) + T(zx(6.6), zy(2.3) + 21, i18n.t("libera {0} MeV", { 0: nf(reaccion('fusion').En, 1) }), { f: NAR, w: 650 }) + `</g>`;
    }
    LIG.forEach(n => {
      const sel = E.ver != 'fusion' && n.Z == E.Z && n.A == E.A && E.ver != 'fision', f = fus && (n.A == 2 || (n.A == 3 && n.Z == 1) || n.A == 4), k = isoU(n.Z, n.A);
      d += `<circle cx="${f1(zx(n.A))}" cy="${f1(zy(n.BA))}" r="${sel ? 6.5 : 4}" fill="${sel || f ? NAR : '#fff'}" stroke="${sel || f ? '#fff' : INK}" stroke-width="1.5"/>`;
      const pos = { '²H': [10, 7], '³H': [10, 8], '⁴He': [4, -12], '⁶Li': [0, 21], '⁷Li': [val ? 13 : 0, val ? 9 : -9], '⁹Be': [0, 21], '¹²C': [0, -10], '¹⁶O': [-6, -10] }[k];
      if (pos) d += T(zx(n.A) + pos[0], zy(n.BA) + (val ? -pos[1] + 5 : pos[1]), k, { a: pos[0] > 5 ? 'start' : 'middle', f: sel || f ? NAR : MUT, w: sel || f ? 700 : 500 });
    });
    if (fis) {
      const a = suave(E.fl), ux = x(235), uy = y(U235.BA), r = reaccion('fision');
      d += `<g opacity="${a}"><path d="M${ux - 4} ${uy - 6}Q${x(190)} ${y(val ? 7.3 : 8.75)} ${x(141) + 7} ${y(BA.BA) - 5}" fill="none" stroke="${AZ}" stroke-width="2.5" marker-end="url(#fa)"/><path d="M${ux - 4} ${uy - 6}Q${x(170)} ${y(val ? 6.7 : 9.25)} ${x(92) + 7} ${y(KR.BA) - 6}" fill="none" stroke="${AZ}" stroke-width="2.5" marker-end="url(#fa)"/>`;
      [[ux, uy, '²³⁵U'], [x(141), y(BA.BA), '¹⁴¹Ba'], [x(92), y(KR.BA), '⁹²Kr']].forEach(([cx, cy, t]) => d += `<circle cx="${cx}" cy="${cy}" r="6" fill="${AZ}" stroke="#fff" stroke-width="2"/>` + T(cx, cy + 22, t, { a: 'middle', f: AZ, w: 700 }));
      const bx = x(118), by = val ? y(5.4) : y(7.05);
      d += `<rect x="${bx}" y="${by}" width="246" height="52" rx="8" fill="#fff" stroke="#b9d6e3"/>` + T(bx + 12, by + 21, i18n.t("Cada nucleón {0} ≈ {1} MeV", { 0: val ? 'baja' : 'sube', 1: nf(r.En / 235, 1) }), { f: AZ, w: 650 }) + T(bx + 12, by + 42, i18n.t("Con 235 nucleones: {0} MeV", { 0: nf(r.En, 0) }), { f: AZ, w: 650 }) + `</g>`;
    }
    const marca = (n, col) => { const cx = x(n.A), cy = y(n.BA); return `<circle cx="${f1(cx)}" cy="${f1(cy)}" r="13" fill="none" stroke="${col}" stroke-width="2" opacity=".45"/><circle cx="${f1(cx)}" cy="${f1(cy)}" r="7" fill="${col}" stroke="#fff" stroke-width="2"/>`; };
    if (E.ver == 'comparar') ATAJOS.forEach(a => { const n = nucl(...a); d += `<circle cx="${f1(x(n.A))}" cy="${f1(y(n.BA))}" r="5.5" fill="#fff" stroke="${INK}" stroke-width="2"/>` + (n.A > 20 && n.A != 62 ? T(x(n.A), y(n.BA) + (val ? -12 : 23), isoU(n.Z, n.A), { a: 'middle', w: 650 }) : ''); });
    if (!fus && !fis) {
      const n = N(), cx = x(n.A), cy = y(n.BA), t = `${isoU(n.Z, n.A)}: ${nf(n.BA, 2)} MeV`, w = t.length * 8.8 + 18, der = cx + 22 + w < xb, lx = der ? cx + 18 : cx - 18 - w, ly = n.A > 30 ? cy + (val ? -44 : 14) : cy - 15;
      d += marca(n, NAR);
      if (n.A > 17 || val) d += `<rect x="${f1(lx)}" y="${f1(ly)}" width="${f1(w)}" height="30" rx="7" fill="#fdeedd"/>` + T(f1(lx + 9), f1(ly + 20), t, { f: NAR, w: 700 });
    }
    d += i18n.t("<rect class=\"toca\" x=\"{0}\" y=\"{1}\" width=\"{2}\" height=\"{3}\" fill=\"transparent\" data-a=\"curva:{4}\"><title>Toca la curva para elegir un núcleo</title></rect>", { 0: xa, 1: ya, 2: xb - xa, 3: yb - ya, 4: W });
    return d;
  }
  const estado = n => n.t ? `radiactivo · T<sub>½</sub> = ${tiempoTxt(n.t)}` : i18n.t('estable');
  function refrescaMandos() { const n = N(); pon('en-nom', Mayus(n.nom)); pon('en-zna', `Z = ${n.Z} · N = ${n.N} · A = ${n.A}`); pon('en-est', estado(n)); $$('#man .chip').forEach(c => { const on = c.dataset.a == `nuc:${n.Z}:${n.A}`; c.classList.toggle('on', on); c.setAttribute('aria-pressed', on); }); }
  function elige(Z, A, desdeDeslizador) { E.Z = Z; E.A = A; if (E.ver == 'fusion' || E.ver == 'fision') E.ver = 'defecto'; if (desdeDeslizador) { refrescaMandos(); pinta('bvdc'); } else pinta(); }

  MODOS.enlace = {
    nombre: i18n.t("Energía de enlace"), curso: i18n.t("2.º Bach"), hc: 366, ini,
    lee(p) { const A = +p.get('A'), Z = +p.get('Z'); if (A && nucl(Z, A)) { E.Z = Z; E.A = A; } else if (MEJOR[A]) { E.Z = MEJOR[A].Z; E.A = A; } if (['defecto', 'fusion', 'fision', 'comparar'].includes(p.get('ver'))) E.ver = p.get('ver'); E.v = S.valle ? 1 : 0; E.ang = angDe(pctAhora()); },
    enlace: () => ({ A: E.A, Z: E.Z, ver: E.ver }),
    entra() { E.ang = angDe(pctAhora()); E.v = S.valle ? 1 : 0; },
    titMan: () => i18n.t("Elige un núcleo"), titDia: () => i18n.t("La curva que lo explica todo"),
    notaDia: () => chip('valle', S.valle ? i18n.t("Ver como en los libros") : i18n.t("Ver como un valle"), false),
    notaCu: () => E.ver == 'comparar' ? i18n.t("energías en MeV") : chip('masas:nuc', i18n.t("núcleo"), S.masas == 'nuc') + ' ' + chip('masas:ato', i18n.t("átomo"), S.masas == 'ato'),
    amplia: [{ id: 'curva', t: i18n.t("Energía de enlace por nucleón"), x: 532, y: 8, fn: (W, H) => gCurva(W, H) }],
    barra() {
      let ec;
      if (E.ver == 'fusion' || E.ver == 'fision') ec = `<span>${REAC[E.ver].ec()}</span><span class="dh" style="background:var(--${E.ver == 'fusion' ? 'sube' : 'baja'}bg);color:var(--${E.ver == 'fusion' ? 'sube' : 'baja'})">${nf(reaccion(E.ver).En, E.ver == 'fusion' ? 1 : 0)} MeV</span>`;
      else { const n = N(); ec = n.A == 1 ? i18n.t("<span>{0}: un protón</span>", { 0: iso(1, 1) }) : `<span>${n.Z} p + ${n.N} n → ${iso(n.Z, n.A)}</span><span class="dh" style="background:var(--subebg);color:var(--sube)">${nf(defecto(n).En, 2)} MeV</span>`; }
      return i18n.t("<span class=\"rot\">Ver</span>") + [['defecto', i18n.t("Defecto de masa")], ['fusion', i18n.t("Fusión")], ['fision', i18n.t("Fisión")], ['comparar', i18n.t("Comparar núcleos")]].map(([k, t]) => chip('ver:' + k, t, E.ver == k)).join('') + `<div class="ec">${ec}</div>`;
    },
    visor(el) { html(el, i18n.t("<svg viewBox=\"0 0 400 360\" role=\"img\" aria-label=\"Balanza: a un lado el núcleo entero y al otro sus piezas sueltas\">{0}</svg><div class=\"vt\" style=\"top:8px\">Modelo: {1}</div><div class=\"vley\" style=\"justify-content:center\"><span><i style=\"background:radial-gradient(circle at 35% 30%,#ffc9a8,#e8632c 50%,#7c2606)\"></i>protón</span><span><i style=\"background:radial-gradient(circle at 35% 30%,#f4f8fb,#9fb2c2 50%,#3f5263)\"></i>neutrón</span></div>", { 0: balanza(), 1: E.ver == 'fusion' || E.ver == 'fision' ? i18n.t("antes y después de la reacción") : i18n.t("el núcleo entero y sus piezas sueltas") })); },
    mandos() {
      const n = N();
      return i18n.t("<div class=\"fila\" style=\"align-items:baseline;gap:10px\"><span class=\"gran\" id=\"en-nom\">{0}</span><span class=\"mut\" id=\"en-zna\">Z = {1} · N = {2} · A = {3}</span></div><div class=\"mut\" id=\"en-est\" style=\"margin-top:1px\">{4}</div>\n      <input type=\"range\" data-i=\"A\" min=\"1\" max=\"238\" step=\"1\" value=\"{5}\" aria-label=\"Número másico A\">\n      <div class=\"esc\"><span>A = 1</span><span>número másico</span><span>238</span></div>\n      <div class=\"fila\" style=\"margin-top:8px;gap:6px\">{6}</div>\n      <div class=\"fila\" style=\"margin-top:10px\"><button type=\"button\" class=\"btn {7} f1\" data-a=\"ver:fusion\">Fusionar ²H + ³H</button><button type=\"button\" class=\"btn {8} f1\" data-a=\"ver:fision\">Fisionar ²³⁵U</button></div>", { 0: Mayus(n.nom), 1: n.Z, 2: n.N, 3: n.A, 4: estado(n), 5: n.A, 6: ATAJOS.map(([Z, A]) => chip(`nuc:${Z}:${A}`, isoU(Z, A), n.Z == Z && n.A == A, 'style="padding:0 10px"')).join(''), 7: E.ver == 'fision' ? '' : 'pri', 8: E.ver == 'fision' ? 'pri' : '' });
    },
    diag(el) { html(el, svgDia(gCurva(572, 608))); },
    cuenta() {
      const at = S.masas == 'ato';
      if (E.ver == 'fusion' || E.ver == 'fision') {
        const R = REAC[E.ver], r = reaccion(E.ver), fu = E.ver == 'fusion', nom = L => { const c = {}; L.forEach(n => { const k = n.A == 1 ? 'n' : iso(n.Z, n.A); c[k] = (c[k] || 0) + 1; }); return Object.entries(c).map(([k, v]) => (v > 1 ? v + ' ' : '') + k).join(' + '); };
        const Bs = fu ? [HE4, D2, T3] : [BA, KR, U235], sumB = fu ? HE4.B - D2.B - T3.B : BA.B + KR.B - U235.B;
        return i18n.t("<div><b>Por masas</b> <span class=\"mut\">({0}, en u)</span></div>\n        <table class=\"cu\"><tr><td>Antes: {1}</td><td class=\"n\">{2}</td></tr><tr><td>Después: {3}</td><td class=\"n\">{4}</td></tr>\n        <tr class=\"t\"><td class=\"sube\">Masa que falta Δm</td><td class=\"n sube\">{5}</td></tr></table>\n        <div style=\"margin-top:3px\">E = {6} · 931,5 = <b>{7} MeV</b></div>\n        <div style=\"margin-top:8px\"><b>Por energías de enlace</b> <span class=\"mut\">(MeV)</span></div>\n        <div>{8} = <b>{9} MeV</b></div>\n        <div class=\"res {10}\"><span>Se liberan</span><b>{11} MeV</b></div>\n        <div style=\"margin-top:7px;line-height:1.3\" class=\"mut\">{12}</div>", { 0: at ? i18n.t("atómicas") : i18n.t('nucleares'), 1: nom(R.antes), 2: masa(r.ma), 3: nom(R.despues), 4: masa(r.md), 5: masa(r.dm), 6: masa(r.dm), 7: nf(r.En, 1), 8: fu ? `${nf(Bs[0].B, 2)} − ${nf(Bs[1].B, 2)} − ${nf(Bs[2].B, 2)}` : `${nf(Bs[0].B, 1)} + ${nf(Bs[1].B, 1)} − ${nf(Bs[2].B, 1)}`, 9: nf(sumB, 1), 10: fu ? 'nar' : 'azul', 11: nf(r.En, fu ? 1 : 0), 12: fu ? i18n.t("Los dos caminos dan lo mismo. Por cada gramo, la fusión da varias veces más energía que la fisión.") : i18n.t("Es lo que sale al instante en esta fisión. Los fragmentos son radiactivos y dan más después: de media, unos 200 MeV.") });
      }
      if (E.ver == 'comparar') {
        const L = ATAJOS.map(a => nucl(...a)); if (!L.some(n => n.Z == E.Z && n.A == E.A)) L.push(N()); L.sort((a, b) => a.A - b.A); const mx = Math.max(...L.map(n => n.BA));
        return i18n.t("<table class=\"cu\"><tr class=\"mut\"><td>Núcleo</td><td class=\"n\" style=\"font-weight:500\">B total</td><td class=\"n\" style=\"font-weight:500\">B / A</td></tr>{0}</table>\n        <div class=\"nota\">El uranio tiene la mayor energía de enlace total, pero no es el más estable: lo que cuenta es la energía <b>por nucleón</b>. El máximo está en torno al hierro y el níquel.</div>", { 0: L.map(n => `<tr${n.BA == mx ? ' class="bien"' : ''}><td>${n.Z == E.Z && n.A == E.A ? '<b>' : ''}${iso(n.Z, n.A)} <span class="mut">${n.nom}</span>${n.Z == E.Z && n.A == E.A ? '</b>' : ''}</td><td class="n">${nf(n.B, n.B < 100 ? 2 : 0)}</td><td class="n">${nf(n.BA, 3)}</td></tr>`).join('') });
      }
      const n = N(), d = defecto(n);
      if (n.A == 1) return i18n.t("<div class=\"nota\" style=\"margin-top:0\">El hidrógeno-1 es un protón solo. No hay nada unido, así que no hay defecto de masa ni energía de enlace: es el cero de la curva.</div>");
      return i18n.t("<table class=\"cu\"><tr><td>{0} {1} <span class=\"mut\">{2} · {3}</span></td><td class=\"n\">{4} u</td></tr>\n      <tr><td>{5} {6} <span class=\"mut\">{7} · {8}</span></td><td class=\"n\">{9} u</td></tr>\n      <tr class=\"t\"><td>Piezas sueltas</td><td class=\"n\">{10} u</td></tr>\n      <tr><td>{11} de {12}</td><td class=\"n\">{13} u</td></tr>\n      <tr class=\"t\"><td class=\"sube\">Defecto de masa Δm</td><td class=\"n sube\">{14} u</td></tr></table>\n      <div class=\"linea\">E = Δm · c² <span class=\"mut\">y 1 u equivale a 931,5 MeV</span><br>E = {15} · 931,5 = <b>{16} MeV</b></div>\n      <div class=\"res nar\"{17}><span>Por nucleón</span><b style=\"white-space:nowrap\">{18} / {19} = {20} MeV</b></div>\n      <div style=\"margin-top:8px;line-height:1.3\" class=\"mut\">{21}</div>", { 0: n.Z, 1: at ? i18n.t(n.Z > 1 ? 'átomos ¹H' : 'átomo ¹H') : i18n.t(n.Z > 1 ? 'protones' : 'protón'), 2: n.A > 30 ? '' : n.Z, 3: masa(d.mp), 4: masa(d.pz), 5: n.N, 6: i18n.t(n.N > 1 ? 'neutrones' : 'neutrón'), 7: n.A > 30 ? '' : n.N, 8: masa(MN), 9: masa(d.pn), 10: masa(d.piezas), 11: at ? i18n.t("Átomo") : i18n.t("Núcleo"), 12: iso(n.Z, n.A), 13: masa(d.m), 14: masa(d.dm), 15: masa(d.dm), 16: nf(d.En, 2), 17: d.En >= 1000 ? ' style="font-size:15px"' : '', 18: nf(d.En, 2), 19: n.A, 20: nf(d.En / n.A, 2), 21: at ? i18n.t("Masas de los átomos, como en las tablas: los electrones están en los dos lados y se compensan.") : i18n.t("Es la energía que habría que dar para separar del todo sus {0} nucleones.", { 0: n.A }) });
    },
    preguntas: [
      { q: i18n.t("Al núcleo de helio le «faltan» 0,030 u. ¿Qué ha pasado con esa masa?"), o: [i18n.t("Se perdió algún nucleón"), i18n.t("Salió como energía al formarse"), i18n.t("Los nucleones encogen al juntarse")], ok: 1, e: i18n.t("En los dos platos hay los mismos cuatro nucleones. Al unirse liberaron 28,3 MeV, y esa energía se llevó masa: E = Δm · c²."), pista: i18n.t("Cuenta los protones y los neutrones de cada plato de la balanza.") },
      { q: i18n.t("El hierro-56 tiene más energía de enlace por nucleón que el uranio-235. ¿Qué significa?"), o: [i18n.t("Que el hierro guarda más energía y es más peligroso"), i18n.t("Que cuesta más separar los nucleones del hierro: es más estable"), i18n.t("Que el hierro tiene más masa")], ok: 1, e: i18n.t("La energía de enlace no es energía guardada: es la que hay que dar para deshacer el núcleo. Mírala como un valle: el hierro está en el fondo."), pista: i18n.t("Lee el título de la gráfica: es la energía que hay que dar."), b: ['valle', i18n.t("Ver la curva como un valle")] },
      { q: i18n.t("¿Por qué las estrellas no sacan energía fusionando hierro?"), o: [i18n.t("Porque el hierro no cabe en una estrella"), i18n.t("Porque está en lo más alto de la curva: unirlo no libera, cuesta"), i18n.t("Porque el hierro no tiene neutrones")], ok: 1, e: i18n.t("Solo se libera energía al ir hacia el máximo de la curva. Más allá del hierro y el níquel, fusionar cuesta energía."), pista: i18n.t("Mira hacia dónde apuntan las flechas de la fusión y de la fisión.") },
      { q: i18n.t("En la fisión del uranio-235, ¿de dónde sale la energía?"), o: [i18n.t("De los neutrones, que se destruyen"), i18n.t("De que los fragmentos están más unidos y, juntos, tienen menos masa"), i18n.t("Del calor del reactor")], ok: 1, e: i18n.t("Los nucleones son los mismos, 236 antes y después. Pero en el bario y el kriptón están más unidos: la masa total baja y sale como energía."), pista: i18n.t("Pulsa «Fisionar ²³⁵U» y compara la masa de antes y la de después."), b: ['ver:fision', i18n.t("Fisionar ²³⁵U")] }
    ],
    ayuda: i18n.t("<p>La <b>balanza</b> compara el núcleo entero con sus protones y neutrones sueltos: el núcleo tiene menos masa. Esa diferencia, el <b>defecto de masa</b>, es la energía que se liberó al formarse y la que habría que dar para separarlo: la <b>energía de enlace</b>.</p>\n    <ul><li>Elige un núcleo con el <b>deslizador</b>, con los atajos o tocando la curva. Para cada número másico sale el núcleo más estable.</li>\n    <li><b>La cuenta</b> hace el defecto de masa, E = Δm · c² y la energía por nucleón. Con <b>núcleo / átomo</b> eliges qué masas usar: las del núcleo (la del átomo menos sus electrones) o las del átomo, que son las de las tablas. El resultado es el mismo.</li>\n    <li><b>Fusionar</b> y <b>Fisionar</b> dibujan los dos caminos hacia lo alto de la curva y calculan la energía de dos maneras: por masas y por energías de enlace.</li>\n    <li><b>Ver como un valle</b> da la vuelta a la gráfica: es la misma, pero ahora liberar energía es bajar. <b>Comparar núcleos</b> pone seis núcleos en una tabla.</li></ul>\n    <p class=\"fino\">La balanza es un modelo: los núcleos no se pesan así (se usan espectrómetros de masas) y la inclinación está muy exagerada. El máximo de la curva es el níquel-62 (8,795 MeV por nucleón), seguido del hierro-58 y el hierro-56 (8,790). La fisión del uranio-235 puede dar muchas parejas de fragmentos; se muestra una, bario-141 y kriptón-92.</p>"),
    accion(a, r, el, ev) {
      if (a == 'nuc') elige(+r[0], +r[1]);
      else if (a == 'ver') { E.ver = r[0]; E.fl = 0; pinta(); }
      else if (a == 'valle') { S.valle = !S.valle; pinta('d'); }
      else if (a == 'masas') { S.masas = r[0]; pinta('bvc'); }
      else if (a == 'curva') { const b = el.getBoundingClientRect(), A = clamp(Math.round((ev.clientX - b.left) / b.width * 240), 1, 238); if (MEJOR[A]) elige(MEJOR[A].Z, A); }
    },
    entrada(k, v) { if (k == 'A' && MEJOR[v]) elige(MEJOR[v].Z, v, true); },
    ajuste(k) { if (k == 'masas' || k == 'valle') pinta(); },
    tick(dt, dtr) {
      const obj = angDe(pctAhora()), vo = S.valle ? 1 : 0;
      if (Math.abs(obj - E.ang) > .02) { E.ang += (obj - E.ang) * Math.min(1, dtr * 7); pinta('v'); } else if (E.ang != obj) { E.ang = obj; pinta('v'); }
      let d = false;
      if (E.v != vo) { E.v = clamp(E.v + Math.sign(vo - E.v) * dtr / .9, 0, 1); d = true; }
      if (E.fl < 1) { E.fl = Math.min(1, E.fl + dtr / .7); d = true; }
      if (d) pinta('d');
    }
  };
  ini();
})();
