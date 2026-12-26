// hud.js: the strip at the bottom. Both rows play back what was measured (race.js): one second of film is one second of rendering.
(() => {
  const R = RACE, T0 = at(56) - R.blood.total, n = R.blood.cells.length, hud = $('#hud'); R.T0 = T0;
  hud.innerHTML = `<div class="r r1"><div class="n"><span>blood</span><span class="hot">motion</span></div><div class="cells">${'<i></i>'.repeat(n)}</div><div class="v"></div></div><div class="r r2"><div class="n">HyperFrames</div><div class="run"><i></i></div><div class="v"></div></div>`;
  const cells = $$('.cells i', hud), run = $('.run i', hud), v1 = $('.r1 .v', hud), v2 = $('.r2 .v', hud), step = 1120 / n; cells.forEach((c, i) => { c.style.left = (i * step).toFixed(2) + 'px'; c.style.width = (step - 3.4).toFixed(2) + 'px'; });
  const hyper = t => { const a = R.hyper.trace; let i = 0; while (i < a.length - 1 && a[i + 1][0] <= t) i++; const p = a[i], q = a[i + 1]; return q ? p[1] + (q[1] - p[1]) * clamp((t - p[0]) / (q[0] - p[0])) : p[1]; };
  const num = x => Math.floor(x).toString().replace(/\B(?=(\d{3})+$)/g, ','), sec = x => x.toFixed(1).padStart(5, ' ') + ' s'; R.hyperAt = hyper; let was = [];
  every(20, 128.01, (t, off) => {
    const e = clamp(t - T0, 0, 999), done = e >= R.blood.total;
    cells.forEach((c, i) => { const k = R.blood.cells[i], on = e >= k, fresh = on ? clamp(1 - (e - k) / .35) : 0, col = done ? C.limau : on ? mixc(C.nyala, '#ffffff', fresh * .8) : '#24243a'; if (was[i] !== col) { was[i] = col; c.style.background = col; } });
    v1.textContent = done ? 'done  ' + sec(R.blood.total) : sec(e); v1.style.color = done ? C.limau : C.paper;
    const f = hyper(e); run.style.width = (1120 * f / R.frames).toFixed(1) + 'px'; v2.textContent = `${Math.floor(100 * f / R.frames)}%  ` + sec(e);
  });
})();
