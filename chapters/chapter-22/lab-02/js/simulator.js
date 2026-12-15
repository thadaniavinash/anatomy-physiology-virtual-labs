/* =====================================================================
   Tab 2: gas exchange simulator.
   Builds on GasModel. Draws the blood-flow loop, the bedside monitor,
   the ABG table, the oxyhaemoglobin dissociation curve, a guided tour
   and a predict-before-you-change step.
   ===================================================================== */
window.Sim = (function () {
  const $ = id => document.getElementById(id);
  const M = window.GasModel;
  const { r0, r2 } = M;

  const PRESETS = {
    rest: { rr: 12, vt: 500, fio2: 21, membrane: 0, shunt: 0, altitude: 0,
      name: 'J.S., 34', text: 'Resting, no lung disease. Use this as the baseline.' },
    opioid: { rr: 6, vt: 350, fio2: 21, membrane: 0, shunt: 0, altitude: 0,
      name: 'J.S., 34', text: 'Hard to rouse after extra opioid doses. Breathing is slow and shallow.' },
    anxiety: { rr: 30, vt: 600, fio2: 21, membrane: 0, shunt: 0, altitude: 0,
      name: 'J.S., 34', text: 'A panic attack. Fast, deep breathing with tingling lips and fingers.' },
    pneumonia: { rr: 24, vt: 450, fio2: 21, membrane: 0, shunt: 20, altitude: 0,
      name: 'J.S., 34', text: 'Right lower lobe pneumonia. Crackles, fever and a productive cough.' },
    edema: { rr: 22, vt: 450, fio2: 21, membrane: 2, shunt: 5, altitude: 0,
      name: 'J.S., 34', text: 'Fluid in the lungs. Short of breath lying flat, with fine crackles at both bases.' },
    altitude: { rr: 16, vt: 550, fio2: 21, membrane: 0, shunt: 0, altitude: 2,
      name: 'J.S., 34', text: 'A healthy hiker on the first day at 3500 m, with a mild headache and faster breathing.' }
  };

  let s = Object.assign({}, PRESETS.rest);
  let committed = null, pending = false, built = false;

  /* ---------- flow loop ---------- */
  let vessels = [], dots = null, t = 0, running = false, lastFrame = 0, rafId = 0;
  let stopIndex = 0;
  const STOPS = [
    ['pa', 0.5, '1 of 6 · Pulmonary artery. The right ventricle pumps low-oxygen (mixed venous) blood toward the lungs: PvO₂ about 40 and PvCO₂ about 46 mmHg.'],
    [null, [250, 186], '2 of 6 · Pulmonary capillary. Oxygen diffuses from the alveolus into the blood and carbon dioxide diffuses out into the alveolus to be breathed out.'],
    ['pv', 0.5, '3 of 6 · Pulmonary veins. Oxygen-rich blood returns to the left atrium.'],
    ['ao', 0.5, '4 of 6 · Aorta. An arterial blood gas is drawn here (often from the radial artery). It shows the blood being delivered to the body.'],
    [null, [250, 400], '5 of 6 · Systemic capillary. Oxygen moves into the tissues and carbon dioxide moves from the tissues into the blood.'],
    ['vc', 0.5, '6 of 6 · Venae cavae. Blood returns to the right atrium with less oxygen and more carbon dioxide.']
  ];

  function buildLoop() {
    vessels = ['pa', 'pv', 'ao', 'vc'].map(id => $(id));
    dots = $('dots');
    const N = 5;
    vessels.forEach(() => { for (let i = 0; i < N; i++) dots.insertAdjacentHTML('beforeend', '<circle r="3.5" fill="#fff" opacity=".9"/>'); });
    running = !matchMedia('(prefers-reduced-motion: reduce)').matches;
    $('simPlay').textContent = running ? 'Pause flow' : 'Play flow';
    $('simPlay').setAttribute('aria-pressed', running);
    frame(performance.now());
    function stepFrame(now) { frame(now); }
    rafId = requestAnimationFrame(stepFrame);
  }
  function frame(now) {
    if (running) t += Math.min(60, now - lastFrame) / 4000;
    lastFrame = now;
    const N = 5;
    if (dots) [...dots.children].forEach((c, i) => {
      const v = vessels[Math.floor(i / N)]; if (!v) return;
      const L = v.getTotalLength(), pt = v.getPointAtLength(((t + (i % N) / N) % 1) * L);
      c.setAttribute('cx', pt.x); c.setAttribute('cy', pt.y);
    });
    rafId = requestAnimationFrame(frame);
  }
  function tour() {
    const [id, f, txt] = STOPS[stopIndex];
    let x, y;
    if (id) { const v = $(id), pt = v.getPointAtLength(v.getTotalLength() * f); x = pt.x; y = pt.y; }
    else [x, y] = f;
    $('hot').setAttribute('transform', `translate(${x} ${y})`);
    $('hot').setAttribute('opacity', 1);
    $('tourText').textContent = txt;
  }

  /* ---------- oxyhaemoglobin curve ---------- */
  const CX = p => 36 + Math.min(p, 200) * 1.42;
  const CY = v => 170 - v * 1.58;
  function buildCurve() {
    $('odc').setAttribute('d', 'M' + Array.from({ length: 200 }, (_, i) => CX(i + 1) + ' ' + CY(M.sat(i + 1) * 100)).join(' L'));
  }
  function drawCurve(m) {
    const p = Math.min(m.pao2, 200), x = CX(p), y = CY(m.spo2);
    $('odcC').setAttribute('cx', x); $('odcC').setAttribute('cy', y);
    $('odcV').setAttribute('x1', x); $('odcV').setAttribute('x2', x); $('odcV').setAttribute('y1', y); $('odcV').setAttribute('y2', 170);
    $('odcH').setAttribute('x1', 36); $('odcH').setAttribute('x2', x); $('odcH').setAttribute('y1', y); $('odcH').setAttribute('y2', y);
    const tx = $('odcT');
    tx.textContent = `PaO₂ ${r0(m.pao2)}${m.pao2 > 200 ? '+' : ''} · ${r0(m.spo2)}%`;
    tx.setAttribute('x', Math.min(x + 8, 210)); tx.setAttribute('y', y > 60 ? y - 10 : y + 22);
  }

  /* ---------- flags + rendering ---------- */
  function flag(v, lo, hi) {
    return v < lo ? '<span class="flag lo">↓ Low</span>' : v > hi ? '<span class="flag hi">↑ High</span>' : '<span class="flag ok">✓ Normal</span>';
  }
  function explain(m) {
    const out = [];
    if (m.ph < 7.35) out.push('<b>Respiratory acidosis.</b> Too little fresh air reaches the alveoli, so carbon dioxide builds up and forms carbonic acid, which lowers the pH.');
    else if (m.ph > 7.45) out.push('<b>Respiratory alkalosis.</b> Fast or deep breathing blows off carbon dioxide, so less carbonic acid forms and the pH rises.');
    else out.push('<b>pH is in the normal range.</b>');
    if (m.pao2 < 80) {
      if (s.shunt >= 15) out.push('PaO₂ is low because blood flows past alveoli that get no air (a shunt). Extra oxygen helps little, because that blood never meets it.');
      else if (s.membrane > 0) out.push('PaO₂ is low because oxygen diffuses slowly across the thickened respiratory membrane. Extra oxygen raises the alveolar gradient and usually helps.');
      else if (s.altitude > 0) out.push('PaO₂ is low because the air pressure, and so the alveolar PO₂, is lower at altitude.');
      else if (m.paco2 > 45) out.push('PaO₂ is low as well: with less fresh air, carbon dioxide takes up more of the alveolar space, so the alveolar PO₂ falls.');
      else out.push('PaO₂ is below the normal range.');
    } else if (s.fio2 > 21) {
      out.push('Supplemental oxygen has raised the alveolar and arterial PO₂.');
    }
    return out.join(' ');
  }

  function render() {
    const m = M.solve(s);
    $('rr').value = s.rr; $('rrOut').textContent = s.rr + ' /min';
    $('vt').value = s.vt; $('vtOut').textContent = s.vt + ' mL';
    $('fio2').value = s.fio2;
    $('membrane').value = s.membrane; $('membraneOut').textContent = M.MEMBRANE_NAME[s.membrane];
    $('shunt').value = s.shunt; $('shuntOut').textContent = s.shunt + '%';
    $('altitude').value = s.altitude; $('altitudeOut').textContent = M.ALT[s.altitude][1];

    $('tPAO2').textContent = r0(m.pAO2);
    $('tPACO2').textContent = r0(m.paco2);
    $('bPA').textContent = $('bVC').textContent = r0(m.pvo2) + ' / ' + r0(m.pvco2);
    $('bPV').textContent = $('bAO').textContent = r0(m.pao2) + ' / ' + r0(m.paco2);

    $('mSpO2').textContent = r0(m.spo2) + '%';
    $('mSpO2').classList.toggle('alarm', m.spo2 < 92);
    $('mRR').textContent = s.rr;
    $('mRR').classList.toggle('alarm', s.rr < 10 || s.rr > 24);
    $('mFiO2').textContent = s.fio2 + '%';

    const rows = [
      ['pH', r2(m.ph), '7.35–7.45', flag(m.ph, 7.35, 7.45)],
      ['PaCO₂', r0(m.paco2), '35–45', flag(m.paco2, 35, 45)],
      ['HCO₃⁻', r0(m.hco3), '22–26', flag(r0(m.hco3), 22, 26)],
      ['PaO₂', r0(m.pao2), '80–100', (m.pao2 > 100 && s.fio2 > 21) ? '<span class="flag ok">On O₂</span>' : flag(m.pao2, 80, 100)],
      ['SaO₂', r0(m.spo2) + '%', '95–100', flag(m.spo2, 95, 100.5)]
    ];
    $('abgBody').innerHTML = rows.map(([a, b, c, d]) =>
      `<tr><td>${a}</td><td class="val">${b}</td><td class="rng">${c}</td><td class="flagcell">${d}</td></tr>`).join('');
    $('abgWhy').innerHTML = explain(m);
    const exA = $('exA'), exB = $('exB');
    if (exA) exA.textContent = `Alveolar PO₂ ${r0(m.pAO2)} vs blood arriving ${r0(m.pvo2)} mmHg`;
    if (exB) exB.textContent = `Arterial PO₂ ${r0(m.pao2)} vs tissue ≈ 30 mmHg`;
    drawCurve(m);
  }

  /* ---------- staged controls + predict ---------- */
  function markCustom() {
    $('simPreset').value = 'custom';
    $('clientName').textContent = 'Your settings';
    $('clientText').textContent = 'Predict the change below, then press Apply to the client.';
  }
  function stage(key, val) {
    if (!pending) { committed = Object.assign({}, s); pending = true; }
    s[key] = val;
    markCustom();
    // live-update the slider read-outs without recomputing the client
    $('rrOut').textContent = $('rr').value + ' /min';
    $('vtOut').textContent = $('vt').value + ' mL';
    $('membraneOut').textContent = M.MEMBRANE_NAME[$('membrane').value];
    $('shuntOut').textContent = $('shunt').value + '%';
    $('altitudeOut').textContent = M.ALT[$('altitude').value][1];
    $('predictResult').textContent = 'A change is waiting. Make your predictions, then press Apply to the client.';
  }
  function dir(a, b, tol) { return b - a > tol ? '↑' : a - b > tol ? '↓' : '↔'; }
  function apply() {
    const before = committed ? M.solve(committed) : null;
    render();
    if (before) {
      const after = M.solve(s);
      const actual = {
        co2: dir(before.paco2, after.paco2, 1),
        o2: dir(before.pao2, after.pao2, 2),
        ph: dir(before.ph, after.ph, 0.01)
      };
      const names = { co2: 'PaCO₂', o2: 'PaO₂', ph: 'pH' };
      let right = 0, guessed = 0;
      const parts = Object.keys(actual).map(k => {
        const sel = document.querySelector(`.seg[data-k="${k}"] [aria-pressed="true"]`);
        if (sel) { guessed++; if (sel.dataset.v === actual[k]) right++; }
        return `${names[k]} ${actual[k]}`;
      });
      $('predictResult').innerHTML = (guessed ? `<b>${right} of ${guessed} correct.</b> ` : '') + 'Actual change: ' + parts.join(' · ');
      document.querySelectorAll('.seg button').forEach(x => x.setAttribute('aria-pressed', 'false'));
    }
    pending = false; committed = null;
  }

  function loadPreset(key) {
    const p = PRESETS[key]; if (!p) return;
    committed = Object.assign({}, s); pending = true;
    s = { rr: p.rr, vt: p.vt, fio2: p.fio2, membrane: p.membrane, shunt: p.shunt, altitude: p.altitude };
    $('clientName').textContent = p.name;
    $('clientText').textContent = p.text;
    apply();
    $('predictResult').textContent = '';
  }

  /* ---------- wiring ---------- */
  function init() {
    if (built) return; built = true;
    buildLoop();
    buildCurve();

    [['rr'], ['vt'], ['membrane'], ['shunt'], ['altitude'], ['fio2']].forEach(([k]) =>
      $(k).addEventListener('input', e => stage(k, +e.target.value)));

    $('simPreset').addEventListener('change', e => { if (e.target.value !== 'custom') loadPreset(e.target.value); });
    document.querySelectorAll('.seg').forEach(g => g.querySelectorAll('button').forEach(b =>
      b.addEventListener('click', () => g.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)))));
    $('simApply').addEventListener('click', apply);
    $('simReset').addEventListener('click', () => {
      s = Object.assign({}, PRESETS.rest);
      $('simPreset').value = 'rest';
      $('clientName').textContent = PRESETS.rest.name;
      $('clientText').textContent = PRESETS.rest.text;
      pending = false; committed = null;
      document.querySelectorAll('.seg button').forEach(x => x.setAttribute('aria-pressed', 'false'));
      $('predictResult').textContent = '';
      render();
    });

    $('simPlay').addEventListener('click', () => {
      running = !running;
      $('simPlay').textContent = running ? 'Pause flow' : 'Play flow';
      $('simPlay').setAttribute('aria-pressed', running);
    });
    $('tourNext').addEventListener('click', () => { stopIndex = (stopIndex + 1) % STOPS.length; tour(); });
    $('tourBack').addEventListener('click', () => { stopIndex = (stopIndex + STOPS.length - 1) % STOPS.length; tour(); });

    $('clientName').textContent = PRESETS.rest.name;
    $('clientText').textContent = PRESETS.rest.text;
    render();
    tour();

    // deep link from the ABG tab / quiz: Sim.load({...})
    document.addEventListener('sim:load', e => { loadExternal(e.detail); });
  }

  function loadExternal(x) {
    s = Object.assign({ rr: 12, vt: 500, fio2: 21, membrane: 0, shunt: 0, altitude: 0 }, x);
    $('simPreset').value = 'custom';
    $('clientName').textContent = x.name || 'Case';
    $('clientText').textContent = x.text || 'Loaded from the case.';
    pending = false; committed = null;
    render();
  }

  // app.js calls this when the tab is shown (so getTotalLength works after layout)
  function show() { if (!built) init(); }
  // text scanned for the Abbreviations list
  function text() {
    return 'ABG PaO₂ PaCO₂ PvO₂ SpO₂ SaO₂ FiO₂ HCO₃⁻ mmHg RR VT V̇/Q̇ mL/min '
      + Object.values(PRESETS).map(p => p.text).join(' ');
  }

  return { init, show, text, load: loadExternal };
})();
