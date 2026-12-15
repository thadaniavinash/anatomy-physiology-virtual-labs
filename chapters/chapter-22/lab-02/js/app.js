/* =====================================================================
   App shell: tabs and abbreviations.
   ===================================================================== */
(function () {
  const $ = id => document.getElementById(id);
  const TABS = ['basics', 'simulator', 'abg', 'quiz', 'abbreviations'];

  function showTab(name, push) {
    if (!TABS.includes(name)) name = 'basics';
    TABS.forEach(t => {
      const on = t === name;
      $('tab-' + t).hidden = !on;
      const b = document.querySelector(`[data-tab="${t}"]`);
      b.classList.toggle('on', on); b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1;
    });
    if (name === 'simulator') requestAnimationFrame(() => Sim.show());
    if (push) history.replaceState(null, '', '#' + name);
    window.scrollTo({ top: 0 });
  }
  function initTabs() {
    const btns = [...document.querySelectorAll('[data-tab]')];
    btns.forEach((b, i) => {
      b.addEventListener('click', () => showTab(b.dataset.tab, true));
      b.addEventListener('keydown', e => {
        if (!['ArrowRight', 'ArrowLeft', 'ArrowDown', 'ArrowUp'].includes(e.key)) return;
        e.preventDefault();
        const fwd = e.key === 'ArrowRight' || e.key === 'ArrowDown';
        const n = btns[(i + (fwd ? 1 : btns.length - 1)) % btns.length];
        n.focus(); showTab(n.dataset.tab, true);
      });
    });
    document.addEventListener('click', e => {
      const a = e.target.closest('[data-tab-link]');
      if (a) {
        e.preventDefault(); showTab(a.dataset.tabLink, true);
        if (a.dataset.simView) Sim.view(a.dataset.simView);
      }
    });
    window.addEventListener('hashchange', () => showTab(location.hash.slice(1), false));
    let rt, lastW = window.innerWidth;
    window.addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => {
      if (window.innerWidth !== lastW && !$('tab-simulator').hidden) Sim.show(); lastW = window.innerWidth; }, 200); });
  }

  /* ---------- abbreviations ---------- */
  const byName = (a, b) => (a.sort || a.abbr).localeCompare(b.sort || b.abbr, 'en', { sensitivity: 'base' });
  function textOf(el) {
    const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), parts = [];
    while (w.nextNode()) parts.push(w.currentNode.nodeValue);
    return parts.join(' ');
  }
  function initAbbreviations() {
    const EXTRA = { simulator: Sim.text(), abg: ABG.text(), quiz: Quiz.bankText() };
    const used = {};
    TABS.filter(t => t !== 'abbreviations').forEach(t => {
      const sec = $('tab-' + t), list = GLOSSARY.filter(g => g.re.test(textOf(sec) + ' ' + (EXTRA[t] || ''))).sort(byName);
      list.forEach(g => { used[g.abbr] = g; });
      if (!list.length) return;
      const box = document.createElement('details');
      box.className = 'abbr-foot';
      box.innerHTML = `<summary>Abbreviations on this page <span>(${list.length})</span></summary><dl>${list.map(g => `<div><dt>${g.abbr}</dt><dd>${g.def}</dd></div>`).join('')}</dl>
        <p class="small"><a href="#abbreviations" data-tab-link="abbreviations">All abbreviations →</a></p>`;
      sec.appendChild(box);
    });
    $('abbrAll').innerHTML = `<table class="tbl abbr"><thead><tr><th scope="col">Abbreviation</th><th scope="col">Meaning</th></tr></thead><tbody>${
      Object.values(used).sort(byName).map(g => `<tr><th scope="row">${g.abbr}</th><td>${g.def}</td></tr>`).join('')}</tbody></table>`;
  }

  /* ---------- basics: short pages instead of one long scroll ---------- */
  function initBasicsPager() {
    const sec = $('tab-basics'), h2 = sec.querySelector('h2');
    const kids = [...sec.children].filter(el => el !== h2);
    const pages = [];
    kids.forEach(el => {
      if (!pages.length || (el.tagName === 'H3')) pages.push({ title: el.tagName === 'H3' ? el.textContent : 'Overview', els: [] });
      pages[pages.length - 1].els.push(el);
    });
    const short = ['Overview', 'Diffusion', 'Membrane', 'V̇/Q̇ match', 'Breathing & pH', 'Transport', 'SpO₂ curve', 'Nurse’s role'];
    const steps = document.createElement('nav');
    steps.className = 'bsteps'; steps.setAttribute('aria-label', 'Basics pages');
    steps.innerHTML = pages.map((pg, i) => `<button type="button" data-p="${i}"><span>${i + 1}</span>${short[i] || pg.title}</button>`).join('');
    h2.after(steps);
    const wraps = pages.map(pg => {
      const w = document.createElement('div'); w.className = 'bpage';
      pg.els[0].before(w); pg.els.forEach(el => w.appendChild(el)); return w;
    });
    const nav = document.createElement('div'); nav.className = 'bnav';
    nav.innerHTML = '<button type="button" class="btn" id="bPrev">← Previous</button><span class="small muted" id="bCount"></span><button type="button" class="btn btn-primary" id="bNext"></button>';
    wraps[wraps.length - 1].after(nav);
    let cur = 0;
    function go(i, scroll) {
      cur = i;
      wraps.forEach((w, j) => { w.hidden = j !== i; });
      steps.querySelectorAll('button').forEach((b, j) => { b.classList.toggle('on', j === i); b.classList.toggle('seen', j < i); b.setAttribute('aria-current', j === i ? 'step' : 'false'); });
      $('bPrev').hidden = i === 0;
      $('bCount').textContent = `Page ${i + 1} of ${wraps.length}`;
      $('bNext').textContent = i < wraps.length - 1 ? `Next: ${short[i + 1] || pages[i + 1].title} →` : 'Try the simulator →';
      if (scroll) sec.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    steps.addEventListener('click', e => { const b = e.target.closest('button'); if (b) go(+b.dataset.p, true); });
    $('bPrev').addEventListener('click', () => go(Math.max(0, cur - 1), true));
    $('bNext').addEventListener('click', () => cur < wraps.length - 1 ? go(cur + 1, true) : showTab('simulator', true));
    go(0, false);
  }

  initBasicsPager();
  initTabs();
  Sim.init();
  ABG.init();
  Quiz.init();
  initAbbreviations();
  showTab(location.hash.slice(1), false);
})();
