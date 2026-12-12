/* =====================================================================
   App shell: tab navigation, theory figures and tables
   ===================================================================== */
(function () {
  const { TYPES, FREQ, nice, rbcCompatible, plasmaCompatible, GLOSSARY, abbrIn, EXPLAIN, QUIZ } = BT;
  const $ = id => document.getElementById(id);
  const TABS = ['antigens', 'simulation', 'transfusion', 'plasma', 'quiz', 'abbreviations'];

  /* ---------- tabs ---------- */
  function showTab(name, push) {
    if (!TABS.includes(name)) name = 'antigens';
    TABS.forEach(t => {
      const on = t === name;
      $('tab-' + t).hidden = !on;
      const b = document.querySelector(`[data-tab="${t}"]`);
      b.classList.toggle('on', on); b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1;
    });
    if (name === 'simulation') Sim.show(); else Sim.hide();
    if (name === 'quiz') Quiz.show();
    const t = $('toast'); if (t) t.classList.remove('show');
    if (push) history.replaceState(null, '', '#' + name);
    window.scrollTo({ top: 0 });
  }

  /* ---------- abbreviations ---------- */
  const byName = (a, b) => (a.sort || a.abbr).localeCompare(b.sort || b.abbr, 'en', { sensitivity: 'base' });
  const SORTED = GLOSSARY.slice().sort(byName);
  // text shown later by the scripts (feedback, Part 2/3, quiz) that is not in the page at load
  const EXTRA = {
    simulation: Object.values(EXPLAIN).join(' ') + ' ABO Rh RBC',
    quiz: QUIZ.map(q => [q.q, ...q.options, q.why].join(' ')).join(' ') + ' Rh (D) ABO'
  };
  // the visible text of an element, with a space between text nodes (table cells otherwise run together)
  function textOf(el) {
    const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), parts = [];
    while (w.nextNode()) parts.push(w.currentNode.nodeValue);
    return parts.join(' ');
  }
  function initAbbreviations() {
    $('abbrAll').innerHTML = `<table class="tbl abbr"><thead><tr><th scope="col">Abbreviation</th><th scope="col">Meaning</th></tr></thead><tbody>${
      SORTED.map(g => `<tr><th scope="row">${g.abbr}</th><td>${g.def}</td></tr>`).join('')}</tbody></table>`;
    TABS.filter(t => t !== 'abbreviations').forEach(t => {
      const sec = $('tab-' + t);
      const used = abbrIn(textOf(sec) + ' ' + (EXTRA[t] || '')).sort(byName);
      if (!used.length) return;
      const box = document.createElement('aside');
      box.className = 'abbr-foot';
      box.setAttribute('aria-label', 'Abbreviations on this page');
      box.innerHTML = `<h3>Abbreviations on this page</h3><dl>${used.map(g => `<div><dt>${g.abbr}</dt><dd>${g.def}</dd></div>`).join('')}</dl>
        <p class="small"><a href="#abbreviations" data-tab-link="abbreviations">All abbreviations →</a></p>`;
      sec.appendChild(box);
    });
  }

  function initTabs() {
    const btns = [...document.querySelectorAll('[data-tab]')];
    btns.forEach((b, i) => {
      b.addEventListener('click', () => showTab(b.dataset.tab, true));
      b.addEventListener('keydown', e => {
        if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
        const n = btns[(i + (e.key === 'ArrowRight' ? 1 : btns.length - 1)) % btns.length];
        n.focus(); showTab(n.dataset.tab, true);
      });
    });
    document.addEventListener('click', e => {
      const a = e.target.closest('[data-tab-link]');
      if (a) { e.preventDefault(); showTab(a.dataset.tabLink, true); }
    });
    window.addEventListener('hashchange', () => showTab(location.hash.slice(1), false));
    window.addEventListener('resize', () => { if (!$('tab-quiz').hidden) Quiz.show(); });
  }

  /* ---------- figures ---------- */
  const Y = (x, y, col, s = 1, rot = 0) => `<g transform="translate(${x},${y}) rotate(${rot}) scale(${s})"><path d="M0,9 L0,0 L-6,-7 M0,0 L6,-7" fill="none" stroke="${col}" stroke-width="2.6" stroke-linecap="round"/></g>`;
  const COLA = '#1d4fb0', COLB = '#b8860b';

  function cell(cx, cy, R, kind) {
    let s = `<circle cx="${cx}" cy="${cy}" r="${R}" fill="url(#rbcG)" stroke="#8a0d22" stroke-width="1.2"/>
             <ellipse cx="${cx}" cy="${cy}" rx="${R * .45}" ry="${R * .42}" fill="#b01730" opacity=".35"/>`;
    const n = 12;
    for (let i = 0; i < n; i++) {
      const a = i / n * Math.PI * 2, x = cx + Math.cos(a) * (R + 1), y = cy + Math.sin(a) * (R + 1);
      const deg = a * 180 / Math.PI + 90;
      let k = kind === 'AB' ? (i % 2 ? 'B' : 'A') : kind;
      if (k === 'A') s += `<g transform="translate(${x},${y}) rotate(${deg})"><path d="M0,0 L0,-5 M-5,-5 L5,-5 L0,-12 Z" fill="${COLA}" stroke="${COLA}" stroke-width="1.4" stroke-linejoin="round"/></g>`;
      else if (k === 'B') s += `<g transform="translate(${x},${y}) rotate(${deg})"><path d="M0,0 L0,-5" stroke="${COLB}" stroke-width="1.6"/><circle cx="0" cy="-9" r="4.2" fill="${COLB}"/></g>`;
      else s += `<g transform="translate(${x},${y}) rotate(${deg})"><path d="M0,0 L0,-6" stroke="#8a97a4" stroke-width="2" stroke-linecap="round"/></g>`;
    }
    return s;
  }

  function aboFigure() {
    const kinds = [['A', 'A antigens', 'Anti-B', [COLB]], ['B', 'B antigens', 'Anti-A', [COLA]], ['AB', 'A and B antigens', 'Neither', []], ['O', 'No A or B antigens', 'Anti-A and anti-B', [COLA, COLB]]];
    let s = `<svg viewBox="0 0 680 270" role="img" aria-label="Red cells of types A, B, AB and O with their surface antigens and plasma antibodies">
      <defs><radialGradient id="rbcG" cx="40%" cy="38%" r="65%"><stop offset="0" stop-color="#ec7286"/><stop offset=".6" stop-color="#cc2a46"/><stop offset="1" stop-color="#90102a"/></radialGradient></defs>`;
    kinds.forEach(([k, ag, ab, cols], i) => {
      const cx = 85 + i * 170;
      s += `<text x="${cx}" y="22" text-anchor="middle" font-weight="700" font-size="17" fill="#1d2733">Type ${k}</text>`;
      s += cell(cx, 92, 44, k === 'O' ? 'H' : k);
      s += `<text x="${cx}" y="168" text-anchor="middle" font-size="13" fill="#4a5866">${ag}</text>`;
      s += `<rect x="${cx - 74}" y="184" width="148" height="76" rx="10" fill="#fff6e8" stroke="#ecd9b8"/>`;
      s += `<text x="${cx}" y="202" text-anchor="middle" font-size="11.5" fill="#7a5a20">Plasma antibodies</text>`;
      cols.forEach((c, j) => { const n = cols.length; s += Y(cx + (j - (n - 1) / 2) * 34, 222, c, 1.3); });
      s += `<text x="${cx}" y="251" text-anchor="middle" font-size="12.5" font-weight="700" fill="#1d2733">${ab}</text>`;
    });
    return s + '</svg>';
  }

  function agglutFigure() {
    let s = `<svg viewBox="0 0 680 252" role="img" aria-label="Antibodies cross-linking red cells that carry the matching antigen, compared with no reaction">
      <defs><radialGradient id="rbcG2" cx="40%" cy="38%" r="65%"><stop offset="0" stop-color="#ec7286"/><stop offset=".6" stop-color="#cc2a46"/><stop offset="1" stop-color="#90102a"/></radialGradient></defs>
      <rect x="6" y="6" width="326" height="240" rx="14" fill="#fdecef" stroke="#f3c4cd"/>
      <rect x="348" y="6" width="326" height="240" rx="14" fill="#f3f6f8" stroke="#d8e0e6"/>
      <text x="169" y="30" text-anchor="middle" font-weight="700" font-size="14" fill="#9b1c32">Matching antigen: agglutination</text>
      <text x="511" y="30" text-anchor="middle" font-weight="700" font-size="14" fill="#4a5866">No matching antigen: no reaction</text>`;
    const pts = [[110, 95], [182, 95], [146, 157], [218, 157], [74, 157]];
    pts.forEach(([x, y]) => { s += `<circle cx="${x}" cy="${y}" r="30" fill="url(#rbcG2)" stroke="#8a0d22"/>`; });
    const links = [[0, 1], [0, 2], [1, 2], [1, 3], [2, 3], [0, 4], [2, 4]];
    links.forEach(([a, b]) => {
      const [x1, y1] = pts[a], [x2, y2] = pts[b], mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
      const ang = Math.atan2(y2 - y1, x2 - x1) * 180 / Math.PI;
      s += Y(mx, my, COLA, 1.15, ang + 90);
    });
    [[420, 90], [520, 80], [610, 110], [455, 170], [570, 175]].forEach(([x, y]) => { s += `<circle cx="${x}" cy="${y}" r="30" fill="url(#rbcG2)" stroke="#8a0d22"/>`; });
    [[470, 128, 20], [560, 130, -30], [640, 170, 60], [395, 145, 110], [515, 205, -70]].forEach(([x, y, r]) => { s += Y(x, y, COLA, 1.15, r); });
    s += `<text x="169" y="224" text-anchor="middle" font-size="12" fill="#4a5866"><tspan x="169">Each Y-shaped antibody binds two cells,</tspan><tspan x="169" dy="15">linking them into clumps</tspan></text>
          <text x="511" y="224" text-anchor="middle" font-size="12" fill="#4a5866"><tspan x="511">Antibodies float free;</tspan><tspan x="511" dy="15">cells stay evenly spread</tspan></text>`;
    return s + '</svg>';
  }

  /* ---------- tables ---------- */
  function aboTable() {
    const rows = [['A', 'A', 'Anti-B'], ['B', 'B', 'Anti-A'], ['AB', 'A and B', 'None'], ['O', 'None', 'Anti-A and anti-B']];
    return `<table class="tbl"><thead><tr><th>ABO type</th><th>Antigens on red cells</th><th>Antibodies in plasma</th><th>Canadians (Rh+ / Rh−)</th></tr></thead><tbody>` +
      rows.map(([t, ag, ab]) => `<tr><td><b>${t}</b></td><td>${ag}</td><td>${ab}</td><td>${FREQ[t + '+']}% / ${FREQ[t + '-']}%</td></tr>`).join('') + '</tbody></table>';
  }

  function rbcGrid() {
    let s = `<table class="grid"><thead><tr><th class="corner">Recipient ↓ &nbsp; Donor →</th>${TYPES.map(t => `<th>${nice(t)}</th>`).join('')}</tr></thead><tbody>`;
    TYPES.forEach(r => {
      s += `<tr><th>${nice(r)}</th>` + TYPES.map(d => rbcCompatible(r, d) ? '<td class="y" aria-label="compatible">✓</td>' : '<td class="n" aria-label="not compatible"></td>').join('') + '</tr>';
    });
    return s + '</tbody></table>';
  }


  /* Plasma compatibility, one row per client group (replaces the old tick grid) */
  function plasmaTable() {
    const rows = [
      ['A', 'A', 'Anti-A', 'A, AB', 'O and B plasma contain anti-A.'],
      ['B', 'B', 'Anti-B', 'B, AB', 'O and A plasma contain anti-B.'],
      ['AB', 'A and B', 'Anti-A and anti-B', 'AB only', 'O, A and B plasma each contain anti-A, anti-B or both.'],
      ['O', 'None', 'Nothing (no A or B antigen to attack)', 'O, A, B, AB', 'Any ABO group can be given.']
    ];
    return `<table class="tbl ctbl"><thead><tr><th>Client’s ABO group</th><th>Antigens on the client’s red cells</th><th>Donor plasma must not contain</th><th>Compatible plasma groups</th><th>Why the other groups are excluded</th></tr></thead><tbody>` +
      rows.map(([g, ag, avoid, ok, why]) => `<tr><th scope="row">Group ${g}</th><td data-label="Antigens on red cells">${ag}</td><td data-label="Donor plasma must not contain">${avoid}</td><td class="ok" data-label="Compatible plasma">${ok}</td><td data-label="Why">${why}</td></tr>`).join('') + '</tbody></table>';
  }

  /* Summary of ABO and Rh compatibility, after CBS Clinical Guide to Transfusion, ch. 9, Tables 1 and 2 */
  const SUMH = ['Antigens on red cells', 'Antibodies in plasma', 'Red cells from', 'Plasma from', 'Platelets from'];
  function summaryTables() {
    const abo = [
      ['A', 'A', 'Anti-B', 'A, O', 'A, AB', 'A, AB, B, O'],
      ['B', 'B', 'Anti-A', 'B, O', 'B, AB', 'B, AB, A, O'],
      ['AB', 'A, B', 'None', 'AB, O, A, B', 'AB', 'AB, A, B, O'],
      ['O', 'None', 'Anti-A, anti-B', 'O', 'A, B, AB, O', 'O, AB, A, B']
    ];
    return `<p class="tcap"><b>ABO compatibility</b></p>
      <div class="tblwrap"><table class="tbl ctbl sum"><thead><tr><th>Client’s blood group</th><th>Antigens on the client’s red cells</th><th>Antibodies in the client’s plasma</th><th>Compatible red cells from groups</th><th>Compatible plasma from groups</th><th>May receive platelets from groups</th></tr></thead><tbody>` +
      abo.map(([g, ...c]) => `<tr><th scope="row">Group ${g}</th>${c.map((x, i) => `<td data-label="${SUMH[i]}">${x}</td>`).join('')}</tr>`).join('') + `</tbody></table></div>
      <p class="tcap"><b>Rh compatibility of red cells</b></p>
      <div class="tblwrap narrow"><table class="tbl ctbl"><thead><tr><th>Client’s Rh type</th><th>May receive red cells that are</th></tr></thead><tbody>
        <tr><th scope="row">Rh positive</th><td data-label="Red cells">Rh positive or Rh negative</td></tr>
        <tr><th scope="row">Rh negative</th><td data-label="Red cells">Rh negative*</td></tr></tbody></table></div>
      <p class="small muted">*In an emergency, the facility’s policy decides when Rh-positive red cells may be given to an Rh-negative client. Rh does not matter for plasma. Adapted from Canadian Blood Services, <i>Clinical Guide to Transfusion</i>, chapter 9, tables 1 and 2.</p>`;
  }

  function init() {
    $('figABO').innerHTML = aboFigure();
    $('figAgg').innerHTML = agglutFigure();
    $('tblABO').innerHTML = aboTable();
    $('gridRBC').innerHTML = rbcGrid();
    $('tblPlasma').innerHTML = plasmaTable();
    document.querySelectorAll('[data-summary]').forEach(el => { el.innerHTML = summaryTables(); });
    const pos = TYPES.filter(t => t.endsWith('+')).reduce((a, t) => a + FREQ[t], 0);
    $('rhPos').textContent = Math.round(pos) + '%';
    Sim.init();
    Quiz.init();
    initAbbreviations();
    initTabs();
    showTab(location.hash.slice(1) || 'antigens', false);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
