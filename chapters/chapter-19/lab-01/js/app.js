/* =====================================================================
   App shell: tabs, the rhythm strips tab and abbreviations.
   ===================================================================== */
(function () {
  const $ = id => document.getElementById(id);
  const TABS = ['theory', 'rhythms', 'simulator', 'quiz', 'abbreviations'];
  const INFO = window.RHYTHM_INFO, GROUPS = window.RHYTHM_GROUPS, NOTES = window.RHYTHM_NOTES || {};
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

  /* ---------- tabs ---------- */
  function showTab(name, push) {
    if (!TABS.includes(name)) name = 'theory';
    TABS.forEach(t => {
      const on = t === name;
      $('tab-' + t).hidden = !on;
      const b = document.querySelector(`[data-tab="${t}"]`);
      b.classList.toggle('on', on); b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1;
    });
    if (name === 'rhythms') requestAnimationFrame(drawRhythmStrips);
    if (name === 'quiz') Quiz.show();
    if (push) history.replaceState(null, '', '#' + name);
    window.scrollTo({ top: 0 });
  }
  function initTabs() {
    const btns = [...document.querySelectorAll('[data-tab]')];
    btns.forEach((b, i) => {
      b.addEventListener('click', () => showTab(b.dataset.tab, true));
      b.addEventListener('keydown', e => {
        if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft' && e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
        e.preventDefault();
        const fwd = e.key === 'ArrowRight' || e.key === 'ArrowDown';
        const n = btns[(i + (fwd ? 1 : btns.length - 1)) % btns.length];
        n.focus(); showTab(n.dataset.tab, true);
      });
    });
    document.addEventListener('click', e => {
      const a = e.target.closest('[data-tab-link]');
      if (a) { e.preventDefault(); showTab(a.dataset.tabLink, true); }
      const sim = e.target.closest('[data-sim]');
      if (sim) { e.preventDefault(); showTab('simulator', true); if (dualMode) document.querySelector('#viewSeg [data-view="1"]').click(); selectRhythm(sim.dataset.sim, 0); }
    });
    window.addEventListener('hashchange', () => showTab(location.hash.slice(1), false));
    let rt; window.addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { if (!$('tab-rhythms').hidden) drawRhythmStrips(); if (!$('tab-quiz').hidden) Quiz.show(); }, 150); });
  }

  /* ---------- rhythm strips tab ---------- */
  const ROWS = [['rate', 'Rate'], ['rhythm', 'Rhythm'], ['p', 'P waves'], ['pr', 'PR interval'], ['qrs', 'QRS'], ['st', 'ST segment and T wave']];
  function card(k) {
    const r = INFO[k], c = r.criteria;
    return `<article class="rcard" id="r-${k}">
      <header class="rcard-head"><h3>${esc(r.name.charAt(0).toUpperCase() + r.name.slice(1))}${r.ab ? ` <span class="rab">${esc(r.ab)}</span>` : ''}</h3>
        <button class="btn ghost small" data-sim="${k}">Watch in the simulator →</button></header>
      <p class="rsum">${esc(r.summary)}</p>
      <div class="rstrip"><canvas data-strip="${k}" aria-label="Six-second lead II strip: ${esc(r.name)}"></canvas></div>
      <p class="rlook"><b>What to look for:</b> ${esc(r.look)}</p>
      ${r.alert ? `<p class="ralert"><b>Alert:</b> ${esc(r.alert)}</p>` : ''}
      <div class="rgrid">
        <table class="tbl rcrit"><tbody>${ROWS.filter(([f]) => c[f]).map(([f, l]) => `<tr><th scope="row">${l}</th><td>${esc(c[f])}</td></tr>`).join('')}</tbody></table>
        <div class="rtext">
          <p><b>Common causes:</b> ${esc(r.causes)}</p>
          <p><b>Effect on the client:</b> ${esc(r.effects)}</p>
          <p><b>Nursing considerations:</b></p>
          <ul>${r.nursing.map(n => `<li>${esc(n)}</li>`).join('')}</ul>
        </div>
      </div>
    </article>`;
  }
  function note(n) { return `<div class="callout"><b>${esc(n.title)}.</b> ${esc(n.text)}</div>`; }
  function buildRhythms() {
    $('rjump').innerHTML = GROUPS.map(g => `<a href="#g-${g.id}" data-jump="g-${g.id}">${esc(g.title)}</a>`).join('');
    $('rjump').addEventListener('click', e => { const a = e.target.closest('[data-jump]'); if (!a) return; e.preventDefault(); $(a.dataset.jump).scrollIntoView({ behavior: 'smooth', block: 'start' }); });
    $('rhythmGroups').innerHTML = GROUPS.map(g => `<section class="rgroup" id="g-${g.id}">
      <div class="rgroup-head"><h2>${esc(g.title)}</h2><p>${esc(g.intro)}</p></div>
      ${g.keys.map(card).join('')}
      ${g.id === 'ventricular' ? Object.values(NOTES).map(note).join('') : ''}
    </section>`).join('');
  }
  function drawRhythmStrips() {
    document.querySelectorAll('#tab-rhythms canvas[data-strip]').forEach(cv => ECG.drawStrip(cv, cv.dataset.strip));
  }

  /* ---------- abbreviations ---------- */
  const byName = (a, b) => (a.sort || a.abbr).localeCompare(b.sort || b.abbr, 'en', { sensitivity: 'base' });
  function textOf(el) {
    const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), parts = [];
    while (w.nextNode()) parts.push(w.currentNode.nodeValue);
    return parts.join(' ');
  }
  const EXTRA = {
    simulator: ORDER.map(k => RHYTHMS[k].ab + ' ' + RHYTHMS[k].name).join(' ') + ' 25 mm/s 10 mm/mV bpm',
    quiz: Quiz.bankText()
  };
  function initAbbreviations() {
    const used = {};
    TABS.filter(t => t !== 'abbreviations').forEach(t => {
      const sec = $('tab-' + t), list = GLOSSARY.filter(g => g.re.test(textOf(sec) + ' ' + (EXTRA[t] || ''))).sort(byName);
      list.forEach(g => { used[g.abbr] = g; });
      if (!list.length) return;
      const box = document.createElement('aside');
      box.className = 'abbr-foot';
      box.setAttribute('aria-label', 'Abbreviations on this page');
      box.innerHTML = `<h3>Abbreviations on this page</h3><dl>${list.map(g => `<div><dt>${g.abbr}</dt><dd>${g.def}</dd></div>`).join('')}</dl>
        <p class="small"><a href="#abbreviations" data-tab-link="abbreviations">All abbreviations →</a></p>`;
      sec.appendChild(box);
    });
    $('abbrAll').innerHTML = `<table class="tbl abbr"><thead><tr><th scope="col">Abbreviation</th><th scope="col">Meaning</th></tr></thead><tbody>${
      Object.values(used).sort(byName).map(g => `<tr><th scope="row">${g.abbr}</th><td>${g.def}</td></tr>`).join('')}</tbody></table>`;
  }

  function init() {
    buildRhythms();
    initTabs();
    Quiz.init();
    initAbbreviations();
    showTab(location.hash.slice(1), false);
  }
  init();
})();
