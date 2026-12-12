/* Spirometry lab quiz bank. Option order is shuffled at runtime. */
window.SPIRO_QUIZ = [
  /* ---------- VOLUMES (9) ---------- */
  { topic: 'volumes', type: 'single',
    q: 'A client’s test results show an inspiratory reserve volume (IRV) of 3100 mL, a tidal volume (TV) of 500 mL and an expiratory reserve volume (ERV) of 1200 mL. What is the client’s vital capacity (VC)?',
    options: ['4800 mL', '3600 mL', '4300 mL', '6000 mL'],
    answer: 0,
    why: 'Vital capacity is the maximum air that can be moved in one breath: IRV + TV + ERV = 3100 + 500 + 1200 = 4800 mL. 3600 mL is the inspiratory capacity (TV + IRV). 4300 mL leaves out the tidal volume. 6000 mL is closer to total lung capacity, which also includes the residual volume that cannot be exhaled.' },

  { topic: 'volumes', type: 'single',
    q: 'The nurse is reviewing lung volumes for a client. The tidal volume is 500 mL and the inspiratory reserve volume is 1900 mL. What is the inspiratory capacity (IC)?',
    options: ['2400 mL', '1400 mL', '1900 mL', '3100 mL'],
    answer: 0,
    why: 'Inspiratory capacity is the most air a client can breathe in from the end of a normal quiet exhalation: IC = TV + IRV = 500 + 1900 = 2400 mL. Subtracting the volumes (1400 mL) or using the IRV alone (1900 mL) misses that both volumes are inhaled. 3100 mL would be a vital capacity for this female reference range, which also needs the expiratory reserve volume.' },

  { topic: 'volumes', type: 'single',
    q: 'A client has an expiratory reserve volume (ERV) of 1200 mL and a residual volume (RV) of 1200 mL. What is the functional residual capacity (FRC), and what does it represent?',
    options: [
      '2400 mL, the air left in the lungs after a normal quiet exhalation',
      '2400 mL, the most air that can be forcefully exhaled after a deep breath',
      '1200 mL, the air left in the lungs after a normal quiet exhalation',
      '3600 mL, the most air that can be inhaled after a normal quiet exhalation'],
    answer: 0,
    why: 'FRC = ERV + RV = 1200 + 1200 = 2400 mL. It is the air still in the lungs at the end of a normal quiet exhalation, which keeps gas exchange going between breaths. The air forcefully exhaled after a deep breath is the vital capacity. The air that can be inhaled after a quiet exhalation is the inspiratory capacity.' },

  { topic: 'volumes', type: 'single',
    q: 'A client’s vital capacity (VC) is 3100 mL and the residual volume (RV) is 1100 mL. What is the total lung capacity (TLC)?',
    options: ['4200 mL', '2000 mL', '3100 mL', '4800 mL'],
    answer: 0,
    why: 'TLC = VC + RV = 3100 + 1100 = 4200 mL, the volume of air in the lungs after the deepest possible inhalation. Subtracting gives 2000 mL, which is not a lung capacity. The VC alone (3100 mL) leaves out the air that cannot be exhaled. 4800 mL is a typical male vital capacity, not this client’s total.' },

  { topic: 'volumes', type: 'single',
    q: 'A client at rest has a tidal volume of 450 mL and a respiratory rate of 16 breaths/min. What is the client’s minute ventilation?',
    options: ['7.2 L/min', '4.5 L/min', '5.4 L/min', '9.6 L/min'],
    answer: 0,
    why: 'Minute ventilation = TV × respiratory rate = 450 mL × 16 = 7200 mL/min, or 7.2 L/min. 4.5 L/min and 5.4 L/min come from incorrect arithmetic. 9.6 L/min results from using 600 mL instead of 450 mL. Minute ventilation is the total air moved, which includes the dead space; it is not the volume that reaches the alveoli.' },

  { topic: 'volumes', type: 'single',
    q: 'A client has a tidal volume of 400 mL and a respiratory rate of 20 breaths/min. Assuming an anatomical dead space of 150 mL, what is the alveolar ventilation?',
    options: ['5000 mL/min', '8000 mL/min', '3000 mL/min', '2500 mL/min'],
    answer: 0,
    why: 'Alveolar ventilation = (TV − dead space) × rate = (400 − 150) × 20 = 250 × 20 = 5000 mL/min. 8000 mL/min is the minute ventilation, which wrongly counts the dead space as useful. 3000 mL/min is the dead space alone moved each minute (150 × 20). Only air that reaches the alveoli takes part in gas exchange.' },

  { topic: 'volumes', type: 'sata',
    q: 'A nursing student asks which lung volumes and capacities cannot be measured by spirometry alone. Which ones does the nurse name?',
    options: ['Residual volume (RV)', 'Functional residual capacity (FRC)', 'Total lung capacity (TLC)', 'Vital capacity (VC)', 'Inspiratory capacity (IC)', 'Expiratory reserve volume (ERV)'],
    answer: [0, 1, 2],
    why: 'Spirometry records only air that moves in and out of the mouth. RV is the air left after a maximal exhalation, so any capacity containing it (FRC = ERV + RV and TLC = VC + RV) needs body plethysmography or a gas dilution test. VC, IC and ERV are all made of volumes that move, so spirometry measures them.' },

  { topic: 'volumes', type: 'single',
    q: 'A client asks the nurse why the lungs still hold air after the strongest possible exhalation. Which response by the nurse is most accurate?',
    options: [
      '“The remaining air, called the residual volume, keeps the alveoli from collapsing.”',
      '“The remaining air, called the tidal volume, is saved for the next breath.”',
      '“The remaining air is the dead space and is not used for gas exchange.”',
      '“The remaining air is the expiratory reserve volume, and it can be exhaled later.”'],
    answer: 0,
    why: 'The residual volume stays in the lungs because the chest wall and airways cannot expel it. It keeps the alveoli open and allows gas exchange between breaths. Tidal volume is the amount moved in a quiet breath. Dead space is the air in the conducting airways, a different (and much smaller) volume. The expiratory reserve volume can be exhaled, so it is not the air left after a maximal effort.' },

  { topic: 'volumes', type: 'sata',
    q: 'Which of the following statements about lung capacities are correct?',
    options: [
      'Inspiratory capacity equals tidal volume plus inspiratory reserve volume.',
      'Functional residual capacity equals expiratory reserve volume plus residual volume.',
      'Vital capacity equals inspiratory reserve volume plus tidal volume plus expiratory reserve volume.',
      'Total lung capacity equals vital capacity minus residual volume.',
      'Functional residual capacity equals tidal volume plus inspiratory reserve volume.'],
    answer: [0, 1, 2],
    why: 'Each capacity is a sum of volumes: IC = TV + IRV, FRC = ERV + RV and VC = IRV + TV + ERV. Total lung capacity is the vital capacity plus the residual volume, so subtraction is wrong. Tidal volume plus IRV is the inspiratory capacity, not the FRC, which sits below the end of a quiet exhalation.' },

  /* ---------- INDICES (9) ---------- */
  { topic: 'indices', type: 'single',
    q: 'A client’s spirometry shows an FEV₁ of 2.4 L and an FVC of 4.0 L. What is the FEV₁/FVC ratio, and how does the nurse interpret it?',
    options: [
      '0.60, which is lower than expected and suggests an obstructive pattern',
      '0.60, which is within the expected range for a young adult',
      '1.67, which is higher than expected and suggests a restrictive pattern',
      '0.60, which is lower than expected and suggests a restrictive pattern'],
    answer: 0,
    why: 'FEV₁/FVC = 2.4 ÷ 4.0 = 0.60. In young adults the ratio is normally about 0.75 to 0.85, so 0.60 means the client could not blow out a normal proportion of the air in the first second, which is the hallmark of airway obstruction. Dividing the other way round (1.67) is wrong. A restrictive pattern gives a normal or high ratio because FEV₁ and FVC fall together.' },

  { topic: 'indices', type: 'single',
    q: 'A client’s FEV₁ is 2.1 L and the FVC is 2.4 L, which is well below the predicted FVC. Which interpretation fits these results?',
    options: [
      'The ratio is about 0.88 with a low FVC, which is a pattern that may be restrictive.',
      'The ratio is about 0.88 with a low FVC, which is a pattern that is obstructive.',
      'The ratio is about 0.57 with a low FVC, which is a pattern that is obstructive.',
      'The ratio is about 1.14 with a low FVC, which is a pattern that is normal.'],
    answer: 0,
    why: 'FEV₁/FVC = 2.1 ÷ 2.4 = 0.875 (about 0.88). A normal or high ratio with a low FVC means both volumes are reduced together, so a restrictive pattern is possible. Confirming restriction needs a reduced total lung capacity from lung volume testing. An obstructive pattern needs a low ratio. A ratio cannot exceed 1 when FEV₁ is part of FVC, so 1.14 shows a reversed calculation.' },

  { topic: 'indices', type: 'single',
    q: 'A client’s measured FEV₁ is 2.4 L. The predicted FEV₁ for the client’s age, height and sex at birth is 3.0 L. What is the FEV₁ as a percentage of predicted?',
    options: ['80%', '125%', '60%', '75%'],
    answer: 0,
    why: '% predicted = measured ÷ predicted × 100 = 2.4 ÷ 3.0 × 100 = 80%. Dividing predicted by measured gives 125%, which reverses the formula. 60% and 75% are arithmetic errors.' },

  { topic: 'indices', type: 'single',
    q: 'The report for a client lists a lower limit of normal (LLN) for FEV₁/FVC. What does the LLN represent?',
    options: [
      'The 5th percentile of healthy people of the same age, height and sex, so about 5% of healthy people fall below it',
      'The average value for healthy people of the same age, height and sex',
      '80% of the predicted value, which applies to every measurement and every age',
      'The lowest value ever recorded in a healthy person of the same age'],
    answer: 0,
    why: 'The LLN marks the lower edge of the expected range: a z-score of −1.645, which is the 5th percentile of the reference population. A result below it is unusual for a healthy person. The average is the predicted value itself. The fixed “80% of predicted” rule is a different, less accurate cut-off and does not adjust for age. The LLN is not the lowest value ever seen.' },

  { topic: 'indices', type: 'single',
    q: 'Two healthy 25-year-old women have spirometry. One is 155 cm tall and the other is 175 cm tall. Which statement about their predicted values is correct?',
    options: [
      'The taller woman has larger predicted volumes because height is the most influential factor.',
      'Both have the same predicted volumes because they are the same age and sex.',
      'The shorter woman has larger predicted volumes because smaller lungs empty faster.',
      'The taller woman has smaller predicted volumes because the chest wall is stiffer.'],
    answer: 0,
    why: 'Reference equations use age, height and sex at birth, and height has the largest effect on predicted volumes: a taller person has a bigger chest cavity and larger lungs. Matching age and sex does not make predicted values equal. Smaller lungs hold less air, not more. Chest wall stiffness is not what makes predicted values change with height.' },

  { topic: 'indices', type: 'sata',
    q: 'This lab calculates predicted values using the Global Lung Function Initiative (GLI) 2022 equations. Which client details are used to calculate predicted spirometry values?',
    options: ['Age', 'Height', 'Sex at birth', 'Smoking history', 'Occupation'],
    answer: [0, 1, 2],
    why: 'The GLI equations estimate the expected value for a healthy person from age, standing height and sex at birth. Smoking history and occupation are important to the health history, but they are not inputs to the prediction. If they were, the predicted value of someone with lung damage would already be lowered, and the damage would be hidden.' },

  { topic: 'indices', type: 'single',
    q: 'The nurse views the flow–volume loop of a client who has spirometry. The expiratory limb curves inward, scooped or concave toward the volume axis. What does this shape most likely indicate?',
    options: [
      'Airflow limitation, as seen with an obstructive pattern',
      'Reduced lung size, as seen with a restrictive pattern',
      'A normal tracing in a healthy young adult',
      'An air leak around the mouthpiece only'],
    answer: 0,
    why: 'When airways narrow or collapse during exhalation, flow drops quickly after the peak, which scoops the expiratory limb. A restrictive pattern gives a loop of normal shape that is narrow because the volume is small. A healthy loop descends in a nearly straight line. A leak would be expected to cut the blow short, not produce a characteristic scoop, and is more likely to be a quality problem than a diagnosis.' },

  { topic: 'indices', type: 'single',
    q: 'A client with asthma has a personal best peak expiratory flow (PEF) of 500 L/min. Today the home reading is 230 L/min. In which zone is the client, and what does it mean?',
    options: [
      'Red zone (below 50% of personal best), which signals a serious airway narrowing and needs prompt action',
      'Yellow zone (50 to 79% of personal best), which signals caution and a need to watch the symptoms',
      'Green zone (80% or more of personal best), which signals good control of the asthma',
      'Red zone (below 50% of personal best), which signals only that the meter is faulty'],
    answer: 0,
    why: '230 ÷ 500 × 100 = 46% of personal best, which is below 50% and therefore in the red zone. The client should follow the action plan for the red zone and get urgent care if it does not improve. The yellow zone starts at 50%. Green needs 80% or more. A low reading may be confirmed by repeating the effort, but it should not be dismissed as a faulty meter.' },

  { topic: 'indices', type: 'sata',
    q: 'Which statements about the FEV₁/FVC ratio are correct?',
    options: [
      'It shows what proportion of the forced vital capacity is exhaled in the first second.',
      'It normally falls with increasing age in adults.',
      'A ratio below the lower limit of normal indicates airflow obstruction.',
      'A high ratio means the airways are obstructed.',
      'It is reported in litres per second.'],
    answer: [0, 1, 2],
    why: 'The ratio compares FEV₁ with FVC, so it is a unitless proportion; a healthy young adult exhales about 75 to 85% in the first second, and the proportion falls with age as elastic recoil is lost. A low ratio shows obstruction. A normal or high ratio with a low FVC points toward restriction, not obstruction, because the volumes fall together. It is not a flow, so litres per second is incorrect.' },

  /* ---------- DISORDERS (9) ---------- */
  { topic: 'disorders', type: 'single',
    q: 'A client with emphysema has a low FEV₁ and a low FEV₁/FVC ratio. Which physiological change best explains why the client cannot exhale air quickly?',
    options: [
      'Loss of elastic recoil, so airways collapse during expiration and trap air',
      'Stiffened lung tissue, so the lungs cannot expand fully during inspiration',
      'Weak respiratory muscles, so the client cannot take a deep breath',
      'Excess surfactant, so the alveoli stay open too long'],
    answer: 0,
    why: 'In emphysema, alveolar walls are destroyed and the lungs lose elastic recoil. The pull that normally holds small airways open and drives air out is reduced, so the airways collapse in expiration and air is trapped. Stiff lungs describe fibrosis, a restrictive disorder. Weak muscles also limit inspiration, which does not explain the low ratio. A surfactant excess is not a feature of emphysema; surfactant deficiency causes the opposite problem of low compliance.' },

  { topic: 'disorders', type: 'single',
    q: 'The nurse reviews spirometry for a client with pulmonary fibrosis. Which set of findings would the nurse expect?',
    options: [
      'Reduced FVC and FEV₁, and a normal or high FEV₁/FVC ratio',
      'Normal FVC, reduced FEV₁, and a low FEV₁/FVC ratio',
      'Increased FVC, reduced FEV₁, and a low FEV₁/FVC ratio',
      'Reduced FVC, reduced FEV₁, and a very low FEV₁/FVC ratio'],
    answer: 0,
    why: 'Fibrosis scars the lung tissue and lowers compliance, so the lungs cannot fill fully. Both FVC and FEV₁ fall by similar amounts, and the airways are not narrowed, so the ratio is normal or even high. A normal FVC with a low FEV₁, and a very low ratio, both describe obstruction. An increased FVC does not occur in this condition.' },

  { topic: 'disorders', type: 'single',
    q: 'Which condition would the nurse expect to produce a restrictive spirometry pattern because the chest wall cannot expand normally?',
    options: ['Kyphoscoliosis', 'Asthma', 'Bronchiectasis', 'Cystic fibrosis'],
    answer: 0,
    why: 'Kyphoscoliosis curves the spine and distorts the rib cage, so the chest wall cannot expand and lung volumes fall. This is a restrictive problem even though the lung tissue itself may be healthy. Asthma, bronchiectasis and cystic fibrosis all narrow or damage the airways, so they typically cause an obstructive pattern.' },

  { topic: 'disorders', type: 'sata',
    q: 'Which findings would the nurse expect in a client with an obstructive lung disorder?',
    options: [
      'FEV₁/FVC ratio below the lower limit of normal',
      'Residual volume that is normal or increased because of air trapping',
      'A longer time needed to exhale fully',
      'Total lung capacity that is clearly reduced',
      'FEV₁/FVC ratio that is higher than normal'],
    answer: [0, 1, 2],
    why: 'In obstruction, narrow or collapsing airways slow the forced exhalation, so FEV₁ falls more than FVC and the ratio is low. Air is trapped, which raises residual volume (and may raise total lung capacity as the lungs become hyperinflated), and exhalation takes longer. A clearly reduced total lung capacity and a high ratio are characteristics of restrictive disorders.' },

  { topic: 'disorders', type: 'sata',
    q: 'Which conditions can cause a restrictive pattern on spirometry?',
    options: [
      'Pulmonary fibrosis',
      'Guillain-Barré syndrome',
      'Large pleural effusion',
      'Emphysema',
      'Chronic bronchitis'],
    answer: [0, 1, 2],
    why: 'Restriction means the lungs cannot expand fully, and it can come from the lung tissue (fibrosis, low compliance), the nerves and muscles (Guillain-Barré syndrome weakens breathing muscles, so a falling FVC is a warning sign), or the pleural space (fluid compresses the lung). Emphysema and chronic bronchitis are obstructive diseases in which the airways limit flow.' },

  { topic: 'disorders', type: 'sata',
    q: 'Which statements about the diagnosis of chronic obstructive pulmonary disease (COPD) are correct?',
    options: [
      'A post-bronchodilator FEV₁/FVC ratio below 0.70 supports the diagnosis.',
      'The airflow obstruction is not fully reversible with a bronchodilator.',
      'Symptoms and a history of exposure, such as smoking, are part of the picture.',
      'A normal post-bronchodilator ratio confirms the diagnosis.',
      'The obstruction returns completely to normal after a bronchodilator.'],
    answer: [0, 1, 2],
    why: 'COPD is diagnosed from symptoms, risk exposure and spirometry that shows persistent obstruction (post-bronchodilator ratio below 0.70, or below the LLN in the Canadian Thoracic Society guideline). A key feature is that the obstruction is not fully reversible. A normal ratio after a bronchodilator argues against COPD, and complete return to normal suggests variable obstruction, as in asthma.' },

  { topic: 'disorders', type: 'single',
    q: 'A client has spirometry before and after a bronchodilator. Baseline FEV₁ is 1.80 L and post-bronchodilator FEV₁ is 2.10 L. Which interpretation is correct?',
    options: [
      'The FEV₁ rose by 300 mL (about 17%), which is a significant response and supports reversible obstruction such as asthma.',
      'The FEV₁ rose by 300 mL (about 17%), which is not significant because the response must exceed 30%.',
      'The FEV₁ rose by 30 mL (about 2%), which is not a significant response.',
      'The FEV₁ rose by 300 mL (about 14%), which is significant only in a client with COPD.'],
    answer: 0,
    why: 'The change is 2.10 − 1.80 = 0.30 L (300 mL), and 0.30 ÷ 1.80 × 100 = about 17%. A significant response is an increase of at least 12% and at least 200 mL from baseline, so this result qualifies, and it suggests obstruction that is reversible, as in asthma. The 30% figure is not the threshold. The other options miscalculate the change, and a significant response is not limited to COPD.' },

  { topic: 'disorders', type: 'single',
    q: 'A client’s post-bronchodilator FEV₁/FVC is 0.58 and post-bronchodilator FEV₁ is 42% of predicted. Using the GOLD grading, which grade of airflow limitation is this?',
    options: [
      'GOLD 3 (severe), FEV₁ 30 to 49% of predicted',
      'GOLD 2 (moderate), FEV₁ 50 to 79% of predicted',
      'GOLD 1 (mild), FEV₁ 80% of predicted or higher',
      'GOLD 4 (very severe), FEV₁ below 30% of predicted'],
    answer: 0,
    why: 'The ratio below 0.70 confirms obstruction, and the grade comes from the post-bronchodilator FEV₁ % predicted: 80% or more is grade 1, 50 to 79% grade 2, 30 to 49% grade 3 and below 30% grade 4. An FEV₁ of 42% falls in grade 3 (severe).' },

  { topic: 'disorders', type: 'single',
    q: 'Poiseuille’s law states that airway resistance is proportional to 1/r⁴, where r is the airway radius. If the radius of a bronchiole is halved during an asthma episode, what happens to the resistance to airflow?',
    options: [
      'It increases 16-fold',
      'It increases 2-fold',
      'It increases 4-fold',
      'It increases 8-fold'],
    answer: 0,
    why: 'Resistance is proportional to 1/r⁴. With a radius of ½, the new resistance is 1 ÷ (½)⁴ = 1 ÷ (1/16) = 16 times the original. Even a small narrowing from smooth muscle contraction, swelling and mucus greatly raises resistance, which is why FEV₁ falls so much in an asthma episode. Two-fold, 4-fold and 8-fold treat the radius as having a lower power than four.' },

  /* ---------- NURSING (5) ---------- */
  { topic: 'nursing', type: 'sata',
    q: 'The nurse prepares a client for spirometry. Which actions are correct?',
    options: [
      'Measure the client’s height without shoes.',
      'Position the client sitting upright with feet flat on the floor.',
      'Apply a nose clip and ensure a tight seal around the mouthpiece.',
      'Ask the client to lean back in a recliner to stay relaxed.',
      'Ask the client to inhale only halfway to avoid tiring.'],
    answer: [0, 1, 2],
    why: 'Height without shoes gives accurate predicted values. An upright seated position lets the diaphragm and chest wall move freely, and a nose clip and tight seal stop air escaping. Leaning back restricts expansion and lowers the readings. The client must breathe in fully before the forced blast, because a partial inhalation lowers the FVC and makes the results unreliable.' },

  { topic: 'nursing', type: 'single',
    q: 'During spirometry the client completes three acceptable blows. The FEV₁ values are 3.10 L, 3.05 L and 2.80 L, and the FVC values are 4.20 L, 4.15 L and 3.90 L. How should the nurse interpret the repeatability of this session?',
    options: [
      'The two largest FEV₁ values differ by 50 mL and the two largest FVC values by 50 mL, so the session meets the repeatability criterion (within 150 mL).',
      'The values differ by 300 mL between the highest and lowest blow, so the session fails repeatability.',
      'Repeatability is judged only on the last blow, so the nurse accepts 2.80 L as the FEV₁.',
      'The session fails because the client must repeat until all three blows are identical.'],
    answer: 0,
    why: 'Repeatability compares the two largest FEV₁ values and the two largest FVC values, and they should be within 150 mL of each other. Here 3.10 − 3.05 = 0.05 L (50 mL) and 4.20 − 4.15 = 0.05 L (50 mL), so the criterion is met. The lowest blow does not decide the result. The client is not asked to give identical blows, and the best values are reported.' },

  { topic: 'nursing', type: 'single',
    q: 'During a forced exhalation, the client says, “I feel light-headed.” What is the nurse’s best first action?',
    options: [
      'Stop the test, keep the client seated, and ask the client to breathe normally while the nurse assesses',
      'Encourage the client to finish the blow so the test does not need repeating',
      'Ask the client to stand up and walk around to improve circulation',
      'Ask the client to hold the breath for ten seconds to settle the symptoms'],
    answer: 0,
    why: 'Forced exhalation raises chest pressure and can lower venous return, which can cause light-headedness or syncope. The nurse stops the test and keeps the client seated and safe, then assesses before deciding whether to continue. Pressing on risks a faint and a fall. Standing up or walking is unsafe, and holding the breath adds more pressure in the chest.' },

  { topic: 'nursing', type: 'single',
    q: 'A client’s spirometry shows a low FVC, a low peak flow, and a flow–volume loop with a sudden drop in flow. The nurse noted that the client coughed early and did not blow for long. What is the most appropriate nursing action?',
    options: [
      'Coach the client and repeat the manoeuvre, because poor effort can mimic a restrictive pattern',
      'Report that the client has restrictive lung disease based on the low FVC',
      'Record the result as a normal test because the client coughed',
      'Stop the test and discontinue spirometry permanently for this client'],
    answer: 0,
    why: 'Spirometry depends on effort. An early cough or a short blow can lower FVC and PEF and look like restriction even when the lungs are normal. The nurse should coach (breathe in fully, blast out hard and fast, keep blowing for at least 6 seconds or until a plateau) and repeat, until acceptable blows are recorded. Reporting restrictive disease from an unacceptable blow would be a false conclusion, and a poor attempt is not a normal result.' },

  { topic: 'nursing', type: 'single',
    q: 'A client scheduled for spirometry reports having a heart attack (myocardial infarction) three days ago. What is the nurse’s best action?',
    options: [
      'Hold the test and notify the provider, because a myocardial infarction within the past week is a relative contraindication',
      'Proceed with the test but ask the client to blow gently to protect the heart',
      'Proceed because spirometry never affects the heart or circulation',
      'Switch to a peak flow meter, which is safe at any time after a heart attack'],
    answer: 0,
    why: 'Forced manoeuvres raise chest pressure and strain the heart, so a myocardial infarction in the past week is a relative contraindication, as are recent eye, chest or abdominal surgery, pneumothorax and haemoptysis of unknown cause. The nurse holds the test and informs the provider. A gentle blow would produce unreliable results, and a peak flow meter also needs a maximal forced effort.' }
];
