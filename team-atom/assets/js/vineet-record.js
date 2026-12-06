/*!
 * TEAM ATOM — Experimental Observations: Vineet’s Double Pendulum Trials
 *
 * Self-contained module. It adds ONE section to the existing Notes view and touches
 * nothing else: no physics, no RK4, no time-step, no stored notes.
 *
 *   TeamAtomVineetRecord.mount(rootElement)  -> inserts the section after the Notes header card
 *   TeamAtomVineetRecord.data                -> the frozen transcription (for verification)
 *
 * DATA RULES
 *  - Every number is kept as the exact STRING transcribed from Vineet’s sheets (precision preserved).
 *  - Numbers are only parsed for plotting positions; displayed values always come from the strings.
 *  - Charts draw ONLY the recorded points. Lines join recorded points; nothing is interpolated or fitted.
 */
(function () {
  'use strict';

  /* ------------------------------------------------------------------ DATA (verbatim) */
  const DATA = Object.freeze({
    experiment: 'Sensitivity to Initial Conditions in a Double Pendulum',
    objective: 'To investigate how changing the initial angular perturbation affects the divergence of two initially similar double-pendulum trajectories.',
    recordedBy: 'Vineet',
    times: Object.freeze([5, 10, 15, 20]),
    cases: Object.freeze([
      { n: 1, pert: '17.45',  approxDeg: '1°',  t01: '8.229', t05: '9.610', t10: '9.870', sep: ['0.06467', '1.78014', '3.04128', '20.30777'] },
      { n: 2, pert: '34.91',  approxDeg: '2°',  t01: '7.74',  t05: '9.420', t10: '9.580', sep: ['0.12827', '4.00723', '17.25404', '34.84165'], confirm: 't01' },
      { n: 3, pert: '87.27',  approxDeg: '5°',  t01: '5.989', t05: '6.639', t10: '9.990', sep: ['0.31149', '7.40194', '21.46938', '30.43551'], crosscheck: 't01' },
      { n: 4, pert: '174.53', approxDeg: '10°', t01: '2.949', t05: '3.444', t10: '6.659', sep: ['0.58656', '8.21313', '23.25443', '56.71483'] }
    ])
  });

  const COLORS = ['#7fb2ff', '#ffcf70', '#6fe0b0', '#ff8f8f'];       // Case 1..4
  const SHAPES = ['circle', 'square', 'diamond', 'triangle'];         // second cue besides colour

  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const caseColor = (n) => COLORS[n - 1];

  /* ------------------------------------------------------------------ small components */
  function legendSwatch(n) {
    return `<svg class="vr-sw" viewBox="-7 -7 14 14" aria-hidden="true">${shapePath(SHAPES[n - 1], 0, 0, 5.2, caseColor(n))}</svg>`;
  }
  function shapePath(shape, x, y, r, color, extra = '') {
    const f = `fill="${color}" stroke="#0b0b0b" stroke-width="1.5" ${extra}`;
    if (shape === 'square')   return `<rect x="${x - r}" y="${y - r}" width="${2 * r}" height="${2 * r}" rx="1.5" ${f}/>`;
    if (shape === 'diamond')  return `<path d="M${x} ${y - r * 1.3}L${x + r * 1.3} ${y}L${x} ${y + r * 1.3}L${x - r * 1.3} ${y}Z" ${f}/>`;
    if (shape === 'triangle') return `<path d="M${x} ${y - r * 1.25}L${x + r * 1.2} ${y + r * .95}L${x - r * 1.2} ${y + r * .95}Z" ${f}/>`;
    return `<circle cx="${x}" cy="${y}" r="${r}" ${f}/>`;
  }

  function caseCards() {
    return `<ul class="vr-cases" aria-label="Initial perturbation for each case">${DATA.cases.map((c) => `
      <li style="--c:${caseColor(c.n)}"><span class="vr-case-n">${legendSwatch(c.n)}Case ${c.n}</span>
        <span class="vr-case-v">${c.pert}<small> mrad</small></span><span class="vr-case-d">≈ ${c.approxDeg} (unit conversion)</span></li>`).join('')}</ul>`;
  }

  function td(v, unit, c, key) {
    const flagged = c.confirm === key, cross = c.crosscheck === key;
    const mark = flagged ? '<sup class="vr-mark" title="Requires confirmation: handwriting not completely clear">†</sup><span class="vr-tag">confirm</span>'
      : cross ? '<sup class="vr-mark" title="Cross-check suggested against the 5 s separation reading">‡</sup>' : '';
    return `<td class="n${flagged ? ' vr-flag' : ''}${cross ? ' vr-cross' : ''}">${v}<span class="u"> ${unit}</span>${mark}</td>`;
  }

  function thresholdTable() {
    return `<div class="tw vr-tw" tabindex="0" role="region" aria-label="Time taken to reach different angular separations (scrollable)">
      <table class="dt vr-table"><caption class="sr">Time taken to reach different angular separations, recorded by Vineet</caption>
      <thead><tr><th scope="col">Case</th><th scope="col">Initial perturbation</th><th scope="col">Time to 0.1 rad</th><th scope="col">Time to 0.5 rad</th><th scope="col">Time to 1.0 rad</th></tr></thead>
      <tbody>${DATA.cases.map((c) => `<tr style="--c:${caseColor(c.n)}"><th scope="row" class="vr-rowh"><span class="vr-dot"></span>${c.n}</th>
        <td class="n">${c.pert}<span class="u"> mrad</span></td>${td(c.t01, 's', c, 't01')}${td(c.t05, 's', c, 't05')}${td(c.t10, 's', c, 't10')}</tr>`).join('')}</tbody></table></div>
      <ul class="vr-foot">
        <li><b>†</b> Case 2, time to 0.1 rad (7.74 s): handwriting on the sheet is not completely clear. <b>Requires confirmation.</b></li>
        <li><b>‡</b> Cross-check suggested (Case 3, time to 0.1 rad): the 5 s separation recorded for Case 3 is already 0.31149 rad, and for Case 2 it is 0.12827 rad, both above 0.1 rad. That sits uneasily with first-crossing times of 5.989 s and 7.74 s, unless the separation was not monotonic or was defined differently. Values are shown exactly as supplied.</li>
      </ul>`;
  }

  function separationTable() {
    return `<div class="tw vr-tw" tabindex="0" role="region" aria-label="Angular separation versus simulation time (scrollable)">
      <table class="dt vr-table"><caption class="sr">Angular separation in radians at fixed simulation times, recorded by Vineet</caption>
      <thead><tr><th scope="col">Simulation time</th>${DATA.cases.map((c) => `<th scope="col" style="--c:${caseColor(c.n)}"><span class="vr-dot"></span>Case ${c.n}</th>`).join('')}</tr></thead>
      <tbody>${DATA.times.map((t, i) => `<tr><th scope="row" class="vr-rowh">${t} seconds</th>${DATA.cases.map((c) => `<td class="n">${c.sep[i]}</td>`).join('')}</tr>`).join('')}</tbody></table></div>
      <p class="note vr-note">All values are in radians. Values were recorded from the simulator and rounded to the nearest available precision, as documented in the original observation sheets.</p>`;
  }

  /* ------------------------------------------------------------------ chart component (SVG, responsive, tooltips) */
  function LineChart(host, cfg) {
    const state = { vis: cfg.series.map(() => true), scale: { x: cfg.x.scale || 'linear', y: cfg.y.scale || 'linear' }, active: -1, w: 0 };
    host.classList.add('vr-chart');
    host.innerHTML = '<div class="vr-svgwrap" tabindex="0"></div><div class="vr-tip" role="status" aria-live="off" hidden></div>';
    const wrap = host.firstElementChild, tip = host.lastElementChild;
    wrap.setAttribute('role', 'group');
    wrap.setAttribute('aria-label', cfg.ariaLabel + ' Use the left and right arrow keys to step through the recorded points. The table above lists the same values.');

    const axis = (a) => (state.scale[a] === 'log' && cfg[a].log ? cfg[a].log : cfg[a]);
    const pos = (a, v, len) => {
      const A = axis(a);
      if (state.scale[a] === 'log' && cfg[a].log) return (Math.log10(v) - Math.log10(A.min)) / (Math.log10(A.max) - Math.log10(A.min)) * len;
      return (v - A.min) / (A.max - A.min) * len;
    };

    let geo = null;
    function layout() {
      const W = Math.max(260, Math.round(wrap.clientWidth || host.clientWidth || 600));
      const H = Math.round(Math.min(430, Math.max(270, W * (W < 520 ? .78 : .5))));
      const m = { l: W < 480 ? 46 : 58, r: W < 480 ? 12 : 20, t: 14, b: 50 };
      return (geo = { W, H, m, iw: W - m.l - m.r, ih: H - m.t - m.b });
    }
    const X = (v) => geo.m.l + pos('x', v, geo.iw);
    const Y = (v) => geo.m.t + geo.ih - pos('y', v, geo.ih);

    function groups() {
      const map = new Map();
      cfg.series.forEach((s, si) => { if (!state.vis[si]) return; s.pts.forEach((p) => { const k = p.x; if (!map.has(k)) map.set(k, []); map.get(k).push({ s, si, p }); }); });
      return [...map.entries()].sort((a, b) => a[0] - b[0]).map(([x, items]) => ({ x, items }));
    }

    function draw() {
      const { W, H, m, iw, ih } = layout();
      const xa = axis('x'), ya = axis('y'), small = W < 520;
      let g = '';
      // grid + y ticks
      ya.ticks.forEach((v) => { const y = Y(v); g += `<line class="vr-grid" x1="${m.l}" x2="${m.l + iw}" y1="${y}" y2="${y}"/><text class="vr-tk" x="${m.l - 8}" y="${y + 4}" text-anchor="end">${esc(cfg.y.fmt ? cfg.y.fmt(v) : v)}</text>`; });
      xa.ticks.forEach((v) => { const x = X(v); g += `<line class="vr-grid v" x1="${x}" x2="${x}" y1="${m.t}" y2="${m.t + ih}"/><text class="vr-tk" x="${x}" y="${m.t + ih + 18}" text-anchor="middle">${esc(v)}</text>`; });
      g += `<line class="vr-axis" x1="${m.l}" x2="${m.l + iw}" y1="${m.t + ih}" y2="${m.t + ih}"/><line class="vr-axis" x1="${m.l}" x2="${m.l}" y1="${m.t}" y2="${m.t + ih}"/>`;
      const xl = cfg.x.label + (state.scale.x === 'log' && cfg.x.log ? ' · log scale' : '');
      const yl = cfg.y.label + (state.scale.y === 'log' && cfg.y.log ? ' · log scale' : '');
      g += `<text class="vr-al" x="${m.l + iw / 2}" y="${H - 8}" text-anchor="middle">${esc(xl)}</text>`;
      g += `<text class="vr-al" transform="translate(13 ${m.t + ih / 2}) rotate(-90)" text-anchor="middle">${esc(yl)}</text>`;
      // dashed guide through visible single-point series (Graph B)
      if (cfg.guide) {
        const pts = groups().map((gr) => gr.items[0]).filter(Boolean).map((it) => `${X(it.p.x)},${Y(it.p.y)}`);
        if (pts.length > 1) g += `<polyline class="vr-guide" points="${pts.join(' ')}"/>`;
      }
      // series lines
      cfg.series.forEach((s, si) => {
        if (!state.vis[si] || s.pts.length < 2) return;
        g += `<polyline class="vr-line" style="stroke:${s.color}" points="${s.pts.map((p) => `${X(p.x)},${Y(p.y)}`).join(' ')}"/>`;
      });
      g += '<g id="vr-hl"></g>';
      // markers (+ labels)
      cfg.series.forEach((s, si) => {
        if (!state.vis[si]) return;
        s.pts.forEach((p) => {
          const x = X(p.x), y = Y(p.y);
          g += shapePath(s.shape, x, y, small ? 4.4 : 5.2, s.color, 'class="vr-pt"');
          if (cfg.labelPoints) g += `<text class="vr-pl" x="${x}" y="${y - 13}" text-anchor="middle" style="fill:${s.color}">${small ? 'C' + s.n : 'Case ' + s.n}</text>`;
        });
      });
      g += '<g id="vr-cursor"></g>';
      wrap.innerHTML = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-hidden="true" focusable="false">${g}</svg>`;
      host.classList.toggle('vr-docked', W < 520);       // phones: readout panel under the chart instead of a floating tooltip
      host.style.setProperty('--dock', cfg.dock || '110px');
      state.w = W; show(-1);
    }

    /* ---- tooltip / cursor ---- */
    function show(idx) {
      const svg = wrap.firstElementChild, cur = svg && svg.querySelector('#vr-cursor');
      const grs = groups();
      state.active = idx;
      if (!cur) return;
      const docked = host.classList.contains('vr-docked');
      if (idx < 0 || !grs[idx]) {
        cur.innerHTML = '';
        if (docked) { tip.innerHTML = '<div class="vr-tip-f vr-hint">Tap a point on the chart to read the exact recorded values.</div>'; tip.hidden = false; } else tip.hidden = true;
        return;
      }
      const gr = grs[idx], x = X(gr.x);
      let c = `<line class="vr-cursor" x1="${x}" x2="${x}" y1="${geo.m.t}" y2="${geo.m.t + geo.ih}"/>`;
      gr.items.forEach((it) => { c += shapePath(it.s.shape, x, Y(it.p.y), 7.2, it.s.color, 'class="vr-hot"'); });
      cur.innerHTML = c;
      tip.innerHTML = cfg.tooltip(gr);
      tip.hidden = false;
      if (docked) return;
      const tw = tip.offsetWidth, th = tip.offsetHeight;
      const ys = gr.items.map((it) => Y(it.p.y)), top = Math.min(...ys);
      let left = x + 14; if (left + tw > geo.W - 4) left = x - tw - 14; left = Math.max(4, left);
      let t = Math.min(Math.max(4, top - th / 2), geo.H - th - 30);
      tip.style.left = left + 'px'; tip.style.top = t + 'px';
    }
    function nearest(clientX) {
      const r = wrap.getBoundingClientRect(), px = clientX - r.left, grs = groups();
      let best = -1, bd = 1e9;
      grs.forEach((gr, i) => { const d = Math.abs(X(gr.x) - px); if (d < bd) { bd = d; best = i; } });
      return best;
    }
    wrap.addEventListener('pointermove', (e) => { if (e.pointerType === 'touch' && e.buttons === 0) return; show(nearest(e.clientX)); });
    wrap.addEventListener('pointerdown', (e) => { show(nearest(e.clientX)); });
    wrap.addEventListener('pointerleave', (e) => { if (e.pointerType !== 'touch') show(-1); });
    wrap.addEventListener('keydown', (e) => {
      const n = groups().length; if (!n) return;
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { e.preventDefault(); show(state.active < 0 ? 0 : Math.min(n - 1, state.active + 1)); }
      else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { e.preventDefault(); show(state.active < 0 ? n - 1 : Math.max(0, state.active - 1)); }
      else if (e.key === 'Escape') show(-1);
    });
    wrap.addEventListener('blur', () => show(-1));
    document.addEventListener('pointerdown', (e) => { if (!host.contains(e.target)) show(-1); }, { passive: true });

    /* ---- API used by controls ---- */
    let raf = 0; const redraw = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(draw); };
    if ('ResizeObserver' in window) {
      new ResizeObserver(() => { const w = Math.round(wrap.clientWidth); if (w && w !== state.w) redraw(); }).observe(host);
    } else addEventListener('resize', redraw);
    draw();
    return {
      toggle(i) { state.vis[i] = !state.vis[i]; if (!state.vis.some(Boolean)) state.vis[i] = true; redraw(); return state.vis[i]; },
      isVisible: (i) => state.vis[i],
      setScale(axisName, v) { state.scale[axisName] = v; redraw(); },
      redraw
    };
  }

  /* ---- chart configs ---- */
  const seriesA = () => DATA.cases.map((c) => ({
    n: c.n, name: 'Case ' + c.n, color: caseColor(c.n), shape: SHAPES[c.n - 1],
    pts: DATA.times.map((t, i) => ({ x: t, y: parseFloat(c.sep[i]), xs: String(t), ys: c.sep[i] }))
  }));
  const seriesB = () => DATA.cases.map((c) => ({
    n: c.n, name: 'Case ' + c.n, color: caseColor(c.n), shape: SHAPES[c.n - 1],
    pts: [{ x: parseFloat(c.pert), y: parseFloat(c.t05), xs: c.pert, ys: c.t05 }]
  }));

  function graphACfg() {
    return {
      dock: '132px',
      ariaLabel: 'Line chart of angular separation in radians against simulation time in seconds for the four cases, at 5, 10, 15 and 20 seconds.',
      series: seriesA(),
      x: { label: 'Simulation time (s)', min: 0, max: 21, ticks: [0, 5, 10, 15, 20] },
      y: { label: 'Angular separation (rad)', min: 0, max: 60, ticks: [0, 10, 20, 30, 40, 50, 60],
           log: { min: 0.04, max: 100, ticks: [0.1, 1, 10, 100] } },
      tooltip: (gr) => `<div class="vr-tip-h">t = ${gr.x} s</div>${gr.items.map((it) => `<div class="vr-tip-r" style="--c:${it.s.color}">${legendSwatch(it.s.n)}<span>${it.s.name}</span><b>${it.p.ys} <small>rad</small></b></div>`).join('')}<div class="vr-tip-f">Recorded value · Vineet</div>`
    };
  }
  function graphBCfg() {
    return {
      dock: '108px',
      ariaLabel: 'Chart of time to reach 0.5 radians in seconds against initial perturbation in milliradians for the four cases. The time decreases as the perturbation increases.',
      series: seriesB(), guide: true, labelPoints: true,
      x: { label: 'Initial perturbation (mrad)', min: 0, max: 200, ticks: [0, 50, 100, 150, 200], log: { min: 10, max: 300, ticks: [10, 20, 50, 100, 200] } },
      y: { label: 'Time to reach 0.5 rad (s)', min: 0, max: 12, ticks: [0, 2, 4, 6, 8, 10, 12] },
      tooltip: (gr) => { const it = gr.items[0]; return `<div class="vr-tip-h" style="--c:${it.s.color}">${legendSwatch(it.s.n)}${it.s.name}</div><div class="vr-tip-r"><span>Initial perturbation</span><b>${it.p.xs} <small>mrad</small></b></div><div class="vr-tip-r"><span>Time to 0.5 rad</span><b>${it.p.ys} <small>s</small></b></div><div class="vr-tip-f">Recorded value · Vineet</div>`; }
    };
  }

  function chartCard({ id, title, sub, toggles, caption }) {
    return `<div class="vr-graph" id="${id}"><div class="vr-graph-head"><div><h4>${title}</h4><p class="note">${sub}</p></div>${toggles || ''}</div>
      <div class="vr-legend" role="group" aria-label="Show or hide cases">${DATA.cases.map((c, i) => `<button type="button" class="vr-lg" data-i="${i}" aria-pressed="true" style="--c:${caseColor(c.n)}">${legendSwatch(c.n)}Case ${c.n}</button>`).join('')}</div>
      <div class="vr-host"></div><p class="note vr-cap">${caption}</p></div>`;
  }
  const scaleToggle = (axisName, label) => `<div class="vr-seg" role="group" aria-label="${label}" data-axis="${axisName}"><button type="button" data-v="linear" aria-pressed="true">Linear</button><button type="button" data-v="log" aria-pressed="false">Log<sub>10</sub></button></div>`;

  function wireChart(root, id, cfg) {
    const card = root.querySelector('#' + id), chart = LineChart(card.querySelector('.vr-host'), cfg);
    card.querySelectorAll('.vr-lg').forEach((b) => b.addEventListener('click', () => { const on = chart.toggle(+b.dataset.i); b.setAttribute('aria-pressed', String(on)); }));
    card.querySelectorAll('.vr-seg').forEach((seg) => seg.addEventListener('click', (e) => {
      const b = e.target.closest('button[data-v]'); if (!b) return;
      seg.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      chart.setScale(seg.dataset.axis, b.dataset.v);
    }));
  }

  /* ------------------------------------------------------------------ section */
  function sectionHTML() {
    return `<section class="vr glass" id="vineet-record" aria-labelledby="vr-h">
      <header class="vr-head">
        <div>
          <h2 id="vr-h" class="t">Experimental Observations — Vineet’s Double Pendulum Trials</h2>
          <p class="vr-exp">${esc(DATA.experiment)}</p>
        </div>
        <ul class="vr-status" aria-label="Record status">
          <li class="pill">Recorded by Vineet · Documentation &amp; Testing Lead</li>
          <li class="pill team">Unverified simulator record</li>
          <li class="pill team">Verification pending: Rajat</li>
        </ul>
      </header>
      <p class="vr-obj"><b>Objective.</b> ${esc(DATA.objective)} Four cases were recorded, each with a different initial perturbation.</p>
      ${caseCards()}

      <h3>Time taken to reach different angular separations</h3>
      ${thresholdTable()}

      <h3>Angular separation vs simulation time</h3>
      ${separationTable()}

      <h3>Graphs</h3>
      <div class="vr-graphs">
        ${chartCard({ id: 'vr-gA', title: 'Graph A · Angular separation vs time', sub: 'Four cases, recorded at 5, 10, 15 and 20 seconds. Hover, tap, or use the arrow keys for exact values.', toggles: scaleToggle('y', 'Vertical axis scale'), caption: 'Lines join the four recorded times only. No intermediate measurements were taken or are implied. The log view is a display option for comparing small and large values; it does not change any value.' })}
        ${chartCard({ id: 'vr-gB', title: 'Graph B · Initial perturbation vs time to 0.5 rad', sub: 'One point per case, labelled with its case number. The dashed line only connects the recorded points.', toggles: scaleToggle('x', 'Horizontal axis scale'), caption: '<b>Reading the trend:</b> from Case 1 to Case 4 the perturbation grows and the time to reach 0.5 rad falls from 9.610 s to 3.444 s. The dashed line is a guide, not a fitted curve.' })}
      </div>

      <h3>Scientific interpretation</h3>
      <div class="vr-interp">
        <p>The observations indicate that increasing the initial angular perturbation generally reduces the time required for the two trajectories to reach a separation of approximately 0.5 radians. The four experiments illustrate how initially similar double-pendulum trajectories can evolve differently over time.</p>
        <p>This behaviour demonstrates sensitivity to initial conditions, an important characteristic of chaotic systems.</p>
      </div>
      <aside class="vr-sci" aria-label="Important scientific note"><b>Important scientific note</b>
        <p>These observations are experimental records from the simulator. They are not, by themselves, independent proof of numerical accuracy or a definitive measurement of the Lyapunov exponent. Equation verification, numerical convergence and energy-behaviour checks remain necessary.</p></aside>

      <details class="vr-details"><summary>Experimental Methodology</summary>
        <ul>
          <li>Four different initial perturbations were tested.</li>
          <li>Angular separation was recorded at fixed simulation times.</li>
          <li>Time-to-threshold observations were recorded.</li>
          <li>The results were compared across the four cases.</li>
        </ul>
      </details>

      <footer class="vr-prov">Data recorded and transcribed from handwritten observation sheets: <b>Vineet</b> · Verification of numerical results: <b>Rajat</b> (pending) · Implementation: <b>Rishikesh</b>. Not yet validated; kept separate from independently verified reference results.</footer>
    </section>`;
  }

  function mount(root) {
    if (!root || root.querySelector('#vineet-record')) return;
    const wrap = document.createElement('div');
    wrap.innerHTML = sectionHTML();
    const sec = wrap.firstElementChild;
    const first = root.firstElementChild;                 // existing "Notes & experiment journal" header card
    if (first) first.insertAdjacentElement('afterend', sec); else root.prepend(sec);
    wireChart(sec, 'vr-gA', graphACfg());
    wireChart(sec, 'vr-gB', graphBCfg());
  }

  window.TeamAtomVineetRecord = Object.freeze({ mount, data: DATA });
})();
