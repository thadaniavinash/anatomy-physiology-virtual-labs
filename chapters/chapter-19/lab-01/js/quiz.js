/* =====================================================================
   Tab 4, quiz: 10 NCLEX-style questions, focused on rhythm identification.
   5 generated "which rhythm is this?" strips + 2 identification, 2 strip
   features and 1 nursing response question from the bank (js/quiz-bank.js).
   ===================================================================== */
window.Quiz = (function () {
  const INFO = window.RHYTHM_INFO, BANK = window.ECG_QUIZ;
  const PLAN = { generated: 5, identify: 2, features: 2, response: 1 };
  const TOPIC = { identify: 'Rhythm identification', features: 'Strip features', response: 'Nursing response' };
  // rhythms most often confused with each one (distractors for generated questions)
  const CONFUSE = {
    nsr: ['sarr', 'sbrad', 'avb1', 'junct'], sbrad: ['nsr', 'junct', 'avb1', 'avb3'], stach: ['svt', 'nsr', 'aflut', 'afib'],
    sarr: ['nsr', 'pac', 'afib', 'avb2m1'], pac: ['pvc', 'sarr', 'afib', 'nsr'], afib: ['aflut', 'sarr', 'pac', 'vfib'],
    aflut: ['afib', 'svt', 'stach', 'nsr'], svt: ['stach', 'aflut', 'vtach', 'afib'], junct: ['sbrad', 'nsr', 'avb3', 'avb1'],
    pvc: ['pac', 'vtach', 'nsr', 'avb2m2'], vtach: ['svt', 'vfib', 'torsades', 'stach'], torsades: ['vfib', 'vtach', 'aflut', 'svt'],
    vfib: ['asystole', 'torsades', 'vtach', 'afib'], asystole: ['vfib', 'sbrad', 'avb3', 'torsades'],
    avb1: ['nsr', 'avb2m1', 'sbrad', 'junct'], avb2m1: ['avb2m2', 'avb1', 'sarr', 'avb3'], avb2m2: ['avb2m1', 'avb3', 'pac', 'avb1'],
    avb3: ['avb2m2', 'junct', 'sbrad', 'avb2m1'], paced: ['pvc', 'vtach', 'avb3', 'nsr']
  };
  const STEMS = [
    'The nurse reviews the client’s cardiac monitor strip. Which rhythm does the nurse identify?',
    'The nurse prints a strip from the client’s cardiac monitor. The nurse interprets the rhythm as which of the following?',
    'The nurse assesses a client on telemetry and reviews the strip shown. Which rhythm is shown?'
  ];
  const $ = id => document.getElementById(id);
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const label = k => INFO[k].name.charAt(0).toUpperCase() + INFO[k].name.slice(1);
  let Q = [], idx = 0, results = [];

  function generated(key) {
    const c = INFO[key].criteria;
    const opts = shuffle([key, ...shuffle(CONFUSE[key]).slice(0, 3)]);
    return {
      topic: 'identify', type: 'single', strip: key, seed: Math.floor(Math.random() * 1e9),
      q: STEMS[Math.floor(Math.random() * STEMS.length)],
      options: opts.map(label), answer: opts.indexOf(key),
      why: `${INFO[key].look} Rate: ${c.rate}. Rhythm: ${c.rhythm}. P waves: ${c.p}. PR interval: ${c.pr}. QRS: ${c.qrs}.`
    };
  }
  function shuffleOptions(q) {
    const order = shuffle(q.options.map((_, i) => i));
    const ans = q.type === 'sata' ? q.answer.map(a => order.indexOf(a)) : order.indexOf(q.answer);
    return Object.assign({}, q, { options: order.map(i => q.options[i]), answer: ans });
  }

  function newQuiz() {
    const bank = [];
    ['identify', 'features', 'response'].forEach(tp => shuffle(BANK.filter(q => q.topic === tp)).slice(0, PLAN[tp]).forEach(q => bank.push(shuffleOptions(q))));
    const used = new Set(bank.map(q => q.strip).filter(Boolean));
    const gen = shuffle(Object.keys(CONFUSE).filter(k => !used.has(k))).slice(0, PLAN.generated).map(generated);
    Q = shuffle([...gen, ...bank]);
    idx = 0; results = [];
    $('quizEnd').hidden = true; $('quizCard').hidden = false;
    render();
  }

  function drawStrip() {
    const q = Q[idx]; if (!q || !q.strip || $('tab-quiz').hidden) return;
    ECG.drawStrip($('qStrip').querySelector('canvas'), q.strip, { seed: q.seed });
  }

  function render() {
    const q = Q[idx];
    $('qProg').textContent = `Question ${idx + 1} of ${Q.length}`;
    $('qBar').style.width = `${(idx / Q.length) * 100}%`;
    $('qTopic').textContent = TOPIC[q.topic];
    $('qText').textContent = q.q;
    $('qHint').textContent = q.type === 'sata' ? 'Select all that apply.' : '';
    $('qStrip').hidden = !q.strip;
    requestAnimationFrame(drawStrip);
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
    $('qFb').innerHTML = `<b>${ok ? '✓ Correct.' : (q.type === 'sata' ? '✗ Not quite. The correct options are highlighted.' : '✗ Not quite. The correct answer is highlighted.')}</b> ${q.why.replace(/^Rationale:\s*/, '')}`;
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
      : score >= 6 ? 'Good effort. Compare the strips you missed with the Rhythm strips tab.'
      : 'Keep practising. Work through each strip with the five steps, and use the Rhythm strips tab and the simulator.';
    const by = {};
    results.forEach(r => { const t = r.q.topic; by[t] = by[t] || [0, 0]; by[t][1]++; if (r.ok) by[t][0]++; });
    $('qTopics').innerHTML = Object.keys(TOPIC).map(t => by[t] ? `<div class="tchip"><span>${TOPIC[t]}</span><b>${by[t][0]}/${by[t][1]}</b></div>` : '').join('');
    $('qReview').innerHTML = results.filter(r => !r.ok).map(r => {
      const q = r.q, corr = q.type === 'sata' ? q.answer.slice().sort((a, b) => a - b).map(i => q.options[i]).join('; ') : q.options[q.answer];
      return `<li><p class="rq">${q.q}${q.strip ? ` <span class="muted">(strip: ${label(q.strip)})</span>` : ''}</p>
        <p><b>Answer:</b> ${corr}</p><p class="muted">${q.why.replace(/^Rationale:\s*/, '')}</p></li>`;
    }).join('') || '<li>Nothing to review.</li>';
  }

  function init() {
    $('qCheck').onclick = check;
    $('qNext').onclick = next;
    $('qRestart').onclick = newQuiz;
    newQuiz();
  }
  return { init, show: () => requestAnimationFrame(drawStrip), bankText: () => BANK.map(q => [q.q, ...q.options, q.why].join(' ')).join(' ') };
})();
