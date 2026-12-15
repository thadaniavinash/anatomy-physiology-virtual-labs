# Prototype · Gas Exchange & ABG Lab (Chapter 22)

A UI/UX redesign proposal for the uploaded "Gas Exchange & Circulation" lab, rebuilt
in the A&P Virtual Labs platform layout (top bar, side rail, white cards, Inter/Outfit,
brand tokens) so it sits beside the Spirometry lab in Chapter 22.

`index.html` is a self-contained working prototype. Open it in a browser.
It uses placeholder/teaching values and inline tokens copied from
`assets/css/platform.css`; a production build would load `platform.css` and split
JS/CSS like the other labs.

## What it demonstrates
- **Platform shell**: side-rail tabs (Basics · Simulator · Reading an ABG · Quiz · Abbreviations).
- **Simulator**: client presets, ventilation / FiO2 / membrane / shunt / altitude controls,
  a schematic blood-flow loop (replaces the 2.5 MB painting), a bedside monitor (SpO2/RR/FiO2),
  a result-first ABG table, an oxyhemoglobin dissociation curve, and a "predict-before-you-change" step.
- **Reading an ABG**: a 4-step gated interpreter with a tic-tac-toe working grid and a nursing action.

## Teaching model (simplified, not clinical)
- Alveolar ventilation VA = (VT - 150 mL) x RR; PaCO2 = 0.863 x VCO2 / VA (clamped 25-90).
- Alveolar gas equation for PAO2; diffusion gap and shunt lower PaO2; SaO2 via Severinghaus.
- Acute HCO3 rule and Henderson-Hasselbalch for pH. Values are calibrated for teaching only.
