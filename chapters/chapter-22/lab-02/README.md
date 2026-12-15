# Gas Exchange & ABG Lab (Chapter 22, The Respiratory System)

A five-tab lab in the A&P Virtual Labs layout (platform top bar, side rail, white
panels), matching the Spirometry lab in the same chapter.

1. **Gas exchange basics**: diffusion and partial pressures (Dalton, Henry); the oxygen
   cascade; the respiratory membrane and what changes diffusion; ventilation–perfusion
   matching (shunt vs dead space); how alveolar ventilation sets the PaCO₂ and pH; gas
   transport in blood; the oxyhaemoglobin dissociation curve and why a normal SpO₂ can
   mislead; the nurse's role and SpO₂ targets.
2. **Gas exchange simulator**: choose a client (rest, opioid sedation, anxiety,
   pneumonia, pulmonary edema, altitude) or set ventilation, FiO₂, membrane thickness,
   shunt and altitude. Shows a blood-flow loop with live partial pressures, a bedside
   monitor (SpO₂, RR, FiO₂), an arterial blood gas table with an explanation, and the
   oxyhaemoglobin curve with the client's point. A **predict-before-you-change** step
   scores the student's prediction of PaCO₂, PaO₂ and pH.
3. **Reading an ABG**: client cases interpreted in four gated steps (pH → PaCO₂ →
   HCO₃⁻ → oxygenation) plus a nursing priority, with a tic-tac-toe working grid. Each
   case can be opened in the simulator.
4. **Quiz**: 10 NCLEX-style questions per attempt.
5. **Abbreviations**: every abbreviation used in the lab; each tab also lists its own.

## Files

```
index.html         page, tabs and the theory text
css/styles.css     lab styles (on top of assets/css/platform.css)
js/model.js        the shared teaching model (window.GasModel)
js/simulator.js    tab 2: flow loop, monitor, ABG, dissociation curve, predict step (window.Sim)
js/abg.js          tab 3: ABG cases and the step-by-step interpreter (window.ABG)
js/quiz-bank.js    question bank (window.GAS_QUIZ)
js/quiz.js         quiz engine and the two generated questions (window.Quiz)
js/glossary.js     abbreviations (window.GLOSSARY)
js/app.js          tabs and the abbreviation lists
assets/anatomy.png AI-generated anatomical plate (lungs, heart, alveoli, skeletal muscle)
```

The app shell (tabs, keyboard navigation, abbreviation lists) follows the Spirometry
lab's `app.js`. No external libraries are used; all figures are inline SVG.

## Teaching model (`js/model.js`)

Simplified and calibrated for learning, **not** clinical equations:

- Alveolar ventilation `VA = (VT − 150 mL dead space) × RR`.
- `PaCO₂ = 0.863 × VCO₂ / VA`, clamped to a teaching range of 25–90 mmHg.
- Alveolar `PAO₂` from the alveolar gas equation; a thickened membrane and a
  right-to-left shunt lower the end-capillary and arterial PO₂ (oxygen content mixing).
- `SaO₂` from the Severinghaus dissociation equation.
- `HCO₃⁻` by the acute rule (+1 per 10 mmHg rise in PaCO₂, −2 per 10 fall); `pH` from
  Henderson–Hasselbalch.

The model omits renal compensation, primary metabolic disorders, changes in cardiac
output and regional V̇/Q̇ differences. For educational use only, not for clinical
diagnosis.

## Quiz rules

- NCLEX style (the nurse is usually in the stem), written for year-1 RN students in
  Anatomy & Physiology, not as NCLEX preparation.
- Say "client", not "patient"; Canadian/British spelling (haemoglobin); Unicode
  subscripts (PaO₂, HCO₃⁻).
- Each attempt: 2 generated questions (classify a respiratory ABG; the direction a gas
  diffuses from two partial pressures) and 8 from the bank — diffusion 2, transport 2,
  acid–base 3, nursing 1 (`PLAN` in `js/quiz.js`).
- Bank entries: `{ topic, type: 'single' | 'sata', q, options, answer, why }`. `topic`
  is `diffusion`, `transport`, `acidbase` or `nursing`; `answer` is an index (or an
  array for `sata`). Option order is shuffled, so rationales must not refer to option
  letters or positions.

## Credits

Adapted from an uploaded single-page "Gas Exchange & Circulation" simulation. Reworked
into the platform layout, keeping the original's AI-generated anatomical illustration
(`assets/anatomy.png`, used unmodified) for the blood-flow loop and the capillary
close-ups, and adding a bedside monitor and SpO₂, the oxyhaemoglobin curve, a
predict-before-you-change step, and a step-by-step ABG interpreter. Sources: OpenStax
A&P 2e §22.4–22.5; Open RN ABG ranges; British Thoracic Society oxygen targets.
