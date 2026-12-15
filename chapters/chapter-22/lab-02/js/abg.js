/* =====================================================================
   Tab 3: Reading an ABG. A set of client cases. The four interpretation
   steps (pH, PaCO2, HCO3, oxygenation) are generated from the values so
   the feedback is always consistent; the scenario and the nursing step
   are authored per case. A tic-tac-toe grid fills as each value is read.
   ===================================================================== */
window.ABG = (function () {
  const $ = id => document.getElementById(id);
  const M = window.GasModel;

  // simLoad: settings that roughly reproduce the case in the simulator
  const CASES = [
    {
      initials: 'JS', title: 'Day 1 after abdominal surgery, drowsy on a hydromorphone PCA',
      scenario: 'The nurse finds the client difficult to rouse. Breathing is slow and shallow.',
      vitals: ['RR 8', 'SpO₂ 89% on room air', 'HR 64', 'BP 108/66', 'Sedation scale 3'],
      abg: { ph: 7.26, paco2: 60, hco3: 26, pao2: 58, sao2: 89 },
      simLoad: { rr: 7, vt: 350, fio2: 21, name: 'J.S., 34', text: 'Opioid-induced respiratory depression after surgery.' },
      nursing: {
        q: 'What is the nurse’s first priority?',
        options: [
          { t: 'Apply oxygen and recheck the gas in one hour', ok: false },
          { t: 'Stop the opioid, stimulate the client, support breathing and call for help (naloxone per order)', ok: true },
          { t: 'Encourage the client to use the incentive spirometer', ok: false }
        ],
        right: 'The problem is not enough ventilation from opioid-induced respiratory depression. Oxygen alone does not fix the rising CO₂: the client needs the opioid stopped, stimulation, airway and breathing support, and naloxone per order.',
        wrong: 'Oxygen or coaching does not treat the cause. The CO₂ is rising because the opioid has slowed ventilation; the client needs the opioid stopped and breathing supported now.'
      }
    },
    {
      initials: 'MK', title: 'Known COPD, more short of breath for three days with a chest infection',
      scenario: 'The client with long-standing COPD is working hard to breathe and using the neck muscles. This gas is on 2 L/min by nasal cannula.',
      vitals: ['RR 26', 'SpO₂ 90% on 2 L/min', 'HR 96', 'Temp 37.9 °C', 'Alert'],
      abg: { ph: 7.34, paco2: 62, hco3: 32, pao2: 61, sao2: 90 },
      simLoad: { rr: 20, vt: 420, fio2: 28, name: 'M.K., 68', text: 'COPD exacerbation with chronic CO₂ retention.' },
      nursing: {
        q: 'The SpO₂ is 90%. What is the safest nursing response?',
        options: [
          { t: 'Leave oxygen as it is; a target of 88–92% is appropriate for this client', ok: true },
          { t: 'Increase oxygen to reach an SpO₂ of 100%', ok: false },
          { t: 'Remove the oxygen because the PaCO₂ is high', ok: false }
        ],
        right: 'In COPD with chronic CO₂ retention the usual SpO₂ target is 88–92%. The high HCO₃⁻ shows the kidneys have compensated over time, so the near-normal pH is expected. Pushing the SpO₂ to 100% risks worsening the CO₂; removing oxygen risks dangerous hypoxemia.',
        wrong: 'An SpO₂ of 90% is within the 88–92% target for a client with chronic CO₂ retention. Aiming for 100% can worsen CO₂ retention, and removing oxygen risks hypoxemia. The safest action is to keep the oxygen where it is and reassess.'
      }
    },
    {
      initials: 'AR', title: 'Sudden shortness of breath and chest pain after a long flight',
      scenario: 'The client is anxious and breathing fast. A pulmonary embolism is suspected. This gas is on room air.',
      vitals: ['RR 30', 'SpO₂ 92% on room air', 'HR 112', 'BP 128/78', 'Anxious'],
      abg: { ph: 7.50, paco2: 29, hco3: 22, pao2: 72, sao2: 92 },
      simLoad: { rr: 30, vt: 600, fio2: 21, name: 'A.R., 41', text: 'Fast breathing with hypoxemia — a possible pulmonary embolism.' },
      nursing: {
        q: 'Why is the PaO₂ low even though the client is breathing so fast?',
        options: [
          { t: 'The fast breathing has blown off oxygen along with carbon dioxide', ok: false },
          { t: 'Blood is passing lung areas that are not being perfused or exchanging gas, so oxygenation stays low', ok: true },
          { t: 'The ABG machine is wrong; fast breathing always raises PaO₂', ok: false }
        ],
        right: 'Fast breathing lowers CO₂ (causing the alkalosis), but it cannot fix oxygenation when blood is bypassing proper gas exchange (a ventilation–perfusion mismatch, as in a pulmonary embolism). That is why PaO₂ stays low despite the high respiratory rate.',
        wrong: 'Breathing does not “blow off” oxygen. The CO₂ is low from fast breathing, but the low PaO₂ comes from a ventilation–perfusion mismatch — blood passing lung that is not exchanging gas — which hyperventilation cannot correct.'
      }
    }
  ];

  let ci = 0;

  function pick(v, lo, hi) { return v < lo ? 'lo' : v > hi ? 'hi' : 'ok'; }

  // Build the four generated steps for a case
  function steps(a) {
    const phK = a.ph < 7.35 ? 'acid' : a.ph > 7.45 ? 'alk' : 'norm';
    const coK = pick(a.paco2, 35, 45);     // hi = acidic
    const hcK = pick(a.hco3, 22, 26);      // hi = basic
    const o2K = a.pao2 < 80 ? 'lo' : 'ok';
    const cls = M.classify(a.ph, a.paco2, a.hco3);

    const step1 = {
      label: 'Step 1', q: 'Look at the pH. Is the blood acidic or alkaline?',
      options: [
        { t: 'Acidosis (below 7.35)', ok: phK === 'acid' },
        { t: 'Normal (7.35–7.45)', ok: phK === 'norm' },
        { t: 'Alkalosis (above 7.45)', ok: phK === 'alk' }
      ],
      right: `pH ${a.ph.toFixed(2)} is ${phK === 'acid' ? 'below 7.35, so the blood is acidic' : phK === 'alk' ? 'above 7.45, so the blood is alkaline' : 'within 7.35–7.45'}.`,
      wrong: `Compare ${a.ph.toFixed(2)} with the normal range 7.35–7.45.`,
      cell: ['ph', phK === 'acid' ? 0 : phK === 'norm' ? 1 : 2, a.ph.toFixed(2)]
    };
    const step2 = {
      label: 'Step 2', q: 'Look at the PaCO₂, the respiratory (lung) value. Which way is it?',
      options: [
        { t: 'High — above 45 (adds acid)', ok: coK === 'hi' },
        { t: 'Normal — 35 to 45', ok: coK === 'ok' },
        { t: 'Low — below 35 (removes acid)', ok: coK === 'lo' }
      ],
      right: `PaCO₂ ${a.paco2} is ${coK === 'hi' ? 'above 45. High CO₂ is acidic' : coK === 'lo' ? 'below 35. Low CO₂ is alkaline' : 'in the normal range'}${coK !== 'ok' && ((coK === 'hi') === (phK === 'acid')) ? ', the same side as the pH, so the lungs are the cause (respiratory)' : ''}.`,
      wrong: `CO₂ above 45 is acidic, below 35 is alkaline. This PaCO₂ is ${a.paco2}.`,
      cell: ['co2', coK === 'hi' ? 0 : coK === 'ok' ? 1 : 2, String(a.paco2)]
    };
    const step3 = {
      label: 'Step 3', q: 'Look at the HCO₃⁻, the metabolic (kidney) value. Which way is it?',
      options: [
        { t: 'High — above 26 (adds base)', ok: hcK === 'hi' },
        { t: 'Normal — 22 to 26', ok: hcK === 'ok' },
        { t: 'Low — below 22 (removes base)', ok: hcK === 'lo' }
      ],
      right: `HCO₃⁻ ${a.hco3} is ${hcK === 'ok' ? 'still normal, so the kidneys have not compensated yet (that takes days)' : hcK === 'hi' ? 'high. The kidneys have retained bicarbonate to buffer a long-standing acidosis (compensation)' : 'low'}.`,
      wrong: `Bicarbonate above 26 is basic, below 22 is acidic. This HCO₃⁻ is ${a.hco3}.`,
      cell: ['hco3', hcK === 'hi' ? 2 : hcK === 'ok' ? 1 : 0, String(a.hco3)]
    };
    const step4 = {
      label: 'Step 4', q: 'Look at oxygenation. What does the PaO₂ tell you?',
      options: [
        { t: 'Hypoxemia — PaO₂ is below 80', ok: o2K === 'lo' },
        { t: 'Oxygenation is adequate — PaO₂ 80 or above', ok: o2K === 'ok' }
      ],
      right: `PaO₂ ${a.pao2} is ${o2K === 'lo' ? 'below 80, which is hypoxemia and must be treated regardless of the acid–base picture' : 'in or near the normal range'}.`,
      wrong: `A PaO₂ below 80 mmHg is hypoxemia. This PaO₂ is ${a.pao2}.`
    };
    return { list: [step1, step2, step3, step4], cls, phK, coK, hcK };
  }

  function conclusion(cls) {
    const name = { 'respiratory acidosis': 'Respiratory acidosis', 'respiratory alkalosis': 'Respiratory alkalosis',
      'metabolic acidosis': 'Metabolic acidosis', 'metabolic alkalosis': 'Metabolic alkalosis',
      'compensated / mixed': 'A compensated or mixed picture', 'normal': 'Normal values' }[cls.primary] || cls.primary;
    const comp = cls.comp === 'uncompensated' ? ', uncompensated' : cls.comp === 'partial' ? ', partly compensated' : cls.comp === 'full' ? ', fully compensated' : '';
    return name + comp + '.';
  }

  function render() {
    const c = CASES[ci];
    const built = steps(c.abg);
    $('abgCaseNum').textContent = `Case ${ci + 1} of ${CASES.length}`;
    $('abgInitials').textContent = c.initials;
    $('abgTitle').textContent = c.title;
    $('abgScenario').textContent = c.scenario;
    $('abgVitals').innerHTML = c.vitals.map(v => `<span class="chip">${v}</span>`).join('');
    const a = c.abg;
    $('abgValues').innerHTML =
      `<tr><th>pH</th><th>PaCO₂</th><th>HCO₃⁻</th><th>PaO₂</th><th>SaO₂</th></tr>` +
      `<tr><td>${a.ph.toFixed(2)}</td><td>${a.paco2}</td><td>${a.hco3}</td><td>${a.pao2}</td><td>${a.sao2}%</td></tr>`;

    // reset grid
    ['ph-0', 'ph-1', 'ph-2', 'co2-0', 'co2-1', 'co2-2', 'hco3-0', 'hco3-1', 'hco3-2'].forEach(k => {
      const el = $('ttt-' + k); el.textContent = ''; el.classList.remove('pin');
    });
    $('abgConclusion').hidden = true;

    const steps_ = built.list.concat([Object.assign({ label: 'Nursing', nursing: true }, c.nursing)]);
    $('abgSteps').innerHTML = steps_.map((st, i) =>
      `<div class="qstep" data-i="${i}"${i ? ' hidden' : ''}>
        <h4><span>${st.label}</span>${st.q}</h4>
        <div class="opts">${st.options.map((o, j) => `<button type="button" data-j="${j}">${o.t}</button>`).join('')}</div>
        <p class="stepfb" aria-live="polite"></p>
      </div>`).join('');

    const prog = n => {
      $('abgProg').innerHTML = steps_.map((st, i) => `<span class="${i < n ? 'done' : i === n ? 'now' : ''}" title="${st.label}"></span>`).join('')
        + `<b>${n < steps_.length ? (steps_[n].nursing ? 'Last step: the nursing priority' : `Step ${n + 1} of ${steps_.length}`) : 'All steps done'}</b>`;
    };
    prog(0);
    $('abgSteps').querySelectorAll('.qstep').forEach((div, i) => {
      const st = steps_[i];
      div.querySelectorAll('.opts button').forEach((btn, j) => btn.addEventListener('click', () => {
        if (div.classList.contains('done')) return;
        const opt = st.options[j];
        btn.classList.add(opt.ok ? 'right' : 'wrong');
        div.querySelector('.stepfb').textContent = opt.ok ? st.right : st.wrong;
        if (opt.ok) {
          div.querySelectorAll('.opts button').forEach(b => b.disabled = true);
          div.classList.add('done');
          prog(i + 1);
          const next = $('abgSteps').querySelector(`.qstep[data-i="${i + 1}"]`);
          if (next) { next.hidden = false; next.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); }
          if (st.cell) { const [r, col, txt] = st.cell; const cell = $(`ttt-${r}-${col}`); cell.textContent = txt; cell.classList.add('pin'); }
          if (st.nursing) { $('abgConclusion').hidden = false; $('abgConclusionText').textContent = conclusion(built.cls); }
        }
      }));
    });
  }

  function init() {
    $('abgNext').addEventListener('click', () => { ci = (ci + 1) % CASES.length; render(); window.scrollTo({ top: $('tab-abg').offsetTop - 10, behavior: 'smooth' }); });
    $('abgSim').addEventListener('click', () => {
      const c = CASES[ci];
      document.querySelector('[data-tab="simulator"]').click();
      document.dispatchEvent(new CustomEvent('sim:load', { detail: c.simLoad }));
    });
    render();
  }
  function text() { return CASES.map(c => c.title + ' ' + c.scenario + ' ' + c.vitals.join(' ') + ' ' + c.nursing.options.map(o => o.t).join(' ')).join(' ') + ' ABG PaO₂ PaCO₂ HCO₃⁻ SaO₂ SpO₂ COPD PCA V̇/Q̇'; }

  return { init, text };
})();
