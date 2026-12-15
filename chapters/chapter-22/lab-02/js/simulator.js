/* =====================================================================
   Tab 2: gas exchange simulator.
   The blood-flow loop and the two capillary diffusion animations
   (alveolar air, tissue fluid) are the original "Gas exchange" artwork
   and animation, reused here and driven by GasModel. The clinical
   controls, bedside monitor, ABG table, oxyhaemoglobin curve and the
   predict step are the platform redesign.
   ===================================================================== */
window.Sim = (function () {
  const $ = id => document.getElementById(id);
  const M = window.GasModel;
  const { r0, r2 } = M;
  const fmt = x => String(Math.round(x * 10) / 10);
  const TISSUE_O2 = 40, TISSUE_CO2 = 46;   // resting tissue partial pressures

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
  let delta = [0, 0, 0, 0];

  /* ---------- blood-flow loop (original geometry) ---------- */
  const routes = [
    'M229 302 Q237 260 135 247 C65 240 18 221 18 155 Q18 89 171 100',
    'M171 100 Q230 78 289 100',
    'M289 100 C490 83 477 224 302 304',
    'M302 304 L270 310 Q250 332 270 377 Q244 358 242 252',
    'M242 252 Q267 216 322 241 Q436 268 440 364 Q463 533 325 544',
    'M325 544 C270 561 190 528 135 544',
    'M135 544 C-15 555 -18 274 180 278 L180 316',
    'M180 316 Q176 356 221 382 Q208 321 229 302'];
  const colors = ['#3865ae', 'url(#network)', '#d24453', '#d24453', '#d24453', 'url(#network)', '#3865ae', '#3865ae'];
  const stages = [
    ['Pulmonary artery', 'The right ventricle sends mixed venous blood to the lungs.'],
    ['Pulmonary capillaries', 'Blood equilibrates with alveolar air across the respiratory membrane.'],
    ['Pulmonary veins', 'Blood flows from the lungs into the left atrium.'],
    ['Left heart', 'The left atrium fills the left ventricle, which pumps into the aorta.'],
    ['Systemic arteries', 'An arterial sample reflects the blood delivered to the tissues.'],
    ['Systemic capillaries', 'Gas exchange depends on the local tissue gradients.'],
    ['Systemic veins', 'Blood returns through the venae cavae to the right atrium.'],
    ['Right heart', 'Blood passes through the tricuspid valve into the right ventricle.']];
  let flows = [], stage = 0;

  function buildLoop() {
    routes.forEach((d, i) => {
      const heart = i === 3 || i === 7, cap = i === 1 || i === 5;
      if (!heart && !cap) $('pipes').insertAdjacentHTML('beforeend',
        `<g fill="none" stroke-linecap="round"><path d="${d}" stroke="white" stroke-width="29"/><path d="${d}" stroke="${colors[i]}" stroke-width="22"/><path d="${d}" stroke="white" opacity=".22" stroke-width="13"/></g>`);
      $('motion').insertAdjacentHTML('beforeend',
        `<path id="path${i}" d="${d}" stroke="${colors[i]}" stroke-width="${cap ? 6 : 4}" opacity="${cap ? .85 : 0}" fill="none"/><g id="fleet${i}"></g>`);
    });
    flows = routes.map((d, i) => {
      const path = $('path' + i), length = path.getTotalLength(), g = $('fleet' + i), n = Math.ceil(length / 85);
      g.innerHTML = Array.from({ length: n }, () => '<path d="M-5 -5 L2 0 -5 5" stroke="white" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" fill="none" style="filter:drop-shadow(0 1px 1px #253149)"/>').join('');
      return { path, length, marks: [...g.children] };
    });
    $('motion').insertAdjacentHTML('beforeend',
      '<circle id="pin" r="11" fill="#ffd677" stroke="#5e4107" stroke-width="2"/><circle id="core" r="4" fill="#754417"/>');
  }
  function guide() {
    const { path, length } = flows[stage], pt = path.getPointAtLength(length * [.28, .5, .68, .38, .56, .52, .74, .46][stage]);
    for (const id of ['pin', 'core']) { $(id).setAttribute('cx', pt.x); $(id).setAttribute('cy', pt.y); }
    $('stop').textContent = (stage + 1) + '/8 · ' + stages[stage][0];
    $('guide').textContent = stages[stage][1];
    $('zoom').hidden = !(stage === 1 || stage === 5);
  }

  /* ---------- viewer tabs: one picture at a time ---------- */
  const VIEWS = ['flow', 'lungs', 'tissues', 'curve'];
  const CAPS = {"flow": "Follow the blood around the body. Values are PO₂ / PCO₂ in mmHg.", "lungs": "In the lung, O₂ moves from the alveolus into the blood and CO₂ moves out, each down its own pressure gradient.", "tissues": "In the tissues the gradients reverse: O₂ leaves the blood for the cells and CO₂ enters the blood.", "curve": "Why a normal SpO₂ can mislead: the marker shows this client's PaO₂ and saturation."};
  function setView(name, focus) {
    if (!VIEWS.includes(name)) return;
    $('viewCap').textContent = CAPS[name];
    VIEWS.forEach(v => {
      const on = v === name, b = $('vt-' + v);
      $('view-' + v).hidden = !on;
      b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1;
      if (on && focus) b.focus();
    });
  }

  /* ---------- capillary diffusion cards (original animation) ---------- */
  const particles = [];
  function buildExchange() {
    for (let k = 0; k < 2; k++) {
      const title = k ? 'Tissue fluid · systemic capillary' : 'Alveolar air · pulmonary capillary';
      $(k ? 'view-tissues' : 'view-lungs').insertAdjacentHTML('beforeend', `<article class="exchange">
        <div class="exch-head"><h3><span class="exch-num">0${k + 1}</span>${title}</h3><small class="muted">mmHg</small></div>
        <svg class="micro" viewBox="0 0 360 145" role="img" aria-label="${k ? 'Tissue cells' : 'Alveolar space'} and magnified capillary exchange">
          <defs><linearGradient id="bed${k}"><stop stop-color="#e3ebfc"/><stop offset="1" stop-color="#ffe0dd"/></linearGradient>
          <radialGradient id="cell${k}"><stop stop-color="#ba3848"/><stop offset=".72" stop-color="#f16a63"/><stop offset="1" stop-color="#af263c"/></radialGradient></defs>
          <svg x="0" y="6" width="120" height="125" viewBox="${k ? '625 710 629 465' : '0 633 605 618'}" overflow="hidden"><use href="#plate"/></svg>
          <path d="M83 86 L135 34 M83 96 L135 116" stroke="#6a8997" stroke-dasharray="3 3" fill="none"/>
          <circle cx="77" cy="89" r="10" fill="none" stroke="#395977" stroke-width="1.5"/>
          <path d="M134 80 V37 Q146 4 185 11 Q230 -4 278 11 Q337 1 354 40 V80Z" fill="${k ? '#ffeae3' : '#edf8fc'}" stroke="${k ? '#efb2a2' : '#b7dae8'}" stroke-width="2"/>
          ${k ? Array.from({ length: 6 }, (_, i) => `<ellipse cx="${148 + i * 37}" cy="50" rx="15" ry="22" fill="#efa59b" opacity=".36"/><ellipse cx="${148 + i * 37}" cy="54" rx="5" ry="7" fill="#955274" opacity=".44"/>`).join('') : ''}
          <text x="244" y="26" font-size="13" text-anchor="middle" font-weight="600" fill="#24485f">${k ? 'Tissue cells' : 'Alveolar space'}</text>
          <rect x="129" y="78" width="230" height="42" rx="17" fill="url(#bed${k})" stroke="#ba7879" stroke-width="2"/>
          <path d="M135 75 Q190 71 242 75 T353 75" fill="none" stroke="#dc8e88" stroke-width="4"/>
          <g id="cells${k}">${('<ellipse rx="15" ry="10" fill="url(#cell' + k + ')"/>').repeat(6)}</g>
          <g id="mols${k}"></g>
          <text x="244" y="138" font-size="13" text-anchor="middle" font-weight="600" fill="#24485f">${k ? '← blood from the arteries' : 'blood to the arteries →'}</text>
        </svg>
        <div class="transfer" id="trans${k}"></div></article>`);
    }
    for (let j = 0; j < 4; j++) {
      const k = Math.floor(j / 2), c = j % 2, x = c ? 282 : 180, color = c ? '#a65c08' : '#007773';
      $('mols' + k).insertAdjacentHTML('beforeend',
        `<g fill="${color}"><text x="${x - 18}" y="52" font-size="14" font-weight="700" text-anchor="middle">${c ? 'CO₂' : 'O₂'}</text><path id="arrow${j}" d="M0 -18V12H-5L0 19L5 12H0" stroke="${color}" stroke-width="2.5"/><text id="eq${j}" x="${x}" y="76" font-size="20">=</text></g>`);
      for (let h = 0; h < 4; h++) {
        $('mols' + k).insertAdjacentHTML('beforeend',
          `<g id="m${j}-${h}" stroke="white" stroke-width=".8" fill="${color}"><circle cx="-3.7" r="4.5"/><circle cx="3.7" r="4.5"/>${c ? '<circle cx="11" r="4.5"/>' : ''}</g>`);
        particles.push({ g: $('m' + j + '-' + h), j, h, x: x + 15 + (h % 2) * 21 });
      }
    }
  }

  /* ---------- oxyhaemoglobin curve ---------- */
  const CX = p => 36 + Math.min(p, 200) * 1.42, CY = v => 170 - v * 1.58;
  function buildCurve() { $('odc').setAttribute('d', 'M' + Array.from({ length: 200 }, (_, i) => CX(i + 1) + ' ' + CY(M.sat(i + 1) * 100)).join(' L')); }
  function drawCurve(m) {
    const p = Math.min(m.pao2, 200), x = CX(p), y = CY(m.spo2);
    $('odcC').setAttribute('cx', x); $('odcC').setAttribute('cy', y);
    $('odcV').setAttribute('x1', x); $('odcV').setAttribute('x2', x); $('odcV').setAttribute('y1', y); $('odcV').setAttribute('y2', 170);
    $('odcH').setAttribute('x1', 36); $('odcH').setAttribute('x2', x); $('odcH').setAttribute('y1', y); $('odcH').setAttribute('y2', y);
    const tx = $('odcT'); tx.textContent = `PaO₂ ${r0(m.pao2)}${m.pao2 > 200 ? '+' : ''} · ${r0(m.spo2)}%`;
    tx.setAttribute('x', Math.min(x + 8, 210)); tx.setAttribute('y', y > 60 ? y - 10 : y + 22);
  }

  /* ---------- animation ---------- */
  let time = 0, running = false, last = 0, raf = 0;
  function animate(now) {
    if (running) { time += Math.min(80, now - last) / 1000; draw(); }
    last = now;
    if (running) raf = requestAnimationFrame(animate);
  }
  function playback() {
    cancelAnimationFrame(raf);
    $('simPlay').textContent = running ? '❚❚' : '▶';
    $('simPlay').setAttribute('aria-label', running ? 'Pause the animation' : 'Play the animation');
    $('simPlay').title = running ? 'Pause' : 'Play';
    if (running) { last = performance.now(); raf = requestAnimationFrame(animate); }
  }
  function draw() {
    for (const { length, path, marks } of flows) marks.forEach((m, i) => {
      const t = (time * 44 + i * length / marks.length + 15) % length, pt = path.getPointAtLength(t), q = path.getPointAtLength(t + 1);
      m.setAttribute('transform', `translate(${pt.x} ${pt.y}) rotate(${Math.atan2(q.y - pt.y, q.x - pt.x) * 180 / Math.PI})`);
    });
    for (let k = 0; k < 2; k++) Array.from($('cells' + k).children).forEach((cell, i) => {
      const t = (i * 36 + time * 38) % 216;
      cell.setAttribute('transform', `translate(${k ? 352 - t : 136 + t} ${99 + 3 * Math.sin(t / 21)}) rotate(${12 * Math.sin(t / 15)})`);
      cell.setAttribute('opacity', Math.min(1, t / 15, (216 - t) / 15));
    });
    for (const { g, j, h, x } of particles) {
      const z = (time * .54 + h * .25 + .12) % 1, y = delta[j] > 0 ? 37 + 68 * z : 105 - 68 * z;
      g.setAttribute('transform', `translate(${x + Math.sin(z * 7 + h) * 3} ${y}) rotate(${20 * Math.sin(7 * z)})`);
      g.setAttribute('opacity', delta[j] ? Math.min(1, z * 9, (1 - z) * 9) : 0);
    }
  }

  /* ---------- flags + explanation ---------- */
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
    } else if (s.fio2 > 21) out.push('Supplemental oxygen has raised the alveolar and arterial PO₂.');
    return out.join(' ');
  }

  /* ---------- render ---------- */
  function render() {
    const m = M.solve(s);
    $('rr').value = s.rr; $('rrOut').textContent = s.rr + ' /min';
    $('vt').value = s.vt; $('vtOut').textContent = s.vt + ' mL';
    $('fio2').value = s.fio2;
    $('membrane').value = s.membrane; $('membraneOut').textContent = M.MEMBRANE_NAME[s.membrane];
    $('shunt').value = s.shunt; $('shuntOut').textContent = s.shunt + '%';
    $('altitude').value = s.altitude; $('altitudeOut').textContent = M.ALT[s.altitude][1];
    if (s.membrane || s.shunt || s.altitude) $('more').open = true;

    // local pressures feeding the two capillary cards
    const l = m.pAO2, c = m.paco2, v = m.pvo2, w = m.pvco2, a = m.pao2, t = TISSUE_O2, d = TISSUE_CO2;
    delta = [l - v, c - w, t - a, d - c];        // [alvO2, alvCO2, tisO2, tisCO2]
    const bounds = [[v, l], [w, c], [a, v], [c, w]];

    // loop value labels
    $('mv').textContent = $('sv').textContent = fmt(v) + ' / ' + fmt(w);
    $('pv').textContent = $('sa').textContent = fmt(a) + ' / ' + fmt(c);

    // diffusion arrows + transfer read-outs
    for (let j = 0; j < 4; j++) {
      const x = j % 2 ? 282 : 180;
      $('arrow' + j).setAttribute('transform', 'translate(' + x + ' 73) scale(1 ' + (Math.sign(delta[j]) || 1) + ')');
      $('arrow' + j).style.display = delta[j] ? '' : 'none';
      $('eq' + j).style.display = delta[j] ? 'none' : '';
    }
    for (let k = 0; k < 2; k++) $('trans' + k).innerHTML =
      '<div class="transfer-head"><strong>Blood in → out</strong><span>net diffusion · inlet ΔP</span></div>' +
      [2 * k, 2 * k + 1].map(j => `<div class="${j % 2 ? 'c' : 'o'}"><b>${j % 2 ? 'CO₂' : 'O₂'} &nbsp;${bounds[j].map(fmt).join(' → ')}</b><span>${delta[j] > 0 ? 'Into blood' : delta[j] < 0 ? 'Out of blood' : 'No net flow'} · ${fmt(Math.abs(delta[j]))}</span></div>`).join('');

    // bedside monitor
    $('mSpO2').textContent = r0(m.spo2) + '%';
    $('mSpO2').classList.toggle('alarm', m.spo2 < 92);
    $('mRR').textContent = s.rr;
    $('mRR').classList.toggle('alarm', s.rr < 10 || s.rr > 24);
    $('mFiO2').textContent = s.fio2 + '%';

    // ABG table
    const rows = [
      ['pH', r2(m.ph), '7.35–7.45', flag(m.ph, 7.35, 7.45)],
      ['PaCO₂', r0(m.paco2), '35–45', flag(m.paco2, 35, 45)],
      ['HCO₃⁻', r0(m.hco3), '22–26', flag(r0(m.hco3), 22, 26)],
      ['PaO₂', r0(m.pao2), '80–100', (m.pao2 > 100 && s.fio2 > 21) ? '<span class="flag ok">On O₂</span>' : flag(m.pao2, 80, 100)],
      ['SaO₂', r0(m.spo2) + '%', '95–100', flag(m.spo2, 95, 100.5)]];
    $('abgBody').innerHTML = rows.map(([a2, b, c2, dd]) =>
      `<tr><td>${a2}</td><td class="val">${b}</td><td class="rng">${c2}</td><td class="flagcell">${dd}</td></tr>`).join('');
    $('abgWhy').innerHTML = explain(m);
    drawCurve(m);
    if (!running) draw();   // keep a static frame correct when paused
  }

  /* ---------- staged controls + predict ---------- */
  function markCustom() {
    $('simPreset').value = 'custom';
    $('clientName').textContent = 'Your settings';
    $('clientText').textContent = 'Predict the change below, then press Apply to the client.';
  }
  function stage2(key, val) {
    if (!pending) { committed = Object.assign({}, s); pending = true; }
    s[key] = val; markCustom();
    $('rrOut').textContent = $('rr').value + ' /min';
    $('vtOut').textContent = $('vt').value + ' mL';
    $('membraneOut').textContent = M.MEMBRANE_NAME[$('membrane').value];
    $('shuntOut').textContent = $('shunt').value + '%';
    $('altitudeOut').textContent = M.ALT[$('altitude').value][1];
    $('predict').hidden = false; $('predictAsk').hidden = false;
    $('predictResult').textContent = '';
  }
  function dir(a, b, tol) { return b - a > tol ? '↑' : a - b > tol ? '↓' : '↔'; }
  function apply() {
    const before = committed ? M.solve(committed) : null;
    render();
    if (before) {
      const after = M.solve(s);
      const actual = { co2: dir(before.paco2, after.paco2, 1), o2: dir(before.pao2, after.pao2, 2), ph: dir(before.ph, after.ph, 0.01) };
      const names = { co2: 'PaCO₂', o2: 'PaO₂', ph: 'pH' };
      let right = 0, guessed = 0;
      const parts = Object.keys(actual).map(k => {
        const sel = document.querySelector(`.seg[data-k="${k}"] [aria-pressed="true"]`);
        if (sel) { guessed++; if (sel.dataset.v === actual[k]) right++; }
        return `${names[k]} ${actual[k]}`;
      });
      $('predictResult').innerHTML = (guessed ? `<b>${right} of ${guessed} correct.</b> ` : '') + 'Actual change: ' + parts.join(' · ');
      $('predictAsk').hidden = true;
      document.querySelectorAll('.seg button').forEach(x => x.setAttribute('aria-pressed', 'false'));
    }
    pending = false; committed = null;
  }
  function loadPreset(key) {
    const p = PRESETS[key]; if (!p) return;
    committed = Object.assign({}, s); pending = true;
    s = { rr: p.rr, vt: p.vt, fio2: p.fio2, membrane: p.membrane, shunt: p.shunt, altitude: p.altitude };
    $('clientName').textContent = p.name; $('clientText').textContent = p.text;
    apply(); $('predictResult').textContent = ''; $('predict').hidden = true;
  }

  /* ---------- wiring ---------- */
  function init() {
    if (built) return; built = true;
    buildLoop();
    buildExchange();
    buildCurve();

    [['rr'], ['vt'], ['membrane'], ['shunt'], ['altitude'], ['fio2']].forEach(([k]) =>
      $(k).addEventListener('input', e => stage2(k, +e.target.value)));
    $('simPreset').addEventListener('change', e => { if (e.target.value !== 'custom') loadPreset(e.target.value); });
    document.querySelectorAll('.seg').forEach(g => g.querySelectorAll('button').forEach(b =>
      b.addEventListener('click', () => g.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)))));
    $('simApply').addEventListener('click', apply);
    $('simReset').addEventListener('click', () => {
      s = Object.assign({}, PRESETS.rest); $('simPreset').value = 'rest';
      $('clientName').textContent = PRESETS.rest.name; $('clientText').textContent = PRESETS.rest.text;
      pending = false; committed = null;
      document.querySelectorAll('.seg button').forEach(x => x.setAttribute('aria-pressed', 'false'));
      $('predictResult').textContent = ''; $('predict').hidden = true; $('more').open = false; render();
    });

    running = !matchMedia('(prefers-reduced-motion: reduce)').matches;
    $('simPlay').addEventListener('click', () => { running = !running; playback(); });
    $('next').addEventListener('click', () => { stage = (stage + 1) % 8; guide(); });
    $('back').addEventListener('click', () => { stage = (stage + 7) % 8; guide(); });
    $('zoom').addEventListener('click', () => setView(stage === 1 ? 'lungs' : 'tissues', true));
    const vbtns = VIEWS.map(v => $('vt-' + v));
    vbtns.forEach((b, i) => {
      b.addEventListener('click', () => setView(b.dataset.view));
      b.addEventListener('keydown', e => {
        if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
        e.preventDefault();
        setView(VIEWS[(i + (e.key === 'ArrowRight' ? 1 : 3)) % 4], true);
      });
    });

    $('clientName').textContent = PRESETS.rest.name; $('clientText').textContent = PRESETS.rest.text;
    render(); guide(); playback(); setView('flow');
    document.addEventListener('sim:load', e => loadExternal(e.detail));
  }
  function loadExternal(x) {
    s = Object.assign({ rr: 12, vt: 500, fio2: 21, membrane: 0, shunt: 0, altitude: 0 }, x);
    $('simPreset').value = 'custom';
    $('clientName').textContent = x.name || 'Case'; $('clientText').textContent = x.text || 'Loaded from the case.';
    pending = false; committed = null; $('predict').hidden = true; render();
  }
  function show() { if (!built) init(); }
  function text() {
    return 'ABG PaO₂ PaCO₂ PvO₂ PvCO₂ SpO₂ SaO₂ FiO₂ HCO₃⁻ mmHg RR VT V̇/Q̇ VBG '
      + Object.values(PRESETS).map(p => p.text).join(' ');
  }
  return { init, show, text, load: loadExternal, view: name => { if (!built) init(); setView(name); } };
})();
