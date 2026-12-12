/* Rhythm strips tab: explanations for each rhythm. Keys match the waveform engine (js/ecg-engine.js). */
window.RHYTHM_GROUPS = [
  { id: 'sinus', title: 'Sinus rhythms', intro: 'The impulse starts in the SA node and follows the normal pathway. Compare the rate and the regularity with normal sinus rhythm.', keys: ['nsr', 'sbrad', 'stach', 'sarr'] },
  { id: 'atrial', title: 'Atrial rhythms', intro: 'The impulse starts in the atria, outside the SA node. The QRS is usually narrow because the ventricles are still activated through the normal pathway.', keys: ['pac', 'afib', 'aflut', 'svt'] },
  { id: 'junctional', title: 'Junctional rhythm', intro: 'The AV junction takes over as pacemaker when the SA node fails to fire or the impulse is blocked.', keys: ['junct'] },
  { id: 'ventricular', title: 'Ventricular rhythms', intro: 'The impulse starts in the ventricles, so the QRS is wide. Several of these rhythms are life-threatening, so always assess the client first.', keys: ['pvc', 'vtach', 'torsades', 'vfib', 'asystole'] },
  { id: 'avblocks', title: 'AV blocks', intro: 'Conduction between the atria and ventricles is delayed or interrupted. Look at the relationship between each P wave and the QRS that follows it.', keys: ['avb1', 'avb2m1', 'avb2m2', 'avb3'] },
  { id: 'paced', title: 'Paced rhythm', intro: 'A pacemaker delivers an electrical impulse when the client’s own conduction system cannot keep the heart rate adequate.', keys: ['paced'] },
  { id: 'ischemia', title: 'Ischemia and infarction', intro: 'Reduced blood flow to the myocardium changes the ST segment and T wave. A strip suggests a problem, but the diagnosis needs a 12-lead ECG and laboratory tests.', keys: ['stemi', 'nstemi'] }
];

window.RHYTHM_INFO = {
  nsr: {
    name: 'Normal sinus rhythm', ab: 'NSR',
    summary: 'The impulse starts in the SA node and travels the normal pathway at a normal rate.',
    criteria: { rate: '60–100 beats/min', rhythm: 'Regular', p: 'Upright and rounded, one before every QRS', pr: '0.12–0.20 s, constant', qrs: 'Narrow, less than 0.12 s' },
    look: 'A P wave, a QRS and a T wave in order, evenly spaced, at a rate between 60 and 100.',
    causes: 'Normal finding.',
    effects: 'Cardiac output is adequate for a healthy client at rest.',
    nursing: ['Use NSR as the baseline to compare other rhythms against.', 'Assess the client, not only the monitor: pulse, blood pressure, colour and level of consciousness.', 'Document the rhythm and rate as ordered or per unit policy.']
  },
  sbrad: {
    name: 'Sinus bradycardia', ab: 'SB',
    summary: 'The SA node fires regularly but too slowly.',
    criteria: { rate: 'Less than 60 beats/min', rhythm: 'Regular', p: 'Upright, one before every QRS', pr: '0.12–0.20 s, constant', qrs: 'Narrow, less than 0.12 s' },
    look: 'Everything looks like NSR, but the beats are farther apart.',
    causes: 'Athletic conditioning and sleep (normal); beta-blockers, calcium channel blockers or digoxin; hypothermia; raised intracranial pressure; hypothyroidism; vagal stimulation.',
    effects: 'May be well tolerated. If the rate is too slow, cardiac output falls and the client may feel dizzy, weak or faint, or have chest pain or low blood pressure.',
    nursing: ['Check the pulse and blood pressure and ask about dizziness, fainting, chest pain and shortness of breath.', 'Review the client’s medications and recent activity.', 'Report a symptomatic client right away; a slow rate with no symptoms is still reported if it is new.', 'Keep the client safe from falls if lightheaded.']
  },
  stach: {
    name: 'Sinus tachycardia', ab: 'STach',
    summary: 'The SA node fires regularly but faster than normal, usually in response to a need.',
    criteria: { rate: 'More than 100 beats/min (usually 100–150)', rhythm: 'Regular', p: 'Upright, one before every QRS', pr: '0.12–0.20 s, constant', qrs: 'Narrow, less than 0.12 s' },
    look: 'A normal-looking rhythm that is fast; P waves may sit close to the preceding T wave.',
    causes: 'Exercise, pain, anxiety, fever, dehydration, blood loss, hypoxia, heart failure, anemia, hyperthyroidism, stimulants such as caffeine.',
    effects: 'A short filling time lowers stroke volume and raises oxygen demand. Palpitations, dizziness and chest pain may occur, especially with heart disease.',
    nursing: ['Look for and treat the cause: pain, fever, fluid loss, anxiety, low oxygen.', 'Assess blood pressure, oxygen saturation, temperature and intake and output.', 'Report a sustained rate, chest pain, shortness of breath or low blood pressure.']
  },
  sarr: {
    name: 'Sinus arrhythmia', ab: '',
    summary: 'The SA node rate speeds up with inspiration and slows with expiration.',
    criteria: { rate: '60–100 beats/min, varying with breathing', rhythm: 'Irregular, cycling with breathing', p: 'Upright, one before every QRS', pr: '0.12–0.20 s, constant', qrs: 'Narrow, less than 0.12 s' },
    look: 'Normal waves, but the R-R intervals lengthen and shorten in a pattern that matches breathing.',
    causes: 'Normal vagal tone; common and normal in children and young adults.',
    effects: 'None. It is not a sign of heart disease.',
    nursing: ['Ask the client to hold their breath briefly (if appropriate); the irregularity should flatten.', 'Do not confuse it with a dangerous irregular rhythm: the P waves and PR interval stay the same.', 'Document the finding; no treatment is needed.']
  },
  pac: {
    name: 'Premature atrial contractions', ab: 'PAC',
    summary: 'An irritable spot in the atria fires early, before the next SA node impulse.',
    criteria: { rate: 'Depends on the underlying rhythm', rhythm: 'Regular with early beats', p: 'Early beat has a different shape from the sinus P wave', pr: 'May differ from the sinus beats; usually 0.12–0.20 s', qrs: 'Narrow, less than 0.12 s' },
    look: 'An early, differently shaped P wave followed by a narrow QRS, then a short pause.',
    causes: 'Caffeine, nicotine, alcohol, stress, fatigue, electrolyte imbalance, hypoxia, heart or lung disease.',
    effects: 'Often none, or the client feels a skipped beat or palpitations. Frequent PACs may lead to atrial fibrillation.',
    nursing: ['Ask about palpitations, caffeine, nicotine and alcohol use.', 'Assess the pulse and note how often the early beats occur.', 'Report frequent PACs, a rising number of them, or symptoms.']
  },
  afib: {
    name: 'Atrial fibrillation', ab: 'AFib',
    summary: 'Many chaotic impulses fire in the atria, so the atria quiver instead of contracting. The AV node lets only some through.',
    criteria: { rate: 'Atrial 350–600/min; ventricular varies (rapid ventricular response is more than 100 beats/min)', rhythm: 'Irregularly irregular', p: 'None; wavy baseline (fibrillatory waves)', pr: 'Not measurable', qrs: 'Narrow, less than 0.12 s' },
    look: 'No true P waves and R-R intervals with no pattern at all.',
    causes: 'Hypertension, heart failure, valve disease, coronary artery disease, hyperthyroidism, alcohol, sleep apnea, older age.',
    effects: 'Loss of atrial contraction lowers cardiac output, and a rapid rate worsens it. Blood pooling in the atria can form clots (thrombi) that travel to the brain and cause a stroke, so clients are often on anticoagulants.',
    nursing: ['Assess the apical pulse for a full minute; the radial rate may be lower (pulse deficit).', 'Assess for stroke signs (face droop, arm weakness, speech change) and report them immediately.', 'Report a rapid ventricular response, low blood pressure, chest pain or dyspnea.', 'Watch for bleeding if the client is on an anticoagulant.'],
    alert: 'New fast atrial fibrillation with low blood pressure, chest pain or shortness of breath needs urgent attention.'
  },
  aflut: {
    name: 'Atrial flutter', ab: 'AFL',
    summary: 'A single atrial circuit fires very rapidly, and the AV node blocks some of the impulses.',
    criteria: { rate: 'Atrial about 250–350/min; ventricular depends on conduction (our strip is about 75 beats/min)', rhythm: 'Regular or regularly irregular', p: 'Sawtooth flutter waves; several per QRS (our strip is 4:1)', pr: 'Not measurable', qrs: 'Narrow, less than 0.12 s' },
    look: 'A sawtooth baseline with a QRS after every second to fourth flutter wave (2:1 to 4:1).',
    causes: 'Heart failure, coronary artery disease, valve disease, lung disease, after cardiac surgery, hyperthyroidism.',
    effects: 'A slow ventricular rate may be well tolerated; a fast rate lowers cardiac output. Like atrial fibrillation, it carries a risk of atrial clots and stroke.',
    nursing: ['Count the ventricular rate and check the pulse and blood pressure.', 'Ask about palpitations, dizziness and chest pain.', 'Report the rhythm and any change in rate; expect anticoagulation to be considered.']
  },
  svt: {
    name: 'Supraventricular tachycardia', ab: 'SVT',
    summary: 'A rapid, regular rhythm that starts above the ventricles, often from a re-entry circuit at or near the AV node.',
    criteria: { rate: '150–250 beats/min', rhythm: 'Regular', p: 'Usually hidden in the T wave or absent', pr: 'Not measurable', qrs: 'Narrow, less than 0.12 s' },
    look: 'A very fast, very regular narrow-complex rhythm with no visible P waves.',
    causes: 'Caffeine, stress, stimulants, hyperthyroidism, heart disease; it can occur in a healthy heart.',
    effects: 'Sudden palpitations, dizziness, shortness of breath or chest pain. A very fast rate lowers cardiac output and blood pressure.',
    nursing: ['Assess the client’s blood pressure, level of consciousness, chest pain and oxygen saturation right away.', 'Report immediately; vagal manoeuvres may be ordered.', 'Prepare for orders from the provider, and keep the client at rest.'],
    alert: 'Report promptly if the client has chest pain, low blood pressure, confusion or fainting.'
  },
  junct: {
    name: 'Junctional rhythm', ab: 'JR',
    summary: 'The AV junction acts as the pacemaker because the SA node is slow or its impulse is blocked.',
    criteria: { rate: '40–60 beats/min', rhythm: 'Regular', p: 'Absent, or inverted before or after the QRS', pr: 'Short (less than 0.12 s) if the P wave comes before the QRS', qrs: 'Narrow, less than 0.12 s' },
    look: 'A slow, regular, narrow-complex rhythm with no upright P wave before each QRS.',
    causes: 'Digoxin toxicity, inferior myocardial infarction, SA node disease, after cardiac surgery, increased vagal tone.',
    effects: 'A slow rate and loss of the atrial contribution can reduce cardiac output, causing dizziness, weakness or low blood pressure.',
    nursing: ['Assess for symptoms of low cardiac output.', 'Review the client’s medications, including digoxin, and report findings.', 'Report a new junctional rhythm or a symptomatic client.']
  },
  pvc: {
    name: 'Premature ventricular contractions', ab: 'PVC',
    summary: 'An irritable spot in a ventricle fires early, so the beat spreads slowly through the muscle.',
    criteria: { rate: 'Depends on the underlying rhythm', rhythm: 'Regular with early beats', p: 'None before the early beat', pr: 'None for the PVC', qrs: 'Wide (0.12 s or more) and bizarre, with a T wave in the opposite direction' },
    look: 'An early, wide, bizarre QRS with no P wave, followed by a pause (compensatory pause).',
    causes: 'Low potassium or magnesium, hypoxia, ischemia, caffeine, stimulants, stress, heart failure, myocardial infarction.',
    effects: 'Often a felt skipped beat. Frequent PVCs can reduce cardiac output. Bigeminy (every other beat), trigeminy (every third), couplets (two in a row) and runs are signs of increased irritability.',
    nursing: ['Assess the pulse, blood pressure and symptoms.', 'Check the potassium and magnesium results and the oxygen saturation.', 'Report couplets, runs of three or more, frequent PVCs, or PVCs with chest pain.'],
    alert: 'Three or more PVCs in a row is ventricular tachycardia; assess the client and call for help.'
  },
  vtach: {
    name: 'Ventricular tachycardia', ab: 'VT',
    summary: 'A fast rhythm that starts in the ventricles, with a wide, regular QRS.',
    criteria: { rate: '150–250 beats/min', rhythm: 'Regular', p: 'Usually absent or unrelated to the QRS', pr: 'Not measurable', qrs: 'Wide, 0.12 s or more' },
    look: 'A fast, regular string of wide QRS complexes with no visible P waves.',
    causes: 'Myocardial infarction or ischemia, cardiomyopathy, electrolyte imbalance, drug toxicity, structural heart disease.',
    effects: 'Cardiac output drops sharply. VT may occur with a pulse (the client may be dizzy, hypotensive or unconscious) or without one. It can progress to ventricular fibrillation.',
    nursing: ['Assess the client right away: responsiveness, breathing and pulse.', 'Call for help or the emergency response team.', 'If there is no pulse, start CPR and prepare to defibrillate; pulseless VT is treated like VF.', 'If there is a pulse, stay with the client, monitor blood pressure and follow emergency orders.'],
    alert: 'Life-threatening. Check the pulse first: no pulse means cardiac arrest.'
  },
  torsades: {
    name: 'Torsades de pointes', ab: 'TdP',
    summary: 'A form of polymorphic ventricular tachycardia in which the QRS complexes twist around the baseline.',
    criteria: { rate: '150–250 beats/min', rhythm: 'Irregular', p: 'None identifiable', pr: 'Not measurable', qrs: 'Wide, changing in size and direction' },
    look: 'Wide QRS complexes that grow and shrink in a spindle pattern around the baseline.',
    causes: 'Long QT interval, low magnesium or potassium, some medications (certain antiarrhythmics, antipsychotics, antibiotics), slow heart rates.',
    effects: 'Low cardiac output with dizziness or fainting. It may stop on its own or deteriorate into ventricular fibrillation.',
    nursing: ['Assess responsiveness and pulse immediately and call for help.', 'Start CPR and prepare to defibrillate if there is no pulse.', 'Report the QT interval, medications and magnesium and potassium results.'],
    alert: 'Life-threatening. Treat as cardiac arrest if there is no pulse.'
  },
  vfib: {
    name: 'Ventricular fibrillation', ab: 'VF',
    summary: 'Chaotic electrical activity makes the ventricles quiver instead of contract.',
    criteria: { rate: 'Not measurable', rhythm: 'Chaotic', p: 'None identifiable', pr: 'Not measurable', qrs: 'None; irregular, wavy baseline' },
    look: 'A chaotic, wavy line with no identifiable P wave, QRS or T wave.',
    causes: 'Myocardial infarction, untreated ventricular tachycardia, electrolyte disorders, cardiomyopathy, electric shock, drug toxicity.',
    effects: 'No cardiac output. The client is pulseless, unresponsive and not breathing normally, and death follows within minutes without treatment.',
    nursing: ['Confirm the client is unresponsive and has no pulse.', 'Call a code and start CPR right away.', 'Defibrillate as soon as a defibrillator is available, and continue the code as directed.'],
    alert: 'Cardiac arrest. Call a code, start CPR and defibrillate.'
  },
  asystole: {
    name: 'Asystole', ab: 'Asys',
    summary: 'There is no electrical activity in the heart.',
    criteria: { rate: 'None', rhythm: 'None', p: 'None identifiable', pr: 'Not measurable', qrs: 'None; a flat line' },
    look: 'A nearly flat line. Confirm it in another lead and check that the electrodes and cables are attached and the gain is up.',
    causes: 'End stage of cardiac arrest, severe hypoxia, acidosis, hyperkalemia, hypothermia, massive myocardial damage.',
    effects: 'No cardiac output; the client is pulseless and unresponsive.',
    nursing: ['Check the client first; a flat line on a client who is awake is a loose lead.', 'If the client is pulseless, call a code and start CPR.', 'Asystole is not shocked; follow the code leader’s orders.'],
    alert: 'Cardiac arrest. Start CPR; do not defibrillate.'
  },
  avb1: {
    name: 'First-degree AV block', ab: '1° AVB',
    summary: 'Every impulse reaches the ventricles, but conduction through the AV node is slow.',
    criteria: { rate: 'Depends on the underlying rhythm', rhythm: 'Regular', p: 'Upright, one before every QRS', pr: 'Longer than 0.20 s, constant', qrs: 'Narrow, less than 0.12 s' },
    look: 'A PR interval longer than five small squares; every P wave is followed by a QRS.',
    causes: 'Increased vagal tone, medications (beta-blockers, calcium channel blockers, digoxin), inferior myocardial infarction, aging.',
    effects: 'Usually none. It may progress to a higher-degree block.',
    nursing: ['Measure the PR interval and compare it with earlier strips.', 'Review the client’s medications with the provider or pharmacist.', 'Report a PR interval that is lengthening, a slow rate or symptoms.']
  },
  avb2m1: {
    name: 'Second-degree AV block, type I (Mobitz I, Wenckebach)', ab: '2° AVB I',
    summary: 'Conduction through the AV node becomes slower with each beat until one impulse is blocked.',
    criteria: { rate: 'Atrial rate is regular; ventricular rate is slightly slower', rhythm: 'Regularly irregular (grouped beats)', p: 'Upright; one P wave is not followed by a QRS', pr: 'Lengthens with each beat until a P wave is dropped', qrs: 'Narrow, less than 0.12 s' },
    look: 'The PR gets longer and longer, then a P wave stands alone with no QRS, and the cycle restarts.',
    causes: 'Increased vagal tone, medications (digoxin, beta-blockers, calcium channel blockers), inferior myocardial infarction.',
    effects: 'Usually at the AV node and often benign, with few or no symptoms. Dizziness may occur if the rate is slow.',
    nursing: ['Assess the pulse, blood pressure and symptoms.', 'Review the client’s medications.', 'Report a new block or any symptoms; monitor for progression.']
  },
  avb2m2: {
    name: 'Second-degree AV block, type II (Mobitz II)', ab: '2° AVB II',
    summary: 'Some impulses fail to conduct to the ventricles with no warning; the block is usually below the AV node.',
    criteria: { rate: 'Atrial rate is regular; ventricular rate is slower', rhythm: 'Atrial regular; ventricular regular or irregular', p: 'Upright; some P waves are not followed by a QRS', pr: 'Constant (may be normal or prolonged)', qrs: 'Often wide, 0.12 s or more' },
    look: 'The PR interval stays the same, then a P wave suddenly has no QRS after it.',
    causes: 'Anterior myocardial infarction, conduction system disease, cardiac surgery, some medications.',
    effects: 'Slow rate with low cardiac output, dizziness and fainting. It can progress suddenly to complete heart block.',
    nursing: ['Assess blood pressure, pulse and level of consciousness.', 'Report immediately; do not treat this as a benign rhythm.', 'Prepare for pacing as ordered and keep the client on a monitor with emergency equipment nearby.'],
    alert: 'Can progress to complete heart block. Report right away.'
  },
  avb3: {
    name: 'Third-degree AV block (complete heart block)', ab: '3° AVB',
    summary: 'No impulses pass from the atria to the ventricles; the atria and ventricles beat independently (AV dissociation).',
    criteria: { rate: 'Atrial faster than ventricular; escape rhythm 20–60 beats/min', rhythm: 'Atrial regular; ventricular regular, but unrelated', p: 'Present and regular, unrelated to the QRS', pr: 'Varies; no relationship', qrs: 'Narrow if junctional escape; wide if ventricular escape' },
    look: 'P waves march along at their own rate and the QRS complexes at a slower, separate rate.',
    causes: 'Myocardial infarction, conduction system disease, digoxin toxicity, cardiac surgery, Lyme disease.',
    effects: 'Low cardiac output with dizziness, fainting, chest pain, heart failure or shock.',
    nursing: ['Assess for signs of poor perfusion: blood pressure, level of consciousness and skin.', 'Call for help and report urgently.', 'Prepare for pacing as ordered, and keep the client on bed rest on a monitor.'],
    alert: 'Medical emergency. Call for help and prepare for pacing.'
  },
  paced: {
    name: 'Ventricular paced rhythm', ab: 'Paced',
    summary: 'A pacemaker fires an electrical impulse into the ventricle, producing a paced beat.',
    criteria: { rate: 'Set by the pacemaker', rhythm: 'Regular', p: 'None, or unrelated to the QRS', pr: 'Not measurable', qrs: 'Wide, with a pacing spike before it' },
    look: 'A sharp vertical pacing spike followed immediately by a wide QRS.',
    causes: 'Pacemaker placed for bradycardia or heart block.',
    effects: 'Maintains an adequate heart rate and cardiac output if the pacemaker works properly.',
    nursing: ['Check capture: every spike should be followed by a QRS (failure to capture is a spike with no QRS).', 'Check sensing and the rate setting; confirm the pulse matches the monitor.', 'Report failure to capture, failure to sense, or a rate that differs from the setting, and any symptoms.']
  },
  stemi: {
    name: 'ST-elevation myocardial infarction', ab: 'STEMI',
    summary: 'A coronary artery is completely blocked, so heart muscle begins to die.',
    criteria: { rate: 'About 80 beats/min (sinus rhythm in our strip)', rhythm: 'Regular', p: 'Upright, one before every QRS', pr: '0.12–0.20 s, constant', qrs: 'Narrow, less than 0.12 s', st: 'Elevated 1 mm or more in two contiguous leads on a 12-lead ECG' },
    look: 'The ST segment rises above the baseline and may blend into the T wave, as seen in an inferior MI. Our lead II strip shows elevation.',
    causes: 'Rupture of an atherosclerotic plaque with a clot in a coronary artery; risk factors include smoking, hypertension, diabetes and high cholesterol.',
    effects: 'Chest pain or pressure, shortness of breath, sweating, nausea, and arm, jaw or back pain. Some clients, such as women, older adults and people with diabetes, may have vague symptoms. Dangerous rhythms and heart failure can follow.',
    nursing: ['Obtain a 12-lead ECG immediately; one monitor lead cannot diagnose or rule out an MI.', 'Report at once and keep the client on a monitor at rest; assess vital signs, pain and oxygen saturation.', 'Follow the orders and unit protocol; time to reperfusion (door-to-balloon) matters.'],
    alert: 'Time-critical emergency. Call for help and get a 12-lead ECG immediately.'
  },
  nstemi: {
    name: 'Non-ST-elevation myocardial infarction', ab: 'NSTEMI',
    summary: 'A coronary artery is partly blocked, so heart muscle is injured without ST elevation.',
    criteria: { rate: 'About 80 beats/min (sinus rhythm in our strip)', rhythm: 'Regular', p: 'Upright, one before every QRS', pr: '0.12–0.20 s, constant', qrs: 'Narrow, less than 0.12 s', st: 'Depressed; T waves may be inverted' },
    look: 'The ST segment sits below the baseline and the T waves are inverted. The ECG may also be normal.',
    causes: 'Partial blockage of a coronary artery by plaque and clot; the risk factors are the same as for STEMI.',
    effects: 'Chest pain or pressure, shortness of breath and sweating, like STEMI. Heart muscle injury is confirmed when cardiac troponin is elevated.',
    nursing: ['Obtain a 12-lead ECG and report symptoms right away, even if the strip looks near normal.', 'Monitor and repeat vital signs, pain assessment and the troponin results.', 'Keep the client at rest and report any new or worsening chest pain or ECG change.']
  }
};

window.RHYTHM_NOTES = {
  pea: { title: 'Pulseless electrical activity (PEA)', text: 'PEA is not a rhythm in itself. The monitor shows organized electrical activity (any rhythm except VF or VT) but the client has no palpable pulse, so this is cardiac arrest: start CPR and call a code. The team looks for reversible causes, the Hs and Ts: hypovolemia, hypoxia, hydrogen ion (acidosis), hypo- or hyperkalemia, hypothermia, tension pneumothorax, cardiac tamponade, toxins, and thrombosis (coronary or pulmonary).' },
  artifact: { title: 'Artifact', text: 'Client movement, shivering, tremor or loose or dry electrodes can create a tracing that looks like VF or asystole. Always check the client, the pulse and the electrodes before reacting to the monitor.' }
};
