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
  const article = t => (/^[AO]/.test(t) ? 'an' : 'a');

  /* ---------------- QUIZ BANK ----------------
     type: 'single' (answer = index) or 'sata' (select all that apply; answer = array of indices)
     topic: 'antigens' | 'transfusion' | 'plasma'
     Slide-reading questions are generated automatically in quiz.js. */
  const QUIZ = [
    // ---- Antigens & antibodies ----
    { topic: 'antigens', type: 'single',
      q: 'Which antigens are present on the red blood cells of a person with type AB− blood?',
      options: ['A and B antigens only', 'A, B and Rh (D) antigens', 'No ABO antigens, but the Rh (D) antigen', 'Anti-A and anti-B antibodies'],
      answer: 0,
      why: 'AB means both the A and B antigens are on the red cell surface. "Negative" means the Rh (D) antigen is absent. Anti-A and anti-B are antibodies, not antigens, and a type AB person has neither in their plasma.' },
    { topic: 'antigens', type: 'single',
      q: 'A client with type B blood has never received a transfusion. Which antibody is expected in their plasma?',
      options: ['Anti-A', 'Anti-B', 'Anti-A and anti-B', 'Anti-D (anti-Rh)'],
      answer: 0,
      why: 'ABO antibodies form naturally in early infancy against whichever A or B antigen the person lacks. A type B person lacks the A antigen, so they have anti-A. Anti-D is not naturally occurring.' },
    { topic: 'antigens', type: 'single',
      q: 'Why does giving ABO-incompatible red cells cause such a severe reaction?',
      options: [
        'Pre-formed IgM anti-A/anti-B antibodies bind the donor cells, activate complement and destroy them inside the blood vessels',
        'The donor cells carry bacteria that cause sepsis',
        'The recipient must first be sensitized over 2–3 weeks before any reaction occurs',
        'The extra volume overloads the circulation'],
      answer: 0,
      why: 'ABO antibodies are already present (no prior exposure is needed). They are mostly IgM, which strongly activates complement, causing rapid intravascular hemolysis, the hallmark of an acute hemolytic transfusion reaction.' },
    { topic: 'antigens', type: 'single',
      q: 'An Rh-negative client has never been pregnant or transfused. Which statement about anti-D is correct?',
      options: [
        'They will not normally have anti-D, because it forms only after exposure to Rh-positive red cells',
        'They have naturally occurring anti-D from infancy, like anti-A and anti-B',
        'They have anti-D only if they are also type O',
        'Anti-D is present in all Rh-positive people'],
      answer: 0,
      why: 'Unlike ABO antibodies, anti-D is not naturally occurring. An Rh-negative person makes it only after exposure to the D antigen, through transfusion or pregnancy with an Rh-positive fetus.' },
    { topic: 'antigens', type: 'single',
      q: 'What is the purpose of giving Rh immune globulin (RhIG) to an Rh-negative pregnant client?',
      options: [
        'To prevent the client from forming anti-D that could harm a current or future Rh-positive fetus',
        'To change the client’s blood type to Rh positive',
        'To treat an existing hemolytic transfusion reaction',
        'To provide clotting factors before delivery'],
      answer: 0,
      why: 'RhIG clears fetal Rh-positive cells from the mother’s circulation before her immune system responds, preventing anti-D formation and hemolytic disease of the fetus and newborn.' },
    { topic: 'antigens', type: 'sata',
      q: 'A client is type A+. From which donor types can they safely receive red blood cells? Select all that apply.',
      options: ['A+', 'A−', 'O+', 'O−', 'B+', 'AB+'],
      answer: [0, 1, 2, 3],
      why: 'Donor red cells must not carry an antigen the recipient lacks. An A+ client lacks the B antigen, so B and AB cells are excluded. Being Rh positive, they can receive Rh-positive or Rh-negative cells.' },
    { topic: 'antigens', type: 'single',
      q: 'Which blood type is called the "universal donor" for red blood cells?',
      options: ['O−', 'AB+', 'O+', 'AB−'],
      answer: 0,
      why: 'O− red cells carry no A, B or D antigens, so the recipient’s antibodies have nothing to attack. That is why O− is used in emergencies before the client’s type is known.' },

    { topic: 'antigens', type: 'single',
      q: 'In reverse typing, the client’s plasma clumps B cells but not A₁ cells. Which ABO group does this support?',
      options: ['A', 'B', 'AB', 'O'],
      answer: 0,
      why: 'Clumping of B cells means the plasma contains anti-B, and no clumping of A₁ cells means it has no anti-A. A person makes antibodies only to the ABO antigens they lack, so this pattern fits group A.' },
    { topic: 'antigens', type: 'single',
      q: 'Why do labs use A₁ cells, rather than any group A red cells, as the known A cells in reverse typing?',
      options: [
        'A₁ cells carry many A antigens, so they clump strongly even when the client’s anti-A is weak',
        'A₁ cells carry no B antigen, unlike other group A cells',
        'A₁ cells come from the client’s own packed red cells',
        'A₁ cells also detect the Rh (D) antigen'],
      answer: 0,
      why: 'Group A has subgroups. Most group A people are A₁; most of the rest are A₂, whose cells carry fewer A antigens. A₁ reagent cells react strongly with anti-A, so a weak anti-A in the client’s plasma is not missed. Reagent cells are bought for testing; they are not a unit of packed red cells.' },
    { topic: 'antigens', type: 'single',
      q: 'Forward typing shows agglutination with anti-A and anti-B. Reverse typing shows no agglutination with A₁ cells or B cells. What is the ABO group?',
      options: ['AB', 'O', 'A', 'The results disagree and cannot be interpreted'],
      answer: 0,
      why: 'The cells carry both A and B antigens (forward typing), and the plasma has neither anti-A nor anti-B (reverse typing). Both tests agree: group AB.' },
    { topic: 'antigens', type: 'single',
      q: 'Why is reverse (serum) typing not used to confirm the ABO group of a newborn?',
      options: [
        'Infants have not yet made their own anti-A and anti-B; any ABO antibodies present come from the mother',
        'Newborn red cells carry no ABO antigens',
        'Newborn plasma contains too many clotting factors for the test to work',
        'Reverse typing can only detect the Rh (D) antigen'],
      answer: 0,
      why: 'Naturally occurring anti-A and anti-B appear from about 3–6 months of age. Before then, the infant’s plasma has little or none of its own ABO antibodies, and any that are present are maternal IgG, so only forward typing is reliable.' },
    { topic: 'antigens', type: 'single',
      q: 'On a typing slide, the anti-A and anti-B results appear within seconds, but the anti-D (anti-Rh) slide still looks smooth. What should the student do?',
      options: [
        'Keep rocking and wait the full reading time before calling the anti-D slide negative',
        'Record the client as Rh negative right away',
        'Add more blood to the anti-D slide',
        'Repeat the anti-A and anti-B slides'],
      answer: 0,
      why: 'Anti-D reactions develop more slowly and are often finer and weaker than anti-A and anti-B reactions. Reading too early can make an Rh-positive sample look Rh negative.' },
    { topic: 'antigens', type: 'single',
      q: 'A client is type O−. Which red cell units can this client safely receive?',
      options: ['O− only', 'O− and O+', 'Any Rh-negative unit', 'Any type, because O is the universal donor'],
      answer: 0,
      why: 'An O− client lacks the A, B and D antigens and has anti-A and anti-B, so donor cells must carry none of them. Only O− red cells qualify. Being a universal donor does not make O− a universal recipient.' },
    { topic: 'antigens', type: 'single',
      q: 'Which statement about blood group antibodies and pregnancy is correct?',
      options: [
        'Anti-D is IgG and can cross the placenta, while naturally occurring anti-A and anti-B are mainly IgM, which does not cross',
        'Anti-A and anti-B are IgG and are the usual cause of severe hemolytic disease of the fetus and newborn',
        'No blood group antibody can cross the placenta',
        'Anti-D is IgM and is present from birth'],
      answer: 0,
      why: 'IgG is the only antibody class that crosses the placenta. Anti-D formed after sensitization is IgG, which is why Rh immune globulin is given to prevent it. Anti-A and anti-B are mainly IgM.' },
    { topic: 'antigens', type: 'sata',
      q: 'One parent has the genotype AO and the other has BO. Which blood types are possible for their children? Select all that apply.',
      options: ['A', 'B', 'AB', 'O'],
      answer: [0, 1, 2, 3],
      why: 'Each parent passes on one gene. The possible combinations are AB, AO (type A), BO (type B) and OO (type O), so all four ABO types are possible.' },
    { topic: 'antigens', type: 'sata',
      q: 'A client is type AB−. Which red cell units are compatible? Select all that apply.',
      options: ['AB−', 'A−', 'B−', 'O−', 'AB+', 'O+'],
      answer: [0, 1, 2, 3],
      why: 'An AB client has no anti-A or anti-B, so A, B, AB and O cells are all ABO compatible. As an Rh-negative client, they should receive only Rh-negative cells to avoid forming anti-D.' },

    // ---- Blood transfusion ----
    { topic: 'transfusion', type: 'single',
      q: 'Which IV solution may be used to prime the line and run with a red blood cell transfusion?',
      options: ['0.9% sodium chloride', 'Dextrose 5% in water', 'Lactated Ringer’s', 'Any solution, if the line is flushed first'],
      answer: 0,
      why: 'Only 0.9% sodium chloride is compatible with red cells. Dextrose can cause red cells to clump and hemolyze. Calcium-containing solutions such as Ringer’s can trigger clotting in the citrated blood.' },
    { topic: 'transfusion', type: 'single',
      q: 'A unit of red blood cells must be completely transfused within what time limit?',
      options: ['4 hours of being issued from the blood bank', '8 hours', '1 hour', '24 hours'],
      answer: 0,
      why: 'Blood components must be transfused within 4 hours of issue to limit the risk of bacterial growth; the transfusion is stopped at 4 hours even if the unit is not finished. If a slower rate is needed, the blood bank can split the unit.' },
    { topic: 'transfusion', type: 'single',
      q: 'Why does the nurse stay with the client and run the transfusion slowly for the first 15 minutes?',
      options: [
        'The most severe reactions, such as acute hemolytic reactions and anaphylaxis, usually appear early and after only a small volume',
        'It takes 15 minutes for the blood to reach body temperature',
        'The filter needs 15 minutes to prime',
        'Hospital policy requires it, but there is no clinical reason'],
      answer: 0,
      why: 'Life-threatening reactions often begin within minutes. A slow start limits how much incompatible or contaminated product the client receives before signs are recognized.' },
    { topic: 'transfusion', type: 'single',
      q: 'Ten minutes into a red cell transfusion, the client reports chills and low back pain. T 38.9°C, BP 86/50, HR 124. What is the nurse’s FIRST action?',
      options: [
        'Stop the transfusion and keep the IV open with 0.9% sodium chloride through new tubing',
        'Slow the transfusion rate and recheck vital signs in 15 minutes',
        'Give acetaminophen and continue the transfusion',
        'Call the blood bank to request another unit'],
      answer: 0,
      why: 'These signs suggest an acute hemolytic reaction. Stopping the transfusion immediately limits the dose of incompatible blood. New tubing keeps venous access without pushing more blood from the old line.' },
    { topic: 'transfusion', type: 'single',
      q: 'An 82-year-old client with heart failure develops dyspnea, crackles, BP 178/96 and distended neck veins during a second unit of red cells. Which reaction is most likely?',
      options: ['Transfusion-associated circulatory overload (TACO)', 'Transfusion-related acute lung injury (TRALI)', 'Febrile non-hemolytic reaction', 'Minor allergic reaction'],
      answer: 0,
      why: 'Respiratory distress with hypertension and signs of fluid overload in a high-risk client points to TACO. TRALI also causes respiratory distress but usually with hypotension and no fluid overload.' },
    { topic: 'transfusion', type: 'sata',
      q: 'Which actions are required before starting a red blood cell transfusion? Select all that apply.',
      options: [
        'Confirm that informed consent has been obtained and documented',
        'Verify the client’s identity at the bedside using at least two identifiers (with a second qualified person, per agency policy)',
        'Take baseline vital signs within 30 minutes before starting',
        'Inspect the bag for clots, discolouration or leaks',
        'Add the client’s scheduled IV antibiotic to the blood line',
        'Warm the unit in a microwave to body temperature'],
      answer: [0, 1, 2, 3],
      why: 'Consent, a bedside identity check, baseline vitals and inspection of the product are standard safety checks. Medications are never added to blood, and blood is only warmed with an approved blood warmer.' },
    { topic: 'transfusion', type: 'single',
      q: 'A client who received red cells 7 days ago now has jaundice, fever and a falling hemoglobin. Which reaction is most likely?',
      options: ['Delayed hemolytic transfusion reaction', 'Acute hemolytic transfusion reaction', 'Anaphylaxis', 'TACO'],
      answer: 0,
      why: 'Delayed hemolytic reactions occur more than 24 hours after transfusion, usually within 1–2 weeks, when a re-stimulated antibody (from a prior transfusion or pregnancy) slowly destroys the donor cells.' },
    { topic: 'transfusion', type: 'single',
      q: 'During a transfusion, a client develops a few itchy hives on the chest. Vital signs are stable and there is no difficulty breathing. What is the best initial action?',
      options: [
        'Stop the transfusion, assess the client and notify the prescriber; it may be restarted slowly only if ordered',
        'Continue at the same rate; hives are expected',
        'Discontinue the IV and remove the catheter',
        'Increase the rate to finish the unit quickly'],
      answer: 0,
      why: 'Any suspected reaction means stopping and assessing first. For isolated mild hives, the prescriber may order an antihistamine and allow the same unit to be restarted slowly. Progression to wheeze, swelling or hypotension suggests anaphylaxis.' },

    { topic: 'transfusion', type: 'single',
      q: 'During the two-person bedside check, which finding means the unit must NOT be given?',
      options: [
        'One digit of the client’s health record number on the unit tag differs from the wristband',
        'The unit is ABO-identical to the client',
        'The bag is cool to the touch',
        'The unit expires tomorrow'],
      answer: 0,
      why: 'Any identification mismatch, even one digit, means the unit is not given. The nurse contacts the blood bank. Most ABO-incompatible transfusions are caused by identification errors.' },
    { topic: 'transfusion', type: 'single',
      q: 'Two hours after a plasma transfusion, a client has sudden severe dyspnea. SpO₂ 84%, BP 84/50 mm Hg, T 38.4° C, no neck vein distension and no edema. Which reaction is most likely?',
      options: ['Transfusion-related acute lung injury (TRALI)', 'Transfusion-associated circulatory overload (TACO)', 'Minor allergic reaction', 'Delayed hemolytic reaction'],
      answer: 0,
      why: 'Sudden hypoxemia within 6 hours, with hypotension, fever and no signs of fluid overload, points to TRALI. Plasma-rich products carry the highest risk. TACO usually has hypertension and signs of fluid overload.' },
    { topic: 'transfusion', type: 'single',
      q: 'During a massive transfusion, a client reports tingling around the mouth and has muscle cramps. Which electrolyte imbalance is most likely?',
      options: ['Hypocalcemia', 'Hypercalcemia', 'Hyponatremia', 'Hypomagnesemia only'],
      answer: 0,
      why: 'Blood products contain citrate as an anticoagulant. In large volumes, citrate binds the client’s calcium, causing hypocalcemia with perioral tingling, cramps and, if severe, dysrhythmias.' },
    { topic: 'transfusion', type: 'single',
      q: 'Which client is at the highest risk of transfusion-associated circulatory overload (TACO)?',
      options: [
        'An 86-year-old client with heart failure receiving two units of red cells',
        'A 24-year-old client with a bleeding stomach ulcer',
        'A 40-year-old client receiving one unit after surgery',
        'A 30-year-old client with iron deficiency anemia and normal heart function'],
      answer: 0,
      why: 'Older age, heart failure, kidney failure and larger or faster transfusions increase the risk of TACO. These clients may need a slower rate and close monitoring of fluid balance and breath sounds.' },
    { topic: 'transfusion', type: 'single',
      q: 'Minutes after a transfusion starts, a client develops stridor, facial swelling and BP 70/40 mm Hg. After stopping the transfusion, which medication does the nurse anticipate first?',
      options: ['Epinephrine', 'Acetaminophen', 'Furosemide', 'Oral diphenhydramine alone'],
      answer: 0,
      why: 'Airway swelling and hypotension indicate anaphylaxis, which is treated first with intramuscular epinephrine, along with airway support, oxygen and fluids as ordered. An antihistamine alone is not enough.' },
    { topic: 'transfusion', type: 'single',
      q: 'A client with IgA deficiency and anti-IgA antibodies had anaphylaxis during a previous transfusion. What does the nurse expect for future transfusions?',
      options: [
        'Specially prepared products, such as IgA-deficient plasma or washed red cells, arranged with the blood bank',
        'No change, because anaphylaxis rarely recurs',
        'Irradiated products to prevent the reaction',
        'Running the transfusion faster to finish before a reaction can start'],
      answer: 0,
      why: 'Anti-IgA can react with the IgA in donor plasma. The blood bank provides products with little or no IgA (IgA-deficient donors or washed red cells). Irradiation prevents graft-versus-host disease, not anaphylaxis.' },
    { topic: 'transfusion', type: 'sata',
      q: 'Before discharge after a transfusion, the nurse teaches the client to report which symptoms over the next days? Select all that apply.',
      options: ['Fever or chills', 'Dark or red urine', 'Yellowing of the skin or eyes', 'Shortness of breath', 'Increased appetite'],
      answer: [0, 1, 2, 3],
      why: 'Delayed hemolytic reactions (usually 1–2 weeks after) cause fever, jaundice and dark urine, and breathing problems can signal a late respiratory complication. Increased appetite is not a sign of a transfusion reaction.' },
    { topic: 'transfusion', type: 'single',
      q: 'Why are irradiated blood products ordered for some clients, such as stem cell transplant recipients?',
      options: [
        'To prevent transfusion-associated graft-versus-host disease caused by donor lymphocytes',
        'To kill bacteria in the product',
        'To remove antibodies that cause febrile reactions',
        'To make the product compatible with any ABO group'],
      answer: 0,
      why: 'Irradiation stops donor white cells (lymphocytes) from dividing. In severely immunocompromised clients, these cells could otherwise attack the recipient’s tissues, causing graft-versus-host disease, which is usually fatal.' },

    // ---- Plasma transfusion ----
    { topic: 'plasma', type: 'single',
      q: 'Which ABO group is the "universal donor" for plasma?',
      options: ['AB', 'O', 'A', 'B'],
      answer: 0,
      why: 'Group AB plasma contains neither anti-A nor anti-B, so it will not attack any recipient’s red cells. This is the reverse of red cell transfusion, where O is the universal donor.' },
    { topic: 'plasma', type: 'sata',
      q: 'A client is group A. Which plasma groups are compatible? Select all that apply.',
      options: ['A', 'AB', 'O', 'B'],
      answer: [0, 1],
      why: 'The client’s red cells carry the A antigen, so the donor plasma must not contain anti-A. Group O and group B plasma both contain anti-A. Groups A and AB do not.' },
    { topic: 'plasma', type: 'single',
      q: 'Which statement about Rh and plasma transfusion is correct?',
      options: [
        'Rh is not a factor when selecting plasma',
        'Rh-negative clients must receive Rh-negative plasma',
        'Plasma must be both ABO-identical and Rh-identical',
        'Rh-positive plasma causes agglutination in Rh-negative clients'],
      answer: 0,
      why: 'Plasma contains essentially no red cells, so the Rh (D) antigen is not a concern. Only ABO compatibility is required.' },
    { topic: 'plasma', type: 'single',
      q: 'For which client is a frozen plasma transfusion most appropriate?',
      options: [
        'A client with liver disease who is actively bleeding and has deficiencies in several clotting factors',
        'A client who needs fluid volume replacement after vomiting',
        'A stable client with an INR of 1.4 before a minor procedure',
        'A client taking warfarin who needs urgent reversal, when prothrombin complex concentrate is available'],
      answer: 0,
      why: 'Plasma is indicated for bleeding with multiple coagulation factor deficiencies. It is not used for volume replacement or a mildly raised INR. In Canada, urgent warfarin reversal uses prothrombin complex concentrate (PCC) plus vitamin K.' },
    { topic: 'plasma', type: 'single',
      q: 'Plasma-rich products such as frozen plasma are most often linked to which serious adverse event?',
      options: ['Transfusion-related acute lung injury (TRALI)', 'Iron overload', 'Delayed hemolytic reaction', 'Hyperkalemia'],
      answer: 0,
      why: 'TRALI is usually caused by antibodies in the donor plasma that react with the recipient’s white cells in the lungs. Plasma-rich products carry the highest risk. Large plasma volumes also increase the risk of TACO.' },
    { topic: 'plasma', type: 'single',
      q: 'Why should the nurse notify the blood bank early when frozen plasma is ordered?',
      options: [
        'It must be thawed first, which takes about 12–30 minutes (longer for solvent/detergent plasma)',
        'It must be crossmatched, which takes several hours',
        'It must be irradiated before every transfusion',
        'It can only be issued after the client’s Rh type is confirmed twice'],
      answer: 0,
      why: 'Plasma is stored frozen and must be thawed before issue (about 12–30 minutes for frozen plasma, 30–60 minutes for solvent/detergent plasma). It must be ABO compatible but is not crossmatched.' },
    { topic: 'plasma', type: 'single',
      q: 'A bleeding client has a very low fibrinogen level. Which blood product is the most concentrated source of fibrinogen?',
      options: ['Cryoprecipitate', 'Red blood cells', 'Albumin', 'Platelets'],
      answer: 0,
      why: 'Cryoprecipitate is made from plasma and concentrates fibrinogen, along with factor VIII, von Willebrand factor and factor XIII. Fibrinogen concentrate is another option where available.' },
    { topic: 'plasma', type: 'sata',
      q: 'A client is group O. Which plasma groups are compatible? Select all that apply.',
      options: ['O', 'A', 'B', 'AB'],
      answer: [0, 1, 2, 3],
      why: 'Group O red cells have no A or B antigens, so no donor plasma antibody can attack them. Group O clients are universal plasma recipients.' },
    { topic: 'plasma', type: 'single',
      q: 'A client is group AB. Which plasma group can this client receive?',
      options: ['AB only', 'O only', 'Any group', 'A or B only'],
      answer: 0,
      why: 'AB red cells carry both A and B antigens, so donor plasma must contain neither anti-A nor anti-B. Only group AB plasma meets this rule.' },
    { topic: 'plasma', type: 'single',
      q: 'Frozen plasma is ordered at 15 mL/kg for a client who weighs 70 kg. About how much plasma will the client receive?',
      options: ['1050 mL', '105 mL', '700 mL', '1500 mL'],
      answer: 0,
      why: '15 mL/kg × 70 kg = 1050 mL. This is several units of plasma, so the nurse watches closely for TACO and checks the client’s fluid balance.' },
    { topic: 'plasma', type: 'single',
      q: 'Frozen plasma was thawed for a client, but the transfusion was cancelled. What happens to the thawed plasma?',
      options: [
        'It is returned to the blood bank; it cannot be refrozen but may be stored refrigerated for a limited time (up to 5 days) and issued to another client',
        'It is refrozen for later use',
        'It is kept at room temperature on the unit for 24 hours',
        'It is discarded on the unit'],
      answer: 0,
      why: 'Thawed plasma must not be refrozen. The blood bank keeps it refrigerated and can issue it within its storage limit (up to 5 days for thawed frozen plasma). Always return unused products to the blood bank rather than discarding them.' },
    { topic: 'plasma', type: 'sata',
      q: 'Frozen plasma is given to a client with bleeding and clotting factor deficiencies. Which findings help the nurse evaluate its effect? Select all that apply.',
      options: ['Amount of bleeding', 'INR', 'aPTT', 'Fibrinogen level', 'Hemoglobin A1C'],
      answer: [0, 1, 2, 3],
      why: 'The goal of plasma is to correct clotting factor deficiencies, so the nurse looks for less bleeding and checks coagulation tests (INR, aPTT, fibrinogen) as ordered. Hemoglobin A1C reflects blood glucose over about 3 months.' },
    { topic: 'plasma', type: 'single',
      q: 'How do albumin and intravenous immune globulin (IVIG) differ from frozen plasma?',
      options: [
        'They are manufactured plasma protein products that do not require ABO matching',
        'They must be thawed before use',
        'They contain all the clotting factors',
        'They must be crossmatched with the client’s red cells'],
      answer: 0,
      why: 'Albumin and IVIG are made from pooled plasma, purified and treated to inactivate viruses. They are not ABO matched. They are still blood products, so consent and monitoring are required.' }
  ];

  return { AB, NAME, COLOR, LINE, TYPES, FREQ, REACT, antigens, rbcCompatible, plasmaCompatible, EXPLAIN, QUIZ, nice, article };
})();
