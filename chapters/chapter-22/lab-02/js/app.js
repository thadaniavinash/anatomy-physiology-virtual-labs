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
      if (a) { e.preventDefault(); showTab(a.dataset.tabLink, true); }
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

  initTabs();
  Sim.init();
  ABG.init();
  Quiz.init();
  initAbbreviations();
  showTab(location.hash.slice(1), false);
})();
