# Blood Typing Lab

An interactive blood typing simulation for first-year BScN nursing students. It has six tabs:

1. **Antigens & Antibodies**: ABO and Rh (D) systems, how agglutination works, and red cell compatibility
2. **Simulation**: slide typing with your own (pretend) blood: add blood → add antibodies → mix & stir → wait → identify; then Part 2 confirms the ABO group with reverse typing (tubes) and Part 3 asks which red cell and plasma units the client can receive
3. **Blood Transfusion**: nursing care before, during and after a transfusion; adverse reactions; what to do if a reaction is suspected
4. **Plasma Transfusion**: plasma products, indications, reversed ABO compatibility, nursing considerations
5. **Quiz**: two sets of 10 NCLEX-style questions per attempt, with rationales
   - **Set 1, Blood types and compatibility**: 3 slide-reading questions, 1 red cell and 1 plasma compatibility question (all generated for a random blood type) and 5 drawn from the bank (blood types, red blood cell compatibility, plasma compatibility)
   - **Set 2, Transfusion care and clinical reasoning**: 10 drawn from the bank (antibodies and immunology, blood transfusion, plasma transfusion)
6. **Abbreviations**: every abbreviation and unit symbol used in the lab. Each tab also lists the abbreviations it uses in a box at the bottom of the page.

## Folder structure

```
blood-typing-lab/
├── index.html          page layout and all theory text
├── css/styles.css      styles
├── js/
│   ├── data.js         blood type frequencies, explanations, quiz question bank  ← edit content here
│   ├── slide-render.js draws slides and the agglutination pattern
│   ├── hand.js         hand image and skin-tone recolouring
│   ├── simulation.js   simulation steps and feedback
│   ├── followup.js     Part 2 reverse typing, Part 3 choosing blood products
│   ├── quiz.js         quiz engine
│   └── app.js          tabs, theory figures and tables
└── assets/hand.webp    AI-generated hand image (background removed)
```

No build step or libraries are needed. It uses the shared platform stylesheet (`assets/css/platform.css`) and the Inter and Outfit fonts from Google Fonts. Without the fonts the page falls back to a system font.

## Publishing with GitHub Pages

1. This lab lives at `chapters/chapter-18/lab-01/` in the Anatomy & Physiology Virtual Labs repository.
2. In the repository, go to **Settings → Pages** and choose **Deploy from a branch** (e.g., `main`, folder `/root`).
3. The lab will be at `https://<username>.github.io/<repo-name>/chapters/chapter-18/lab-01/`.
4. Open a tab directly with `#antigens`, `#simulation`, `#transfusion`, `#plasma`, `#quiz` or `#abbreviations` at the end of the URL.

To embed it in an LMS, use an iframe pointing to the GitHub Pages URL.

## Previewing locally

Opening `index.html` straight from disk works. However, browsers block pixel access to images on `file://` pages, so the skin-tone control falls back to approximate colour filters there. For the accurate recolouring, run a small local server from the folder:

```
python3 -m http.server 8000
```

Then open `http://localhost:8000`. GitHub Pages always uses the accurate method.

## Editing content

- **Quiz questions**: add or edit entries in the `QUIZ` array in `js/data.js` (46 questions: 15 in set 1, 31 in set 2). Each needs `set` (`1` or `2`), `topic` (set 1: `types`, `rbc` or `plasmaCompat`; set 2: `antigens`, `transfusion` or `plasma`), `type` (`single` or `sata`), `q`, `options` (correct answer first, or the indices listed in `answer`), `answer` (an index, or an array of indices for `sata`) and `why` (the rationale). Answer order is shuffled automatically. A set 1 compatibility question for one blood type can carry `key` (`rbc:A+`, `pl:A`) so it is not drawn together with a generated question for the same type.
- **Which set**: set 1 is identifying blood types and choosing compatible donor types for red blood cells and frozen plasma. Everything else (antibodies and immunology, transfusion procedure, reactions, plasma indications and handling) goes in set 2.
- **Questions per topic**: change `SETS[n].plan` at the top of `js/quiz.js`.
- **Abbreviations**: add an entry to `GLOSSARY` in `js/data.js` (`abbr`, `def`, and `re`, the pattern that finds it in the text). The Abbreviations tab and the box at the bottom of each tab are built from it.

## Rules for quiz questions

This lab is for an anatomy and physiology course for first-year RN nursing students. It is not NCLEX preparation, but **every quiz question is written in NCLEX style**:

- A short clinical stem, usually with the nurse in it, though not always ("The nurse reviews…", "Which action should the nurse take first?", "Which response by the nurse is correct?").
- Single best answer or select all that apply ("Select all that apply." is shown under the stem). Plausible distractors, one clearly correct answer, and a rationale that explains why the answer is right and why the others are wrong.
- Describe clients by their blood type, not as a type: "a client with blood type A+", "a client with group O blood". Never write "a client is type A+", "an A+ client" or "a group O client".
- "The client", not names. Use plain, accurate wording at a first-year level, and spell out an abbreviation the first time if it is new (and add it to `GLOSSARY`).
- Content follows the Canadian Blood Services *Clinical Guide to Transfusion*. Flag anything that needs clinician review.
- **Blood type explanations and frequencies**: `EXPLAIN` and `FREQ` in `js/data.js`.
- **Theory text**: edit the sections directly in `index.html`.
- **Waiting time**: `WAIT_SECONDS` in `js/simulation.js` (20 s by default, sped up from about 2 minutes).

## Sources

- Canadian Blood Services, *Clinical Guide to Transfusion*
- Shared Health Manitoba, *Transfusion Practice Manual* (administration guideline)
- Alberta Health Services, *Plasma* clinical information sheet

Content is for education. Clinical details such as time limits and monitoring frequency vary by agency, so learners should always follow local policy.

## Image credit

`assets/hand.webp` was generated using artificial intelligence (background removed, resized). The simulation shows a "Hand image generated by AI" label on the bench.
