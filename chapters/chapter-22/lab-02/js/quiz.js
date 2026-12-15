/* =====================================================================
   Tab 4, quiz: 10 NCLEX-style questions. 2 generated questions
   (classify an ABG; net diffusion direction from two partial pressures)
   and 8 drawn from the bank (js/quiz-bank.js) by topic.
   ===================================================================== */
window.Quiz = (function () {
  const BANK = window.GAS_QUIZ;
  const M = window.GasModel;
  const PLAN = { diffusion: 2, transport: 2, acidbase: 3, nursing: 1 };
  const TOPIC = { diffusion: 'Diffusion and partial pressures', transport: 'Gas transport in blood', acidbase: 'Acid–base and the ABG', nursing: 'The nurse’s role' };
  const $ = id => document.getElementById(id);
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const rnd = (a, b, step) => a + step * Math.floor(Math.random() * ((b - a) / step + 1));
  let Q = [], idx = 0, results = [];

  function single(topic, q, correct, wrong, why) {
    const opts = shuffle([correct, ...wrong]);
    return { topic, type: 'single', q, options: opts, answer: opts.indexOf(correct), why };
  }

  // Generated: classify a respiratory acid–base ABG
  function genABG() {
    const kind = shuffle(['resp-acid', 'resp-alk', 'normal', 'chronic'])[0];
    let ph, co2, hco3, label, why;
    if (kind === 'resp-acid') {
      co2 = rnd(50, 66, 2); hco3 = rnd(24, 26, 1); ph = (6.1 + Math.log10(hco3 / (0.03 * co2)));
      label = 'Respiratory acidosis, uncompensated';
      why = `The pH ${ph.toFixed(2)} is low (acidosis). The PaCO₂ ${co2} is high, which is acidic and matches the pH, so the cause is respiratory. The HCO₃⁻ ${hco3} is still normal, so there is no compensation yet.`;
    } else if (kind === 'resp-alk') {
      co2 = rnd(26, 32, 1); hco3 = rnd(22, 24, 1); ph = (6.1 + Math.log10(hco3 / (0.03 * co2)));
      label = 'Respiratory alkalosis, uncompensated';
      why = `The pH ${ph.toFixed(2)} is high (alkalosis). The PaCO₂ ${co2} is low, which is alkaline and matches the pH, so the cause is respiratory (fast breathing blows off CO₂). The HCO₃⁻ ${hco3} is normal, so there is no compensation yet.`;
    } else if (kind === 'chronic') {
      co2 = rnd(56, 66, 2); hco3 = rnd(31, 36, 1); ph = (6.1 + Math.log10(hco3 / (0.03 * co2)));
      label = 'Compensated respiratory acidosis (chronic CO₂ retention)';
      why = `The pH ${ph.toFixed(2)} is near normal with a high PaCO₂ ${co2} and a high HCO₃⁻ ${hco3}. The kidneys have retained bicarbonate over time to buffer a chronic respiratory acidosis, as in COPD.`;
    } else {
      co2 = rnd(38, 42, 1); hco3 = rnd(23, 25, 1); ph = (6.1 + Math.log10(hco3 / (0.03 * co2)));
      label = 'Normal acid–base status';
      why = `The pH ${ph.toFixed(2)}, PaCO₂ ${co2} and HCO₃⁻ ${hco3} are all within their normal ranges.`;
    }
    const all = ['Respiratory acidosis, uncompensated', 'Respiratory alkalosis, uncompensated', 'Compensated respiratory acidosis (chronic CO₂ retention)', 'Normal acid–base status', 'Metabolic acidosis'];
    const wrong = shuffle(all.filter(x => x !== label)).slice(0, 3);
    return single('acidbase',
      `The nurse reviews an arterial blood gas: pH ${ph.toFixed(2)}, PaCO₂ ${co2} mmHg, HCO₃⁻ ${hco3} mmol/L. How is this best classified?`,
      label, wrong, why);
  }

  // Generated: which way does a gas diffuse, given two partial pressures
  function genGradient() {
    const gas = shuffle(['O₂', 'CO₂'])[0];
    const site = shuffle(['lung', 'tissue'])[0];
    // pick two plausible partial pressures with a clear gradient
    let pA, pBlood, intoBlood, place, from, to;
    if (gas === 'O₂') {
      if (site === 'lung') { pA = rnd(100, 110, 2); pBlood = rnd(38, 46, 2); intoBlood = true; place = 'the lung'; from = 'alveolus'; to = 'blood'; }
      else { pA = rnd(96, 104, 2); pBlood = rnd(36, 44, 2); intoBlood = false; place = 'the tissues'; from = 'blood'; to = 'tissue cells'; }
    } else {
      if (site === 'lung') { pA = rnd(38, 42, 1); pBlood = rnd(44, 50, 2); intoBlood = false; place = 'the lung'; from = 'blood'; to = 'alveolus'; }
      else { pA = rnd(44, 50, 2); pBlood = rnd(38, 42, 1); intoBlood = true; place = 'the tissues'; from = 'tissue cells'; to = 'blood'; }
    }
    const high = Math.max(pA, pBlood), low = Math.min(pA, pBlood);
    const correct = `${gas} diffuses from the ${from} into the ${to}`;
    const wrong = [
      `${gas} diffuses from the ${to} into the ${from}`,
      `${gas} does not move, because gases cannot cross the membrane`,
      `${gas} is actively pumped using energy`];
    const compartmentA = site === 'lung' ? 'alveolar air' : 'the arterial blood arriving';
    const compartmentB = site === 'lung' ? 'the blood arriving at the lung' : 'the tissue';
    return single('diffusion',
      `At ${place}, the P${gas === 'O₂' ? 'O₂' : 'CO₂'} of ${compartmentA} is ${pA} mmHg and the P${gas === 'O₂' ? 'O₂' : 'CO₂'} of ${compartmentB} is ${pBlood} mmHg. Which way does ${gas} diffuse?`,
      correct, wrong,
      `Gases diffuse passively from a higher to a lower partial pressure. Here the ${gas} pressure is higher at ${high} mmHg and lower at ${low} mmHg, so ${gas} moves from the ${from} into the ${to}.`);
  }

  function shuffleOptions(q) {
    const order = shuffle(q.options.map((_, i) => i));
    const ans = q.type === 'sata' ? q.answer.map(a => order.indexOf(a)) : order.indexOf(q.answer);
    return Object.assign({}, q, { options: order.map(i => q.options[i]), answer: ans });
  }

  function newQuiz() {
    const bank = [];
    Object.keys(PLAN).forEach(tp => shuffle(BANK.filter(q => q.topic === tp)).slice(0, PLAN[tp]).forEach(q => bank.push(shuffleOptions(q))));
    Q = shuffle([genABG(), genGradient(), ...bank]);
    idx = 0; results = [];
    $('quizEnd').hidden = true; $('quizCard').hidden = false;
    render();
  }

  function render() {
    const q = Q[idx];
    $('qProg').textContent = `Question ${idx + 1} of ${Q.length}`;
    $('qBar').style.width = `${(idx / Q.length) * 100}%`;
    $('qTopic').textContent = TOPIC[q.topic];
    $('qText').textContent = q.q;
    $('qHint').textContent = q.type === 'sata' ? 'Select all that apply.' : '';
    const inp = q.type === 'sata' ? 'checkbox' : 'radio';
    $('qOpts').innerHTML = q.options.map((o, i) => `<label class="opt"><input type="${inp}" name="qopt" value="${i}"><span>${o}</span></label>`).join('');
    $('qFb').className = 'qfb'; $('qFb').innerHTML = '';
    $('qCheck').hidden = false; $('qNext').hidden = true; $('qCheck').disabled = true;
    $('qOpts').onchange = () => { $('qCheck').disabled = !$('qOpts').querySelector('input:checked'); };
  }

  function check() {
    const q = Q[idx];
    const chosen = [...$('qOpts').querySelectorAll('input:checked')].map(i => +i.value);
    if (!chosen.length) return;
    const correct = q.type === 'sata' ? q.answer.slice().sort() : [q.answer];
    const ok = chosen.length === correct.length && chosen.slice().sort().every((v, i) => v === correct[i]);
    results.push({ q, ok });
    $('qOpts').querySelectorAll('label').forEach((l, i) => {
      l.querySelector('input').disabled = true;
      if (correct.includes(i)) l.classList.add('right'); else if (chosen.includes(i)) l.classList.add('wrong');
    });
    $('qFb').className = 'qfb show ' + (ok ? 'ok' : 'bad');
    $('qFb').innerHTML = `<b>${ok ? '✓ Correct.' : (q.type === 'sata' ? '✗ Not quite. The correct options are highlighted.' : '✗ Not quite. The correct answer is highlighted.')}</b> ${q.why}`;
    $('qCheck').hidden = true; $('qNext').hidden = false;
    $('qNext').textContent = idx === Q.length - 1 ? 'See results →' : 'Next question →';
    $('qNext').focus();
  }

  function next() {
    if (idx < Q.length - 1) { idx++; render(); window.scrollTo({ top: $('tab-quiz').offsetTop - 10, behavior: 'smooth' }); }
    else finish();
  }

  function finish() {
    $('qBar').style.width = '100%';
    $('quizCard').hidden = true; $('quizEnd').hidden = false;
    const score = results.filter(r => r.ok).length;
    $('qScore').textContent = `${score} / ${results.length}`;
    $('qMsg').textContent = score === results.length ? 'Excellent: every question correct.'
      : score >= 8 ? 'Well done. Review the questions you missed below.'
      : score >= 6 ? 'Good effort. Review the questions you missed, then try the simulator again.'
      : 'Keep practising. Work through the Gas exchange basics tab and compare the clients in the simulator.';
    const by = {};
    results.forEach(r => { const t = r.q.topic; by[t] = by[t] || [0, 0]; by[t][1]++; if (r.ok) by[t][0]++; });
    $('qTopics').innerHTML = Object.keys(TOPIC).map(t => by[t] ? `<div class="tchip"><span>${TOPIC[t]}</span><b>${by[t][0]}/${by[t][1]}</b></div>` : '').join('');
    $('qReview').innerHTML = results.filter(r => !r.ok).map(r => {
      const q = r.q, corr = q.type === 'sata' ? q.answer.slice().sort((a, b) => a - b).map(i => q.options[i]).join('; ') : q.options[q.answer];
      return `<li><p class="rq">${q.q}</p><p><b>Answer:</b> ${corr}</p><p class="muted">${q.why}</p></li>`;
    }).join('') || '<li>Nothing to review.</li>';
  }

  function init() {
    $('qCheck').onclick = check;
    $('qNext').onclick = next;
    $('qRestart').onclick = newQuiz;
    newQuiz();
  }
  const sample = () => { const a = []; for (let i = 0; i < 4; i++) a.push(genABG(), genGradient()); return a; };
  return { init, bankText: () => BANK.concat(sample()).map(q => [q.q, ...q.options, q.why].join(' ')).join(' ') };
})();
