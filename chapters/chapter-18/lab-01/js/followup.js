/* =====================================================================
   After the slide test: Part 2 (confirm with reverse typing) and
   Part 3 (choose red cell and plasma units for this client).
   Sim calls FollowUp.start(bloodType) after the answer is submitted and
   FollowUp.reset() for a new sample.
   ===================================================================== */
window.FollowUp = (function () {
  const { TYPES, antigens, rbcCompatible, plasmaCompatible, nice } = BT;
  const $ = id => document.getElementById(id);
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const clamp = x => Math.max(0, Math.min(1, x));
  const smooth = x => { x = clamp(x); return x * x * (3 - 2 * x); };
  const GROUPS = ['O', 'A', 'B', 'AB'];

  let bt = null, abo = null, tubes = {}, raf = 0, busy = false;

  /* ---------------- reverse typing tubes ---------------- */
  function rng(s) { return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }

  function tubeModel(cells, positive, seed) {
    const r = rng(seed);
    const clumps = [];
    for (let i = 0; i < 16; i++) {
      const settled = i < 9;
      clumps.push({ x: 0.5 + (r() - 0.5) * (settled ? 0.45 : 0.55), y: settled ? 0.86 + r() * 0.08 : 0.35 + r() * 0.45,
        s: settled ? 0.09 + r() * 0.06 : 0.05 + r() * 0.05, ph: r() * 6.28, n: 4 + Math.floor(r() * 4) });
    }
    return { cells, positive, plasma: 0, read: 0, drop: -1, clumps, seed };
  }

  function fit(c) {
    const dpr = window.devicePixelRatio || 1, w = c.clientWidth, h = c.clientHeight;
    if (!w || !h) return false;
    if (c.width !== Math.round(w * dpr)) { c.width = Math.round(w * dpr); c.height = Math.round(h * dpr); }
    c._w = w; c._h = h; c._dpr = dpr; return true;
  }

  function tubePath(ctx, x0, x1, top, bottom) {
    const r = (x1 - x0) / 2;
    ctx.beginPath();
    ctx.moveTo(x0, top); ctx.lineTo(x0, bottom - r);
    ctx.arc(x0 + r, bottom - r, r, Math.PI, 0, true);
    ctx.lineTo(x1, top);
  }

  function drawTube(c, T, t) {
    if (!fit(c)) return;
    const ctx = c.getContext('2d'), W = c._w, H = c._h;
    ctx.setTransform(c._dpr, 0, 0, c._dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    const x0 = W * 0.22, x1 = W * 0.78, top = H * 0.05, bottom = H * 0.97, r = (x1 - x0) / 2;
    const level = H * (0.50 - 0.04 * T.plasma);
    const k = smooth(T.read), pos = T.positive;
    // liquid
    ctx.save();
    tubePath(ctx, x0 + 1.5, x1 - 1.5, level, bottom - 1.5); ctx.closePath(); ctx.clip();
    const red = [186, 28, 52], straw = [238, 214, 168];
    const base = pos ? red.map((v, i) => Math.round(v + (straw[i] - v) * k * 0.92)) : red;
    const g = ctx.createLinearGradient(x0, 0, x1, 0);
    g.addColorStop(0, `rgba(${base.map(v => Math.round(v * 0.82))},1)`);
    g.addColorStop(0.45, `rgba(${base},1)`);
    g.addColorStop(1, `rgba(${base.map(v => Math.round(v * 0.78))},1)`);
    ctx.fillStyle = g; ctx.fillRect(0, level, W, H);
    if (pos && k > 0) {
      for (const cl of T.clumps) {
        const cx = x0 + cl.x * (x1 - x0), cy = level + (bottom - level) * (cl.y * k + 0.5 * (1 - k)) + Math.sin(t * 0.002 + cl.ph) * 1.2;
        const rr = cl.s * (x1 - x0);
        ctx.fillStyle = `rgba(120,8,28,${0.95 * k})`;
        const rr2 = rng(T.seed + Math.round(cl.ph * 1000));
        for (let i = 0; i < cl.n; i++) {
          const a = rr2() * 6.28, d = rr2() * rr * 0.9;
          ctx.beginPath(); ctx.arc(cx + Math.cos(a) * d, cy + Math.sin(a) * d * 0.8, rr * (0.45 + rr2() * 0.35), 0, 6.28); ctx.fill();
        }
      }
    }
    // meniscus highlight
    ctx.fillStyle = 'rgba(255,255,255,.18)'; ctx.fillRect(0, level, W, 2);
    ctx.restore();
    // falling plasma drop
    if (T.drop >= 0 && T.drop < 1) {
      const y = top - 6 + (level - top) * T.drop * T.drop;
      ctx.fillStyle = 'rgb(240,206,120)'; ctx.strokeStyle = 'rgba(150,110,30,.6)';
      ctx.beginPath(); ctx.ellipse(W / 2, y, 4, 5, 0, 0, 6.28); ctx.fill(); ctx.stroke();
    }
    // glass
    tubePath(ctx, x0, x1, top, bottom);
    ctx.strokeStyle = 'rgba(225,240,250,.9)'; ctx.lineWidth = 1.6; ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,.16)'; ctx.fillRect(x0 + 3, top + 4, 3, bottom - top - r - 8);
    ctx.beginPath(); ctx.ellipse((x0 + x1) / 2, top, r + 2, 3, 0, 0, 6.28);
    ctx.strokeStyle = 'rgba(225,240,250,.9)'; ctx.stroke();
  }

  function loop(t) {
    raf = 0;
    let more = false;
    for (const k in tubes) { const c = $('tube-' + k); if (c) drawTube(c, tubes[k], t); if (tubes[k].read > 0 && tubes[k].positive) more = true; }
    if (more && $('revPanel').classList.contains('show')) raf = requestAnimationFrame(loop);
  }
  function kick() { if (!raf) raf = requestAnimationFrame(loop); }
  function animate(fn, dur) {
    return new Promise(res => {
      const t0 = performance.now();
      (function f(now) { const p = Math.min(1, (now - t0) / dur); fn(p); kick(); if (p < 1) requestAnimationFrame(f); else res(); })(t0);
    });
  }

  /* expected result: the client's plasma has antibodies to the antigens their cells lack */
  const expected = () => { const ag = antigens(bt); return { A: !ag.A, B: !ag.B }; };
  const plasmaAbs = () => { const e = expected(); return e.A && e.B ? 'anti-A and anti-B' : e.A ? 'anti-A' : e.B ? 'anti-B' : 'neither anti-A nor anti-B'; };

  function buildReverse() {
    const seed = Math.floor(Math.random() * 1e9), e = expected();
    tubes = { A: tubeModel('A', e.A, seed), B: tubeModel('B', e.B, seed + 77) };
    $('revBody').innerHTML = `
      <p>Labs confirm the ABO group by testing the client’s <b>plasma</b> against red cells of a known group. This is <b>reverse (serum) typing</b>. It checks the forward (slide) result, because the plasma should contain the antibodies to the A or B antigens the cells lack.</p>
      <p class="rev-explain">The known cells are <b>reagent red cells</b>: a weak suspension of screened donor red cells bought for testing, not a unit of packed red cells. Most group A people are subgroup <b>A₁</b>, whose cells carry many A antigens, so A₁ cells clump strongly even with weak anti-A. That is why the vial is labelled “A₁ cells”.</p>
      <div class="rev">
        <div class="rev-tubes" aria-label="Reverse typing tubes">
          <div class="rev-rack">
            ${['A', 'B'].map(k => `<figure class="rev-tube"><canvas id="tube-${k}" aria-label="Tube with ${k === 'A' ? 'A₁' : 'B'} reagent cells"></canvas>
              <figcaption><b>${k === 'A' ? 'A₁ reagent cells' : 'B reagent cells'}</b><small>known group ${k}</small><span id="tubeRes-${k}" class="rev-res"></span></figcaption></figure>`).join('')}
          </div>
          <p class="rev-note">Reverse typing is done in test tubes (or gel cards). Rh is not reverse typed, because anti-D is not naturally occurring.</p>
        </div>
        <div class="rev-q">
          <p class="q2">Predict first: in which tubes will the client’s plasma clump the reagent cells?</p>
          <label class="opt"><input type="checkbox" id="predA"><span>The A₁ reagent cells tube</span></label>
          <label class="opt"><input type="checkbox" id="predB"><span>The B reagent cells tube</span></label>
          <p class="qhint">Leave both unticked if you expect no clumping in either tube.</p>
          <button class="btn" id="revRun">Add plasma, spin and read</button>
          <div class="rev-fb" id="revFb" aria-live="polite"></div>
        </div>
      </div>`;
    $('revRun').onclick = runReverse;
    requestAnimationFrame(() => kick());
  }

  async function runReverse() {
    if (busy) return; busy = true;
    const pred = { A: $('predA').checked, B: $('predB').checked };
    $('predA').disabled = $('predB').disabled = true; $('revRun').disabled = true;
    for (const k of ['A', 'B']) {
      await animate(p => { tubes[k].drop = p; }, 500);
      tubes[k].drop = -1;
      await animate(p => { tubes[k].plasma = p; }, 250);
    }
    const rack = document.querySelector('.rev-rack');
    rack.classList.add('spin');
    await sleep(1300);
    rack.classList.remove('spin');
    await animate(p => { tubes.A.read = p; tubes.B.read = p; }, 1400);
    const e = expected(), ok = pred.A === e.A && pred.B === e.B;
    ['A', 'B'].forEach(k => { const s = $('tubeRes-' + k); s.textContent = e[k] ? 'Agglutination' : 'No reaction'; s.className = 'rev-res ' + (e[k] ? 'pos' : 'neg'); });
    const g = bt.replace(/[+-]/, '');
    const fb = $('revFb');
    fb.className = 'rev-fb show ' + (ok ? 'ok' : 'bad');
    fb.innerHTML = `<b>${ok ? '✓ Your prediction was correct.' : '✗ Not quite.'}</b>
      A client with group ${g} blood has <b>${plasmaAbs()}</b> in their plasma${e.A || e.B ? `, so ${[e.A && 'the A₁ reagent cells', e.B && 'the B reagent cells'].filter(Boolean).join(' and ')} clumped` : ', so neither tube clumped'}.
      This matches the slide result (group ${g}), so the ABO group is confirmed. If the forward and reverse results disagree, the group is not reported until the discrepancy is investigated.
      <div class="rev-next"><button class="btn" id="toUnits">Next: choose blood products →</button></div>`;
    $('toUnits').onclick = () => { $('toUnits').disabled = true; showUnits(); };
    busy = false;
  }

  /* ---------------- choose units ---------------- */
  function bagSVG(kind, label) {
    const fill = kind === 'rbc' ? '#8e1328' : '#efd28a', stroke = kind === 'rbc' ? '#5c0a18' : '#a8862e';
    return `<svg viewBox="0 0 60 80" aria-hidden="true">
      <rect x="25" y="2" width="10" height="8" rx="2" fill="#cfd8df" stroke="#8a97a4"/>
      <path d="M8,12 Q8,9 11,9 L49,9 Q52,9 52,12 L52,66 Q52,76 42,76 L18,76 Q8,76 8,66 Z" fill="rgba(240,246,250,.7)" stroke="#8a97a4"/>
      <path d="M10,26 L50,26 L50,66 Q50,74 42,74 L18,74 Q10,74 10,66 Z" fill="${fill}" stroke="${stroke}" stroke-width=".8"/>
      <rect x="14" y="34" width="32" height="22" rx="2" fill="#fff" stroke="#9aa6b2"/>
      <text x="30" y="50" text-anchor="middle" font-family="Inter, sans-serif" font-weight="800" font-size="13" fill="#1d2733">${label}</text>
    </svg>`;
  }

  function shelf(id, kind, items) {
    return `<div class="shelf" id="${id}" role="group">` + items.map(it =>
      `<label class="bag"><input type="checkbox" value="${it}"><span class="bag-art">${bagSVG(kind, nice(it))}</span>
        <span class="bag-name">${kind === 'rbc' ? 'Red cells' : 'Plasma'} ${nice(it)}</span><span class="bag-why"></span></label>`).join('') + '</div>';
  }

  function showUnits() {
    const g = bt.replace(/[+-]/, '');
    $('unitBody').innerHTML = `
      <p class="muted">A client with blood type <b>${nice(bt)}</b> is bleeding after surgery. The prescriber orders red blood cells and frozen plasma.</p>
      <h4>1 · Red blood cells</h4>
      <p class="q2">Which red cell units could this client safely receive? Select all that apply.</p>
      ${shelf('shelfRBC', 'rbc', TYPES)}
      <h4>2 · Frozen plasma</h4>
      <p class="q2">Which plasma units could this client safely receive? Select all that apply.</p>
      ${shelf('shelfPl', 'plasma', GROUPS)}
      <button class="btn" id="unitCheck">Check my choices</button>
      <div class="rev-fb" id="unitFb" aria-live="polite"></div>`;
    $('unitCheck').onclick = checkUnits;
    $('unitPanel').classList.add('show');
    setTimeout(() => $('unitPanel').scrollIntoView({ behavior: 'smooth', block: 'start' }), 100);
  }

  function rbcWhy(d) {
    const r = antigens(bt), a = antigens(d);
    if (rbcCompatible(bt, d)) return d === bt ? 'Identical group' : 'Compatible';
    const bad = [a.A && !r.A && 'A', a.B && !r.B && 'B'].filter(Boolean);
    if (bad.length) return `Carries the ${bad.join(' and ')} antigen${bad.length > 1 ? 's' : ''}; the client’s anti-${bad.join(' and anti-')} would destroy these cells`;
    return 'Carries the D antigen; an Rh-negative client could form anti-D';
  }
  function plasmaWhy(d) {
    if (plasmaCompatible(abo, d)) return d === abo ? 'Identical group' : 'Compatible';
    const dAb = antigens(d + '+'), r = antigens(abo + '+');
    const bad = [r.A && !dAb.A && 'anti-A', r.B && !dAb.B && 'anti-B'].filter(Boolean);
    return `Contains ${bad.join(' and ')}, which would attack the client’s red cells`;
  }

  function checkUnits() {
    let allOk = true;
    const mark = (id, fn, ok) => {
      $(id).querySelectorAll('.bag').forEach(l => {
        const inp = l.querySelector('input'), v = inp.value, should = ok(v);
        inp.disabled = true;
        l.classList.add(should ? 'is-ok' : 'is-no');
        if (inp.checked !== should) { allOk = false; l.classList.add('miss'); }
        l.querySelector('.bag-why').textContent = (inp.checked ? (should ? '✓ ' : '✗ ') : (should ? 'Missed: ' : '')) + fn(v);
      });
    };
    mark('shelfRBC', rbcWhy, d => rbcCompatible(bt, d));
    mark('shelfPl', plasmaWhy, d => plasmaCompatible(abo, d));
    $('unitCheck').disabled = true;
    const neg = bt.endsWith('-');
    const fb = $('unitFb');
    fb.className = 'rev-fb show ' + (allOk ? 'ok' : 'bad');
    fb.innerHTML = `<b>${allOk ? '✓ All correct.' : '✗ Not quite. Each unit now shows why it is or is not compatible.'}</b>
      <ul>
        <li><b>Red cells</b> must not carry an antigen the client lacks. A client with blood type ${nice(bt)} can receive: ${TYPES.filter(d => rbcCompatible(bt, d)).map(nice).join(', ')}.${neg ? ' Rh-negative clients receive Rh-negative red cells, especially females who could become pregnant, so that they do not form anti-D.' : ''}</li>
        <li><b>Plasma</b> must not contain antibodies against the client’s red cells. A client with group ${abo} blood can receive plasma from: ${GROUPS.filter(d => plasmaCompatible(abo, d)).join(', ')}. Rh does not matter for plasma.</li>
        <li>The blood bank usually issues ABO-identical units when available; compatible alternatives are used when stock is limited. The nurse still completes the two-person bedside check for every unit.</li>
      </ul>`;
  }

  window.addEventListener("resize", () => kick());

  /* ---------------- public ---------------- */
  function start(type) {
    bt = type; abo = type.replace(/[+-]/, '');
    $('revPanel').classList.add('show');
    buildReverse();
  }
  function reset() {
    bt = null; tubes = {}; busy = false;
    $('revPanel').classList.remove('show'); $('unitPanel').classList.remove('show');
    $('revBody').innerHTML = ''; $('unitBody').innerHTML = '';
  }
  return { start, reset };
})();
