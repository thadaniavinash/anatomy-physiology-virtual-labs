/* =====================================================================
   Tab 2, spirometry simulator.
   Predicted values, LLN and z-scores: GLI Global 2022 (js/gli2022.js).
   The client's "measured" values are made up for teaching: each condition
   sets the FVC (as a fraction of predicted) and the FEV1/FVC ratio (as a
   fraction of the predicted ratio). PEF, RV and TLC are rough estimates
   (no GLI equation; spirometry cannot measure RV or TLC).
   The drawing code (three graphs) is adapted from the original simulator.
   ===================================================================== */
let currentGraphType = 0, chartInstance = null, lastParams = null, animationId = null, recordCount = 0;

// fvc: FVC as a fraction of predicted; ratio: FEV1/FVC as a fraction of the predicted ratio;
// pef: PEF as a fraction of the estimated predicted PEF; rv: residual volume (air trapping) factor.
// bd: the same after a bronchodilator.
const CONDITIONS = {
  normal:      { fvc: 1.00, ratio: 1.00, pef: 1.00, rv: 1.00, bd: { fvc: 1.01, ratio: 1.02, pef: 1.03, rv: 1.00 },
    hint: 'Healthy airways and lungs. Values close to predicted.' },
  asthma:      { fvc: 0.90, ratio: 0.75, pef: 0.62, rv: 1.30, bd: { fvc: 0.97, ratio: 0.90, pef: 0.88, rv: 1.08 },
    hint: 'Bronchoconstriction, airway swelling and mucus narrow the airways. The obstruction is variable and largely reversible.' },
  copd1:       { fvc: 1.02, ratio: 0.80, pef: 0.80, rv: 1.20, bd: { fvc: 1.03, ratio: 0.82, pef: 0.83, rv: 1.18 },
    hint: 'Early COPD: the ratio is low but FEV₁ is still close to predicted. The obstruction is not fully reversible.' },
  copd2:       { fvc: 0.90, ratio: 0.72, pef: 0.60, rv: 1.50, bd: { fvc: 0.92, ratio: 0.75, pef: 0.63, rv: 1.45 },
    hint: 'Narrowed airways and loss of elastic recoil (emphysema) limit airflow and trap air. Little change after a bronchodilator.' },
  copd3:       { fvc: 0.75, ratio: 0.55, pef: 0.38, rv: 2.00, bd: { fvc: 0.78, ratio: 0.57, pef: 0.40, rv: 1.95 },
    hint: 'Severe airflow limitation with marked air trapping and hyperinflation. Note the “scooped” flow–volume loop.' },
  restrictive: { fvc: 0.62, ratio: 1.08, pef: 0.85, rv: 0.75, bd: { fvc: 0.63, ratio: 1.08, pef: 0.86, rv: 0.75 },
    hint: 'Scarred, stiff lungs (low compliance) cannot expand fully. All volumes are small; airflow is not obstructed.' }
};
const COND_LABEL = { normal: 'Healthy', asthma: 'Asthma', copd1: 'COPD, mild', copd2: 'COPD, moderate', copd3: 'COPD, severe', restrictive: 'Pulmonary fibrosis' };
const $s = id => document.getElementById(id);
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

function readInputs() {
  return {
    age: +$s('ageSlider').value, ht: +$s('htSlider').value,
    sex: document.querySelector('input[name=sex]:checked').value,
    smoke: document.querySelector('input[name=smoke]:checked').value === 'yes',
    cond: $s('condSelect').value
  };
}

function computeParams(inp, afterBD) {
  const { age, ht, sex, smoke, cond } = inp;
  const pred = GLI.predict(age, ht, sex);
  const c0 = CONDITIONS[cond], c = afterBD ? c0.bd : c0;
  const smokeF = smoke && cond === 'normal' ? 0.96 : 1;   // a small extra effect of smoking (illustrative)
  const fvc = +(pred.FVC.M * c.fvc * (smoke ? 0.98 : 1)).toFixed(2);
  const ratio = clamp(pred.FEV1FVC.M * c.ratio * smokeF, 0.25, 0.95);
  const fev1 = +(fvc * ratio).toFixed(2);
  const r = fev1 / fvc;

  // Rough lung volumes for the spirogram (VC taken as equal to FVC).
  const rvFrac = clamp(0.18 + 0.0025 * (age - 20), 0.18, 0.40);       // RV/TLC rises with age
  const RV = +(pred.FVC.M * rvFrac / (1 - rvFrac) * c.rv).toFixed(2);
  const TV = +clamp(pred.FVC.M * 0.11, 0.15, 0.6).toFixed(2);
  const ERV = +(fvc * 0.25).toFixed(2);
  const IRV = +Math.max(0.1, fvc - TV - ERV).toFixed(2);
  const VC = +(TV + IRV + ERV).toFixed(2);
  const TLC = +(VC + RV).toFixed(2);

  // PEF: no GLI equation; about 2 × predicted FVC per second is close to usual adult values.
  const predPEF = pred.FVC.M * 2.0;
  const PEFR = +(predPEF * c.pef * (smoke ? 0.95 : 1)).toFixed(1);
  // Volume–time curve: exponential emptying that reaches FEV1 at exactly 1 s.
  const tau = +(-1 / Math.log(1 - clamp(r, 0.18, 0.97))).toFixed(3);
  // Flow–volume loop: the more obstruction, the more concave ("scooped") the expiratory limb.
  const shape = Math.max(1.0, 1.15 + (1 - c.ratio) * 3.2);

  const z = { fev1: GLI.z(fev1, pred.FEV1), fvc: GLI.z(fvc, pred.FVC), ratio: GLI.z(r, pred.FEV1FVC) };
  const low = { fev1: fev1 < pred.FEV1.LLN, fvc: fvc < pred.FVC.LLN, ratio: r < pred.FEV1FVC.LLN };
  const pattern = low.ratio ? (low.fvc ? 'mixed' : 'obstructive') : (low.fvc ? 'restrictive' : 'normal');
  return { ...inp, afterBD: !!afterBD, pred, fvc, fev1, ratio: r, z, low, pattern, predPEF, PEFR, tau, shape,
           TV, IRV, ERV, RV, VC, TLC };
}

/* ---------- interpretation (ERS/ATS 2022, plus the fixed 0.70 cut-off) ---------- */
const pct = (a, b) => Math.round(a / b * 100);
const f2 = v => v.toFixed(2), zf = v => { const r = Math.round(v * 10) / 10; return r === 0 ? '0.0' : (r > 0 ? '+' : '−') + Math.abs(r).toFixed(1); };
function severity(zFev1) { return zFev1 >= -2.5 ? 'mild' : zFev1 >= -4 ? 'moderate' : 'severe'; }
function gold(p) { const x = pct(p.fev1, p.pred.FEV1.M); return x >= 80 ? 1 : x >= 50 ? 2 : x >= 30 ? 3 : 4; }

function interpret(p) {
  const sev = severity(p.z.fev1), r = p.ratio, lln = p.pred.FEV1FVC.LLN;
  let cls = 'normal', title, text;
  if (p.pattern === 'normal') {
    title = 'Normal spirometry';
    text = 'FEV₁, FVC and the FEV₁/FVC ratio are all at or above the lower limit of normal (LLN).';
  } else if (p.pattern === 'obstructive') {
    cls = 'obstructive'; title = `Obstructive pattern, ${sev} by the FEV₁ z-score`;
    text = `The FEV₁/FVC ratio is below the LLN: air cannot get out of the lungs quickly. FVC is within normal limits. Seen in asthma and COPD. The ERS/ATS 2022 standard grades severity from the FEV₁ z-score (${zf(p.z.fev1)}: above −2.5 mild, −2.5 to −4 moderate, below −4 severe); GOLD grades COPD from the post-bronchodilator FEV₁ % predicted instead, so the two labels can differ.`;
  } else if (p.pattern === 'mixed') {
    cls = 'obstructive'; title = `Obstruction with a low FVC, ${sev} by the FEV₁ z-score`;
    text = 'Both the FEV₁/FVC ratio and FVC are below the LLN. This can be obstruction with air trapping (air left in the lungs lowers the FVC) or a mixed obstructive and restrictive problem. Total lung capacity must be measured to tell them apart.';
  } else {
    cls = 'restrictive'; title = `Possible restriction, ${sev} by the FEV₁ z-score`;
    text = 'FVC is below the LLN while the FEV₁/FVC ratio is normal or high: the lungs hold less air, but what they hold comes out quickly. Spirometry can only suggest restriction; total lung capacity must be measured to confirm it (a poor effort can also lower FVC).';
  }
  let note = '';
  if (r < 0.70 && r >= lln) note = `The ratio (${f2(r)}) is below the fixed 0.70 cut-off used for COPD, but above this client’s LLN (${f2(lln)}). In older adults the fixed cut-off can label healthy lungs as obstructed.`;
  if (r >= 0.70 && r < lln) note = `The ratio (${f2(r)}) is above the fixed 0.70 cut-off, but below this client’s LLN (${f2(lln)}). In younger adults the fixed cut-off can miss obstruction.`;
  return { cls, title, text, note };
}

/* ---------- result cards ---------- */
function card(name, full, value, unit, sub, state) {
  return `<div class="rc ${state}"><p class="rc-name">${name}</p><p class="rc-full">${full}</p><p class="rc-val">${value}<small>${unit}</small></p><p class="rc-sub">${sub}</p></div>`;
}
function renderResults(p) {
  const P = p.pred, st = low => low ? 'bad' : 'ok';
  const pre = p.pre ? (k, u) => `<br>Before: ${k}${u}` : () => '';
  $s('results').innerHTML = [
    card('FEV₁', 'Forced expiratory volume in 1 second', f2(p.fev1), ' L',
      `${pct(p.fev1, P.FEV1.M)}% of predicted (${f2(P.FEV1.M)} L)<br>LLN ${f2(P.FEV1.LLN)} L · z ${zf(p.z.fev1)}${pre(p.pre && f2(p.pre.fev1), ' L')}`, st(p.low.fev1)),
    card('FVC', 'Forced vital capacity', f2(p.fvc), ' L',
      `${pct(p.fvc, P.FVC.M)}% of predicted (${f2(P.FVC.M)} L)<br>LLN ${f2(P.FVC.LLN)} L · z ${zf(p.z.fvc)}${pre(p.pre && f2(p.pre.fvc), ' L')}`, st(p.low.fvc)),
    card('FEV₁/FVC', 'Ratio (written as a decimal or %)', f2(p.ratio), '',
      `${Math.round(p.ratio * 100)}% · predicted ${f2(P.FEV1FVC.M)}<br>LLN ${f2(P.FEV1FVC.LLN)} · z ${zf(p.z.ratio)}${pre(p.pre && f2(p.pre.ratio), '')}`, st(p.low.ratio)),
    card('PEF', 'Peak expiratory flow', p.PEFR.toFixed(1), ' L/s',
      `${Math.round(p.PEFR * 60)} L/min · about ${pct(p.PEFR, p.predPEF)}% of an estimated ${p.predPEF.toFixed(1)} L/s`, 'neutral'),
    card('VC', 'Vital capacity (IRV + TV + ERV)', f2(p.VC), ' L', 'Taken as equal to FVC here', 'neutral'),
    card('TLC', 'Total lung capacity (VC + RV)', f2(p.TLC), ' L', `Estimate: RV ${f2(p.RV)} L cannot be measured by spirometry`, 'neutral')
  ].join('');
  const it = interpret(p);
  $s('interp').className = 'sp-interp ' + it.cls;
  $s('interp').innerHTML = `<b>${p.afterBD ? 'After bronchodilator: ' : ''}${it.title}.</b> ${it.text}${it.note ? `<br><span class="sp-note2">${it.note}</span>` : ''}`;
}

function renderBD(p) {
  const box = $s('bdBox');
  if (!p.pre) { box.hidden = true; box.innerHTML = ''; return; }
  const b = p.pre, dL = p.fev1 - b.fev1, dPct = dL / b.fev1 * 100, dPred = dL / p.pred.FEV1.M * 100;
  const dFvcPred = (p.fvc - b.fvc) / p.pred.FVC.M * 100;
  const cts = dPct >= 12 && dL >= 0.2, ers = dPred > 10 || dFvcPred > 10;
  const goldTxt = p.ratio < 0.70 ? ` If this client has COPD, the post-bronchodilator FEV₁ of ${pct(p.fev1, p.pred.FEV1.M)}% of predicted is <b>GOLD grade ${gold(p)}</b>.` : '';
  box.hidden = false;
  box.innerHTML = `<h4>Bronchodilator response</h4>
    <p>FEV₁ changed by <b>${dL >= 0 ? '+' : '−'}${Math.round(Math.abs(dL) * 1000)} mL</b> (${dPct >= 0 ? '+' : '−'}${Math.abs(dPct).toFixed(0)}% of the baseline value, ${dPred >= 0 ? '+' : '−'}${Math.abs(dPred).toFixed(0)}% of the predicted value).</p>
    <ul>
      <li>Canadian Thoracic Society and GINA asthma criterion (FEV₁ up by at least 12% <i>and</i> at least 200 mL): <b class="${cts ? 'yes' : 'no'}">${cts ? 'met' : 'not met'}</b></li>
      <li>ERS/ATS 2022 standard (FEV₁ or FVC up by more than 10% of the predicted value): <b class="${ers ? 'yes' : 'no'}">${ers ? 'met' : 'not met'}</b></li>
    </ul>
    <p class="small muted">A large response points to asthma (reversible obstruction). In COPD the ratio stays low after a bronchodilator: the diagnosis uses the post-bronchodilator FEV₁/FVC.${goldTxt}</p>`;
}

/* ---------- graphs ---------- */
const GRAPH_TITLES = [
  ['Spirogram: lung volumes and capacities', 'Quiet breathing, a maximal breath in, then a maximal breath out to residual volume, as on the theory page. A spirometer cannot record residual volume: it is shown for teaching.'],
  ['Volume–time curve (forced manoeuvre)', 'Volume breathed out against time during a forced exhalation from total lung capacity. FEV₁ is read at 1 second; FVC is where the curve levels off.'],
  ['Flow–volume loop', 'Flow against volume: a forced breath out (above the line) followed by a forced breath in (below the line).']
];
function setGraph(type) {
  currentGraphType = type;
  document.querySelectorAll('[data-graph]').forEach(b => { const on = +b.dataset.graph === type; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
  $s('chartTitle').textContent = GRAPH_TITLES[type][0];
  $s('chartSub').textContent = GRAPH_TITLES[type][1];
  if (lastParams) startAnimation(lastParams);
}
function startAnimation(p) {
  if (animationId) { cancelAnimationFrame(animationId); animationId = null; }
  if (chartInstance) { chartInstance.destroy(); chartInstance = null; }
  $s('lvLegend').innerHTML = '';
  if (currentGraphType === 0) animateSpirogram(p);
  else if (currentGraphType === 1) animateVolumeTime(p);
  else animateFlowVolume(p);
}
function volumeTimePts(q) {
  const pts = [];
  for (let i = 0; i <= 220; i++) { const t = i / 220 * 6; pts.push({ x: +t.toFixed(3), y: +(q.fvc * (1 - Math.exp(-t / q.tau))).toFixed(3) }); }
  return pts;
}
function spiroLegend(p) {
  const FRC = p.RV + p.ERV, IC = p.TV + p.IRV;
  return [['IRV', p.IRV, '#388E3C'], ['TV', p.TV, '#1565C0'], ['ERV', p.ERV, '#8E24AA'], ['RV', p.RV, '#78909C'],
          ['IC', IC, '#2E7D32'], ['FRC', FRC, '#6A1B9A'], ['VC', p.VC, '#E65100'], ['TLC', p.TLC, '#BF360C']]
    .map(([n, v, c]) => `<span class="lv"><i style="background:${c}"></i><b>${n}</b> ${v.toFixed(2)} L</span>`).join('');
}

/* ---------- run, bronchodilator, record ---------- */
function runSimulation() {
  const p = computeParams(readInputs(), false);
  lastParams = p;
  renderResults(p); renderBD(p); startAnimation(p);
  $s('bdBtn').disabled = false; $s('recBtn').disabled = false;
}
function runBronchodilator() {
  if (!lastParams) return;
  const base = lastParams.afterBD ? lastParams.pre : lastParams;
  const p = computeParams(base, true);
  p.pre = base;
  lastParams = p;
  renderResults(p); renderBD(p); startAnimation(p);
  $s('bdBtn').disabled = true;
}
function recordData() {
  const p = lastParams; if (!p) return;
  const body = $s('recBody');
  if (recordCount === 0) body.innerHTML = '';
  recordCount++;
  const lab = { normal: 'Normal', obstructive: 'Obstructive', mixed: 'Obstructive, low FVC', restrictive: 'Possible restriction' };
  body.insertAdjacentHTML('beforeend', `<tr><td>${recordCount}</td><td>${p.age} y, ${p.ht} cm, ${p.sex === 'male' ? 'M' : 'F'}${p.smoke ? ', smokes' : ''}</td>
    <td>${COND_LABEL[p.cond]}</td><td>${p.afterBD ? 'After bronchodilator' : 'Baseline'}</td>
    <td>${f2(p.fev1)} (${pct(p.fev1, p.pred.FEV1.M)}%)</td><td>${f2(p.fvc)} (${pct(p.fvc, p.pred.FVC.M)}%)</td>
    <td>${f2(p.ratio)}</td><td>${p.PEFR.toFixed(1)}</td><td><span class="badge ${p.pattern}">${lab[p.pattern]}</span></td></tr>`);
}
function clearTable() {
  $s('recBody').innerHTML = '<tr><td colspan="9" class="muted">Nothing recorded yet. Run a test, then select “Record these results”.</td></tr>';
  recordCount = 0;
}

window.Sim = {
  init() {
    const upd = () => {
      $s('ageVal').textContent = $s('ageSlider').value + ' years';
      $s('htVal').textContent = $s('htSlider').value + ' cm';
      $s('condHint').textContent = CONDITIONS[$s('condSelect').value].hint;
    };
    ['ageSlider', 'htSlider'].forEach(id => $s(id).addEventListener('input', upd));
    document.querySelectorAll('.sp-form input, .sp-form select').forEach(el => el.addEventListener('change', () => { upd(); runSimulation(); }));
    $s('runBtn').onclick = runSimulation;
    $s('bdBtn').onclick = runBronchodilator;
    $s('recBtn').onclick = recordData;
    $s('clrBtn').onclick = clearTable;
    document.querySelectorAll('[data-graph]').forEach(b => b.addEventListener('click', () => setGraph(+b.dataset.graph)));
    upd();
    setGraph(0);
    lastParams = computeParams(readInputs(), false);
    renderResults(lastParams); renderBD(lastParams);
    $s('bdBtn').disabled = false; $s('recBtn').disabled = false;
  },
  show() { if (lastParams && window.Chart) startAnimation(lastParams); },
  text() { return Object.values(CONDITIONS).map(c => c.hint).join(' ') + ' ' + GRAPH_TITLES.flat().join(' ') + ' L/s L/min mL GINA ERS/ATS GOLD IRV TV ERV RV IC FRC VC TLC PEF LLN'; }
};

function animateSpirogram(p){
  const {TV,IRV,ERV,RV,VC,TLC} = p;
  const wide = document.getElementById('mainChart').parentNode.clientWidth >= 640;
  const FRC = +(RV+ERV).toFixed(2);
  const quietLow  = FRC;
  const quietHigh = FRC + TV;
  const midTidal  = FRC + TV/2;

  const allPts=[];
  const push=(v)=>allPts.push(+v.toFixed(3));

  // ── Phase 1: Three quiet tidal breaths ───────────────────────
  // Use a cosine-based wave so it starts AND ends at FRC (bottom of TV band)
  // with zero slope — this guarantees a seamless join to the upstroke below.
  // Wave: FRC + TV*(1-cos)/2  → starts at FRC, peaks at FRC+TV, ends back at FRC.
  const nTidal = 189;          // 3 complete cycles
  for(let i=0;i<=nTidal;i++){
    const phase = i/nTidal * 6*Math.PI;   // 3 full cycles
    push(quietLow + (TV/2)*(1 - Math.cos(phase)));
  }
  // At this point allPts ends at quietLow (=FRC), slope = 0. Perfect for upstroke.

  // ── Phase 2: Deep inspiration — FRC up to TLC ────────────────
  // Starts from FRC (same as tidal bottom) with zero slope.
  // Ends at TLC with zero slope (cosine ease-in-out).
  for(let i=1;i<=80;i++){
    const u=i/80;
    const ease=(1-Math.cos(Math.PI*u))/2;
    push(quietLow + ease*(TLC-quietLow));
  }

  // ── Phase 3: Brief hold at TLC ───────────────────────────────
  for(let i=0;i<14;i++) push(TLC);

  // ── Phase 4: Forced expiration TLC → RV ─────────────────────
  // Exponential decay: rapid early fall, slower approach to RV.
  const expK=4.4;
  for(let i=1;i<=110;i++){
    const u=i/110;
    const norm=(Math.exp(-expK*u)-Math.exp(-expK))/(1-Math.exp(-expK));
    push(RV + (TLC-RV)*norm);
  }

  // ── Phase 5: Brief hold at RV ────────────────────────────────
  for(let i=0;i<4;i++) push(RV);

  // ── Phases 6+7: Seamless recovery-into-tidal ─────────────────
  // Avoid a seam between recovery and tidal entirely.
  // Model: a single cosine wave starting at RV, rising through FRC,
  // peaking at quietHigh, then settling into normal tidal oscillation.
  // The first half-cycle (RV → quietHigh → FRC) IS the recovery.
  // Subsequent cycles are normal tidal breathing.
  // Amplitude of the first cycle: (RV → quietHigh) = TV + ERV
  // After the first cycle the wave settles at midTidal with amplitude TV/2.
  // Blend amplitude over first 1.5 cycles so there is no abrupt change.
  const nPost = 150;  // 2.5 cycles total (first half is recovery)
  const ampStart = RV + ERV + TV;   // quietHigh
  const ampBase  = TV/2;
  const midStart = (RV + ampStart)/2;  // midpoint for the expanded first wave
  for(let i=1;i<=nPost;i++){
    const phase = i/nPost * 5*Math.PI;  // 2.5 cycles
    // Blend centre and amplitude from "big recovery swing" → normal tidal
    // over first cycle (0 → 2π = nPost*0.4 steps)
    const t = Math.min(i/(nPost*0.4), 1.0);
    const blend = t*t*(3-2*t);  // smoothstep 0→1
    const centre = midStart + blend*(midTidal - midStart);
    const amp    = (ampStart - RV)/2 * (1-blend) + ampBase * blend;
    push(centre + amp * Math.sin(phase - Math.PI/2));
  }

  const totalPts = allPts.length;
  const timeLabels = allPts.map((_,i)=>+(i/(totalPts-1)*12).toFixed(2));
  const yMax = Math.ceil((TLC+0.45)*2)/2;

  chartInstance = new Chart(document.getElementById('mainChart'),{
    type:'line',
    data:{
      labels:timeLabels,
      datasets:[{
        label:'Lung volume',
        data:new Array(totalPts).fill(null),
        borderColor:'#1565C0',
        borderWidth:3,
        fill:false,
        pointRadius:0,
        cubicInterpolationMode:'monotone',
        tension:0.38
      }]
    },
    options:{
      responsive:true,
      maintainAspectRatio:false,
      animation:{duration:0},
      layout:{padding:{right:wide?258:6,left:4,top:8,bottom:4}},
      scales:{
        x:{
          title:{display:true,text:'Time (s)',font:{size:12,weight:'600'}},
          min:0,max:12,
          ticks:{autoSkip:false,maxRotation:0,callback:(v,i)=>{const s=timeLabels[i]; return (i===0||Math.floor(s)!==Math.floor(timeLabels[i-1]))&&Math.floor(s)%2===0 ? Math.floor(s) : '';}},
          grid:{color:c=>{const i=c.index; return (i===0||Math.floor(timeLabels[i])!==Math.floor(timeLabels[i-1]))?'#e0e0e0':'transparent';}}
        },
        y:{
          title:{display:true,text:'Lung volume (L)',font:{size:12,weight:'600'}},
          min:0,max:yMax,
          ticks:{stepSize:0.5},
          grid:{color:'#e0e0e0'}
        }
      },
      plugins:{legend:{display:false},tooltip:{callbacks:{label:ctx=>'Volume: '+ctx.parsed.y.toFixed(2)+' L'}}}
    },
    plugins:[{
      id:'spiro-polish',
      beforeDraw(chart){
        const {ctx,scales:{y},chartArea:{left,right}}=chart;
        const bandRight=right;
        const bands=[
          {bot:0,        top:RV,       color:'rgba(120,144,156,0.18)'},
          {bot:RV,       top:FRC,      color:'rgba(171,71,188,0.13)'},
          {bot:FRC,      top:quietHigh,color:'rgba(66,165,245,0.16)'},
          {bot:quietHigh,top:TLC,      color:'rgba(102,187,106,0.15)'}
        ];
        ctx.save();
        bands.forEach(b=>{
          const yy1=y.getPixelForValue(b.top), yy2=y.getPixelForValue(b.bot);
          ctx.fillStyle=b.color;
          ctx.fillRect(left,yy1,bandRight-left,yy2-yy1);
        });
        [
          {v:RV,c:'#78909C'},{v:FRC,c:'#AB47BC'},{v:quietHigh,c:'#64B5F6'},{v:TLC,c:'#66BB6A'}
        ].forEach(l=>{
          const yy=y.getPixelForValue(l.v);
          ctx.setLineDash([5,4]); ctx.strokeStyle=l.c; ctx.lineWidth=1.1;
          ctx.beginPath(); ctx.moveTo(left,yy); ctx.lineTo(bandRight,yy); ctx.stroke();
        });
        ctx.restore();
      },
      afterDraw(chart){
        const drawn = chart.data.datasets[0].data.filter(v=>v!==null).length;
        if(drawn < 5 || !wide) return;

        const {ctx,scales:{y},chartArea:{right}}=chart;
        ctx.save();
        ctx.setLineDash([]);

        // ── Band colours (match beforeDraw shading) ──────────────
        const COL = {
          RV:  {fill:'rgba(120,144,156,0.22)', stroke:'#78909C', text:'#37474F'},
          ERV: {fill:'rgba(171,71,188,0.18)',  stroke:'#8E24AA', text:'#4A148C'},
          TV:  {fill:'rgba(66,165,245,0.22)',  stroke:'#1565C0', text:'#0D47A1'},
          IRV: {fill:'rgba(102,187,106,0.22)', stroke:'#388E3C', text:'#1B5E20'},
          IC:  {fill:'rgba(76,175,80,0.16)',   stroke:'#2E7D32', text:'#1B5E20'},
          FRC: {fill:'rgba(156,39,176,0.14)',  stroke:'#6A1B9A', text:'#4A148C'},
          VC:  {fill:'rgba(230,81,0,0.14)',    stroke:'#E65100', text:'#BF360C'},
          TLC: {fill:'rgba(191,54,12,0.14)',   stroke:'#BF360C', text:'#7B1600'}
        };

        const gap=4, bW=58;
        const c1=right+gap, c2=c1+bW+gap, c3=c2+bW+gap, c4=c3+bW+gap;

        // ── Box helper ────────────────────────────────────────────
        // lines = [{text, bold, size}]  size defaults 10
        function box(xL, yBot_V, yTop_V, col, lines){
          const yT=y.getPixelForValue(yTop_V), yB=y.getPixelForValue(yBot_V);
          const h=yB-yT, mid=(yT+yB)/2, w=bW;
          // fill
          ctx.fillStyle=col.fill;
          ctx.fillRect(xL,yT,w,h);
          // border
          ctx.strokeStyle=col.stroke; ctx.lineWidth=1.2;
          ctx.strokeRect(xL,yT,w,h);
          // text
          ctx.textAlign='center'; ctx.textBaseline='middle';
          const lh=12;
          const totalH=lines.length*lh;
          lines.forEach((ln,i)=>{
            ctx.font=(ln.bold?'bold ':'')+((ln.size||10)+'px sans-serif');
            ctx.fillStyle=col.text;
            const oy=mid - totalH/2 + lh*0.5 + i*lh;
            ctx.fillText(ln.text, xL+w/2, oy);
          });
        }

        // ── Column 1: Primary volumes ─────────────────────────────
        box(c1, FRC+TV, TLC, COL.IRV, [
          {text:'IRV',bold:true,size:11},
          {text:'Inspiratory'},
          {text:'Reserve'},
          {text:'Volume'}
        ]);
        // TV box — two compact lines
        box(c1, FRC, FRC+TV, COL.TV, [
          {text:'TV',bold:true,size:11},
          {text:'Tidal Volume',bold:false,size:9}
        ]);
        box(c1, RV, FRC, COL.ERV, [
          {text:'ERV',bold:true,size:11},
          {text:'Expiratory'},
          {text:'Reserve'},
          {text:'Volume'}
        ]);
        box(c1, 0, RV, COL.RV, [
          {text:'RV',bold:true,size:11},
          {text:'Residual'},
          {text:'Volume'}
        ]);

        // ── Column 2: IC and FRC ──────────────────────────────────
        box(c2, FRC, TLC, COL.IC, [
          {text:'IC',bold:true,size:11},
          {text:'Inspiratory'},
          {text:'Capacity'}
        ]);
        box(c2, 0, FRC, COL.FRC, [
          {text:'FRC',bold:true,size:11},
          {text:'Functional'},
          {text:'Residual'},
          {text:'Capacity'}
        ]);

        // ── Column 3: VC + RV repeat ──────────────────────────────
        box(c3, RV, TLC, COL.VC, [
          {text:'VC',bold:true,size:11},
          {text:'Vital'},
          {text:'Capacity'}
        ]);
        box(c3, 0, RV, COL.RV, [
          {text:'RV',bold:true,size:11},
          {text:'Residual'},
          {text:'Volume'}
        ]);

        // ── Column 4: TLC full height ─────────────────────────────
        box(c4, 0, TLC, COL.TLC, [
          {text:'TLC',bold:true,size:11},
          {text:'Total Lung'},
          {text:'Capacity'}
        ]);

        ctx.restore();
      }
    }]
  });

  let idx=0;
  const speed=5;
  function frame(){
    if(!chartInstance) return;
    const end=Math.min(idx+speed,totalPts);
    for(let i=idx;i<end;i++) chartInstance.data.datasets[0].data[i]=allPts[i];
    idx=end;
    chartInstance.update('none');
    if(idx<totalPts) animationId=requestAnimationFrame(frame);
  }
  animationId=requestAnimationFrame(frame);

  // On narrow screens the volume boxes do not fit beside the graph: list them below it.
  document.getElementById('lvLegend').innerHTML = wide ? '' : spiroLegend(p);
}

// ============================================================
// GRAPH 2 — VOLUME-TIME  (reference image 2)
// ============================================================
function animateVolumeTime(p){
  const {fvc,fev1,tau}=p;
  const steps=220;
  const allPts=volumeTimePts(p);
  const yMax=Math.ceil((Math.max(fvc, p.pre ? p.pre.fvc : 0)+0.35)*2)/2;

  chartInstance = new Chart(document.getElementById('mainChart'),{
    type:'line',
    data:{datasets:[{
      label:'Forced exhaled volume',
      data:[],
      parsing:false,
      borderColor:'#7B2226',
      backgroundColor:'rgba(123,34,38,0.08)',
      borderWidth:3,
      fill:true,
      pointRadius:0,
      cubicInterpolationMode:'monotone',
      tension:0.28
    }].concat(p.pre ? [{
      label:'Before bronchodilator',
      data:volumeTimePts(p.pre),
      parsing:false,
      borderColor:'#94A3B8',
      borderDash:[6,5],
      borderWidth:2,
      fill:false,
      pointRadius:0,
      tension:0.28
    }] : [])},
    options:{
      responsive:true,maintainAspectRatio:false,animation:{duration:0},
      layout:{padding:{right:36,top:8}},
      scales:{
        x:{type:'linear',title:{display:true,text:'Time (seconds)',font:{size:12,weight:'600'}},min:0,max:6,ticks:{stepSize:1},grid:{color:'#e0e0e0'}},
        y:{title:{display:true,text:'Volume exhaled (L)',font:{size:12,weight:'600'}},min:0,max:yMax,ticks:{stepSize:0.5},grid:{color:'#e0e0e0'}}
      },
      plugins:{legend:{display:false},tooltip:{callbacks:{label:ctx=>'Volume: '+ctx.parsed.y.toFixed(2)+' L'}}}
    },
    plugins:[{
      id:'volume-time-annotations',
      afterDraw(chart){
        const drawn=chart.data.datasets[0].data.length;
        if(drawn<8) return;
        const {ctx,scales:{x,y},chartArea:{left,right,top,bottom}}=chart;
        const maxT=chart.data.datasets[0].data[drawn-1].x;
        ctx.save();

        // FVC plateau
        const yFvc=y.getPixelForValue(fvc);
        ctx.setLineDash([7,5]); ctx.strokeStyle='#1565C0'; ctx.lineWidth=1.6;
        ctx.beginPath(); ctx.moveTo(left,yFvc); ctx.lineTo(right,yFvc); ctx.stroke();
        ctx.setLineDash([]); ctx.fillStyle='#1565C0'; ctx.font='bold 12px sans-serif';
        ctx.fillText('FVC = '+fvc.toFixed(2)+' L', left+8, yFvc-8);

        // FEV1 at exactly 1 second.
        if(maxT>=1){
          const xOne=x.getPixelForValue(1), yFev=y.getPixelForValue(fev1);
          ctx.setLineDash([7,5]); ctx.strokeStyle='#1976D2'; ctx.lineWidth=1.6;
          ctx.beginPath(); ctx.moveTo(xOne,bottom); ctx.lineTo(xOne,yFev); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(left,yFev); ctx.lineTo(xOne,yFev); ctx.stroke();
          ctx.setLineDash([]); ctx.fillStyle='#1976D2'; ctx.font='bold 12px sans-serif';
          ctx.fillText('FEV₁ = '+fev1.toFixed(2)+' L', left+8, yFev-8);
          ctx.fillText('1 s', xOne-9, bottom+14);
        }

        // Tangent/PEFR label removed per user request.

        if(p.pattern==='obstructive' || p.pattern==='mixed'){
          ctx.fillStyle='#E65100'; ctx.font='bold 11px sans-serif';
          ctx.fillText('Obstructive pattern: slower approach to plateau', x.getPixelForValue(2.05), y.getPixelForValue(fvc*0.55));
        }
        ctx.restore();
      }
    }]
  });

  let idx=0;
  const speed=3;
  function frame(){
    if(!chartInstance) return;
    const end=Math.min(idx+speed,allPts.length);
    for(let i=idx;i<end;i++) chartInstance.data.datasets[0].data.push(allPts[i]);
    idx=end;
    chartInstance.update('none');
    if(idx<allPts.length) animationId=requestAnimationFrame(frame);
  }
  animationId=requestAnimationFrame(frame);
}

// ============================================================
// GRAPH 3 — FLOW-VOLUME LOOP  (reference image 3)
// X-axis = Volume(L) reversed so the 0 label is on the RIGHT
// TLC starts on the LEFT at the y-axis; RV ends on the RIGHT near 1.2 L
// Y-axis = Flow(L/s), expiration ABOVE zero, inspiration BELOW
// ============================================================
function loopPts(q){
  const {fvc,PEFR,RV,TLC}=q;
  const steps=150;
  const expPts=[];
  const insPts=[];
  const peakAt=0.10;

  // ── EXPIRATION: left-skewed bell — rapid rise then long tail ──
  // Peak occurs very early (~10% of FVC from TLC), then a smooth
  // power-law descent to RV. Starts and ends exactly on the x-axis.
  for(let i=0;i<=steps;i++){
    const frac=i/steps;                  // 0=TLC, 1=RV
    const vol=TLC - fvc*frac;
    let flow;
    if(frac<peakAt){
      // Sharp near-linear rise to PEFR
      flow=PEFR*(frac/peakAt);
    } else {
      const rem=(1-frac)/(1-peakAt);     // 1 at peak → 0 at RV
      flow=PEFR*Math.pow(rem,q.shape);
    }
    expPts.push({x:+vol.toFixed(3),y:+flow.toFixed(3)});
  }
  expPts[0]            ={x:+TLC.toFixed(3),y:0};   // starts on x-axis at TLC
  expPts[expPts.length-1]={x:+RV.toFixed(3), y:0};  // ends on x-axis at RV

  // ── INSPIRATION: right-skewed semicircle ──────────────────────
  // Travels from RV back to TLC below the x-axis.
  // Shape: gradual descent to peak flow (negative), then quick
  // return to zero — peak is skewed toward the RV (right) side.
  // Uses a beta-distribution-shaped curve:
  //   f(t) = t^a * (1-t)^b, normalised to -inspPeak
  // With a < b the peak is skewed toward t=0 (RV side = right on chart).
  const inspPeak = Math.max(0.8, PEFR*0.65);
  const a=1.4, b=1.4;   // near-symmetrical semicircle: peak inspiratory flow near mid-volume
  // Pre-compute normalisation: max of t^a*(1-t)^b
  const tPeak=a/(a+b);
  const normFactor=Math.pow(tPeak,a)*Math.pow(1-tPeak,b);
  for(let i=0;i<=steps;i++){
    const frac=i/steps;                  // 0=RV, 1=TLC
    const vol=RV + fvc*frac;
    const shape=Math.pow(frac,a)*Math.pow(1-frac,b)/normFactor;
    insPts.push({x:+vol.toFixed(3),y:+(-inspPeak*shape).toFixed(3)});
  }
  insPts[0]             ={x:+RV.toFixed(3), y:0};   // starts on x-axis at RV
  insPts[insPts.length-1]={x:+TLC.toFixed(3),y:0};  // ends on x-axis at TLC (loop closure)

  return {expPts,insPts,inspPeak,steps,peakAt};
}

function animateFlowVolume(p){
  const {fvc,PEFR,RV,TLC}=p;
  const {expPts,insPts,inspPeak,steps,peakAt}=loopPts(p);
  const pre = p.pre ? loopPts(p.pre) : null;
  const yAbs=Math.ceil(Math.max(PEFR,inspPeak,pre?pre.inspPeak:0,p.pre?p.pre.PEFR:0)+0.6);
  chartInstance = new Chart(document.getElementById('mainChart'),{
    type:'scatter',
    data:{datasets:[
      {label:'Expiration',data:[],parsing:false,borderColor:'#1565C0',backgroundColor:'rgba(21,101,192,0.08)',showLine:true,fill:true,pointRadius:0,borderWidth:3,tension:0.4},
      {label:'Inspiration',data:[],parsing:false,borderColor:'#00897B',backgroundColor:'rgba(0,137,123,0.07)',showLine:true,fill:true,pointRadius:0,borderWidth:3,tension:0.4}
    ].concat(pre ? [{label:'Before bronchodilator',data:pre.expPts.concat(pre.insPts),parsing:false,borderColor:'#94A3B8',borderDash:[6,5],showLine:true,fill:false,pointRadius:0,borderWidth:2,tension:0.4}] : [])},
    options:{
      responsive:true,maintainAspectRatio:false,animation:{duration:0},
      layout:{padding:{right:42,top:10,bottom:10}},
      scales:{
        x:{type:'linear',reverse:true,title:{display:true,text:'Volume (L)',font:{size:12,weight:'600'}},min:0,max:Math.ceil((Math.max(TLC,p.pre?p.pre.TLC:0)+0.25)*2)/2,ticks:{stepSize:0.5},grid:{color:'#e0e0e0'}},
        y:{title:{display:true,text:'Flow (L/s)',font:{size:12,weight:'600'}},min:-yAbs,max:yAbs,ticks:{stepSize:1},grid:{color:(ctx)=>ctx.tick.value===0?'#37474F':'#e0e0e0',lineWidth:(ctx)=>ctx.tick.value===0?2:1}}
      },
      plugins:{legend:{display:true,position:'bottom',labels:{boxWidth:12,usePointStyle:true}},tooltip:{callbacks:{label:ctx=>'Volume '+ctx.parsed.x.toFixed(2)+' L, Flow '+ctx.parsed.y.toFixed(2)+' L/s'}}}
    },
    plugins:[{
      id:'flow-volume-annotations',
      afterDraw(chart){
        const expDrawn=chart.data.datasets[0].data.length;
        if(expDrawn<5) return;
        const {ctx,scales:{x,y},chartArea:{left,right,bottom}}=chart;
        const yZero=y.getPixelForValue(0);
        const xTLC=x.getPixelForValue(TLC); // left side of the loop
        const xRV=x.getPixelForValue(RV);   // residual volume is shown near 1.2 L; 0 remains on far right
        const peak=expPts[Math.round(steps*peakAt)];
        ctx.save();
        ctx.fillStyle='#546E7A'; ctx.font='bold 11px sans-serif'; ctx.textAlign='center';
        ctx.fillText('TLC',xTLC,bottom-34);
        ctx.fillText('RV ≈ '+RV.toFixed(1)+' L',xRV,bottom-34);

        ctx.strokeStyle='#E65100'; ctx.lineWidth=1.5; ctx.setLineDash([]);
        ctx.beginPath(); ctx.moveTo(xTLC,bottom-26); ctx.lineTo(xTLC,bottom-20); ctx.lineTo(xRV,bottom-20); ctx.lineTo(xRV,bottom-26); ctx.stroke();
        ctx.fillStyle='#E65100'; ctx.font='bold 11px sans-serif';
        ctx.fillText('FVC = '+fvc.toFixed(2)+' L',(xTLC+xRV)/2,bottom-6);

        ctx.fillStyle='#1565C0'; ctx.font='bold 12px sans-serif'; ctx.textAlign='left';
        // PEFR now occurs close to TLC/y-axis, matching the reference image.
        ctx.fillText('PEF = '+PEFR.toFixed(1)+' L/s', x.getPixelForValue(peak.x)+8, y.getPixelForValue(peak.y)-8);
        ctx.fillStyle='#546E7A'; ctx.font='11px sans-serif';
        if(expDrawn>35) ctx.fillText('Expiration', x.getPixelForValue(RV+fvc*0.55), y.getPixelForValue(PEFR*0.58));
        if(chart.data.datasets[1].data.length>30) ctx.fillText('Inspiration', x.getPixelForValue(RV+fvc*0.50), y.getPixelForValue(-inspPeak*0.62));
        if((p.pattern==='obstructive'||p.pattern==='mixed') && expDrawn>70){
          ctx.fillStyle='#E65100'; ctx.font='bold 11px sans-serif';
          ctx.fillText('Scooped expiratory limb', x.getPixelForValue(RV+fvc*0.28), y.getPixelForValue(PEFR*0.22));
        }
        if(p.pattern==='restrictive' && expDrawn>70){
          ctx.fillStyle='#880E4F'; ctx.font='bold 11px sans-serif';
          ctx.fillText('Narrow, low-volume loop', x.getPixelForValue(RV+fvc*0.32), y.getPixelForValue(PEFR*0.28));
        }
        ctx.restore();
      }
    }]
  });

  let idx=0;
  const speed=3;
  function frameExp(){
    if(!chartInstance) return;
    const end=Math.min(idx+speed,expPts.length);
    for(let i=idx;i<end;i++) chartInstance.data.datasets[0].data.push(expPts[i]);
    idx=end; chartInstance.update('none');
    if(idx<expPts.length) animationId=requestAnimationFrame(frameExp);
    else {idx=0; animationId=requestAnimationFrame(frameIns);}
  }
  function frameIns(){
    if(!chartInstance) return;
    const end=Math.min(idx+speed,insPts.length);
    for(let i=idx;i<end;i++) chartInstance.data.datasets[1].data.push(insPts[i]);
    idx=end; chartInstance.update('none');
    if(idx<insPts.length) animationId=requestAnimationFrame(frameIns);
  }
  animationId=requestAnimationFrame(frameExp);
}

