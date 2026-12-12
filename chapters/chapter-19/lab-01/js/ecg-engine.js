/* =====================================================================
   ECG waveform engine (synthesized lead II).
   Each rhythm schedules atrial events (A: P waves) and ventricular events
   (V: QRS–T complexes); some add a baseline (fibrillation, flutter waves).
   Used by the live monitor (monitor.js), the rhythm strips tab and the quiz
   (ECG.drawStrip draws a still 6-second strip on ECG paper).
   Waveforms are drawn for teaching and are not real client data.
   ===================================================================== */
"use strict";

function gauss(t, c, sd) { const d = t - c; return Math.exp(-(d * d) / (2 * sd * sd)); }
function mulberry32(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
// smooth step up at a and down at b (used for ST segments)
function plateau(t, a, b, k) { return 1 / (1 + Math.exp(-(t - a) / k)) / (1 + Math.exp((t - b) / k)); }

function pWave(t, a) {
  if (a.retrograde) return -0.10 * gauss(t, a.t, 0.013);
  if (a.pac) return 0.12 * gauss(t, a.t, 0.019);          // premature P: slightly different shape
  return 0.15 * gauss(t, a.t, 0.025);
}

function complexAt(t, e) {
  const tc = e.t;
  switch (e.kind) {
    case 'normal': {
      let v = 0;
      v += -0.10 * gauss(t, tc - 0.026, 0.009);
      v += 1.00 * gauss(t, tc, 0.0085);
      v += -0.23 * gauss(t, tc + 0.026, 0.011);
      v += 0.30 * gauss(t, tc + 0.20, 0.045);
      return v;
    }
    case 'stemi': {               // ST elevation (lead II, as in an inferior MI)
      let v = 0;
      v += -0.10 * gauss(t, tc - 0.026, 0.009);
      v += 1.00 * gauss(t, tc, 0.0085);
      v += -0.12 * gauss(t, tc + 0.024, 0.009);
      v += 0.30 * plateau(t, tc + 0.035, tc + 0.20, 0.010);
      v += 0.28 * gauss(t, tc + 0.20, 0.050);
      return v;
    }
    case 'nstemi': {              // ST depression with T-wave inversion
      let v = 0;
      v += -0.10 * gauss(t, tc - 0.026, 0.009);
      v += 1.00 * gauss(t, tc, 0.0085);
      v += -0.23 * gauss(t, tc + 0.026, 0.011);
      v += -0.20 * plateau(t, tc + 0.045, tc + 0.15, 0.012);
      v += -0.34 * gauss(t, tc + 0.22, 0.045);
      return v;
    }
    case 'pvc': {
      let v = 0;
      v += 1.28 * gauss(t, tc, 0.030);
      v += -0.50 * gauss(t, tc + 0.060, 0.034);
      v += -0.55 * gauss(t, tc + 0.165, 0.060);
      return v;
    }
    case 'vt': {
      let v = 0;
      v += 1.00 * gauss(t, tc, 0.034);
      v += -0.78 * gauss(t, tc + 0.065, 0.044);
      return v;
    }
    case 'escape': {
      let v = 0;
      v += 0.92 * gauss(t, tc, 0.024);
      v += -0.34 * gauss(t, tc + 0.055, 0.032);
      v += -0.36 * gauss(t, tc + 0.210, 0.060);
      return v;
    }
    case 'paced': {               // pacing spike, then a wide QRS and an opposite T wave
      let v = 0;
      v += 1.5 * gauss(t, tc - 0.045, 0.0035);
      v += -0.15 * gauss(t, tc - 0.038, 0.004);
      v += 0.85 * gauss(t, tc, 0.030);
      v += -0.45 * gauss(t, tc + 0.060, 0.032);
      v += -0.38 * gauss(t, tc + 0.230, 0.060);
      return v;
    }
  }
  return 0;
}

/* ---- rhythm definitions ----
   ab: short label, name: full name, rate: typical rate drawn (for captions),
   noRate: no countable QRS, alarm: life-threatening (monitor alarm) */
const PR = 0.16;
const sinusBeats = (s, u, RR, kind) => { while (s.tv < u) { s.tv += RR; s.A.push({ t: s.tv - PR }); s.V.push({ t: s.tv, kind: kind || 'normal' }); } };

const RHYTHMS = {
  nsr: { ab: 'NSR', name: 'Normal Sinus Rhythm',
    init(s) { s.tv = 0; },
    extend(s, u) { sinusBeats(s, u, 60 / (s.nsr_hr || 75)); } },

  sbrad: { ab: 'SB', name: 'Sinus Bradycardia',
    init(s) { s.tv = 0; },
    extend(s, u) { sinusBeats(s, u, 60 / 50); } },

  stach: { ab: 'STach', name: 'Sinus Tachycardia',
    init(s) { s.tv = 0; },
    extend(s, u) { sinusBeats(s, u, 0.48); } },

  sarr: { ab: 'Sinus arrh.', name: 'Sinus Arrhythmia',
    init(s) { s.tv = 0; },
    // R–R interval lengthens and shortens with breathing (about one breath every 4 s)
    extend(s, u) { while (s.tv < u) { s.tv += 0.84 + 0.20 * Math.sin(2 * Math.PI * s.tv / 4.2); s.A.push({ t: s.tv - PR }); s.V.push({ t: s.tv, kind: 'normal' }); } } },

  pac: { ab: 'PAC', name: 'Premature Atrial Contractions',
    init(s) { s.tv = 0; s.i = 0; },
    // every 4th beat comes early with a different P wave; the pause after it is not compensatory
    extend(s, u) { while (s.tv < u) { s.i++; const early = s.i % 4 === 0; s.tv += early ? 0.52 : 0.82; s.A.push({ t: s.tv - PR, pac: early }); s.V.push({ t: s.tv, kind: 'normal' }); } } },

  afib: { ab: 'AFib', name: 'Atrial Fibrillation',
    init(s) { s.tv = 0; },
    extend(s, u) { while (s.tv < u) { s.tv += 0.36 + s.rng() * 0.50; s.V.push({ t: s.tv, kind: 'normal' }); } },
    baseline(t) { return 0.055 * Math.sin(2 * Math.PI * 7 * t) + 0.04 * Math.sin(2 * Math.PI * 11.3 * t + 1.1) + 0.025 * Math.sin(2 * Math.PI * 5.1 * t + 2.4); } },

  aflut: { ab: 'AFL', name: 'Atrial Flutter',
    init(s) { s.tv = 0; },
    extend(s, u) { while (s.tv < u) { s.tv += 0.80; s.V.push({ t: s.tv, kind: 'normal' }); } },
    baseline(t) {
      const ph = ((t * 5.0) % 1 + 1) % 1;
      return ph < 0.75 ? 0.28 * (0.5 - ph / 0.75) : 0.28 * (-0.5 + (ph - 0.75) / 0.25);
    } },

  svt: { ab: 'SVT', name: 'Supraventricular Tachycardia',
    init(s) { s.tv = 0; },
    extend(s, u) { while (s.tv < u) { s.tv += 0.34; s.V.push({ t: s.tv, kind: 'normal' }); s.A.push({ t: s.tv + 0.08, retrograde: true }); } } },

  junct: { ab: 'JR', name: 'Junctional Rhythm',
    init(s) { s.tv = 0; },
    // impulse from the AV junction: inverted (retrograde) P wave just before a narrow QRS
    extend(s, u) { while (s.tv < u) { s.tv += 1.20; s.A.push({ t: s.tv - 0.07, retrograde: true }); s.V.push({ t: s.tv, kind: 'normal' }); } } },

  pvc: { ab: 'PVC', name: 'Premature Ventricular Contractions',
    init(s) { s.tv = 0; s.i = 0; },
    extend(s, u) { while (s.tv < u) { s.i++; const exp = s.tv + 0.80; if (s.i % 5 === 0) { s.V.push({ t: exp - 0.30, kind: 'pvc' }); s.tv = exp; } else { s.A.push({ t: exp - PR }); s.V.push({ t: exp, kind: 'normal' }); s.tv = exp; } } } },

  vtach: { ab: 'VT', name: 'Ventricular Tachycardia', alarm: true,
    init(s) { s.tv = 0; },
    extend(s, u) { while (s.tv < u) { s.tv += 0.325; s.V.push({ t: s.tv, kind: 'vt' }); } } },

  torsades: { ab: 'TdP', name: 'Torsades de Pointes', noRate: true, alarm: true,
    init() {}, extend() {},
    // polymorphic VT: the complexes grow and shrink as they twist around the baseline
    baseline(t) {
      const env = 0.18 + 0.82 * Math.abs(Math.sin(Math.PI * t / 2.6));
      const flip = Math.sin(Math.PI * t / 2.6) >= 0 ? 1 : -1;
      const w = Math.sin(2 * Math.PI * 4.0 * t);
      return 0.95 * env * flip * (Math.sign(w) * Math.pow(Math.abs(w), 0.7)) - 0.15 * env * Math.sin(2 * Math.PI * 8 * t + 0.6);
    } },

  vfib: { ab: 'VF', name: 'Ventricular Fibrillation', noRate: true, alarm: true,
    init() {}, extend() {},
    baseline(t) {
      const amp = 0.42 + 0.20 * Math.sin(2 * Math.PI * 0.6 * t + 0.5);
      const v = Math.sin(2 * Math.PI * 4.4 * t) + 0.75 * Math.sin(2 * Math.PI * 7.1 * t + 1.2) + 0.55 * Math.sin(2 * Math.PI * 10.3 * t + 2.7);
      return amp * v / 2.3 + 0.04 * Math.sin(2 * Math.PI * 23 * t + t);
    } },

  asystole: { ab: 'Asys', name: 'Asystole', noRate: true, alarm: true,
    init() {}, extend() {},
    baseline(t) { return 0.018 * Math.sin(2 * Math.PI * 0.28 * t) + 0.008 * Math.sin(2 * Math.PI * 1.7 * t + 1); } },

  avb1: { ab: '1° AVB', name: 'First-Degree AV Block',
    init(s) { s.tv = 0; },
    extend(s, u) { while (s.tv < u) { s.tv += 0.84; s.A.push({ t: s.tv - 0.30 }); s.V.push({ t: s.tv, kind: 'normal' }); } } },

  avb2m1: { ab: 'Mobitz I', name: '2° AV Block · Mobitz I (Wenckebach)',
    init(s) { s.tp = 0; s.c = 0; },
    extend(s, u) { while (s.tp < u) { s.tp += 0.84; s.A.push({ t: s.tp }); if (s.c < 3) { s.V.push({ t: s.tp + 0.18 + s.c * 0.08, kind: 'normal' }); } s.c = (s.c + 1) % 4; } } },

  avb2m2: { ab: 'Mobitz II', name: '2° AV Block · Mobitz II',
    init(s) { s.tp = 0; s.c = 0; },
    extend(s, u) { while (s.tp < u) { s.tp += 0.76; s.A.push({ t: s.tp }); if (s.c < 2) { s.V.push({ t: s.tp + 0.20, kind: 'normal' }); } s.c = (s.c + 1) % 3; } } },

  avb3: { ab: '3° AVB', name: 'Third-Degree (Complete) AV Block',
    init(s) { s.ta = 0; s.tve = 0.35; },
    extend(s, u) { while (s.ta < u) { s.ta += 0.70; s.A.push({ t: s.ta }); } while (s.tve < u) { s.tve += 1.55; s.V.push({ t: s.tve, kind: 'escape' }); } } },

  paced: { ab: 'Paced', name: 'Ventricular Paced Rhythm',
    init(s) { s.tv = 0; },
    extend(s, u) { while (s.tv < u) { s.tv += 60 / 70; s.V.push({ t: s.tv, kind: 'paced' }); } } },

  stemi: { ab: 'STEMI', name: 'ST-Elevation Myocardial Infarction',
    init(s) { s.tv = 0; },
    extend(s, u) { sinusBeats(s, u, 0.75, 'stemi'); } },

  nstemi: { ab: 'NSTEMI', name: 'Non-ST-Elevation MI (ST depression, T inversion)',
    init(s) { s.tv = 0; },
    extend(s, u) { sinusBeats(s, u, 0.75, 'nstemi'); } }
};
const ORDER = ['nsr', 'sbrad', 'stach', 'sarr', 'pac', 'afib', 'aflut', 'svt', 'junct', 'pvc', 'vtach', 'torsades', 'vfib', 'asystole',
  'avb1', 'avb2m1', 'avb2m2', 'avb3', 'paced', 'stemi', 'nstemi'];

/* ---- still strips (rhythm strips tab and quiz) ---- */
window.ECG = (function () {
  function newState(key, seed, hr) {
    const def = RHYTHMS[key];
    const s = { A: [], V: [], rng: mulberry32(seed != null ? seed : 0xC0FFEE + key.length * 7 + ORDER.indexOf(key) * 131), nsr_hr: hr };
    if (def.init) def.init(s);
    return s;
  }
  function voltage(def, s, t) {
    let v = def.baseline ? def.baseline(t) : 0;
    for (const a of s.A) if (t > a.t - .2 && t < a.t + .2) v += pWave(t, a);
    for (const e of s.V) if (t > e.t - .1 && t < e.t + .45) v += complexAt(t, e);
    return v;
  }
  // samples of `seconds` of rhythm `key`, starting `start` seconds in (default skips the first beat)
  function sample(key, { seconds = 6, seed, hr, start = 0.5, rate = 500 } = {}) {
    const def = RHYTHMS[key], s = newState(key, seed, hr);
    def.extend(s, start + seconds + 1);
    const n = Math.round(seconds * rate), out = new Float32Array(n + 1);
    for (let i = 0; i <= n; i++) out[i] = voltage(def, s, start + i / rate);
    return out;
  }
  /* draw on a canvas sized by CSS: ECG paper at 25 mm/s and 10 mm/mV, scaled to fit the width.
     opts: seconds (6), seed, hr, start, marks (3-second tick marks, default true) */
  function drawStrip(cv, key, opts = {}) {
    const seconds = opts.seconds || 6;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = cv.clientWidth || 600, h = cv.clientHeight || Math.round(w * 30 / (seconds * 25));
    cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
    const ctx = cv.getContext('2d'), W = cv.width, H = cv.height;
    const mm = W / (seconds * 25);                 // pixels per millimetre
    const base = Math.round(H * 0.56);
    ctx.fillStyle = '#fff6f6'; ctx.fillRect(0, 0, W, H);
    const lines = (step, col, lw) => {
      ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.beginPath();
      for (let x = 0; x <= W + 1; x += step) { ctx.moveTo(Math.round(x) + .5, 0); ctx.lineTo(Math.round(x) + .5, H); }
      for (let y = base % step; y <= H; y += step) { ctx.moveTo(0, Math.round(y) + .5); ctx.lineTo(W, Math.round(y) + .5); }
      ctx.stroke();
    };
    if (mm >= 2.2) lines(mm, 'rgba(229,86,86,.22)', 1);
    lines(mm * 5, 'rgba(214,48,48,.48)', Math.max(1, dpr * .9));
    // 3-second marks along the top edge, as on monitor printouts
    if (opts.marks !== false) {
      ctx.strokeStyle = '#7f1d1d'; ctx.lineWidth = 2 * dpr;
      for (let sec = 0; sec <= seconds; sec += 3) { const x = Math.min(W - dpr, Math.max(dpr, sec * 25 * mm)); ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 9 * dpr); ctx.stroke(); }
    }
    const rate = Math.max(250, Math.ceil(W / seconds));
    const v = sample(key, { seconds, seed: opts.seed, hr: opts.hr, start: opts.start, rate });
    ctx.strokeStyle = '#161616'; ctx.lineWidth = Math.max(1.3, 1.5 * dpr); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    ctx.beginPath();
    for (let i = 0; i < v.length; i++) {
      const x = i / rate * 25 * mm, y = base - v[i] * 10 * mm;
      i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
    }
    ctx.stroke();
  }
  return { RHYTHMS, ORDER, sample, drawStrip };
})();
