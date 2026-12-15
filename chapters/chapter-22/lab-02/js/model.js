/* =====================================================================
   Shared teaching model for gas exchange and the ABG.
   Simplified, calibrated for learning, NOT clinical equations.

   Alveolar ventilation   VA = (VT − dead space) × RR
   PaCO2 = 0.863 × VCO2 / VA                (clamped to a teaching range)
   Alveolar gas equation  PAO2 = FiO2 × (Patm − 47) − PaCO2 / 0.8
   End-capillary PO2 = PAO2 − a diffusion gap (normal / thick / severe)
   A right-to-left shunt mixes end-capillary and mixed venous O2 content;
   PaO2 is solved back from the mixed oxygen content.
   SaO2 from the Severinghaus dissociation equation.
   HCO3- acute rule: +1 mmol/L per 10 mmHg rise in PaCO2, −2 per 10 fall.
   pH from Henderson–Hasselbalch.
   ===================================================================== */
window.GasModel = (function () {
  const HB = 15;        // g/dL
  const Q = 5;          // L/min cardiac output
  const VO2 = 250;      // mL/min
  const VCO2 = 200;     // mL/min
  const DEADSPACE = 150;// mL
  const ALT = [[760, 'Sea level'], [674, '1500 m'], [526, '3500 m']];
  const MEMBRANE = [0, 15, 35];               // extra diffusion gap (mmHg)
  const MEMBRANE_NAME = ['Normal', 'Thickened', 'Severely thickened'];

  // Severinghaus: fraction saturated for a given PO2 (mmHg)
  function sat(p) { p = Math.max(p, 1); return 1 / (23400 / (p * p * p + 150 * p) + 1); }
  // O2 content (mL per dL) from PO2
  function content(p) { return 1.34 * HB * sat(p) + 0.003 * p; }
  // Invert content -> PO2 by bisection
  function pFromContent(c) { let lo = 1, hi = 700; for (let i = 0; i < 50; i++) { const m = (lo + hi) / 2; content(m) < c ? lo = m : hi = m; } return (lo + hi) / 2; }

  // state fields: rr, vt (mL), fio2 (%), membrane (0-2), shunt (%), altitude (0-2)
  function solve(x) {
    const va = Math.max(0.3, (x.vt - DEADSPACE) * x.rr / 1000);          // L/min
    const paco2 = Math.max(25, Math.min(90, 0.863 * VCO2 / va));
    const patm = ALT[x.altitude][0];
    const pAO2 = Math.max(20, x.fio2 / 100 * (patm - 47) - paco2 / 0.8);  // alveolar PO2
    const pcap = Math.max(15, pAO2 - MEMBRANE[x.membrane]);               // end-capillary PO2
    const sh = x.shunt / 100;
    let ca = content(pcap), cv;
    for (let i = 0; i < 40; i++) { cv = ca - VO2 / (Q * 10); ca = (1 - sh) * content(pcap) + sh * Math.max(cv, 2); }
    const pao2 = pFromContent(ca);
    const pvo2 = pFromContent(Math.max(cv, 2));
    const pvco2 = paco2 + 6;
    const hco3 = 24 + (paco2 - 40) * (paco2 > 40 ? 0.1 : 0.2);
    const ph = 6.1 + Math.log10(hco3 / (0.03 * paco2));
    return {
      va, pAO2, paco2, pao2, pvo2, pvco2, hco3, ph,
      spo2: sat(pao2) * 100, sao2: sat(pao2) * 100
    };
  }

  // Classify an acid-base picture from pH, PaCO2, HCO3 (acute respiratory + simple metabolic)
  function classify(ph, paco2, hco3) {
    const acid = ph < 7.35, alk = ph > 7.45;
    const co2Hi = paco2 > 45, co2Lo = paco2 < 35;
    const hcoHi = hco3 > 26, hcoLo = hco3 < 22;
    let primary = 'normal', comp = 'none';
    if (acid) primary = co2Hi ? 'respiratory acidosis' : hcoLo ? 'metabolic acidosis' : 'acidosis';
    else if (alk) primary = co2Lo ? 'respiratory alkalosis' : hcoHi ? 'metabolic alkalosis' : 'alkalosis';
    else if (co2Hi || co2Lo || hcoHi || hcoLo) primary = 'compensated / mixed';
    // compensation for a respiratory primary
    if (primary === 'respiratory acidosis') comp = hcoHi ? (acid ? 'partial' : 'full') : 'uncompensated';
    if (primary === 'respiratory alkalosis') comp = hcoLo ? (alk ? 'partial' : 'full') : 'uncompensated';
    return { primary, comp, acid, alk, co2Hi, co2Lo, hcoHi, hcoLo };
  }

  const r0 = v => Math.round(v);
  const r2 = v => v.toFixed(2);

  return { solve, classify, sat, content, pFromContent, ALT, MEMBRANE_NAME, r0, r2, HB };
})();
