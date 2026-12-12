# ECG Lab

An ECG lab for first-year RN nursing students in anatomy and physiology. It has five tabs:

1. **ECG basics**: the conduction system, the ECG waves and intervals, normal values, ECG paper, calculating heart rate, leads and electrode placement, and a five-step approach to a rhythm strip
2. **Rhythm strips**: 21 rhythms in seven groups (sinus, atrial, junctional, ventricular, AV blocks, paced, ischemia and infarction), each with a 6-second strip, the criteria, what to look for, causes, effects and nursing considerations
3. **ECG simulator**: a bedside monitor that sweeps any of the 21 rhythms, on ECG paper or a monitor display, one strip or two side by side
4. **Quiz**: 10 NCLEX-style questions per attempt, focused on rhythm identification (5 generated strip questions plus 2 identification, 2 strip-feature and 1 nursing-response question from the bank)
5. **Abbreviations**: every abbreviation used in the lab; each tab also lists its own at the bottom

## Files

```
index.html          page layout and the ECG basics text
css/styles.css      styles (platform tokens; the monitor keeps its own dark equipment look)
js/ecg-engine.js    waveform engine: RHYTHMS (21 synthesized lead II rhythms), ECG.drawStrip for still strips
js/rhythm-info.js   Rhythm strips tab content (RHYTHM_GROUPS, RHYTHM_INFO, RHYTHM_NOTES)  ← edit content here
js/quiz-bank.js     quiz questions (ECG_QUIZ)  ← edit questions here
js/glossary.js      abbreviations (GLOSSARY)
js/monitor.js       the bedside monitor simulator
js/quiz.js          quiz engine
js/app.js           tabs, rhythm cards, abbreviation lists
```

Open a tab directly with `#theory`, `#rhythms`, `#simulator`, `#quiz` or `#abbreviations` at the end of the URL.

## Editing content

- **Rhythm explanations**: `RHYTHM_INFO` in `js/rhythm-info.js`. Keys match the engine (`nsr`, `afib`, `avb3`, …).
- **Quiz questions**: add entries to `ECG_QUIZ` in `js/quiz-bank.js`: `topic` (`identify`, `features` or `response`), `type` (`single` or `sata`), optional `strip` (a rhythm key; the strip is drawn above the question), `q`, `options`, `answer` (index, or array of indices for `sata`) and `why`. Options are shuffled automatically.
- **Generated questions and distractors**: `CONFUSE` and `PLAN` at the top of `js/quiz.js`.
- **A new rhythm**: add it to `RHYTHMS` and `ORDER` in `js/ecg-engine.js`, then to `RHYTHM_INFO`/`RHYTHM_GROUPS` (and `CONFUSE` if it should appear in generated questions).
- **Abbreviations**: add to `GLOSSARY` in `js/glossary.js` (`abbr`, `def`, and `re`, the pattern that finds it in the text).

## Rules for quiz questions

This lab is for an anatomy and physiology course for first-year RN nursing students. It is not NCLEX preparation, but **every quiz question is written in NCLEX style**:

- A short clinical stem, usually with the nurse in it, though not always ("The nurse reviews the client’s cardiac monitor strip…", "Which action should the nurse take first?").
- Single best answer or select all that apply ("Select all that apply." is shown under the stem). Plausible distractors (the rhythms most often confused with the answer) and a rationale that explains the distinguishing features.
- "The client", never names or "patient". Plain, accurate wording at a first-year level; spell out a new abbreviation the first time (and add it to `GLOSSARY`).
- Nursing responses stay at a novice level (assess the client, call for help, start CPR, obtain a 12-lead ECG, report); no drug doses or advanced life support protocols.
- Medical content must be accurate; flag anything that needs clinician review.

The strips are synthesized for teaching and are not real client data.
