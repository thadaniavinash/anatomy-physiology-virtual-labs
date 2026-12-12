/* =====================================================================
   Blood Typing Lab — shared data
   Edit this file to change frequencies, explanations or quiz questions.
   ===================================================================== */
window.BT = (function () {
  const AB = ['A', 'B', 'Rh'];
  const NAME = { A: 'Anti-A', B: 'Anti-B', Rh: 'Anti-Rh' };
  const COLOR = { A: '#2f6fe0', B: '#f2c21b', Rh: '#f6f5ef' };
  const LINE = { A: '#1d4fb0', B: '#a37f00', Rh: '#8b95a1' };

  const TYPES = ['O+', 'A+', 'B+', 'AB+', 'O-', 'A-', 'B-', 'AB-'];

  // Percentage of Canadians with each blood type (supplied by instructor)
  const FREQ = { 'O+': 39, 'A+': 36, 'B+': 7.6, 'O-': 7, 'A-': 6, 'B-': 1.4, 'AB+': 2.5, 'AB-': 0.5 };

  // Which antigens are on the red cells of each type
  function antigens(t) {
    const abo = t.replace(/[+-]/, '');
    return { A: abo.includes('A'), B: abo.includes('B'), Rh: t.endsWith('+') };
  }
  const REACT = {};
  TYPES.forEach(t => { REACT[t] = antigens(t); });

  // Red cell compatibility: donor cells must carry no antigen the recipient lacks
  function rbcCompatible(recipient, donor) {
    const r = antigens(recipient), d = antigens(donor);
    return (!d.A || r.A) && (!d.B || r.B) && (!d.Rh || r.Rh);
  }
  // Plasma compatibility (ABO only — Rh is not a factor in plasma transfusion):
  // donor plasma must not contain antibodies against the recipient's ABO antigens
  function plasmaCompatible(recipientABO, donorABO) {
    const r = antigens(recipientABO + '+'), d = antigens(donorABO + '+');
    return (!r.A || d.A) && (!r.B || d.B);
  }

  const EXPLAIN = {
    'A+': 'The agglutination caused by the addition of the Anti-A antibody means that the A antigen is present on the surface of the RBC. The lack of agglutination caused by the addition of the Anti-B antibody means that there is no B antigen present. Finally, the agglutination that occurs with the addition of the Anti-Rh antibody means that the Rh (D) antigen is present on the surface of the RBC. Hence, the blood type is A+.',
    'A-': 'The agglutination caused by the addition of the Anti-A antibody means that the A antigen is present on the surface of the RBC. The lack of agglutination caused by the addition of the Anti-B antibody means that there is no B antigen present. Finally, the lack of agglutination with the addition of the Anti-Rh antibody means that the Rh (D) antigen is absent from the surface of the RBC. Hence, the blood type is A−.',
    'B+': 'The lack of agglutination caused by the addition of the Anti-A antibody means that the A antigen is not present on the surface of the RBC. The agglutination caused by the addition of the Anti-B antibody means that the B antigen is present. Finally, the agglutination that occurs with the addition of the Anti-Rh antibody means that the Rh (D) antigen is present on the surface of the RBC. Hence, the blood type is B+.',
    'B-': 'The lack of agglutination caused by the addition of the Anti-A antibody means that the A antigen is not present on the surface of the RBC. The agglutination caused by the addition of the Anti-B antibody means that the B antigen is present. Finally, the lack of agglutination with the addition of the Anti-Rh antibody means that the Rh (D) antigen is absent from the surface of the RBC. Hence, the blood type is B−.',
    'AB+': 'The agglutination caused by the addition of the Anti-A antibody means that the A antigen is present on the surface of the RBC. The agglutination caused by the addition of the Anti-B antibody means that the B antigen is also present on the surface of the RBC. Finally, the agglutination that occurs with the addition of the Anti-Rh antibody means that the Rh (D) antigen is present on the surface of the RBC. Hence, the blood type is AB+.',
    'AB-': 'The agglutination caused by the addition of the Anti-A antibody means that the A antigen is present on the surface of the RBC. The agglutination caused by the addition of the Anti-B antibody means that the B antigen is also present on the surface of the RBC. Finally, the lack of agglutination with the addition of the Anti-Rh antibody means that the Rh (D) antigen is absent from the surface of the RBC. Hence, the blood type is AB−.',
    'O+': 'The lack of agglutination caused by the addition of the Anti-A antibody means that the A antigen is not present on the surface of the RBC. The lack of agglutination caused by the addition of the Anti-B antibody means that the B antigen is not present either. Finally, the agglutination that occurs with the addition of the Anti-Rh antibody means that the Rh (D) antigen is present on the surface of the RBC. Hence, the blood type is O+.',
    'O-': 'The lack of agglutination caused by the addition of the Anti-A antibody means that the A antigen is not present on the surface of the RBC. The lack of agglutination caused by the addition of the Anti-B antibody means that the B antigen is not present either. Finally, the lack of agglutination with the addition of the Anti-Rh antibody means that the Rh (D) antigen is also absent from the surface of the RBC. Hence, the blood type is O−.'
  };

  const nice = t => t.replace('-', '−');
  // "an A+", "an AB−", "an O+", but "a B+"

  /* ---------------- ABBREVIATIONS ----------------
     One list drives the Abbreviations tab and the "Abbreviations on this page" box at the
     bottom of each tab (app.js scans each tab's text with `re`). Add new abbreviations here. */
  const GLOSSARY = [
    { abbr: 'A1C', def: 'hemoglobin A1C (glycated hemoglobin), a blood test reflecting average blood glucose over about 3 months', re: /\bA1C\b/ },
    { abbr: 'ABO', def: 'the ABO blood group system (groups A, B, AB and O)', re: /\bABO\b/ },
    { abbr: 'AFP', def: 'apheresis frozen plasma (plasma collected by apheresis)', re: /\bAFP\b/ },
    { abbr: 'AHTR', def: 'acute hemolytic transfusion reaction', re: /\bAHTR\b/ },
    { abbr: 'aPTT', def: 'activated partial thromboplastin time (a clotting test)', re: /\baPTT\b/ },
    { abbr: 'BP', def: 'blood pressure', re: /\bBP\b/ },
    { abbr: '°C', sort: 'C', def: 'degrees Celsius', re: /°\s?C\b/ },
    { abbr: 'DHTR', def: 'delayed hemolytic transfusion reaction', re: /\bDHTR\b/ },
    { abbr: 'DIC', def: 'disseminated intravascular coagulation', re: /\bDIC\b/ },
    { abbr: 'DOAC', def: 'direct oral anticoagulant (for example, apixaban or rivaroxaban)', re: /\bDOACs?\b/ },
    { abbr: 'e.g.', sort: 'eg', def: 'for example (Latin exempli gratia)', re: /\be\.g\./ },
    { abbr: 'FNHTR', def: 'febrile non-hemolytic transfusion reaction', re: /\bFNHTR\b/ },
    { abbr: 'FP', def: 'frozen plasma', re: /\bFP\b/ },
    { abbr: 'G', def: 'gauge (size of an IV catheter; a higher number is a smaller catheter)', re: /\d\s?G\b/ },
    { abbr: 'g/L', def: 'grams per litre', re: /\bg\/L\b/ },
    { abbr: 'h', def: 'hour(s)', re: /\d\s?h\b/ },
    { abbr: 'HDFN', def: 'hemolytic disease of the fetus and newborn', re: /\bHDFN\b/ },
    { abbr: 'HR', def: 'heart rate', re: /\bHR\b/ },
    { abbr: 'IgA', def: 'immunoglobulin A', re: /\bIgA\b/ },
    { abbr: 'IgG', def: 'immunoglobulin G (the antibody class that can cross the placenta)', re: /\bIgG\b/ },
    { abbr: 'IgM', def: 'immunoglobulin M (a large antibody; most anti-A and anti-B)', re: /\bIgM\b/ },
    { abbr: 'INR', def: 'international normalized ratio (a clotting test)', re: /\bINR\b/ },
    { abbr: 'IV', def: 'intravenous', re: /\bIV\b/ },
    { abbr: 'IVIG', def: 'intravenous immune globulin', re: /\bIVIG\b/ },
    { abbr: 'kg', def: 'kilogram(s)', re: /\bkg\b/ },
    { abbr: 'min', def: 'minute(s)', re: /\d\s?min\b/ },
    { abbr: 'mL', def: 'millilitre(s)', re: /\bmL\b/ },
    { abbr: 'mm Hg', def: 'millimetres of mercury (unit of pressure)', re: /\bmm Hg\b/ },
    { abbr: 'NCLEX', def: 'National Council Licensure Examination (the licensing exam for nurses)', re: /\bNCLEX\b/ },
    { abbr: 'PCC', def: 'prothrombin complex concentrate', re: /\bPCC\b/ },
    { abbr: 'RBC', def: 'red blood cell', re: /\bRBCs?\b/ },
    { abbr: 'Rh', def: 'Rhesus; Rh positive or Rh negative refers to the D antigen, written Rh (D)', re: /\bRh\b/ },
    { abbr: 'RhIG', def: 'Rh immune globulin (anti-D given to prevent anti-D formation)', re: /\bRhIG\b/ },
    { abbr: 'SpO₂', def: 'oxygen saturation measured by pulse oximetry', re: /SpO₂/ },
    { abbr: 'T', def: 'temperature', re: /\bT \d/ },
    { abbr: 'TACO', def: 'transfusion-associated circulatory overload', re: /\bTACO\b/ },
    { abbr: 'TRALI', def: 'transfusion-related acute lung injury', re: /\bTRALI\b/ },
    { abbr: 'TTP', def: 'thrombotic thrombocytopenic purpura', re: /\bTTP\b/ },
    { abbr: 'µm', sort: 'um', def: 'micrometre(s) (one thousandth of a millimetre)', re: /µm/ }
  ];
  // abbreviations used in a piece of text, in alphabetical order
  const abbrIn = text => GLOSSARY.filter(g => g.re.test(text));

  /* ---------------- QUIZ BANK ----------------
     Every question is written in NCLEX style: a short clinical stem in which the nurse usually
     appears ("The nurse reviews…", "Which action should the nurse take first?").
     Write "a client with blood type A+" (never "a client is type A+" or "an A+ client").
     set 1 = blood types and compatibility (red blood cells and frozen plasma)
     set 2 = everything else: antibodies and immunology, transfusion care, reactions, plasma use
     type: 'single' (answer = index) or 'sata' (select all that apply; answer = array of indices)
     topic (set 1): 'types' | 'rbc' | 'plasmaCompat'; (set 2): 'antigens' | 'transfusion' | 'plasma'
     Slide-reading and some compatibility questions are generated automatically in quiz.js.
     key ('rbc:A+', 'pl:A'): a generated compatibility question for the same type replaces it.
     Answer order is shuffled when the quiz is drawn. */
  const QUIZ = [
    /* =================== SET 1: blood types and compatibility =================== */
    // ---- identifying blood types ----
    { set: 1, topic: 'types', type: 'single',
      q: 'The nurse reviews the blood bank report for a client with blood type AB−. Which antigens are present on the client’s red blood cells?',
      options: ['A and B antigens only', 'A, B and Rh (D) antigens', 'No A or B antigens, but the Rh (D) antigen', 'Anti-A and anti-B antibodies'],
      answer: 0,
      why: 'AB means both the A and B antigens are on the red cell surface. "Negative" means the Rh (D) antigen is absent. Anti-A and anti-B are antibodies, not antigens, and a person with type AB blood has neither in their plasma.' },
    { set: 1, topic: 'types', type: 'single',
      q: 'A client with blood type B has never received a transfusion. Which antibody does the nurse expect to find in the client’s plasma?',
      options: ['Anti-A', 'Anti-B', 'Anti-A and anti-B', 'Anti-D (anti-Rh)'],
      answer: 0,
      why: 'ABO antibodies form naturally in early infancy against whichever A or B antigen the person lacks. A person with type B blood lacks the A antigen, so they have anti-A. Anti-D is not naturally occurring.' },
    { set: 1, topic: 'types', type: 'single',
      q: 'The nurse reviews a client’s reverse typing results: the client’s plasma clumps B reagent cells but not A₁ reagent cells. Which ABO group do these results support?',
      options: ['A', 'B', 'AB', 'O'],
      answer: 0,
      why: 'Clumping of B cells means the plasma contains anti-B, and no clumping of A₁ cells means it has no anti-A. A person makes antibodies only to the ABO antigens they lack, so this pattern fits group A.' },
    { set: 1, topic: 'types', type: 'single',
      q: 'The nurse reviews a client’s blood typing results. Forward typing: agglutination with anti-A and anti-B. Reverse typing: no agglutination with A₁ or B reagent cells. Which ABO group does the nurse expect the report to show?',
      options: ['AB', 'O', 'A', 'The results disagree and cannot be interpreted'],
      answer: 0,
      why: 'The cells carry both A and B antigens (forward typing), and the plasma has neither anti-A nor anti-B (reverse typing). Both tests agree: group AB.' },
    { set: 1, topic: 'types', type: 'sata',
      q: 'A client with genotype AO and a partner with genotype BO ask the nurse which blood types their children could have. Which blood types does the nurse include in the response? Select all that apply.',
      options: ['A', 'B', 'AB', 'O'],
      answer: [0, 1, 2, 3],
      why: 'Each parent passes on one gene. The possible combinations are AB, AO (type A), BO (type B) and OO (type O), so all four ABO types are possible.' },
    // ---- red blood cell compatibility ----
    { set: 1, topic: 'rbc', type: 'single',
      q: 'A trauma client is bleeding heavily and the blood type is not yet known. The prescriber orders red blood cells immediately. Which blood type does the nurse expect the blood bank to issue?',
      options: ['O−', 'AB+', 'O+ for every client', 'AB−'],
      answer: 0,
      why: 'O− red cells carry no A, B or D antigens, so the client’s antibodies have nothing to attack. That is why O− is the universal red cell donor and is used before the client’s type is known (some agencies use O+ for selected clients, per policy).' },
    { set: 1, key: 'rbc:A+', topic: 'rbc', type: 'sata',
      q: 'A client with blood type A+ needs a red blood cell transfusion. Which donor blood types can the nurse safely administer? Select all that apply.',
      options: ['A+', 'A−', 'O+', 'O−', 'B+', 'AB+'],
      answer: [0, 1, 2, 3],
      why: 'Donor red cells must not carry an antigen the client lacks. A client with blood type A+ lacks the B antigen, so B and AB cells are excluded. Being Rh positive, the client can receive Rh-positive or Rh-negative cells.' },
    { set: 1, key: 'rbc:O-', topic: 'rbc', type: 'single',
      q: 'A client with blood type O− needs a red blood cell transfusion. Which red blood cell units can the nurse safely administer?',
      options: ['O− only', 'O− and O+', 'Any Rh-negative unit', 'Any type, because O is the universal donor'],
      answer: 0,
      why: 'A client with blood type O− lacks the A, B and D antigens and has anti-A and anti-B, so donor cells must carry none of them. Only O− red cells qualify. Being a universal donor does not make O− a universal recipient.' },
    { set: 1, key: 'rbc:AB-', topic: 'rbc', type: 'sata',
      q: 'A client with blood type AB− needs a red blood cell transfusion. Which units are compatible? Select all that apply.',
      options: ['AB−', 'A−', 'B−', 'O−', 'AB+', 'O+'],
      answer: [0, 1, 2, 3],
      why: 'A client with type AB blood has no anti-A or anti-B, so A, B, AB and O cells are all ABO compatible. Because the client is Rh negative, they should receive only Rh-negative cells to avoid forming anti-D.' },
    { set: 1, topic: 'rbc', type: 'single',
      q: 'A client with blood type A− needs red blood cells and frozen plasma. Which combination of products is compatible?',
      options: [
        'A− or O− red blood cells, and group A or AB plasma',
        'A+ red blood cells, and group O plasma',
        'O− red blood cells, and group O plasma',
        'AB− red blood cells, and group A plasma'],
      answer: 0,
      why: 'Red cells must not carry an antigen the client lacks (no B, no D), so A− or O− cells. Plasma must not contain anti-A, which group O and group B plasma do, so group A or AB plasma. Rh does not matter for plasma.' },
    // ---- plasma compatibility ----
    { set: 1, topic: 'plasmaCompat', type: 'single',
      q: 'A client is bleeding and the client’s blood group is not yet known. The prescriber orders frozen plasma. Which plasma group does the nurse expect the blood bank to issue?',
      options: ['AB', 'O', 'A', 'B'],
      answer: 0,
      why: 'Group AB plasma contains neither anti-A nor anti-B, so it will not attack any client’s red cells. AB is the universal plasma donor, the reverse of red cells, where O is the universal donor.' },
    { set: 1, key: 'pl:A', topic: 'plasmaCompat', type: 'sata',
      q: 'A client with blood group A is to receive frozen plasma. Which plasma groups are compatible? Select all that apply.',
      options: ['A', 'AB', 'O', 'B'],
      answer: [0, 1],
      why: 'The client’s red cells carry the A antigen, so the donor plasma must not contain anti-A. Group O and group B plasma both contain anti-A. Groups A and AB do not.' },
    { set: 1, key: 'pl:O', topic: 'plasmaCompat', type: 'sata',
      q: 'A client with blood group O is to receive frozen plasma. Which plasma groups are compatible? Select all that apply.',
      options: ['O', 'A', 'B', 'AB'],
      answer: [0, 1, 2, 3],
      why: 'Group O red cells have no A or B antigens, so no donor plasma antibody can attack them. A client with group O blood is a universal plasma recipient.' },
    { set: 1, key: 'pl:AB', topic: 'plasmaCompat', type: 'single',
      q: 'A client with blood group AB is to receive frozen plasma. Which plasma group can the nurse safely administer?',
      options: ['AB only', 'O only', 'Any group', 'A or B only'],
      answer: 0,
      why: 'Group AB red cells carry both A and B antigens, so donor plasma must contain neither anti-A nor anti-B. Only group AB plasma meets this rule.' },
    { set: 1, topic: 'plasmaCompat', type: 'single',
      q: 'A client with blood type O− is to receive frozen plasma. The available group O plasma came from an Rh-positive donor. Which statement by the nurse is correct?',
      options: [
        '“Rh does not matter for plasma, so this unit is compatible.”',
        '“The client must receive Rh-negative plasma.”',
        '“The plasma must be crossmatched with the client’s red cells first.”',
        '“The client must receive group AB plasma because they are Rh negative.”'],
      answer: 0,
      why: 'Plasma contains essentially no red cells, so the Rh (D) antigen is not a concern, and plasma is not crossmatched. Only ABO compatibility is needed: group O plasma is compatible with a client with group O blood.' },

    /* =================== SET 2: antibodies, transfusion care and plasma use =================== */
    // ---- antibodies and immunology ----
    { set: 2, topic: 'antigens', type: 'single',
      q: 'A nursing student asks why an ABO-incompatible red cell transfusion causes such a severe reaction. Which explanation by the nurse is correct?',
      options: [
        '“The client already has IgM anti-A or anti-B, which binds the donor cells, activates complement and destroys them inside the blood vessels.”',
        '“The donor cells carry bacteria that cause sepsis.”',
        '“The client must first be sensitized over 2–3 weeks before any reaction occurs.”',
        '“The extra volume overloads the circulation.”'],
      answer: 0,
      why: 'ABO antibodies are already present (no prior exposure is needed). They are mostly IgM, which strongly activates complement, causing rapid destruction of red cells inside the blood vessels (intravascular hemolysis), the hallmark of an acute hemolytic transfusion reaction.' },
    { set: 2, topic: 'antigens', type: 'single',
      q: 'A client with Rh-negative blood has never been pregnant or transfused. The nurse reviews the client’s antibody screen. Which finding does the nurse expect?',
      options: [
        'No anti-D, because it forms only after exposure to Rh-positive red cells',
        'Anti-D, which is naturally present from infancy like anti-A and anti-B',
        'Anti-D only if the client is also type O',
        'Anti-D in all Rh-positive people'],
      answer: 0,
      why: 'Unlike ABO antibodies, anti-D is not naturally occurring. A person with Rh-negative blood makes it only after exposure to the D antigen, through transfusion or pregnancy with an Rh-positive fetus.' },
    { set: 2, topic: 'antigens', type: 'single',
      q: 'The nurse prepares to give Rh immune globulin (RhIG) to a pregnant client with Rh-negative blood. The client asks why it is needed. Which response by the nurse is correct?',
      options: [
        '“It prevents you from forming anti-D, which could harm a current or future Rh-positive baby.”',
        '“It changes your blood type to Rh positive.”',
        '“It treats a transfusion reaction you already have.”',
        '“It gives you clotting factors before the birth.”'],
      answer: 0,
      why: 'RhIG clears fetal Rh-positive cells from the client’s circulation before the immune system responds, preventing anti-D formation and hemolytic disease of the fetus and newborn.' },
    { set: 2, topic: 'antigens', type: 'single',
      q: 'The nurse explains that the client’s ABO antibodies matter differently in transfusion and in pregnancy. Which statement by the nurse is correct?',
      options: [
        '“Anti-D is IgG and can cross the placenta, while naturally occurring anti-A and anti-B are mainly IgM, which does not.”',
        '“Anti-A and anti-B are IgG and are the usual cause of severe hemolytic disease of the newborn.”',
        '“No blood group antibody can cross the placenta.”',
        '“Anti-D is IgM and is present from birth.”'],
      answer: 0,
      why: 'IgG is the only antibody class that crosses the placenta. Anti-D formed after sensitization is IgG, which is why RhIG is given to prevent it. Anti-A and anti-B are mainly IgM.' },
    { set: 2, topic: 'antigens', type: 'single',
      q: 'A nursing student asks why the laboratory uses A₁ cells, rather than any group A red cells, as the known A cells in reverse typing. Which explanation by the nurse is correct?',
      options: [
        '“A₁ cells carry many A antigens, so they clump strongly even when the client’s anti-A is weak.”',
        '“A₁ cells carry no B antigen, unlike other group A cells.”',
        '“A₁ cells come from the client’s own packed red cells.”',
        '“A₁ cells also detect the Rh (D) antigen.”'],
      answer: 0,
      why: 'Group A has subgroups. Most people with group A blood are A₁; most of the rest are A₂, whose cells carry fewer A antigens. A₁ reagent cells react strongly with anti-A, so a weak anti-A in the client’s plasma is not missed. Reagent cells are bought for testing; they are not a unit of packed red cells.' },
    { set: 2, topic: 'antigens', type: 'single',
      q: 'The parent of a newborn asks the nurse why the laboratory typed the baby with forward typing only. Which response by the nurse is correct?',
      options: [
        '“Newborns have not yet made their own anti-A and anti-B; any ABO antibodies present come from the mother.”',
        '“Newborn red cells carry no ABO antigens.”',
        '“Newborn plasma has too many clotting factors for the test to work.”',
        '“Reverse typing can only detect the Rh (D) antigen.”'],
      answer: 0,
      why: 'Naturally occurring anti-A and anti-B appear from about 3–6 months of age. Before then, the infant’s plasma has little or none of its own ABO antibodies, and any that are present came from the mother, so only forward typing is reliable.' },
    { set: 2, topic: 'antigens', type: 'single',
      q: 'The nurse supervises a nursing student performing slide typing. The anti-A and anti-B slides showed results within seconds, but the anti-D (anti-Rh) slide still looks smooth. Which instruction should the nurse give?',
      options: [
        '“Keep rocking the slide and wait the full reading time before calling it negative.”',
        '“Record the client as Rh negative now.”',
        '“Add more blood to the anti-D slide.”',
        '“Repeat the anti-A and anti-B slides.”'],
      answer: 0,
      why: 'Anti-D reactions develop more slowly and are often finer and weaker than anti-A and anti-B reactions. Reading too early can make an Rh-positive sample look Rh negative.' },

    // ---- blood transfusion ----
    { set: 2, topic: 'transfusion', type: 'single',
      q: 'The nurse prepares to start a red blood cell transfusion. Which IV solution should the nurse use to prime the administration set?',
      options: ['0.9% sodium chloride', 'Dextrose 5% in water', 'Lactated Ringer’s', 'Any solution, if the line is flushed first'],
      answer: 0,
      why: 'The set is primed with the blood component or 0.9% sodium chloride. Dextrose can cause red cells to clump and hemolyze. Calcium-containing solutions such as Ringer’s can trigger clotting in the citrated blood.' },
    { set: 2, topic: 'transfusion', type: 'single',
      q: 'The nurse starts a unit of red blood cells for a client. Within what time must the transfusion be completed?',
      options: ['4 hours of the unit being issued from the blood bank', '8 hours', '1 hour', '24 hours'],
      answer: 0,
      why: 'Blood components must be transfused within 4 hours of issue to limit the risk of bacterial growth; the transfusion is stopped at 4 hours even if the unit is not finished. If a slower rate is needed, the blood bank can split the unit.' },
    { set: 2, topic: 'transfusion', type: 'single',
      q: 'The nurse starts a red blood cell transfusion at a slow rate and stays with the client. What is the reason for this action?',
      options: [
        'The most serious reactions can start early, after only a small volume',
        'The blood needs 15 minutes to reach body temperature',
        'The filter needs 15 minutes to prime',
        'It is required by policy but has no clinical purpose'],
      answer: 0,
      why: 'Life-threatening reactions, such as acute hemolytic reactions and anaphylaxis, can begin within minutes. A slow start (50 mL/h for adults for the first 15 minutes) limits how much incompatible or contaminated product the client receives before signs are recognized.' },
    { set: 2, topic: 'transfusion', type: 'single',
      q: 'Ten minutes into a red blood cell transfusion, the client reports chills and low back pain. T 38.9° C, BP 86/50 mm Hg, HR 124 beats/min. Which action should the nurse take first?',
      options: [
        'Stop the transfusion and keep the IV open with 0.9% sodium chloride through new tubing',
        'Slow the transfusion rate and recheck vital signs in 15 minutes',
        'Give acetaminophen and continue the transfusion',
        'Call the blood bank to request another unit'],
      answer: 0,
      why: 'These signs suggest an acute hemolytic reaction. Stopping the transfusion immediately limits the dose of incompatible blood. New tubing keeps venous access without pushing more blood from the old line.' },
    { set: 2, topic: 'transfusion', type: 'single',
      q: 'An 82-year-old client with heart failure develops dyspnea, crackles, BP 178/96 mm Hg and distended neck veins during a second unit of red blood cells. Which complication does the nurse suspect?',
      options: ['Transfusion-associated circulatory overload (TACO)', 'Transfusion-related acute lung injury (TRALI)', 'Febrile non-hemolytic reaction', 'Minor allergic reaction'],
      answer: 0,
      why: 'Respiratory distress with high blood pressure and signs of fluid overload in a high-risk client points to TACO. TRALI also causes respiratory distress but usually with low blood pressure and no fluid overload.' },
    { set: 2, topic: 'transfusion', type: 'sata',
      q: 'The nurse prepares to start a red blood cell transfusion. Which actions should the nurse take before starting? Select all that apply.',
      options: [
        'Confirm that informed consent has been obtained and documented',
        'Verify the client’s identity at the bedside using at least two identifiers (with a second qualified person, per agency policy)',
        'Take baseline vital signs within 30 minutes before starting',
        'Inspect the bag for clots, discolouration or leaks',
        'Add the client’s scheduled IV antibiotic to the blood line',
        'Warm the unit in a microwave to body temperature'],
      answer: [0, 1, 2, 3],
      why: 'Consent, a bedside identity check, baseline vital signs and inspection of the product are standard safety checks. Medications are never added to blood, and blood is only warmed with an approved blood warmer.' },
    { set: 2, topic: 'transfusion', type: 'single',
      q: 'A client who received red blood cells 7 days ago now has jaundice, fever and a falling hemoglobin. Which complication does the nurse suspect?',
      options: ['Delayed hemolytic transfusion reaction', 'Acute hemolytic transfusion reaction', 'Anaphylaxis', 'Transfusion-associated circulatory overload (TACO)'],
      answer: 0,
      why: 'Delayed hemolytic reactions occur more than 24 hours after transfusion, usually within 1–2 weeks, when a re-stimulated antibody (from a prior transfusion or pregnancy) slowly destroys the donor cells.' },
    { set: 2, topic: 'transfusion', type: 'single',
      q: 'During a transfusion, a client develops a few itchy hives on the chest. Vital signs are stable and there is no difficulty breathing. Which action should the nurse take first?',
      options: [
        'Stop the transfusion, assess the client and notify the prescriber',
        'Continue at the same rate, because hives are expected',
        'Discontinue the IV and remove the catheter',
        'Increase the rate to finish the unit quickly'],
      answer: 0,
      why: 'Any suspected reaction means stopping and assessing first. For isolated mild hives, the prescriber may order an antihistamine and allow the transfusion to restart slowly. Wheeze, swelling or low blood pressure suggest anaphylaxis.' },
    { set: 2, topic: 'transfusion', type: 'single',
      q: 'During the bedside check before a transfusion, which finding means the nurse must NOT give the unit?',
      options: [
        'One digit of the client’s health record number on the unit tag differs from the wristband',
        'The unit is ABO-identical to the client',
        'The bag is cool to the touch',
        'The unit expires tomorrow'],
      answer: 0,
      why: 'Any identification mismatch, even one digit, means the unit is not given. The nurse contacts the blood bank. Most ABO-incompatible transfusions are caused by identification errors.' },
    { set: 2, topic: 'transfusion', type: 'single',
      q: 'Two hours after a plasma transfusion, a client has sudden severe dyspnea. SpO₂ 84%, BP 84/50 mm Hg, T 38.4° C, no neck vein distension and no edema. Which complication does the nurse suspect?',
      options: ['Transfusion-related acute lung injury (TRALI)', 'Transfusion-associated circulatory overload (TACO)', 'Minor allergic reaction', 'Delayed hemolytic reaction'],
      answer: 0,
      why: 'Sudden hypoxemia within 6 hours, with low blood pressure, fever and no signs of fluid overload, points to TRALI. Plasma-rich products carry the highest risk. TACO usually has high blood pressure and signs of fluid overload.' },
    { set: 2, topic: 'transfusion', type: 'single',
      q: 'During a massive transfusion, a client reports tingling around the mouth and has muscle cramps. Which electrolyte imbalance does the nurse suspect?',
      options: ['Hypocalcemia', 'Hypercalcemia', 'Hyponatremia', 'Hypomagnesemia only'],
      answer: 0,
      why: 'Blood products contain citrate as an anticoagulant. In large volumes, citrate binds the client’s calcium, causing hypocalcemia with tingling around the mouth, cramps and, if severe, dysrhythmias.' },
    { set: 2, topic: 'transfusion', type: 'single',
      q: 'The nurse is caring for four clients who will receive red blood cells. Which client is at the highest risk of transfusion-associated circulatory overload (TACO)?',
      options: [
        'An 86-year-old client with heart failure receiving two units',
        'A 24-year-old client with a bleeding stomach ulcer',
        'A 40-year-old client receiving one unit after surgery',
        'A 30-year-old client with iron deficiency anemia and normal heart function'],
      answer: 0,
      why: 'Older age, heart failure, kidney failure and larger or faster transfusions increase the risk of TACO. These clients may need a slower rate and close monitoring of fluid balance and breath sounds.' },
    { set: 2, topic: 'transfusion', type: 'single',
      q: 'Minutes after a transfusion starts, a client develops stridor, facial swelling and BP 70/40 mm Hg. The nurse stops the transfusion. Which medication does the nurse anticipate giving first?',
      options: ['Epinephrine', 'Acetaminophen', 'Furosemide', 'Oral diphenhydramine alone'],
      answer: 0,
      why: 'Airway swelling and low blood pressure indicate anaphylaxis, which is treated first with epinephrine, along with airway support, oxygen and fluids as ordered. An antihistamine alone is not enough.' },
    { set: 2, topic: 'transfusion', type: 'single',
      q: 'A client with IgA deficiency and anti-IgA antibodies had anaphylaxis during a previous transfusion. What does the nurse expect for future transfusions?',
      options: [
        'Specially prepared products, such as IgA-deficient plasma or washed red cells, arranged with the blood bank',
        'No change, because anaphylaxis rarely recurs',
        'Irradiated products to prevent the reaction',
        'Running the transfusion faster to finish before a reaction can start'],
      answer: 0,
      why: 'Anti-IgA can react with the IgA in donor plasma. The blood bank provides products with little or no IgA (from IgA-deficient donors, or washed red cells). Irradiation prevents graft-versus-host disease, not anaphylaxis.' },
    { set: 2, topic: 'transfusion', type: 'sata',
      q: 'Before discharge after a transfusion, the nurse teaches the client which symptoms to report over the next days. Which symptoms does the nurse include? Select all that apply.',
      options: ['Fever or chills', 'Dark or red urine', 'Yellowing of the skin or eyes', 'Shortness of breath', 'Increased appetite'],
      answer: [0, 1, 2, 3],
      why: 'Delayed hemolytic reactions (usually 1–2 weeks after) cause fever, jaundice and dark urine, and breathing problems can signal a late respiratory complication. Increased appetite is not a sign of a transfusion reaction.' },
    { set: 2, topic: 'transfusion', type: 'single',
      q: 'A client who received a stem cell transplant has an order for irradiated red blood cells. The client asks the nurse why. Which response by the nurse is correct?',
      options: [
        '“Irradiation stops donor white cells from attacking your tissues (graft-versus-host disease).”',
        '“Irradiation kills bacteria in the blood.”',
        '“Irradiation removes antibodies that cause fever.”',
        '“Irradiation makes the blood compatible with any blood type.”'],
      answer: 0,
      why: 'Irradiation stops donor white cells (lymphocytes) from dividing. In severely immunocompromised clients, these cells could otherwise attack the recipient’s tissues, causing transfusion-associated graft-versus-host disease, which is usually fatal.' },

    // ---- plasma use ----
    { set: 2, topic: 'plasma', type: 'single',
      q: 'The nurse reviews orders for four clients. For which client is a frozen plasma transfusion most appropriate?',
      options: [
        'A client with liver disease who is actively bleeding and has deficiencies in several clotting factors',
        'A client who needs fluid volume replacement after vomiting',
        'A stable client with an INR of 1.4 before a minor procedure',
        'A client taking warfarin who needs urgent reversal, when prothrombin complex concentrate is available'],
      answer: 0,
      why: 'Plasma is indicated for bleeding with several clotting factor deficiencies. It is not used for volume replacement or an INR below 1.8 in a client who is not bleeding. Urgent warfarin reversal uses prothrombin complex concentrate (PCC) plus vitamin K.' },
    { set: 2, topic: 'plasma', type: 'single',
      q: 'The nurse is monitoring a client receiving frozen plasma. Which serious adverse event is most often linked to plasma-rich products?',
      options: ['Transfusion-related acute lung injury (TRALI)', 'Iron overload', 'Delayed hemolytic reaction', 'Hyperkalemia'],
      answer: 0,
      why: 'TRALI is usually caused by antibodies in the donor plasma that react with the recipient’s white cells in the lungs. Plasma-rich products carry the highest risk. Large plasma volumes also increase the risk of TACO.' },
    { set: 2, topic: 'plasma', type: 'single',
      q: 'Frozen plasma is ordered for a client. Why should the nurse notify the blood bank early?',
      options: [
        'It must be thawed first, which takes about 12–30 minutes (longer for solvent/detergent plasma)',
        'It must be crossmatched, which takes several hours',
        'It must be irradiated before every transfusion',
        'It can only be issued after the client’s Rh type is confirmed twice'],
      answer: 0,
      why: 'Plasma is stored frozen and must be thawed before issue (about 12–30 minutes for frozen plasma, 30–60 minutes for solvent/detergent plasma). It must be ABO compatible but is not crossmatched.' },
    { set: 2, topic: 'plasma', type: 'single',
      q: 'A bleeding client has a very low fibrinogen level. Which blood product does the nurse anticipate the prescriber will order?',
      options: ['Cryoprecipitate', 'Red blood cells', 'Albumin', 'Platelets'],
      answer: 0,
      why: 'Cryoprecipitate is made from plasma and concentrates fibrinogen, along with other clotting factors such as factor XIII. Fibrinogen concentrate is another option where available.' },
    { set: 2, topic: 'plasma', type: 'single',
      q: 'Frozen plasma is ordered at 15 mL/kg for a client who weighs 70 kg. How much plasma will the nurse administer?',
      options: ['1050 mL', '105 mL', '700 mL', '1500 mL'],
      answer: 0,
      why: '15 mL/kg × 70 kg = 1050 mL. This is several units of plasma, so the nurse watches closely for TACO and checks the client’s fluid balance.' },
    { set: 2, topic: 'plasma', type: 'single',
      q: 'Frozen plasma was thawed for a client, but the transfusion was cancelled. What should the nurse do with the plasma?',
      options: [
        'Return it to the blood bank right away; it cannot be refrozen but may be stored refrigerated for up to 5 days and issued to another client',
        'Put it in the unit freezer for later use',
        'Keep it at room temperature on the unit for 24 hours',
        'Discard it on the unit'],
      answer: 0,
      why: 'Thawed plasma must not be refrozen. The blood bank keeps it refrigerated and can issue it within its storage limit (up to 5 days). Unused products are always returned to the blood bank immediately, never discarded on the unit.' },
    { set: 2, topic: 'plasma', type: 'sata',
      q: 'Frozen plasma is given to a client with bleeding and clotting factor deficiencies. Which findings should the nurse use to evaluate its effect? Select all that apply.',
      options: ['Amount of bleeding', 'INR', 'aPTT', 'Fibrinogen level', 'Hemoglobin A1C'],
      answer: [0, 1, 2, 3],
      why: 'Plasma is given to correct clotting factor deficiencies, so the nurse looks for less bleeding and checks clotting tests (INR, aPTT, fibrinogen) as ordered. Hemoglobin A1C reflects blood glucose over about 3 months.' },
    { set: 2, topic: 'plasma', type: 'single',
      q: 'A client asks the nurse how albumin and intravenous immune globulin (IVIG) differ from frozen plasma. Which response by the nurse is correct?',
      options: [
        '“They are manufactured plasma protein products and do not need ABO matching.”',
        '“They must be thawed before use.”',
        '“They contain all the clotting factors.”',
        '“They must be crossmatched with your red cells.”'],
      answer: 0,
      why: 'Albumin and IVIG are made from pooled plasma, purified and treated to inactivate viruses. They are not ABO matched. They are still blood products, so consent and monitoring are required.' }
  ];

  return { AB, NAME, COLOR, LINE, TYPES, FREQ, REACT, antigens, rbcCompatible, plasmaCompatible, EXPLAIN, QUIZ, GLOSSARY, abbrIn, nice };
})();
