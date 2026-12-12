/* =====================================================================
   Quiz tab: two sets of 10 NCLEX-style questions, drawn at random.
   Set 1 (blood types and compatibility): 3 slide-reading + 1 red cell and
     1 plasma compatibility question (generated) + 5 from the bank.
   Set 2 (transfusion care and clinical reasoning): 10 from the bank.
   The bank is BT.QUIZ in data.js (each entry has set: 1 or 2).
   ===================================================================== */
window.Quiz = (function () {
  const { AB, NAME, REACT, TYPES, QUIZ, nice, antigens, rbcCompatible, plasmaCompatible } = BT;
  const SETS = {
    1: { name: 'Set 1: Blood types and compatibility',
         plan: { slides: 3, genRbc: 1, genPlasma: 1, types: 2, rbc: 2, plasmaCompat: 1 } },
    2: { name: 'Set 2: Transfusion care and clinical reasoning',
         plan: { antigens: 2, transfusion: 5, plasma: 3 } }
  };
  const TOPIC = {
    slides: 'Slide reading', types: 'Blood types', rbc: 'Red blood cell compatibility',
    plasmaCompat: 'Plasma compatibility', antigens: 'Antibodies & immunology',
    transfusion: 'Blood transfusion', plasma: 'Plasma transfusion'
  };
  const ORDER = { 1: ['slides', 'types', 'rbc', 'plasmaCompat'], 2: ['antigens', 'transfusion', 'plasma'] };
  const GROUPS = ['A', 'B', 'AB', 'O'];
  const $ = id => document.getElementById(id);
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const pick = a => a[Math.floor(Math.random() * a.length)];

  let set = 1, Q = [], idx = 0, results = [];

  function slideQuestion(type) {
    const rx = REACT[type];
    // distractors: types that differ by one reaction first (the most instructive mistakes)
    const diff = t => AB.filter(a => REACT[t][a] !== rx[a]).length;
    const near = shuffle(TYPES.filter(t => t !== type)).sort((a, b) => diff(a) - diff(b)).slice(0, 3);
    const opts = shuffle([type, ...near]);
    const desc = AB.map(a => `${NAME[a]}: ${rx[a] ? 'agglutination' : 'no reaction'}`).join('; ');
    return {
      topic: 'slides', type: 'single', slides: { type, seed: Math.floor(Math.random() * 1e9) },
      q: 'The nurse reviews a client’s slide typing, read after mixing and waiting the full time. Which blood type do these results indicate?',
      options: opts.map(nice), answer: opts.indexOf(type),
      why: `${desc}. Agglutination means the matching antigen is present, so the blood type is ${nice(type)}.`
    };
  }

  const has = t => { const g = antigens(t); return [g.A && 'A', g.B && 'B', g.Rh && 'Rh (D)'].filter(Boolean); };
  const lacks = t => { const g = antigens(t); return [!g.A && 'A', !g.B && 'B', !g.Rh && 'Rh (D)'].filter(Boolean); };
  const list = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1];

  function rbcQuestion(t) {
    const ok = TYPES.filter(d => rbcCompatible(t, d));
    const l = lacks(t);
    return {
      topic: 'rbc', type: 'sata', key: 'rbc:' + t,
      q: `A client with blood type ${nice(t)} needs a red blood cell transfusion. Which donor blood types are compatible? Select all that apply.`,
      options: TYPES.map(nice), answer: ok.map(d => TYPES.indexOf(d)),
      why: `Donor red cells must not carry an antigen the client lacks. ${l.length ? `A client with blood type ${nice(t)} lacks the ${list(l)} antigen${l.length > 1 ? 's' : ''}, so donor cells carrying ${l.length > 1 ? 'any of them' : 'it'} are excluded.` : `A client with blood type AB+ has the A, B and Rh (D) antigens, so no donor antigen is foreign: AB+ is the universal red cell recipient.`} Compatible: ${ok.map(nice).join(', ')}.`
    };
  }

  function plasmaQuestion(g) {
    const ok = GROUPS.filter(d => plasmaCompatible(g, d));
    const h = has(g + '+').filter(x => x !== 'Rh (D)');
    return {
      topic: 'plasmaCompat', type: 'sata', key: 'pl:' + g,
      q: `A client with blood group ${g} is to receive frozen plasma. Which plasma groups are compatible? Select all that apply.`,
      options: GROUPS.map(d => 'Group ' + d), answer: ok.map(d => GROUPS.indexOf(d)),
      why: `Donor plasma must not contain an antibody against the client’s ABO antigens. ${h.length ? `Group ${g} red cells carry the ${list(h)} antigen${h.length > 1 ? 's' : ''}, so plasma containing anti-${h.join(' or anti-')} is excluded.` : 'Group O red cells carry no A or B antigens, so plasma of any group is compatible.'} Compatible: ${ok.map(d => 'group ' + d).join(', ')}. Rh does not matter for plasma.`
    };
  }

  function shuffleOptions(q) {
    const order = shuffle(q.options.map((_, i) => i));
    const ans = q.type === 'sata' ? q.answer.map(a => order.indexOf(a)) : order.indexOf(q.answer);
    return Object.assign({}, q, { options: order.map(i => q.options[i]), answer: ans });
  }

  function newQuiz(s) {
    if (s) set = s;
    const plan = SETS[set].plan;
    Q = []; const used = new Set();
    if (set === 1) {
      shuffle(TYPES).slice(0, plan.slides).forEach(t => Q.push(slideQuestion(t)));
      const r = rbcQuestion(pick(TYPES)), p = plasmaQuestion(pick(GROUPS));
      Q.push(r, p); used.add(r.key); used.add(p.key);
    }
    ORDER[set].forEach(tp => {
      if (!plan[tp] || tp === 'slides') return;
      shuffle(QUIZ.filter(q => q.set === set && q.topic === tp && !used.has(q.key)))
        .slice(0, plan[tp]).forEach(q => Q.push(shuffleOptions(q)));
    });
    Q = set === 1 ? [Q[0], ...shuffle(Q.slice(1))] : shuffle(Q);
    idx = 0; results = [];
    $('quizSets').hidden = true; $('quizEnd').hidden = true;
    $('quizCard').hidden = false; $('qBarWrap').hidden = false;
    $('qSetName').textContent = SETS[set].name;
    render();
  }

  function chooseSet(noScroll) {
    $('quizCard').hidden = true; $('quizEnd').hidden = true; $('qBarWrap').hidden = true;
    $('quizSets').hidden = false;
    if (noScroll === true) return;
    window.scrollTo({ top: $('tab-quiz').offsetTop - 10, behavior: 'smooth' });
  }

  function render() {
    const q = Q[idx];
    $('qProg').textContent = `Question ${idx + 1} of ${Q.length}`;
    $('qBar').style.width = `${(idx / Q.length) * 100}%`;
    $('qTopic').textContent = TOPIC[q.topic];
    $('qText').textContent = q.type === 'sata' ? q.q.replace(/\s*Select all that apply\.$/, '') : q.q;
    $('qHint').textContent = q.type === 'sata' ? 'Select all that apply.' : '';
    const sh = $('qSlides');
    if (q.slides) {
      sh.hidden = false;
      sh.classList.remove('big');
      sh.innerHTML = `<div class="qslide-row">${AB.map(a => `<canvas class="qslide" data-ab="${a}" aria-label="${NAME[a]} slide"></canvas>`).join('')}</div>
        <button type="button" class="qzoom" aria-pressed="false">🔍 Enlarge slides</button>`;
      const z = sh.querySelector('.qzoom');
      const toggle = () => { const big = sh.classList.toggle('big'); z.setAttribute('aria-pressed', big); z.textContent = big ? '🔍 Smaller slides' : '🔍 Enlarge slides'; requestAnimationFrame(drawSlides); };
      z.onclick = toggle; sh.querySelector('.qslide-row').onclick = toggle;
      requestAnimationFrame(drawSlides);
    } else { sh.hidden = true; sh.innerHTML = ''; }
    const inp = q.type === 'sata' ? 'checkbox' : 'radio';
    $('qOpts').innerHTML = q.options.map((o, i) => `<label class="opt"><input type="${inp}" name="qopt" value="${i}"><span>${o}</span></label>`).join('');
    $('qFb').className = 'qfb'; $('qFb').innerHTML = '';
    $('qCheck').hidden = false; $('qNext').hidden = true;
    $('qCheck').disabled = true;
    $('qOpts').onchange = () => { $('qCheck').disabled = !$('qOpts').querySelector('input:checked'); };
  }

  function check() {
    const q = Q[idx];
    const chosen = [...$('qOpts').querySelectorAll('input:checked')].map(i => +i.value);
    if (!chosen.length) return;
    const correct = q.type === 'sata' ? q.answer.slice().sort() : [q.answer];
    const ok = chosen.length === correct.length && chosen.slice().sort().every((v, i) => v === correct[i]);
    results.push({ q, ok, chosen });
    $('qOpts').querySelectorAll('label').forEach((l, i) => {
      const inp = l.querySelector('input'); inp.disabled = true;
      if (correct.includes(i)) l.classList.add('right');
      else if (chosen.includes(i)) l.classList.add('wrong');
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
    $('qEndSet').textContent = SETS[set].name;
    const score = results.filter(r => r.ok).length;
    $('qScore').textContent = `${score} / ${results.length}`;
    $('qMsg').textContent = score === results.length ? 'Excellent: every question correct.'
      : score >= 8 ? 'Well done. Review the questions you missed below.'
      : score >= 6 ? 'Good effort. Revisit the topics below where you lost marks.'
      : 'Keep practising. The theory tabs and the simulation will help.';
    const by = {};
    results.forEach(r => { const t = r.q.topic; by[t] = by[t] || [0, 0]; by[t][1]++; if (r.ok) by[t][0]++; });
    $('qTopics').innerHTML = ORDER[set].map(t => by[t] ? `<div class="tchip"><span>${TOPIC[t]}</span><b>${by[t][0]}/${by[t][1]}</b></div>` : '').join('');
    $('qReview').innerHTML = results.filter(r => !r.ok).map(r => {
      const q = r.q, corr = q.type === 'sata' ? q.answer.slice().sort((a, b) => a - b).map(i => q.options[i]).join('; ') : q.options[q.answer];
      return `<li><p class="rq">${q.q}${q.slides ? ` <span class="muted">(slides: ${AB.map(a => NAME[a] + ' ' + (REACT[q.slides.type][a] ? '+' : '−')).join(', ')})</span>` : ''}</p>
        <p><b>Answer:</b> ${corr}</p><p class="muted">${q.why}</p></li>`;
    }).join('') || '<li>Nothing to review.</li>';
  }

  function init() {
    $('qCheck').onclick = check;
    $('qNext').onclick = next;
    $('qRestart').onclick = () => newQuiz();
    $('qChoose').onclick = () => chooseSet();
    document.querySelectorAll('#quizSets [data-set]').forEach(b => { b.onclick = () => newQuiz(+b.dataset.set); });
    chooseSet(true);
  }
  function drawSlides() {
    const q = Q[idx]; if (!q || !q.slides) return;
    $('qSlides').querySelectorAll('canvas').forEach(c =>
      SlideRender.drawStatic(c, c.dataset.ab, !!REACT[q.slides.type][c.dataset.ab], q.slides.seed));
  }
  function show() { requestAnimationFrame(drawSlides); }
  return { init, show };
})();
