/* Gas exchange & ABG lab quiz bank. Option order is shuffled at runtime,
   so rationales must not refer to option letters or positions.
   topic: diffusion | transport | acidbase | nursing
   type:  single | sata   (answer is an index, or an array of indices for sata) */
window.GAS_QUIZ = [
  /* ---------- DIFFUSION & PARTIAL PRESSURES ---------- */
  { topic: 'diffusion', type: 'single',
    q: 'A nursing student asks why oxygen moves from the alveolus into the blood. What is the nurse’s best explanation?',
    options: [
      'Oxygen diffuses down its partial pressure gradient, from the higher PO₂ in the alveolus to the lower PO₂ in the blood',
      'The blood actively pumps oxygen out of the alveolus using energy',
      'Oxygen moves from the lower pressure in the alveolus to the higher pressure in the blood',
      'Oxygen follows carbon dioxide across the membrane'],
    answer: 0,
    why: 'Gas exchange is passive diffusion down a partial pressure gradient. Alveolar PO₂ (about 104 mmHg) is higher than the PO₂ of the blood arriving from the body (about 40 mmHg), so oxygen diffuses into the blood until the pressures equalise. No energy or pump is involved.' },

  { topic: 'diffusion', type: 'single',
    q: 'At the tissues, a client’s cells have a PO₂ of about 40 mmHg and the arriving arterial blood has a PO₂ of about 100 mmHg. Which way does oxygen move, and why?',
    options: [
      'Into the cells, because oxygen diffuses from the higher PO₂ in blood to the lower PO₂ in the tissue',
      'Into the blood, because the tissue has more oxygen',
      'There is no movement, because the pressures are close',
      'Into the cells, because carbon dioxide pushes it there'],
    answer: 0,
    why: 'Oxygen always diffuses from high partial pressure to low. Arterial blood (≈100 mmHg) has a higher PO₂ than the tissue (≈40 mmHg), so oxygen moves into the cells. Carbon dioxide moves the other way, from the tissue (≈46) into the blood (≈40).' },

  { topic: 'diffusion', type: 'single',
    q: 'A client has pulmonary edema, which thickens the respiratory membrane with fluid. How does this most affect gas exchange?',
    options: [
      'It slows diffusion across the membrane, lowering the PaO₂',
      'It speeds up diffusion because the membrane is wet',
      'It has no effect, because gases cross any membrane instantly',
      'It raises the PaO₂ by trapping oxygen'],
    answer: 0,
    why: 'The rate of diffusion falls as the membrane gets thicker (Fick’s principle). Fluid between the alveolus and the capillary lengthens the path oxygen must cross, so less oxygen reaches the blood and the PaO₂ falls. Carbon dioxide is affected less because it diffuses about 20 times more readily than oxygen.' },

  { topic: 'diffusion', type: 'single',
    q: 'Which statement about carbon dioxide at the respiratory membrane is correct?',
    options: [
      'CO₂ diffuses from the blood into the alveolus, down its partial pressure gradient',
      'CO₂ diffuses from the alveolus into the blood',
      'CO₂ cannot cross the respiratory membrane',
      'CO₂ moves only when the client holds their breath'],
    answer: 0,
    why: 'Blood arriving at the lungs has a higher PCO₂ (about 46 mmHg) than the alveolar air (about 40 mmHg), so CO₂ diffuses out of the blood into the alveolus to be exhaled. Although the gradient is small, CO₂ is highly soluble and crosses the membrane easily.' },

  /* ---------- GAS TRANSPORT ---------- */
  { topic: 'transport', type: 'single',
    q: 'How is most oxygen carried in the blood?',
    options: [
      'Bound to haemoglobin inside red blood cells',
      'Dissolved in the plasma',
      'As bicarbonate ions',
      'Bound to plasma proteins'],
    answer: 0,
    why: 'About 98% of oxygen is carried bound to haemoglobin (as oxyhaemoglobin); only about 2% is dissolved in plasma, which is the part the PaO₂ measures. This is why haemoglobin level matters so much for oxygen delivery.' },

  { topic: 'transport', type: 'single',
    q: 'A client’s PaO₂ is 95 mmHg and the SpO₂ is 97%. The next day the PaO₂ is 70 mmHg. What does the nurse expect the SpO₂ to be, and why?',
    options: [
      'Still over 90%, because the oxyhaemoglobin curve is flat above a PaO₂ of about 60 mmHg',
      'About 70%, because SpO₂ always equals the PaO₂',
      'Below 50%, because any fall in PaO₂ halves the SpO₂',
      'Exactly 97%, because SpO₂ never changes'],
    answer: 0,
    why: 'On the flat upper part of the oxyhaemoglobin dissociation curve (PaO₂ above about 60 mmHg), haemoglobin stays nearly fully saturated, so the SpO₂ remains above 90% even as the PaO₂ falls. This is why a normal SpO₂ can hide a falling PaO₂ until the PaO₂ drops below about 60, where the curve steepens and the SpO₂ falls quickly.' },

  { topic: 'transport', type: 'single',
    q: 'How is most carbon dioxide transported from the tissues to the lungs?',
    options: [
      'As bicarbonate ions (HCO₃⁻) in the plasma',
      'Bound to haemoglobin as carbaminohaemoglobin',
      'Dissolved in the plasma as CO₂ gas',
      'As carbonic acid crystals'],
    answer: 0,
    why: 'About 70% of CO₂ is carried as bicarbonate. In the red cell, CO₂ + H₂O form carbonic acid, which splits into H⁺ and HCO₃⁻; the bicarbonate moves into the plasma. About 23% is carried on haemoglobin (carbamino) and about 7% is dissolved. This link between CO₂ and bicarbonate is why breathing changes blood pH.' },

  { topic: 'transport', type: 'sata',
    q: 'A client is anaemic with a low haemoglobin, but the SpO₂ reads 98%. Which statements are correct? Select all that apply.',
    options: [
      'The SpO₂ shows the percentage of the available haemoglobin that is saturated, not the total amount of oxygen carried',
      'The client can still have reduced oxygen delivery because there is less haemoglobin to carry oxygen',
      'A normal SpO₂ rules out any oxygenation problem',
      'Haemoglobin level has no effect on how much oxygen the blood carries'],
    answer: [0, 1],
    why: 'Pulse oximetry reports the fraction of haemoglobin that is saturated, not the total oxygen content. With less haemoglobin, oxygen content and delivery can be low even when the SpO₂ is 98%. So a normal SpO₂ does not rule out an oxygenation problem, and haemoglobin level strongly affects oxygen content.' },

  /* ---------- ACID–BASE / ABG ---------- */
  { topic: 'acidbase', type: 'single',
    q: 'The nurse reviews an ABG: pH 7.30, PaCO₂ 54 mmHg, HCO₃⁻ 25 mmol/L. How is this best classified?',
    options: [
      'Respiratory acidosis, uncompensated',
      'Metabolic acidosis',
      'Respiratory alkalosis',
      'Fully compensated respiratory acidosis'],
    answer: 0,
    why: 'The pH is low (acidosis). The PaCO₂ is high (above 45), which is acidic and matches the pH, so the cause is respiratory. The HCO₃⁻ is still normal (22–26), so the kidneys have not compensated: it is uncompensated respiratory acidosis.' },

  { topic: 'acidbase', type: 'single',
    q: 'An ABG shows pH 7.49, PaCO₂ 30 mmHg, HCO₃⁻ 23 mmol/L in a client breathing rapidly from anxiety. What is the interpretation?',
    options: [
      'Respiratory alkalosis',
      'Respiratory acidosis',
      'Metabolic alkalosis',
      'Normal ABG'],
    answer: 0,
    why: 'The pH is high (alkalosis). The PaCO₂ is low (below 35), which is alkaline and matches the pH, so the cause is respiratory. Rapid breathing blows off CO₂, raising the pH. The HCO₃⁻ is normal, so it is uncompensated respiratory alkalosis.' },

  { topic: 'acidbase', type: 'single',
    q: 'A client with long-standing COPD has an ABG: pH 7.36, PaCO₂ 60 mmHg, HCO₃⁻ 33 mmol/L. What does the high HCO₃⁻ with a near-normal pH indicate?',
    options: [
      'The kidneys have compensated over time by retaining bicarbonate',
      'The client also has a metabolic alkalosis that needs treatment',
      'A laboratory error, because the values cannot occur together',
      'The client is hyperventilating'],
    answer: 0,
    why: 'Chronic CO₂ retention is a long-standing respiratory acidosis. The kidneys respond over days by retaining bicarbonate, which pulls the pH back toward normal (compensation). A near-normal pH with a high PaCO₂ and a high HCO₃⁻ is the expected chronic picture, not a separate disorder or an error.' },

  { topic: 'acidbase', type: 'single',
    q: 'Which set of ABG values is within the normal adult range on room air?',
    options: [
      'pH 7.40, PaCO₂ 40, HCO₃⁻ 24, PaO₂ 95',
      'pH 7.30, PaCO₂ 50, HCO₃⁻ 25, PaO₂ 90',
      'pH 7.50, PaCO₂ 30, HCO₃⁻ 23, PaO₂ 95',
      'pH 7.40, PaCO₂ 40, HCO₃⁻ 24, PaO₂ 60'],
    answer: 0,
    why: 'Normal adult values are pH 7.35–7.45, PaCO₂ 35–45 mmHg, HCO₃⁻ 22–26 mmol/L and PaO₂ 80–100 mmHg. Only the first set falls within all of these. The others show acidosis, alkalosis, or hypoxemia (PaO₂ 60).' },

  { topic: 'acidbase', type: 'sata',
    q: 'Which findings point to a respiratory cause of an acid–base problem rather than a metabolic one? Select all that apply.',
    options: [
      'The PaCO₂ is abnormal and moves in the direction that matches the pH change',
      'The problem can be produced by changes in breathing rate or depth',
      'The HCO₃⁻ is the value that matches the pH change',
      'It is always accompanied by hypoxemia'],
    answer: [0, 1],
    why: 'A respiratory acid–base problem is one where the PaCO₂ (the lung value) is the abnormal value matching the pH, and it is driven by how much the client breathes. When the HCO₃⁻ is the matching value, the cause is metabolic. Hypoxemia may or may not be present and does not define a respiratory acid–base disorder.' },

  /* ---------- NURSING ---------- */
  { topic: 'nursing', type: 'single',
    q: 'A client’s SpO₂ reads 85%, but they are alert, pink and comfortable, the oximeter waveform is poor and their hands are cold. What should the nurse do first?',
    options: [
      'Check the probe and the client’s perfusion, and correlate with the client’s condition before acting on the number',
      'Immediately apply a non-rebreather mask at 15 L/min',
      'Record the reading and take no further action',
      'Remove all oxygen because the reading is low'],
    answer: 0,
    why: 'Pulse oximetry is unreliable with poor perfusion, cold extremities, movement or a bad probe fit. A reading that does not match the client (alert, pink, comfortable) should prompt the nurse to check the probe and perfusion and reassess, not to act on the number alone. Always treat the client, not just the monitor.' },

  { topic: 'nursing', type: 'single',
    q: 'For most acutely ill adults who are not at risk of CO₂ retention, which SpO₂ target range is generally recommended?',
    options: [
      '94–98%',
      '100% at all times',
      '85–90%',
      'Below 88%'],
    answer: 0,
    why: 'For most acutely unwell adults the usual target is 94–98%. Aiming for 100% gives no benefit and wastes oxygen, and may delay noticing deterioration. Clients at risk of CO₂ retention (such as COPD) have a lower target, usually 88–92%.' },

  { topic: 'nursing', type: 'single',
    q: 'A client is becoming drowsy with slow, shallow breathing after opioids. The SpO₂ is still 93% on room air. What is the nurse’s best understanding of the ABG that would be expected?',
    options: [
      'The PaCO₂ is probably rising even though the SpO₂ is still acceptable, because oximetry does not measure CO₂',
      'The ABG must be completely normal because the SpO₂ is 93%',
      'The PaCO₂ is probably low from the slow breathing',
      'Oximetry would show the rising CO₂ directly'],
    answer: 0,
    why: 'Pulse oximetry measures oxygen saturation, not carbon dioxide. With opioid-induced slow, shallow breathing, CO₂ is retained and the PaCO₂ rises (respiratory acidosis) before the SpO₂ falls much, especially on room air. A “reassuring” SpO₂ can mask dangerous hypoventilation, so the nurse watches the respiratory rate and level of consciousness.' },

  { topic: 'nursing', type: 'sata',
    q: 'The nurse is caring for a client at risk of respiratory depression. Which assessments best detect early hypoventilation? Select all that apply.',
    options: [
      'Respiratory rate and depth',
      'Level of consciousness and sedation score',
      'SpO₂ as the only indicator',
      'Capnography (end-tidal CO₂) where available'],
    answer: [0, 1, 3],
    why: 'Early hypoventilation shows first as a falling respiratory rate and depth, increasing sedation, and a rising end-tidal CO₂ on capnography. SpO₂ alone is a late and unreliable sign, especially if the client is on oxygen, because saturation can stay high while CO₂ climbs.' }
];
