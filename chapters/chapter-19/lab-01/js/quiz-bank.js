/* ECG quiz bank. Rules: NCLEX style (the nurse usually in the stem), "the client", rhythm identification focus.
   strip: key of a rhythm drawn above the question (6-second lead II strip); omit for text-only questions.
   type 'single': answer = index of the correct option; 'sata': answer = array of indices ("Select all that apply." is shown automatically, do not write it in q).
   Options are shuffled at runtime. */
window.ECG_QUIZ = [

  /* ---------- IDENTIFY ---------- */
  { topic: 'identify', type: 'single', strip: 'nsr',
    q: 'The nurse reviews the cardiac monitor strip of a client who is resting comfortably after a routine procedure. Which rhythm does the nurse identify?',
    options: ['Normal sinus rhythm', 'Sinus arrhythmia', 'Sinus bradycardia', 'Junctional rhythm'],
    answer: 0,
    why: 'Rationale: Each QRS is preceded by an upright P wave, the R-R intervals are regular, the PR interval is normal and the rate is about 75 beats/min (60–100). Sinus arrhythmia is irregular, sinus bradycardia is below 60 beats/min, and junctional rhythm has inverted or absent P waves.' },

  { topic: 'identify', type: 'single', strip: 'sbrad',
    q: 'The nurse interprets the rhythm on the strip of a client who is sleeping. The rhythm is regular with a P wave before every QRS complex and a rate of about 50 beats/min. Which rhythm is this?',
    options: ['Sinus bradycardia', 'Junctional rhythm', 'Normal sinus rhythm', 'Second-degree AV block, type II'],
    answer: 0,
    why: 'Rationale: The sinus node is firing regularly, so each QRS has an upright P wave before it, but the rate is below 60 beats/min. A junctional rhythm would show inverted, absent or very short-PR P waves, and a type II block would show P waves that are not followed by a QRS.' },

  { topic: 'identify', type: 'single', strip: 'stach',
    q: 'The nurse reviews the cardiac monitor strip of a client who has a fever and reports feeling hot and weak. Which rhythm does the nurse identify?',
    options: ['Sinus tachycardia', 'Supraventricular tachycardia', 'Atrial flutter', 'Ventricular tachycardia'],
    answer: 0,
    why: 'Rationale: The rhythm is regular with a P wave before each narrow QRS and a rate of about 125 beats/min, so it arises from the sinus node and is a normal response to fever. Supraventricular tachycardia is usually faster (150–250 beats/min) with hidden P waves, and ventricular tachycardia has wide QRS complexes.' },

  { topic: 'identify', type: 'single', strip: 'sarr',
    q: 'The nurse notes that the heart rate of a healthy young client speeds up with inspiration and slows with expiration. The strip shows a P wave before every QRS complex. Which rhythm does the nurse identify?',
    options: ['Sinus arrhythmia', 'Atrial fibrillation', 'Sinus rhythm with premature atrial contractions', 'Second-degree AV block, type I'],
    answer: 0,
    why: 'Rationale: Sinus arrhythmia has normal P waves and PR intervals but the R-R intervals vary gradually with breathing. Atrial fibrillation has no distinct P waves, and Wenckebach shows a progressively lengthening PR interval with a dropped QRS.' },

  { topic: 'identify', type: 'single', strip: 'pac',
    q: 'The nurse reviews the strip of a client who drinks several cups of coffee a day and reports occasional skipped beats. The underlying rhythm is regular, but some beats come early and have a P wave that looks different. Which rhythm does the nurse identify?',
    options: ['Sinus rhythm with premature atrial contractions', 'Sinus rhythm with premature ventricular contractions', 'Atrial fibrillation', 'Sinus arrhythmia'],
    answer: 0,
    why: 'Rationale: Premature atrial contractions are early beats with an abnormal P wave and a narrow QRS, followed by a brief pause. Premature ventricular contractions have no preceding P wave and a wide, bizarre QRS, and atrial fibrillation is irregular throughout.' },

  { topic: 'identify', type: 'single', strip: 'afib',
    q: 'The nurse reviews the cardiac monitor strip of a client who reports palpitations. Which rhythm does the nurse identify?',
    options: ['Atrial fibrillation', 'Atrial flutter', 'Sinus arrhythmia', 'Multifocal premature atrial contractions'],
    answer: 0,
    why: 'Rationale: The R-R intervals are irregularly irregular, no distinct P waves are present, and the baseline is wavy (fibrillatory). Atrial flutter shows regular sawtooth waves, and sinus arrhythmia still has a P wave before every QRS.' },

  { topic: 'identify', type: 'single', strip: 'afib',
    q: 'On the first day after abdominal surgery, the nurse notes an irregular pulse in a client. The nurse interprets the cardiac monitor strip as which of the following?',
    options: ['Atrial fibrillation', 'Sinus rhythm with premature ventricular contractions', 'Junctional rhythm', 'Second-degree AV block, type I'],
    answer: 0,
    why: 'Rationale: There is no consistent P wave before the QRS complexes and the ventricular response is completely irregular, which is atrial fibrillation (common after surgery). Premature ventricular contractions interrupt an otherwise regular rhythm, and Wenckebach follows a repeating pattern of grouped beats.' },

  { topic: 'identify', type: 'single', strip: 'aflut',
    q: 'The nurse reviews the strip of a client who has a history of heart failure. The baseline shows regular, saw-toothed atrial waves at about 300/min with a regular ventricular rate of about 75 beats/min. Which rhythm does the nurse identify?',
    options: ['Atrial flutter', 'Atrial fibrillation', 'Sinus tachycardia', 'Ventricular fibrillation'],
    answer: 0,
    why: 'Rationale: Regular sawtooth flutter waves with only some conducted to the ventricles (here every 4th wave) is atrial flutter. Atrial fibrillation has an irregular ventricular response and no organized flutter waves, and sinus tachycardia has distinct upright P waves.' },

  { topic: 'identify', type: 'single', strip: 'svt',
    q: 'The nurse is called to the room of a client who suddenly reports a racing heart. The monitor shows a very regular, narrow-complex rhythm at about 175 beats/min with no visible P waves. Which rhythm does the nurse identify?',
    options: ['Supraventricular tachycardia', 'Sinus tachycardia', 'Ventricular tachycardia', 'Atrial fibrillation'],
    answer: 0,
    why: 'Rationale: A sudden-onset, very fast, regular, narrow-complex rhythm without visible P waves is supraventricular tachycardia. Sinus tachycardia rarely exceeds about 150 beats/min in adults and shows P waves, ventricular tachycardia has wide QRS complexes, and atrial fibrillation is irregular.' },

  { topic: 'identify', type: 'single', strip: 'junct',
    q: 'The nurse interprets a strip that shows a regular rhythm at about 50 beats/min with inverted P waves just before each narrow QRS complex. Which rhythm is this?',
    options: ['Junctional rhythm', 'Sinus bradycardia', 'Idioventricular rhythm', 'First-degree AV block'],
    answer: 0,
    why: 'Rationale: When the AV junction paces the heart (40–60 beats/min), the atria are depolarized backward so P waves are inverted, and they may be hidden in or follow the QRS. Sinus bradycardia has upright P waves, and an idioventricular rhythm has a wide QRS at 20–40 beats/min.' },

  { topic: 'identify', type: 'single', strip: 'pvc',
    q: 'The nurse reviews the cardiac monitor strip of a client who is recovering from a myocardial infarction. The underlying rhythm is regular, and every fifth beat is early, wide and bizarre with no P wave before it. Which rhythm does the nurse identify?',
    options: ['Sinus rhythm with premature ventricular contractions', 'Sinus rhythm with premature atrial contractions', 'Ventricular tachycardia', 'Second-degree AV block, type II'],
    answer: 0,
    why: 'Rationale: An early beat with a wide, bizarre QRS and no preceding P wave is a premature ventricular contraction. Premature atrial contractions have a narrow QRS, and ventricular tachycardia is a run of three or more consecutive ventricular beats.' },

  { topic: 'identify', type: 'single', strip: 'vtach',
    q: 'The nurse reviews the strip of a client who has chest pain and a history of myocardial infarction. The rhythm is regular and fast (about 185 beats/min) with wide QRS complexes and no P waves. Which rhythm does the nurse identify?',
    options: ['Ventricular tachycardia', 'Supraventricular tachycardia', 'Ventricular fibrillation', 'Sinus tachycardia'],
    answer: 0,
    why: 'Rationale: A fast, regular rhythm with wide QRS complexes and no P waves arises from the ventricles. Supraventricular tachycardia and sinus tachycardia have narrow QRS complexes, and ventricular fibrillation has no organized QRS complexes at all.' },

  { topic: 'identify', type: 'single', strip: 'vtach',
    q: 'The nurse sees a sudden change on the cardiac monitor of a client who was walking in the hallway. Which rhythm does the nurse identify on the strip?',
    options: ['Ventricular tachycardia', 'Torsades de pointes', 'Atrial flutter', 'Junctional rhythm'],
    answer: 0,
    why: 'Rationale: The wide, regular complexes are all the same shape (monomorphic) at a rate of about 185 beats/min. Torsades de pointes has complexes that change in size and direction, and atrial flutter and junctional rhythm both have narrow QRS complexes.' },

  { topic: 'identify', type: 'single', strip: 'torsades',
    q: 'The nurse reviews the strip of a client who is receiving a medication known to prolong the QT interval and whose serum magnesium is low. The QRS complexes are wide and twist around the baseline, changing in height and direction. Which rhythm does the nurse identify?',
    options: ['Torsades de pointes', 'Ventricular fibrillation', 'Monomorphic ventricular tachycardia', 'Atrial fibrillation'],
    answer: 0,
    why: 'Rationale: Torsades de pointes (“twisting of the points”) is a polymorphic ventricular tachycardia that appears with a long QT interval or low magnesium or potassium. Monomorphic ventricular tachycardia has uniform complexes, and ventricular fibrillation is completely disorganized.' },

  { topic: 'identify', type: 'single', strip: 'vfib',
    q: 'The nurse finds a client unresponsive in bed. The monitor displays the strip shown, with a chaotic, wavy baseline and no identifiable P waves, QRS complexes or T waves. Which rhythm does the nurse identify?',
    options: ['Ventricular fibrillation', 'Asystole', 'Torsades de pointes', 'Atrial fibrillation'],
    answer: 0,
    why: 'Rationale: Ventricular fibrillation is a disorganized, quivering baseline with no recognizable waves and no cardiac output. Asystole is nearly flat, torsades still shows a repeating twisting pattern of QRS complexes, and atrial fibrillation has identifiable QRS complexes.' },

  { topic: 'identify', type: 'single', strip: 'asystole',
    q: 'The nurse is called to a client who is unresponsive, not breathing and has no pulse. The monitor shows an almost flat line. Which rhythm does the nurse identify?',
    options: ['Asystole', 'Ventricular fibrillation', 'Complete heart block', 'Idioventricular rhythm'],
    answer: 0,
    why: 'Rationale: Asystole shows no electrical activity, so there are no P waves or QRS complexes and the line is nearly flat. Ventricular fibrillation has a chaotic wavy baseline, and complete heart block still shows P waves and slow wide QRS complexes.' },

  { topic: 'identify', type: 'single', strip: 'avb1',
    q: 'The nurse reviews the strip of a client who takes a beta-blocker. Every P wave is followed by a QRS complex, the rhythm is regular at about 70 beats/min, and the PR interval measures 0.30 s. Which rhythm does the nurse identify?',
    options: ['First-degree AV block', 'Second-degree AV block, type I', 'Normal sinus rhythm', 'Junctional rhythm'],
    answer: 0,
    why: 'Rationale: A PR interval that is longer than 0.20 s and constant, with every P wave conducted, is first-degree AV block. Wenckebach has a PR that lengthens until a QRS is dropped, and normal sinus rhythm has a PR of 0.12–0.20 s.' },

  { topic: 'identify', type: 'single', strip: 'avb2m1',
    q: 'The nurse interprets a strip on which the PR interval gets longer with each beat until a P wave is not followed by a QRS complex, and then the pattern repeats. Which rhythm is this?',
    options: ['Second-degree AV block, type I (Wenckebach)', 'Second-degree AV block, type II', 'Complete (third-degree) AV block', 'Sinus arrhythmia'],
    answer: 0,
    why: 'Rationale: A progressively lengthening PR interval followed by a dropped QRS is the signature of Mobitz I (Wenckebach). In Mobitz II the PR interval stays the same before the dropped beat, and in complete heart block the P waves and QRS complexes are unrelated.' },

  { topic: 'identify', type: 'single', strip: 'avb2m2',
    q: 'The nurse reviews the strip of a client who has had an anterior myocardial infarction. The PR interval is the same on every conducted beat, and some P waves are not followed by a QRS complex. Which rhythm does the nurse identify?',
    options: ['Second-degree AV block, type II', 'Second-degree AV block, type I', 'First-degree AV block', 'Sinus rhythm with premature atrial contractions'],
    answer: 0,
    why: 'Rationale: A constant PR interval with suddenly dropped QRS complexes is Mobitz II, which is more dangerous because it can progress to complete heart block. Mobitz I has a lengthening PR, and in first-degree block every P wave is conducted.' },

  { topic: 'identify', type: 'single', strip: 'avb3',
    q: 'The nurse reviews the strip of a client who reports dizziness. The atrial rate is about 85/min and the ventricular rate is about 40/min. The P waves march through the strip with no relationship to the wide QRS complexes. Which rhythm does the nurse identify?',
    options: ['Complete (third-degree) AV block', 'Second-degree AV block, type II', 'Sinus bradycardia', 'Ventricular tachycardia'],
    answer: 0,
    why: 'Rationale: In complete heart block the atria and ventricles beat independently (AV dissociation), and a slower escape pacemaker drives the ventricles. In Mobitz II some P waves still conduct with a constant PR interval, and sinus bradycardia has a P wave before every QRS.' },

  { topic: 'identify', type: 'single', strip: 'paced',
    q: 'The nurse reviews the cardiac monitor strip of a client who has a pacemaker. Narrow vertical lines are seen before each wide QRS complex at a regular rate of about 70 beats/min. Which rhythm does the nurse identify?',
    options: ['Ventricular paced rhythm', 'Ventricular tachycardia', 'Junctional rhythm', 'Complete (third-degree) AV block'],
    answer: 0,
    why: 'Rationale: Each pacing spike is followed by a wide QRS complex, which shows the ventricle is being captured by the pacemaker. Ventricular tachycardia is much faster and has no spikes, and the other options do not show pacing spikes.' },

  { topic: 'identify', type: 'single', strip: 'stemi',
    q: 'The nurse reviews the strip of a client who reports crushing chest pain. The rhythm is regular at about 80 beats/min. Which finding is most concerning on the strip?',
    options: ['Sinus rhythm with ST-segment elevation', 'Sinus rhythm with ST-segment depression', 'Sinus rhythm with premature atrial contractions', 'First-degree AV block'],
    answer: 0,
    why: 'Rationale: ST-segment elevation (the ST segment sits above the baseline) in a client with chest pain suggests acute myocardial injury, such as an ST-elevation myocardial infarction. ST depression suggests ischemia, and a long PR interval or early atrial beats do not explain the pain.' },

  { topic: 'identify', type: 'single', strip: 'nstemi',
    q: 'The nurse reviews the strip of a client with chest pain at rest. The rhythm is regular at about 80 beats/min with ST-segment depression and inverted T waves. The nurse interprets this as which of the following?',
    options: ['Sinus rhythm with changes of myocardial ischemia', 'Sinus rhythm with ST-segment elevation', 'Normal sinus rhythm', 'Sinus rhythm with premature ventricular contractions'],
    answer: 0,
    why: 'Rationale: ST depression and T-wave inversion indicate that the myocardium is not getting enough oxygen (ischemia) and require further assessment such as a 12-lead ECG and cardiac troponin. ST elevation would be above the baseline, and a normal strip would have a flat ST segment and an upright T wave.' },

  { topic: 'identify', type: 'single', strip: 'stach',
    q: 'The nurse reviews the strip of a client who is anxious and has just finished climbing stairs. The monitor shows a regular rhythm at about 125 beats/min with a P wave before each QRS. Which rhythm does the nurse identify?',
    options: ['Sinus tachycardia', 'Atrial flutter with 2:1 conduction', 'Supraventricular tachycardia', 'Normal sinus rhythm'],
    answer: 0,
    why: 'Rationale: Upright P waves before every QRS with a rate over 100 beats/min is sinus tachycardia, a common response to activity and anxiety. Supraventricular tachycardia is faster with no visible P waves, and atrial flutter shows sawtooth waves.' },

  /* ---------- FEATURES ---------- */
  { topic: 'features', type: 'single',
    q: 'The nurse is comparing two types of second-degree AV block. Which finding distinguishes Mobitz type I from Mobitz type II?',
    options: ['The PR interval progressively lengthens before the dropped QRS in type I', 'The PR interval is constant before the dropped QRS in type I', 'The atria and ventricles beat independently in type I', 'Every P wave is followed by a QRS in type I'],
    answer: 0,
    why: 'Rationale: In Mobitz I (Wenckebach) the PR interval gets longer until a QRS is dropped. In Mobitz II the PR interval stays constant before the dropped beat. Independent atrial and ventricular activity describes complete heart block.' },

  { topic: 'features', type: 'single', strip: 'avb1',
    q: 'The nurse measures a PR interval of 0.28 s on the strip of a client. What does this finding indicate?',
    options: ['Delayed conduction through the AV node', 'Delayed depolarization of the ventricles', 'A premature beat from the ventricle', 'Faster than normal firing of the sinus node'],
    answer: 0,
    why: 'Rationale: The PR interval measures the time from the start of atrial depolarization until the start of ventricular depolarization, and most of that delay occurs in the AV node. A value above 0.20 s means the impulse is slowed there (first-degree AV block). Ventricular depolarization is measured by the QRS width.' },

  { topic: 'features', type: 'single',
    q: 'The nurse notes that the QRS complexes on a client’s strip measure 0.16 s. Which statement about this finding is correct?',
    options: ['The impulse may have started in the ventricles or been conducted abnormally through them', 'The impulse was delayed in the AV node', 'The impulse started normally in the sinus node and conducted normally', 'The atria are repolarizing slowly'],
    answer: 0,
    why: 'Rationale: A normal QRS is 0.12 s or less. A wider QRS means ventricular depolarization is slow, as when the beat starts in the ventricle or the bundle branches conduct poorly. AV node delay changes the PR interval, not the QRS width.' },

  { topic: 'features', type: 'single',
    q: 'The nurse counts 8 QRS complexes on a 6-second strip of a client. What is the client’s approximate heart rate?',
    options: ['80 beats/min', '48 beats/min', '60 beats/min', '120 beats/min'],
    answer: 0,
    why: 'Rationale: With the six-second method, multiply the number of QRS complexes in 6 seconds by 10: 8 × 10 = 80 beats/min. This method is useful for irregular rhythms.' },

  { topic: 'features', type: 'single',
    q: 'The nurse is using the 300 method on a regular rhythm. There are 4 large boxes between two consecutive R waves. What is the approximate heart rate?',
    options: ['75 beats/min', '60 beats/min', '100 beats/min', '150 beats/min'],
    answer: 0,
    why: 'Rationale: Divide 300 by the number of large boxes between R waves: 300 ÷ 4 = 75 beats/min. This method works only for regular rhythms.' },

  { topic: 'features', type: 'single',
    q: 'The nurse counts 20 small boxes between two consecutive R waves in a regular rhythm. Using the 1500 method, what is the heart rate?',
    options: ['75 beats/min', '20 beats/min', '30 beats/min', '150 beats/min'],
    answer: 0,
    why: 'Rationale: There are 1500 small boxes in one minute on ECG paper, so 1500 ÷ 20 = 75 beats/min. The 1500 method gives a more precise rate than the 300 method for regular rhythms.' },

  { topic: 'features', type: 'single',
    q: 'The nurse is teaching a student about the parts of the ECG waveform. Which wave represents ventricular repolarization?',
    options: ['T wave', 'P wave', 'QRS complex', 'PR interval'],
    answer: 0,
    why: 'Rationale: The T wave shows the ventricles recovering (repolarizing) so that they can contract again. The P wave is atrial depolarization and the QRS complex is ventricular depolarization. The PR interval is a time measurement, not a wave.' },

  { topic: 'features', type: 'single',
    q: 'The nurse measures the PR interval on the strip of a client who has a normal conduction through the AV node. Which value is within the normal range?',
    options: ['0.16 s', '0.06 s', '0.26 s', '0.36 s'],
    answer: 0,
    why: 'Rationale: The normal PR interval is 0.12–0.20 s. A value below 0.12 s suggests that the impulse bypassed the AV node delay or started in the junction, and a value above 0.20 s indicates a first-degree AV block.' },

  { topic: 'features', type: 'single',
    q: 'The sinus node has failed in a client, and a lower pacemaker takes over the heart rhythm. The nurse notes an intrinsic rate of 40–60 beats/min. Which site is the most likely origin of this rhythm?',
    options: ['AV junction', 'Purkinje fibres', 'Atrial muscle', 'Ventricular muscle'],
    answer: 0,
    why: 'Rationale: The sinus node normally fires at 60–100 beats/min, the AV junction at 40–60 beats/min and the ventricles at 20–40 beats/min. A rate of 40–60 beats/min therefore points to the AV junction.' },

  { topic: 'features', type: 'single', strip: 'aflut',
    q: 'The nurse sees regular, repeating saw-toothed waves between the QRS complexes on the strip. Which rhythm is characterized by this finding?',
    options: ['Atrial flutter', 'Atrial fibrillation', 'Ventricular fibrillation', 'Sinus arrhythmia'],
    answer: 0,
    why: 'Rationale: Flutter waves are produced by a rapid, organized, circular movement of the impulse in the atria at about 250–350/min and give the baseline a sawtooth look. Fibrillation produces a chaotic, wavy baseline instead.' },

  { topic: 'features', type: 'sata', strip: 'afib',
    q: 'The nurse reviews the strip of a client with a new irregular pulse. Which findings are consistent with atrial fibrillation?',
    options: ['Irregularly irregular R-R intervals', 'No distinct P waves before the QRS complexes', 'A wavy, fibrillatory baseline', 'Regular sawtooth waves at about 300/min', 'A PR interval of 0.16 s before every QRS complex', 'Wide QRS complexes at a regular rate of 185 beats/min'],
    answer: [0, 1, 2],
    why: 'Rationale: Atrial fibrillation has an irregularly irregular ventricular response, no true P waves and a fibrillatory baseline. Sawtooth waves describe atrial flutter, a consistent PR interval requires organized P waves, and wide regular complexes at 185 beats/min suggest ventricular tachycardia.' },

  /* ---------- RESPONSE ---------- */
  { topic: 'response', type: 'single', strip: 'vfib',
    q: 'The nurse finds a client unresponsive, not breathing and without a pulse. The monitor shows the strip displayed. Which action should the nurse take first?',
    options: ['Call for help and start chest compressions', 'Check the monitor electrodes', 'Obtain a 12-lead ECG', 'Notify the provider of the rhythm change'],
    answer: 0,
    why: 'Rationale: Ventricular fibrillation with no pulse is cardiac arrest, so the nurse activates the emergency response (code) and starts CPR immediately. Defibrillation is given as soon as it is available. Checking electrodes or a 12-lead ECG would delay lifesaving treatment.' },

  { topic: 'response', type: 'single', strip: 'vtach',
    q: 'The cardiac monitor alarms and displays the strip shown for a client who was resting in bed. Which action should the nurse take first?',
    options: ['Assess the client’s responsiveness and pulse', 'Start chest compressions', 'Prepare to defibrillate the client', 'Document the rhythm and reassess in 1 hour'],
    answer: 0,
    why: 'Rationale: Ventricular tachycardia can occur with or without a pulse, so the nurse first checks the client. A client without a pulse is treated as in cardiac arrest, while a client with a pulse needs urgent help from the team. The nurse should never treat the monitor alone.' },

  { topic: 'response', type: 'single', strip: 'asystole',
    q: 'The monitor alarms and shows the strip displayed. The client is awake, talking and reports feeling fine. Which action should the nurse take first?',
    options: ['Check the electrodes and lead wires', 'Start chest compressions', 'Call a code', 'Prepare for transcutaneous pacing'],
    answer: 0,
    why: 'Rationale: A client who is awake and talking cannot be in asystole. A flat line is most likely a monitoring problem such as a loose electrode or disconnected lead, so the nurse checks the equipment and the client first.' },

  { topic: 'response', type: 'single', strip: 'stemi',
    q: 'The nurse reviews the monitor of a client who reports chest pressure that radiates to the left arm. The strip shows ST-segment elevation. Which action should the nurse take?',
    options: ['Obtain a 12-lead ECG and notify the provider immediately', 'Encourage the client to rest and reassess in 30 minutes', 'Document the finding and continue monitoring', 'Ask the client to walk to help the pain'],
    answer: 0,
    why: 'Rationale: ST elevation with chest pain suggests acute myocardial injury, which is time-sensitive. A 12-lead ECG gives more information on the location of the injury, and the provider must be told immediately so that treatment is not delayed.' },

  { topic: 'response', type: 'single', strip: 'afib',
    q: 'The nurse notes a new irregular rhythm on the monitor of a client who is stable. The strip shows the rhythm displayed. Which action should the nurse take?',
    options: ['Assess the client for signs of decreased cardiac output and report the finding', 'Start chest compressions', 'Prepare to defibrillate the client immediately', 'Take no action because the rhythm is normal'],
    answer: 0,
    why: 'Rationale: New atrial fibrillation can reduce cardiac output because the atria no longer contract effectively. The nurse assesses blood pressure, pulse, dizziness, chest pain and shortness of breath and reports the new rhythm to the provider.' },

  { topic: 'response', type: 'single', strip: 'avb3',
    q: 'The nurse reviews the monitor of a client who reports dizziness and has a blood pressure of 78/44 mm Hg. The strip shows the rhythm displayed. Which action should the nurse take?',
    options: ['Notify the provider immediately and prepare for transcutaneous pacing', 'Document the rhythm and continue to monitor', 'Encourage the client to walk to increase heart rate', 'Obtain a lab result for a serum cholesterol level'],
    answer: 0,
    why: 'Rationale: Complete heart block with a slow ventricular rate and hypotension means the client has symptoms of poor perfusion and may become unstable. The nurse reports immediately and anticipates pacing, as ordered, while staying with the client.' },

  { topic: 'response', type: 'single', strip: 'avb2m2',
    q: 'The nurse identifies the rhythm displayed on the strip of a client with an anterior wall myocardial infarction. Which action should the nurse take?',
    options: ['Report the rhythm to the provider and prepare for pacing as ordered', 'Document the rhythm as a normal variant', 'Ask the client to cough to speed up the rhythm', 'Continue to monitor and report only if the rate drops below 30 beats/min'],
    answer: 0,
    why: 'Rationale: Mobitz II can progress suddenly to complete heart block, so it is reported promptly and the team prepares for a pacemaker per order. Mobitz I is often less serious, which is why the two types must be told apart.' },

  { topic: 'response', type: 'single', strip: 'sbrad',
    q: 'The nurse sees a heart rate of 48 beats/min on the monitor of a client who is a well-trained marathon runner. The client is asymptomatic and the blood pressure is 118/72 mm Hg. Which action should the nurse take?',
    options: ['Document the finding and continue routine monitoring', 'Prepare for transcutaneous pacing', 'Start chest compressions', 'Call a code'],
    answer: 0,
    why: 'Rationale: A slow rate can be normal in physically fit people because of high stroke volume and strong vagal tone. With no symptoms and a normal blood pressure, no treatment is needed. The nurse documents and monitors.' },

  { topic: 'response', type: 'single',
    q: 'The nurse reviews the strip of a client with a permanent pacemaker. Pacing spikes appear regularly, but several of the spikes are not followed by a QRS complex. The client reports feeling dizzy. Which action should the nurse take?',
    options: ['Assess the client and report a failure to capture', 'Document the finding as a normal paced rhythm', 'Tell the client that the pacemaker is working well', 'Reduce the amount of fluid the client takes in'],
    answer: 0,
    why: 'Rationale: A pacing spike that is not followed by a QRS complex means the pacemaker fired but the heart did not respond (failure to capture). The client may have a slow, ineffective heart rate, so the nurse assesses the client and reports it right away.' },

  { topic: 'response', type: 'single', strip: 'pvc',
    q: 'The nurse notes that the premature ventricular contractions of a client receiving a diuretic have increased from 2 to 10 per minute. Which action should the nurse take?',
    options: ['Review the client’s potassium and magnesium results and report the change', 'Tell the client to stop taking fluids', 'Encourage vigorous exercise', 'Remove the monitor leads'],
    answer: 0,
    why: 'Rationale: Low potassium or magnesium (common with diuretics) makes the ventricles irritable and increases premature ventricular contractions. Increasing PVCs can lead to ventricular tachycardia, so the nurse checks the electrolytes and reports the change.' }
];
