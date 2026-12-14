// Arranque: parámetros del enlace para clase, eventos y bucle de animación.
(function () {
  'use strict';
  $('#defs').innerHTML = '<defs>' + DEFS + '</defs>';
  if (P.get('nivel') == 'eso') S.nivel = 'eso';
  if (P.get('valle') == '1') S.valle = true;
  if (P.get('masas') == 'ato') S.masas = 'ato';
  const m0 = P.get('modo'); if (MODOS[m0]) S.modo = m0;
  for (const k of ORDEN) if (MODOS[k].lee) MODOS[k].lee(P);

  document.addEventListener('click', ev => { const el = ev.target.closest('[data-a]'); if (el && !el.disabled) accion(el, ev); });
  document.addEventListener('input', ev => { const el = ev.target.closest('[data-i]'); if (el && M().entrada) M().entrada(el.dataset.i, +el.value, el); });
  document.addEventListener('keydown', ev => {
    if (ev.key == 'Escape' && S.amp) { S.amp = null; $('#amp').hidden = true; }
    if ((ev.key == 'Enter' || ev.key == ' ') && ev.target.matches('svg [data-a], canvas[data-a]')) { ev.preventDefault(); accion(ev.target, ev); }
    if (M().tecla && !ev.target.closest('input,dialog')) M().tecla(ev);
  });
  addEventListener('resize', ajusta);
  ajusta();
  cambiaModo(S.modo);
  let t0 = performance.now();
  function bucle(t) { const dt = Math.min(.05, (t - t0) / 1000); t0 = t; try { M().tick && M().tick(dt * S.vel, dt); } catch (e) { console.error(e); } requestAnimationFrame(bucle); }
  requestAnimationFrame(bucle);
  window.__nucleo = { S, MODOS, pinta, cambiaModo };
})();
