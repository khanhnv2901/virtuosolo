import type { Lesson } from '../types'

export const stage1LessonsEn: Lesson[] = [
  {
    id: '1.1',
    stage: 1,
    title: 'Standing and sitting posture',
    minutes: 10,
    goals: [
      'Stand or sit steadily and comfortably, with relaxed shoulders.',
      'Notice and release the common tension spots in the shoulders, neck and knees.',
    ],
    blocks: [
      {
        type: 'p',
        text: 'Everything on the violin depends on how you hold your body. If this foundation is stiff, your arms will tense up too, and your sound will come out tense. You don’t need to pick up the violin for this lesson – you’re just learning to stand and sit comfortably.',
      },
      { type: 'heading', text: 'Standing posture' },
      {
        type: 'steps',
        items: [
          'Stand with your feet shoulder-width apart, parallel or turned out just slightly.',
          'Share your weight evenly between both feet, feeling both your heels and the balls of your feet on the floor.',
          'Keep your knees soft, not locked straight. A slight give is all you need.',
          'Let your spine be naturally tall, with your head resting directly above your shoulders and your eyes looking straight ahead.',
          'Shrug your shoulders up as high as you can, then let them drop. Leave them wherever they feel most comfortable after the drop.',
          'Let your arms hang loose and feel the weight of them pulling your shoulders down.',
        ],
      },
      { type: 'heading', text: 'Sitting posture' },
      {
        type: 'steps',
        items: [
          'Sit on the front half of the chair, without leaning back against it.',
          'Place both feet flat on the floor, about shoulder-width apart.',
          'Keep your back naturally upright, not stiff and not slumped.',
          'Relax your shoulders just as you did standing, with your knees in a comfortable position.',
        ],
      },
      {
        type: 'warning',
        title: 'Where tension likes to hide',
        text: 'Run through a quick check: are your shoulders creeping up toward your ears? Are your knees locked? Is your jaw clenched? Are you holding your breath? Simply noticing is enough – once you notice, you can let go.',
      },
      {
        type: 'tip',
        title: 'Breathing',
        text: 'Breathe in slowly, breathe out slowly, and let your shoulders drop a little more on each out-breath. Steady breathing is the simplest way to help your body relax.',
      },
      {
        type: 'p',
        text: 'You can practice in front of a mirror, or ask someone to take a photo from the side so you can see whether your back and head are straight. It doesn’t have to be perfect – just comfortable and balanced.',
      },
    ],
    selfCheck: [
      { id: 'feet-shoulder-width', text: 'My feet are shoulder-width apart and my weight is evenly shared.' },
      { id: 'knees-soft', text: 'My knees are soft, not locked straight.' },
      { id: 'shoulders-down', text: 'My shoulders are down, not creeping up toward my ears.' },
      { id: 'sit-edge', text: 'When sitting, I’m on the front of the chair with my back naturally upright.' },
      { id: 'breathing-free', text: 'I’m still breathing steadily and not holding my breath.' },
    ],
    practice: {
      text: 'Stand with good posture for one minute, shrug and drop your shoulders, and take a deep breath. Then sit with good posture for one minute. Do two rounds.',
      minutes: 5,
    },
    passCriteria: [
      'I can hold a comfortable standing and sitting posture for one minute without tensing my shoulders.',
    ],
  },
  {
    id: '1.2',
    stage: 1,
    title: 'Placing the violin on your shoulder',
    minutes: 15,
    goals: [
      'Rest the violin on your left collarbone with your jaw on the chinrest.',
      'Hold the violin at the right angle, with the scroll level with your nose or chin.',
      'Hold the violin for a few seconds without your left hand, without shrugging and without clamping with your neck.',
    ],
    quickSteps: [
      'Stand or sit with good posture as in Lesson 1.1; breathe and drop your shoulders.',
      'Bring the violin to your left collarbone, the shoulder rest supporting it.',
      'Turn your head gently left and lower your jaw onto the chinrest.',
      'Angle the violin out to your left, about 45 degrees from the front of your body.',
      'Scroll at the height of your nose or chin, the top slightly tilted toward you.',
    ],
    blocks: [
      {
        type: 'p',
        text: 'Many beginners find this lesson the most uncomfortable, because the violin feels strange on your shoulder at first. Be patient: you don’t need to make any sound yet. The only goal is to let the violin sit still while your shoulders stay relaxed.',
      },
      {
        type: 'steps',
        title: 'How to place the violin',
        items: [
          'Stand or sit with good posture, as in Lesson 1.1. Breathe and drop your shoulders.',
          'Hold the violin with both hands and bring it up to your left shoulder. It rests on your left collarbone, with the shoulder rest between the violin and your shoulder for support.',
          'Turn your head gently to the left and lower your jaw (the bony part of the jaw, not the tip of your chin) onto the chinrest.',
          'Angle the violin out to your left, about 45 degrees from the front of your body.',
          'The scroll should sit level with your nose or chin, with the top of the violin tilted very slightly toward you.',
        ],
      },
      {
        type: 'diagram',
        id: 'posture-angle',
        caption:
          'Seen from above, the violin points about 45 degrees to the left of straight ahead. Seen from the side, the scroll is level with your nose or chin, and your head tilts slightly down toward the violin.',
      },
      {
        type: 'warning',
        title: 'Rest your jaw, don’t press with your chin',
        text: 'Your jaw should rest lightly on the chinrest – don’t push down hard with your chin. Pressing hard will make your neck sore, your shoulders tense and your mind tired.',
      },
      {
        type: 'warning',
        title: 'No shrugging, no clamping with your neck',
        text: 'If you notice your shoulder lifting to support the violin, or your neck tilting to clamp it tightly, take the violin down, relax and try again. Adjust the shoulder rest or chinrest if you need to. A violin that’s set up properly will sit securely without any effort.',
      },
      {
        type: 'tool',
        tool: 'mirror',
        preset: { guide: 'front' },
        caption:
          'Open the Mirror and stand facing it: the shoulder line shows whether your shoulders are level, and whether your left shoulder rises when you hold the violin. Record a few seconds, then play it back and compare it against the checklist below.',
      },
      { type: 'heading', text: 'Holding the violin without your left hand' },
      {
        type: 'p',
        text: 'Once the violin is in place, let your left hand hang loose or support the neck lightly while you settle in. Then try taking your left hand away and holding the violin with just your shoulder and jaw for a few seconds. If the violin slips or you find yourself tensing, put it down, rest and try again. Build up the time gradually.',
      },
      {
        type: 'steps',
        title: 'Holding exercise',
        items: [
          'Place the violin on your shoulder as described above.',
          'Gently release your left hand from the violin and hold for a few seconds.',
          'Put your left hand back to support the violin, then lower it.',
          'Drop your shoulders, breathe and rest for a few seconds.',
        ],
      },
      {
        type: 'tip',
        title: 'Rest often, hold briefly',
        text: 'Your neck and shoulders need time to get used to this. Short holds with plenty of breaks are much better than one long, tense minute. If you feel any pain, stop completely.',
      },
    ],
    selfCheck: [
      { id: 'jaw-not-chin', text: 'I rest my jaw on the chinrest and don’t press down with my chin.' },
      { id: 'angle-45', text: 'The violin angles out to the left about 45 degrees from the front.' },
      { id: 'scroll-level', text: 'The scroll is level with my nose or chin.' },
      { id: 'hold-no-hand', text: 'I can hold the violin for a few seconds without my left hand.' },
      { id: 'no-shrug', text: 'My left shoulder doesn’t lift when I hold the violin.' },
      { id: 'no-neck-clamp', text: 'My neck isn’t clamped stiff or sore.' },
    ],
    practice: {
      text: 'Place the violin on your shoulder, hold it for a few seconds without your left hand, then put it down and relax. Repeat about five times, checking your shoulders and neck each time. Stop right away if you feel any pain.',
      minutes: 8,
    },
    passCriteria: [
      'I can hold the violin in the right position for a few seconds without my left hand, with my shoulders and neck still comfortable.',
    ],
  },
  {
    id: '1.3',
    stage: 1,
    title: 'Plucking open strings (pizzicato)',
    minutes: 20,
    goals: [
      'Pluck each open string with your right index finger, with your hand in the right place.',
      'Name each string correctly when you hear it.',
      'Pluck steadily with the Metronome at 60 BPM.',
    ],
    quickSteps: [
      'Set the violin as in Lesson 1.2, or hold it across your chest for now.',
      'Rest your right thumb against the edge of the fingerboard as an anchor.',
      'Pluck with the pad of your right index finger: pull gently across the string and let go.',
      'Listen to the string ring, then pluck the next one.',
    ],
    blocks: [
      {
        type: 'p',
        text: 'At last, we get to hear the violin! Plucking the strings with your finger is called pizzicato. An open string is a string left as it is, with no left-hand finger pressing it down. It’s the safest and easiest way to start getting to know the sound of each string.',
      },
      { type: 'heading', text: 'How to pluck' },
      {
        type: 'steps',
        items: [
          'Hold the violin in position as in Lesson 1.2, or, if you’re not comfortable yet, simply hold it flat across your chest with your left hand.',
          'Rest your right thumb against the edge of the fingerboard to give your hand an anchor.',
          'Use your right index finger to pluck the string, pulling it gently across the string and letting go.',
          'Pluck with the pad of your fingertip, not the nail. Keep your nails short.',
          'Listen to the string ring, then pluck the next one.',
        ],
      },
      {
        type: 'warning',
        title: 'Pluck gently',
        text: 'If you pluck too hard, the string slaps against the fingerboard and rattles, and your hand tenses up too. Pluck gently, and keep your wrist and thumb relaxed.',
      },
      { type: 'heading', text: 'Naming each string' },
      {
        type: 'p',
        text: 'Pluck the four strings in turn from lowest to highest: G, D, A, E. As you pluck each string, say its name out loud. Try to remember how each one sounds: the G string is low and thick, the E string is high and thin.',
      },
      {
        type: 'tool',
        tool: 'tuner',
        preset: { feedback: 'self' },
        caption:
          'The string-guessing game: the Tuner is set to By ear, so the needle stays hidden while you pluck. Close your eyes or cover the screen, pluck a string, guess its name, then check your answer. The aim is to train your ear, not to read the screen.',
      },
      {
        type: 'steps',
        title: 'How to play the guessing game',
        items: [
          'Pick a string at random (eyes closed is fine) and pluck it once.',
          'Say out loud which string you think it was.',
          'Look at the Tuner to check.',
          'Repeat with another string. If you often mix up two particular strings, pluck those two back and forth several times so you can hear the difference.',
        ],
      },
      { type: 'heading', text: 'Plucking in time' },
      {
        type: 'tool',
        tool: 'metronome',
        preset: { bpm: 60 },
        caption:
          'The Metronome at 60 beats per minute, which is one click per second. Pluck a string on each click. There’s no need to rush – slow and steady is plenty.',
      },
      {
        type: 'steps',
        items: [
          'Turn on the Metronome at 60 BPM.',
          'Choose the A string and pluck once exactly on each click.',
          'Pluck four times, rest for four beats, then repeat.',
          'Move on to the D, G and E strings, doing the same on each.',
        ],
      },
      {
        type: 'tip',
        title: 'Relax your wrist and shoulders',
        text: 'As you pluck, check whether your shoulder is creeping up or your wrist is stiff. If so, pause for a beat, relax and carry on.',
      },
    ],
    selfCheck: [
      { id: 'thumb-fingerboard', text: 'My right thumb rests against the edge of the fingerboard.' },
      { id: 'index-plucks', text: 'I pluck with the pad of my index finger, gently, with no rattling.' },
      { id: 'name-strings-ear', text: 'I name the string correctly by ear most of the time.' },
      { id: 'on-the-beat', text: 'I pluck right on the click at 60 BPM.' },
      { id: 'relaxed-while-plucking', text: 'My shoulders and wrist stay relaxed while I pluck.' },
    ],
    practice: {
      text: 'Pluck each string with the Metronome at 60 BPM, four times per string. Then play the string-guessing game with the Tuner in By ear mode for five rounds. Rest if you get tired.',
      minutes: 10,
    },
    passCriteria: [
      'I can name at least three of the four strings correctly by ear without looking at the screen.',
      'I can pluck steadily with the Metronome at 60 BPM for four beats in a row on one string.',
    ],
  },
  {
    id: '1.4',
    stage: 1,
    title: 'A relaxed left hand',
    minutes: 15,
    goals: [
      'Place your left hand around the neck with a straight wrist, without squeezing the neck.',
      'Keep your thumb roughly opposite your index finger, with your elbow under the violin.',
    ],
    quickSteps: [
      'The neck rests lightly on your index finger’s base and thumb tip; leave a gap at the web.',
      'Keep your wrist straight and in line with your forearm, not bent in.',
      'Thumb opposite, around the index finger: soft, slightly curved, not pressing hard.',
      'Other fingers curve naturally and hover above the strings, not pressing.',
      'Bring your left elbow in under the violin, not sticking out to the side.',
    ],
    blocks: [
      {
        type: 'p',
        text: 'Your left hand will do the most work later on, once you start pressing notes. So right now we’ll build the right habits into it: light, relaxed and never squeezing the neck. We still won’t be pressing any notes in this lesson.',
      },
      {
        type: 'steps',
        title: 'Placing your left hand',
        items: [
          'Place the violin on your shoulder with good posture, as in Lesson 1.2.',
          'Bring your left hand up. The neck rests lightly against the side of the base of your index finger and the tip of your thumb. There should be a small gap between the neck and the web between your thumb and index finger – don’t let the neck sink down into the web.',
          'Keep your wrist straight and in line with your forearm, not bent inward to support the neck.',
          'Place your thumb roughly opposite your index finger, soft and slightly curved, without pressing hard.',
          'Let your other fingers curve naturally and hover just above the strings, not pressing.',
          'Bring your left elbow in under the violin, rather than letting your arm stick out to the side.',
        ],
      },
      {
        type: 'diagram',
        id: 'left-wrist',
        caption:
          'On the left: the wrist is straight with the forearm, the neck rests lightly against the side of the base of the index finger and the tip of the thumb, and there’s a small gap above the web of the hand. On the right: the wrist is bent, the neck has sunk into the web between thumb and index finger and is being squeezed tight.',
      },
      {
        type: 'warning',
        title: 'Don’t squeeze the neck',
        text: 'If the neck is clamped tightly between your thumb and index finger, your hand will tire and ache quickly, and later your fingers won’t be able to move freely either. Let your hand support the neck lightly, as if you were holding a small bird.',
      },
      {
        type: 'warning',
        title: 'Don’t bend your wrist',
        text: 'Bending your wrist inward to support the neck is a very common mistake. If you notice your wrist collapsing, lower your hand, relax and place it again.',
      },
      {
        type: 'tool',
        tool: 'mirror',
        preset: { guide: 'front' },
        caption:
          'Stand facing the Mirror: you can see whether your left elbow is under the violin, and whether your shoulder is lifting. Record a few seconds, then compare it with the checklist.',
      },
      { type: 'heading', text: 'Relaxation exercise' },
      {
        type: 'steps',
        items: [
          'Hold your left hand in position for a few seconds.',
          'Let your hand drop and give it a gentle shake so your fingers go soft.',
          'Place your hand back on the neck and check each point: straight wrist, soft thumb, elbow tucked in.',
          'Repeat several times, a little lighter each time.',
        ],
      },
      {
        type: 'tip',
        title: 'The feeling of lightness',
        text: 'Imagine your hand resting on something light and fragile. If you can feel the muscles in your arm tensing, that’s your cue to let go a little.',
      },
    ],
    selfCheck: [
      { id: 'wrist-straight', text: 'My left wrist is straight and not bent inward to support the neck.' },
      { id: 'thumb-opposite-index', text: 'My left thumb is roughly opposite my index finger.' },
      { id: 'can-dan-khong-lot-ke-tay', text: 'There’s a small gap between the neck and the web between my thumb and index finger, and the neck hasn’t sunk into the web.' },
      { id: 'no-squeeze', text: 'I’m not squeezing the neck, and my hand still feels light.' },
      { id: 'elbow-under', text: 'My left elbow is under the violin and not sticking out to the side.' },
      { id: 'fingers-curved', text: 'My left-hand fingers are naturally curved, not stiffly straight.' },
    ],
    practice: {
      text: 'Place the violin on your shoulder, put your left hand in position and hold it for a few seconds, then drop your hand and shake it out gently. Repeat about five times, relaxing in between.',
      minutes: 5,
    },
    passCriteria: [
      'I can place my left hand correctly without squeezing the neck, with a straight wrist and my elbow under the violin.',
    ],
  },
]
