/* =====================================================================
   Tab 3, quiz: 10 NCLEX-style questions. 2 generated calculation questions
   (a lung capacity; FEV1/FVC and the pattern it suggests) and 8 drawn from
   the bank (js/quiz-bank.js) by topic.
   ===================================================================== */
window.Quiz = (function () {
  const BANK = window.SPIRO_QUIZ;
  const PLAN = { volumes: 2, indices: 2, disorders: 3, nursing: 1 };
  const TOPIC = { volumes: 'Lung volumes and capacities', indices: 'Spirometry measures', disorders: 'Obstructive and restrictive disease', nursing: 'The nurse’s role' };
  const $ = id => document.getElementById(id);
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const rnd = (a, b, step) => a + step * Math.floor(Math.random() * ((b - a) / step + 1));
  let Q = [], idx = 0, results = [];

  function single(topic, q, correct, wrong, why) {
    const opts = shuffle([correct, ...wrong]);
    return { topic, type: 'single', q, options: opts, answer: opts.indexOf(correct), why };
  }

  // A capacity from four volumes (mL)
  function genCapacity() {
    const v = { TV: rnd(400, 600, 50), IRV: rnd(1800, 3200, 100), ERV: rnd(700, 1300, 100), RV: rnd(1000, 1600, 100) };
    const cap = {
      VC: { name: 'vital capacity (VC)', parts: ['IRV', 'TV', 'ERV'] }, IC: { name: 'inspiratory capacity (IC)', parts: ['TV', 'IRV'] },
      FRC: { name: 'functional residual capacity (FRC)', parts: ['ERV', 'RV'] }, TLC: { name: 'total lung capacity (TLC)', parts: ['IRV', 'TV', 'ERV', 'RV'] }
    };
    const key = shuffle(Object.keys(cap))[0], sum = parts => parts.reduce((s, k) => s + v[k], 0);
    const correct = sum(cap[key].parts);
    const wrongVals = [...new Set(Object.keys(cap).filter(k => k !== key).map(k => sum(cap[k].parts)).concat([v.TV + v.ERV, v.IRV + v.ERV, v.TV + v.RV]))]
      .filter(x => x !== correct);
    const wrong = shuffle(wrongVals).slice(0, 3);
    return single('volumes',
      `The nurse reviews a client’s lung function report: tidal volume (TV) ${v.TV} mL, inspiratory reserve volume (IRV) ${v.IRV} mL, expiratory reserve volume (ERV) ${v.ERV} mL and residual volume (RV) ${v.RV} mL. What is the client’s ${cap[key].name}?`,
      correct + ' mL', wrong.map(x => x + ' mL'),
      `${key} = ${cap[key].parts.join(' + ')} = ${cap[key].parts.map(k => v[k]).join(' + ')} = ${correct} mL. Capacities are sums of volumes: IC = TV + IRV, FRC = ERV + RV, VC = IRV + TV + ERV and TLC = VC + RV.`);
  }

  // FEV1/FVC and pattern
  function genRatio() {
    const kind = shuffle(['obstructive', 'restrictive', 'normal'])[0];
    let fvc, fev1, fvcPct, lln = (rnd(68, 74, 1) / 100);
    if (kind === 'obstructive') { fvc = rnd(300, 420, 5) / 100; fev1 = +(fvc * rnd(45, 62, 1) / 100).toFixed(2); fvcPct = rnd(85, 98, 1); }
    else if (kind === 'restrictive') { fvc = rnd(190, 260, 5) / 100; fev1 = +(fvc * rnd(82, 90, 1) / 100).toFixed(2); fvcPct = rnd(52, 66, 1); }
    else { fvc = rnd(350, 480, 5) / 100; fev1 = +(fvc * rnd(78, 85, 1) / 100).toFixed(2); fvcPct = rnd(90, 104, 1); }
    const r = fev1 / fvc, rs = r.toFixed(2), inv = (fvc / fev1).toFixed(2);
    const lowFvc = fvcPct < 80;
    const P = { obstructive: 'an obstructive pattern', restrictive: 'a possible restrictive pattern', normal: 'normal spirometry' };
    const others = Object.keys(P).filter(k => k !== kind);
    const why = {
      obstructive: `FEV₁/FVC = ${fev1} ÷ ${fvc.toFixed(2)} = ${rs}, below the LLN of ${lln.toFixed(2)}, while FVC is near normal: air leaves the lungs too slowly, an obstructive pattern (as in asthma or COPD).`,
      restrictive: `FEV₁/FVC = ${fev1} ÷ ${fvc.toFixed(2)} = ${rs}, which is normal or high, but FVC is only ${fvcPct}% of predicted (below the LLN): the lungs hold less air. This suggests restriction, which must be confirmed by measuring total lung capacity.`,
      normal: `FEV₁/FVC = ${fev1} ÷ ${fvc.toFixed(2)} = ${rs}, above the LLN of ${lln.toFixed(2)}, and FVC is ${fvcPct}% of predicted (within normal limits), so spirometry is normal.`
    }[kind];
    return single('indices',
      `The nurse reviews a client’s spirometry: FEV₁ ${fev1.toFixed(2)} L and FVC ${fvc.toFixed(2)} L (${fvcPct}% of predicted${lowFvc ? ', below the lower limit of normal' : ', within normal limits'}). The lower limit of normal (LLN) for this client’s FEV₁/FVC ratio is ${lln.toFixed(2)}. Which interpretation is correct?`,
      `FEV₁/FVC is ${rs}: ${P[kind]}`,
      [`FEV₁/FVC is ${rs}: ${P[others[0]]}`, `FEV₁/FVC is ${rs}: ${P[others[1]]}`, `FEV₁/FVC is ${inv}: ${P[kind === 'obstructive' ? 'restrictive' : 'obstructive']}`],
      why);
  }

  function shuffleOptions(q) {
    const order = shuffle(q.options.map((_, i) => i));
    const ans = q.type === 'sata' ? q.answer.map(a => order.indexOf(a)) : order.indexOf(q.answer);
    return Object.assign({}, q, { options: order.map(i => q.options[i]), answer: ans });
  }

  function newQuiz() {
    const bank = [];
    Object.keys(PLAN).forEach(tp => shuffle(BANK.filter(q => q.topic === tp)).slice(0, PLAN[tp]).forEach(q => bank.push(shuffleOptions(q))));
    Q = shuffle([genCapacity(), genRatio(), ...bank]);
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
      : 'Keep practising. Work through the Spirometry basics tab and compare a healthy, an obstructive and a restrictive client in the simulator.';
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
  const sample = () => { const a = []; for (let i = 0; i < 4; i++) { a.push(genCapacity(), genRatio()); } return a; };
  return { init, bankText: () => BANK.concat(sample()).map(q => [q.q, ...q.options, q.why].join(' ')).join(' ') };
})();
