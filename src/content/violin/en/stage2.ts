import type { Lesson } from '../types'

export const stage2LessonsEn: Lesson[] = [
  {
    id: '2.1',
    stage: 2,
    title: 'Holding the bow',
    minutes: 15,
    goals: [
      'Hold a pencil in the bow-hold shape before you pick up the real bow.',
      'Place each finger where it belongs on the bow: thumb bent, pinky curved, and the remaining fingers wrapped around the stick.',
      'Recognize and fix the most common bow-hold mistakes.',
    ],
    blocks: [
      {
        type: 'p',
        text: 'Your bow hold shapes almost everything about how you will sound later on. Hold the bow the way you would hold a small bird: firmly enough that it will not fall, gently enough that you will not hurt it. The bow should be held loosely, with soft, curved fingers.',
      },
      { type: 'heading', text: 'Start with a pencil' },
      {
        type: 'p',
        text: 'A real bow has a heavy, awkward frog, so we begin with a pencil, which is much lighter. Work through the steps below with the pencil, then repeat them exactly with the real bow.',
      },
      {
        type: 'diagram',
        id: 'bow-hold',
        caption:
          'The bow hold. Notice the bent thumb, with its tip resting where the frog meets the stick. The middle and ring fingers wrap around the stick, opposite the thumb. The index finger rests on the stick at its middle joint, tilted slightly. The pinky is curved and sits on top of the stick.',
      },
      {
        type: 'steps',
        title: 'Place each finger',
        items: [
          'Relax your right hand and let your fingers curve naturally, as they do when your arm hangs at your side.',
          'Thumb: bent, with its tip placed where the frog meets the stick. Rest the tip there and keep it soft.',
          'Middle and ring fingers: wrap them around the stick, on the side opposite the thumb.',
          'Index finger: rest it on the stick at the middle joint of the finger, tilted slightly.',
          'Pinky: curved, standing on top of the stick, with the fingertip lightly touching it.',
          'Look at your hand again. Are the fingers curved and soft? Is your wrist relaxed?',
        ],
      },
      {
        type: 'warning',
        title: 'Common mistakes',
        text: 'A thumb that is straight or locked. A pinky that sticks straight out. Gripping the bow like a hammer. All three make your hand tense, so keep your thumb and pinky curved and soft at all times.',
      },
      {
        type: 'warning',
        title: 'Do not touch the bow hair',
        text: 'As you place your fingers, make sure none of them touch the bow hair. If your index finger or thumb strays onto it, adjust so that you only touch the stick.',
      },
      { type: 'heading', text: 'Relaxation exercise' },
      {
        type: 'steps',
        items: [
          'Hold the pencil (or bow) in the correct shape for a few seconds.',
          'Let go and shake out your hand until the fingers feel soft.',
          'Pick it up again, a little more lightly this time.',
          'Gently bend your thumb, then stretch it out again smoothly, to make sure it is not locked.',
        ],
      },
      {
        type: 'tip',
        title: 'Check in a mirror',
        text: 'Watch your hand in a mirror and compare it with the diagram. If a finger is stiff and straight, simply let it curve again.',
      },
      {
        type: 'tool',
        tool: 'mirror',
        preset: { guide: 'free' },
        caption:
          'Bring your bow hand close to the camera and compare it with the diagram. Are your thumb and pinky curved? Record a few seconds, then review each finger alongside the checklist.',
      },
    ],
    selfCheck: [
      { id: 'thumb-curved', text: 'My thumb is bent, with its tip resting where the frog meets the stick.' },
      { id: 'middle-ring-wrap', text: 'My middle and ring fingers wrap around the stick, opposite the thumb.' },
      { id: 'index-middle-joint', text: 'My index finger rests at its middle joint and is tilted slightly.' },
      { id: 'pinky-curved-on-top', text: 'My pinky is curved and sits on top of the stick.' },
      { id: 'no-fist', text: 'I am not gripping the bow like a hammer, and my hand stays soft.' },
      { id: 'hair-clear', text: 'None of my fingers touch the bow hair.' },
    ],
    practice: {
      text: 'Hold a pencil and then the bow in the correct shape, hold for a few seconds, let go, shake out your hand, and repeat. Do five rounds, comparing with the diagram each time.',
      minutes: 7,
    },
    passCriteria: [
      'I can hold the bow in the correct, relaxed shape, with my thumb and pinky curved, without having to think about each finger.',
    ],
  },
  {
    id: '2.2',
    stage: 2,
    title: 'Your first bow strokes',
    minutes: 20,
    goals: [
      'Place the bow correctly on the string and make a sound with a down-bow and an up-bow.',
      'Understand the three variables that shape your sound: bow speed, arm weight, and contact point.',
      'Recognize a squeaky or wispy sound and know how to fix it.',
    ],
    blocks: [
      {
        type: 'p',
        text: 'Now the bow meets the string. Your first sounds may not be pretty, and that is completely normal. Today all you need to do is listen and adjust. Go slowly, stay relaxed, and let your ears lead the way.',
      },
      { type: 'heading', text: 'Placing the bow on the string' },
      {
        type: 'steps',
        items: [
          'Set the violin on your shoulder as in Lesson 1.2.',
          'Hold the bow as in Lesson 2.1.',
          'Choose the A string (or the D string). Place the bow hair on the string, around the middle of the bow.',
          'The contact point is between the bridge and the end of the fingerboard.',
          'Let the bow hair lie flat and grip the string, then draw the bow slowly.',
        ],
      },
      {
        type: 'diagram',
        id: 'bow-contact-point',
        caption:
          'The contact point: the zone between the bridge and the end of the fingerboard. When the bow hair meets the string here, the tone is fullest and clearest. Closer to the bridge, the tone gets brighter and needs more weight; closer to the fingerboard, it gets softer and wispier.',
      },
      { type: 'heading', text: 'Down-bow and up-bow' },
      {
        type: 'p',
        text: 'Drawing the bow to your right, moving away from the frog, is called a down-bow (marked ⊓). Pushing the bow the other way, from the tip back toward the frog, is called an up-bow (marked V). For now, just play a short stroke in the middle of the bow, then change direction.',
      },
      {
        type: 'tool',
        tool: 'drone',
        preset: { note: 'A4' },
        caption:
          'The Drone holds an A so your ear has something to lean on while you play the open A string. You do not need to match any pitch. Just listen for whether your bow sound stays clean and even around the drone.',
      },
      { type: 'heading', text: 'The three variables of sound' },
      {
        type: 'list',
        items: [
          'Bow speed: how fast or slow you draw the bow.',
          'Arm weight: the weight of your arm settling onto the string through your index finger.',
          'Contact point: where the bow hair touches the string, nearer the bridge or nearer the fingerboard.',
        ],
      },
      {
        type: 'p',
        text: 'These three depend on each other. A good tone comes when all three are in balance. When the sound is not right yet, try changing one variable at a time, a little bit at a time.',
      },
      {
        type: 'warning',
        title: 'Squeaking and scratching',
        text: 'A squeaky sound usually comes from pressing too hard or bowing too slowly. Relax your hand, ease off the pressure, and bow a little faster. Do not tense up more to try to get rid of the squeak.',
      },
      {
        type: 'warning',
        title: 'A wispy sound',
        text: 'A faint, thin, breathy sound means you are using too little weight or bowing too fast, or the bow needs more rosin. Add a little arm weight, bow more slowly, and check that the bow has been rosined.',
      },
      {
        type: 'tip',
        title: 'Keep your wrist, shoulder, and right arm relaxed',
        text: 'If your right shoulder is creeping up or your fingers are squeezing the bow, your sound will get tight. Stop, drop your shoulder, take a breath, and carry on.',
      },
    ],
    selfCheck: [
      { id: 'contact-point-ok', text: 'The bow hair touches the string between the bridge and the end of the fingerboard.' },
      { id: 'play-down-up', text: 'I can play a down-bow and an up-bow, each one a continuous sound.' },
      { id: 'name-three-variables', text: 'I can name the three variables: bow speed, arm weight, and contact point.' },
      { id: 'diagnose-squeak', text: 'When I hear a squeak, I know I am pressing too hard or bowing too slowly.' },
      { id: 'diagnose-wispy', text: 'When I hear a wispy sound, I know to check my weight, speed, and rosin.' },
      { id: 'stay-relaxed', text: 'My shoulder, wrist, and right-hand fingers stay relaxed while I bow.' },
    ],
    practice: {
      text: 'Play very slow down-bows and up-bows on the open A string, in the middle of the bow. Change only one variable at a time (speed, weight, or contact point) and listen to the difference. Rest after every few rounds.',
      minutes: 10,
    },
    passCriteria: [
      'I can play a continuous, squeak-free down-bow and up-bow on an open string in the middle of the bow.',
      'I can fix a squeaky or wispy sound by adjusting the three variables.',
    ],
  },
  {
    id: '2.3',
    stage: 2,
    title: 'Straight bowing',
    minutes: 20,
    goals: [
      'Keep the bow parallel to the bridge for the whole stroke.',
      'Use your elbow in the upper half of the bow, and your wrist and shoulder near the frog.',
      'Check your bow path with the mirror.',
    ],
    blocks: [
      {
        type: 'p',
        text: 'A beautiful sound needs a straight bow stroke. If the bow drifts off course, the hair slides toward the fingerboard or the bridge and the tone changes with it. This lesson trains your right arm to travel in a straight line, gently and without tension.',
      },
      {
        type: 'warning',
        title: 'The bow must be parallel to the bridge',
        text: 'The bow sits at a right angle to the strings, parallel to the bridge. If the tip points toward you or away from you, the sound suffers and your arm tires easily.',
      },
      { type: 'heading', text: 'How your arm follows the bow' },
      {
        type: 'list',
        items: [
          'In the upper half of the bow (near the tip), open your right elbow so your arm extends along the line of the bow.',
          'Near the frog, use your wrist and shoulder to guide the bow, and let your arm fold in.',
          'Move your arm evenly and smoothly, with no jerking.',
        ],
      },
      {
        type: 'steps',
        title: 'Mirror exercise',
        items: [
          'Set up your phone or computer so the camera can see both the bow and the bridge (stand at an angle, or place the device at a diagonal). Open the Mirror below.',
          'Place the bow on the A string in the middle, then drag the guide line so it lines up with the bridge in the picture.',
          'As you bow, the bow should stay parallel to that guide line the whole time.',
          'Play a very slow down-bow, watching the bow. Does it drift off the line?',
          'Play a slow up-bow, still checking your bow path.',
          'If the bow drifts, stop, bring it back to its starting position, and try again slowly.',
        ],
      },
      {
        type: 'tool',
        tool: 'mirror',
        preset: { guide: 'bow' },
        caption:
          'The Mirror has a “Straight bow” guide line: line it up with the bridge, then bow slowly. Record a short clip and watch it back at 0.5× speed alongside the checklist to see whether the bow drifts.',
      },
      {
        type: 'tip',
        title: 'Look with the mirror, listen with your ears',
        text: 'The mirror shows you the bow path, and your ears tell you whether it is straight: an even sound with no change in color means a straight bow.',
      },
      {
        type: 'warning',
        title: 'Do not tense your shoulder',
        text: 'When they try to keep the bow straight, many people hunch their shoulder and squeeze their fingers. Every few rounds, stop, release your shoulder and fingers, and then continue.',
      },
      {
        type: 'p',
        text: 'Take it slowly today, and accept that your bow will keep wandering for a while. A straight bow is a habit, and it takes many days of repetition to settle in.',
      },
    ],
    selfCheck: [
      { id: 'parallel-bridge', text: 'In the mirror, my bow is parallel to the bridge.' },
      { id: 'elbow-opens-upper', text: 'In the upper half of the bow, I open my elbow so my arm extends.' },
      { id: 'wrist-shoulder-frog', text: 'Near the frog, I use my wrist and shoulder to guide the bow.' },
      { id: 'steady-tone', text: 'My sound stays even, with no change in color through the stroke.' },
      { id: 'no-shoulder-shrug', text: 'My right shoulder does not creep up as I bow.' },
    ],
    practice: {
      text: 'Play slow down-bows and up-bows on the open A string in front of the mirror, focusing on keeping the bow parallel to the bridge. Rest and relax between rounds.',
      minutes: 10,
    },
    passCriteria: [
      'I can play at least several bow strokes in a row in front of the mirror with the bow staying parallel to the bridge and the sound staying even.',
    ],
  },
  {
    id: '2.4',
    stage: 2,
    title: 'Four strings, four elbow levels',
    minutes: 20,
    goals: [
      'Know that each string needs a different height of the right elbow.',
      'Change strings smoothly, without jerking.',
      'Play the open strings with the metronome at 60 BPM using whole notes, half notes, and quarter notes.',
    ],
    blocks: [
      {
        type: 'p',
        text: 'The four strings sit on a curved surface, so to sound each string cleanly, your right arm has to be at four different heights. This lesson helps you find those four levels and move between them smoothly.',
      },
      {
        type: 'diagram',
        id: 'elbow-levels',
        caption:
          'The four elbow levels match the four strings. The lower the string, the higher your elbow rises; the higher the string, the lower your elbow drops. Each string change is just a small, gentle adjustment of your arm.',
      },
      {
        type: 'steps',
        title: 'Find the four levels',
        items: [
          'Place the bow on the A string and relax. This is the middle level, your starting point.',
          'Move to the D string: raise your elbow slightly, so the bow touches the D string without touching its neighbor.',
          'Move to the G string: raise your elbow a little more.',
          'Come back to the A string, then go to the E string: lower your elbow a little.',
          'At each change, notice that only your arm is moving, while your shoulder and neck stay relaxed.',
        ],
      },
      {
        type: 'warning',
        title: 'Do not jerk',
        text: 'Changing strings with a jerk makes the bow bang into the string and cuts off the sound. Let your elbow move smoothly: finish the old note, then glide gently to the new one.',
      },
      {
        type: 'warning',
        title: 'Careful with the E string',
        text: 'The E string is thin, and pressing too hard with the bow makes the sound harsh and shrill. Keep the weight light when you play the E string.',
      },
      { type: 'heading', text: 'Open strings with the metronome' },
      {
        type: 'tool',
        tool: 'metronome',
        preset: { bpm: 60 },
        caption:
          'The Metronome at 60 BPM. Each click is one beat. The three note lengths below are based on this beat.',
      },
      {
        type: 'list',
        title: 'Three levels',
        items: [
          'Whole note: one note played over four beats, a single long bow stroke.',
          'Half note: one note played over two beats.',
          'Quarter note: one note played over one beat.',
        ],
      },
      {
        type: 'steps',
        items: [
          'Start with whole notes: down-bow for four beats, up-bow for four beats. Do this on the A string.',
          'When you feel comfortable, move to the D, G, and E strings, a few rounds on each.',
          'Then play half notes (two beats each) and after that quarter notes (one beat each), still on open strings.',
          'At each string change, pause for one beat so your arm has time to get ready.',
        ],
      },
      {
        type: 'tip',
        title: 'Breathe with the beat',
        text: 'Breathe in as you prepare, and breathe out as you bow. Steady breathing helps your arm and shoulder stay relaxed.',
      },
    ],
    selfCheck: [
      { id: 'elbow-higher-lower', text: 'My elbow rises for the lower strings and drops for the higher strings.' },
      { id: 'clean-single-string', text: 'The bow touches only one string, without catching the neighboring string.' },
      { id: 'smooth-change', text: 'I change strings smoothly, without jerking.' },
      { id: 'whole-half-quarter', text: 'I can play whole notes, half notes, and quarter notes at 60 BPM on the open strings.' },
      { id: 'tone-even-4-strings', text: 'My sound is even and squeak-free on all four strings.' },
    ],
    practice: {
      text: 'With the metronome at 60 BPM, play each open string with whole notes, then half notes, then quarter notes, from the G string up to the E string. Take short rests between strings.',
      minutes: 10,
    },
    passCriteria: [
      'I can play each open string cleanly, change strings smoothly, and keep time with the metronome at 60 BPM using whole, half, and quarter notes.',
    ],
  },
  {
    id: '2.5',
    stage: 2,
    title: 'Rhythm and note lengths on open strings',
    minutes: 25,
    goals: [
      'Know how to divide the bow: whole bow for long notes, half bow for short notes.',
      'Play basic rhythm patterns on open strings, in time with the metronome.',
    ],
    blocks: [
      {
        type: 'p',
        text: 'This is the last lesson of Stage 2. You already know how to bow each string, and now we learn to use the bow on purpose: long notes use a lot of bow, short notes use less. This is the foundation for every piece you will play later.',
      },
      { type: 'heading', text: 'Dividing the bow' },
      {
        type: 'list',
        items: [
          'Whole bow for long notes: travel from the frog to the tip so the note can fill many beats.',
          'Half bow for short notes: use half the length of the bow for shorter notes.',
          'The longer the note, the slower the bow. Using more bow in the same amount of time means the bow has to travel faster.',
        ],
      },
      {
        type: 'warning',
        title: 'Do not rush the bow',
        text: 'If you use up the whole bow on a short note, it will sound hurried and harsh. On the other hand, if you use too little bow on a long note, the note will fade and break up. Just listen and adjust.',
      },
      { type: 'heading', text: 'Basic rhythm patterns' },
      {
        type: 'tool',
        tool: 'metronome',
        caption:
          'Start the Metronome at a slow speed (around 60 BPM), then speed up gradually if you feel comfortable. Count aloud with the clicks: one, two, three, four.',
      },
      {
        type: 'steps',
        title: 'Patterns to practice (open A string)',
        items: [
          'Pattern 1: four quarter notes per measure. One beat each, using half a bow, alternating down-bow and up-bow.',
          'Pattern 2: two half notes per measure. Two beats each, using more bow.',
          'Pattern 3: one whole note per measure. Use the whole bow, slow and even.',
          'Pattern 4: a half note followed by two quarter notes. Two beats, one beat, one beat.',
          'If you feel comfortable, move on to the D, G, and E strings.',
        ],
      },
      {
        type: 'tip',
        title: 'Count aloud',
        text: 'Counting the beats aloud tells you where you are in the measure. If you get lost, stop, wait for the next downbeat, and come back in.',
      },
      {
        type: 'tip',
        title: 'Stay comfortable',
        text: 'Every few patterns, lower the violin, drop your shoulders, and shake out your hands. A short, comfortable practice session is always better than a long, tense one.',
      },
      {
        type: 'p',
        text: 'Congratulations, you have completed the foundations of Stage 2. Once everything here feels steady, you will be ready for the next step: placing your left-hand fingers on the strings.',
      },
    ],
    selfCheck: [
      { id: 'whole-bow-long', text: 'I use a whole bow for long notes, and my sound stays even from start to finish.' },
      { id: 'half-bow-short', text: 'I use about half a bow for short notes.' },
      { id: 'count-aloud', text: 'I count aloud, and my notes land on the metronome beats.' },
      { id: 'four-patterns', text: 'I can play all four rhythm patterns on the A string.' },
      { id: 'steady-tone-rhythm', text: 'My sound stays even and squeak-free when I switch patterns.' },
      { id: 'relaxed-throughout', text: 'My shoulder and right arm stay relaxed throughout the session.' },
    ],
    practice: {
      text: 'Each day, pick two rhythm patterns and play them on the A string with the metronome at 60 BPM, a few rounds each. The next day, switch to two other patterns or another string. Count aloud and keep your shoulder relaxed.',
      minutes: 12,
    },
    passCriteria: [
      'I can play at least three rhythm patterns on open strings in time with the metronome, with an even sound and no tension.',
    ],
  },
]
