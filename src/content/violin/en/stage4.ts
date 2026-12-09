import type { Lesson } from '../types'

export const stage4LessonsEn: Lesson[] = [
  {
    id: '4.1',
    stage: 4,
    title: 'Low 2',
    minutes: 20,
    goals: [
      'Hear the difference between C♯5 and C5 on the A string.',
      'Place the second finger right against the first finger when you need a “low 2”, without moving the first or third finger.',
      'Run the contrast exercise B4 – C♯5 – B4 – C5 with at least 70% accuracy.',
    ],
    blocks: [
      {
        type: 'p',
        text: 'In Stage 3 you used the “high 2” pattern: the second finger sits right next to the third. Today you’ll learn the second pattern, “low 2”: the second finger slides back toward the first finger and sits against it. Both patterns are correct; each is used for different notes. Go slowly and use your ears more than your eyes.',
      },
      { type: 'heading', text: 'Two patterns, one small difference' },
      {
        type: 'diagram',
        id: 'pattern-low2',
        caption:
          'The “low 2” pattern: fingers 1 and 2 sit close together (a half step), and fingers 2 and 3 are a whole step apart. On the A string, the second finger is C5 rather than C♯5.',
      },
      {
        type: 'list',
        title: 'Comparing them on the A string',
        items: [
          'High 2: A4 – B4 – C♯5 – D5. From finger 1 to 2 is a whole step; from finger 2 to 3 is a half step.',
          'Low 2: A4 – B4 – C5 – D5. From finger 1 to 2 is a half step; from finger 2 to 3 is a whole step.',
          'The first finger (B4) and third finger (D5) stay put in both patterns. Only the second finger moves.',
        ],
      },
      {
        type: 'tool',
        tool: 'fingerboard',
        caption: 'Select “high 2” and then “low 2”, and listen to the second finger on the A string: C♯5, then C5.',
      },
      { type: 'heading', text: 'Finding C by ear' },
      {
        type: 'steps',
        items: [
          'Set the violin on your shoulder and relax your shoulders and neck, as in Lesson 1.2.',
          'Place your first finger (B4) on the A string and leave it there.',
          'Add your third finger (D5), keeping both fingers down on the string.',
          'Put your second finger in its familiar spot, right against the third finger, and listen for C♯5. Lift the second finger.',
          'Place it again, but this time slide it back toward the first finger until it touches it. Listen for C5: it sounds a half step lower than C♯5.',
          'Alternate between the two positions a few times and listen to the difference. Check with the Tuner only after you’ve made your guess by ear.',
        ],
      },
      {
        type: 'tool',
        tool: 'drone',
        preset: { note: 'A4' },
        caption:
          'The A drone gives your ear something to lean on. Listen to C♯5 and C against the A: the two notes differ in “color”, not just in height.',
      },
      {
        type: 'tip',
        title: 'Only the second finger moves',
        text: 'If your whole hand shifts when you go from C♯ to C, the B and D will drift out of tune too. Keep the first and third fingers still and let only the second finger slide gently.',
      },
      { type: 'heading', text: 'The contrast exercise' },
      {
        type: 'exercise',
        exerciseId: 'a-low2-contrast',
        caption: 'B – C♯ – B – C. Run it in By ear mode, at the default 60 BPM. Notice that the measure contains both C♯ and C.',
      },
      {
        type: 'warning',
        title: 'Keep your hand relaxed',
        text: 'Trying hard to find the exact spot makes it easy to squeeze the neck. Keep your left thumb loose and your shoulder down. If you feel tired or any pain, stop, shake out your hand for a minute, and only then carry on.',
      },
    ],
    selfCheck: [
      { id: 'hear-difference', text: 'I can hear the difference between C♯ and C on the A string.' },
      { id: 'second-only', text: 'When I switch between C♯ and C, my first and third fingers stay still and only the second finger moves.' },
      { id: 'close-to-first', text: 'For C natural, my second finger touches the first finger.' },
      { id: 'thumb-loose', text: 'My left thumb stays loose; I’m not squeezing the neck.' },
      { id: 'ear-before-tuner', text: 'I guess by ear first, and only then check with the Tuner.' },
    ],
    practice: {
      text: 'Each day, run the B – C♯ – B – C exercise a few times in By ear mode, resting for a beat between runs to shake out your hand. Before you look at the report, try to guess which notes weren’t quite in tune.',
      minutes: 10,
    },
    passCriteria: [
      'I run the “B – C♯ – B – C (comparing high 2 and low 2)” exercise at 60 BPM in By ear mode and reach at least 70% accuracy.',
      'I can hear for myself when my second finger is playing C♯ and when it is playing C.',
    ],
  },
  {
    id: '4.2',
    stage: 4,
    title: 'G major scale, two octaves',
    minutes: 25,
    goals: [
      'Play the G major scale from G3 to G5 across all four strings, ascending and descending.',
      'Know which strings use the “high 2” pattern and which use the “low 2” pattern.',
      'Run the scale exercise at 60 BPM with at least 70% accuracy.',
    ],
    blocks: [
      {
        type: 'p',
        text: 'The G major scale travels across all four strings, from the open G string up to the highest G on the E string. G major has just one sharp in its key signature, F♯, so the C is a natural. You’ll see when to use “high 2” and when to use “low 2”.',
      },
      { type: 'heading', text: 'The finger map' },
      {
        type: 'list',
        title: 'One pattern per string',
        items: [
          'G string: high 2, fingers 0 1 2 3 = G3 – A3 – B3 – C4.',
          'D string: high 2, fingers 0 1 2 3 = D4 – E4 – F♯4 – G4.',
          'A string: low 2, fingers 0 1 2 3 = A4 – B4 – C5 – D5.',
          'E string: low 2, fingers 0 1 2 = E5 – F♯5 – G5.',
        ],
      },
      {
        type: 'diagram',
        id: 'pattern-high2',
        caption:
          'A reminder of the Stage 3 “high 2” pattern (used on the G string and D string). The other two strings use the “low 2” pattern from Lesson 4.1.',
      },
      {
        type: 'p',
        text: 'When you cross to a new string, your fingers need to switch patterns at the right moment. The G and D strings keep the second finger against the third. From the A string on, the second finger slides back against the first. Slow down at the crossing to the A string so your hand can prepare.',
      },
      { type: 'heading', text: 'Practicing in sections' },
      {
        type: 'steps',
        items: [
          'Set the drone to G (G3) so your ear has a tonic to follow.',
          'Play the G and D strings (G to G, one octave) in quarter notes at 60 BPM.',
          'Play the A and E strings (A up to the high G) using low 2. Listen closely to the C natural.',
          'Join the two halves, ascending and then descending.',
          'Let your left elbow swing gently to the right as you move to the lower strings, and to the left as you move to the higher ones.',
        ],
      },
      {
        type: 'tool',
        tool: 'drone',
        preset: { note: 'G3' },
        caption: 'The G (G3) drone is your anchor. Listen to each note of the scale against the drone.',
      },
      {
        type: 'exercise',
        exerciseId: 'scale-g-major-2oct',
        caption: 'G major scale, G3 → G5, up and then down. Start at 60 BPM in By ear mode.',
      },
      {
        type: 'tip',
        title: 'Slow down where the pattern changes',
        text: 'If your accuracy is low on the C (A string), practice the A and E strings alone with the drone first, and only then join them to the two lower strings.',
      },
      {
        type: 'warning',
        title: 'Rest between runs',
        text: 'Two octaves is a long exercise. Take short breaks between runs, shake out your hands and roll your shoulders. If your left hand or neck feels sore or tight, stop.',
      },
    ],
    selfCheck: [
      { id: 'layout-known', text: 'I can say which strings use “high 2” and which use “low 2”.' },
      { id: 'c-natural', text: 'I can hear and place the C natural on the A string in the scale.' },
      { id: 'f-sharp', text: 'I remember that F♯ is the only sharp in G major.' },
      { id: 'elbow-moves', text: 'My left elbow swings gently from string to string, and I don’t twist my wrist.' },
      { id: 'thumb-loose', text: 'My left thumb stays loose, and my shoulders and neck are relaxed.' },
    ],
    practice: {
      text: 'Practice each half of the scale slowly with the G drone, then join them. In each run, play the scale exercise in By ear mode, and rest between runs.',
      minutes: 12,
    },
    passCriteria: [
      'I run the “G major scale, two octaves” exercise at 60 BPM in By ear mode and reach at least 70% accuracy.',
      'I can explain why the C in G major is a natural.',
    ],
  },
  {
    id: '4.3',
    stage: 4,
    title: 'Slurs',
    minutes: 20,
    goals: [
      'Play two notes, then four notes, in a single bow.',
      'Divide the length of the bow evenly among the notes in a slur.',
      'Change notes with your fingers at exactly the right moment without the bow stopping.',
    ],
    blocks: [
      {
        type: 'p',
        text: 'A slur means playing several notes in one bow stroke, without changing bow direction. In the music it’s written as a curved line connecting the notes. During a slur, your left hand does the work of changing notes while your right hand keeps the bow moving evenly.',
      },
      { type: 'heading', text: 'Three things to remember' },
      {
        type: 'list',
        items: [
          'Divide the bow evenly: every note in the slur gets the same share of the bow.',
          'Change notes with your fingers right as the new note begins, neither early nor late.',
          'The bow doesn’t stop or jerk when your fingers change notes. The sound stays smooth and connected.',
        ],
      },
      { type: 'heading', text: 'From two notes to four' },
      {
        type: 'steps',
        items: [
          'Play A – B as two separate notes, one bow stroke each.',
          'Play it again, this time putting both notes into a single down-bow. Divide the bow evenly: the first half for A, the second half for B.',
          'Try an up-bow with the pair C♯ – D, and then the pair the other way around.',
          'Slow down and listen: is there a gap between the two notes, or a jerk in the bow?',
          'Once two notes are even, put all four notes, A – B – C♯ – D, into one bow, each note taking a quarter of the bow.',
        ],
      },
      {
        type: 'exercise',
        exerciseId: 'slur-a-major',
        caption:
          'Slur two, then slur four, in A major. The bow marks ⊓ (down-bow) and V (up-bow) appear at the start of each slur. Run it at 60 BPM.',
      },
      {
        type: 'tool',
        tool: 'metronome',
        preset: { bpm: 60 },
        caption: 'If you need to, practice on your own with the Metronome at 60 BPM, counting out loud before you run the exercise.',
      },
      {
        type: 'tip',
        title: 'Judging by ear',
        text: 'Listen for two things: (1) every note in the slur is equally loud, and (2) there’s no gap or bow jerk between the notes. If the last note fades or the first note is too loud, you’re not dividing the bow evenly yet.',
      },
      {
        type: 'warning',
        title: 'Keep your right hand relaxed',
        text: 'When people try to keep the bow even, many of them grip it tightly. Keep your thumb and pinky curved and soft. If your wrist or shoulder gets tired, stop and shake out your hand.',
      },
    ],
    selfCheck: [
      { id: 'two-notes-one-bow', text: 'I can play two notes in one bow, and it sounds smooth and connected.' },
      { id: 'four-notes-one-bow', text: 'I can play four notes in one bow.' },
      { id: 'even-bow', text: 'The notes in a slur are equally loud, and my bow is divided evenly.' },
      { id: 'fingers-on-time', text: 'My fingers change notes at the right moment, and the bow doesn’t stop or jerk.' },
      { id: 'bow-hand-relaxed', text: 'My right hand stays relaxed, with my thumb and pinky curved.' },
    ],
    practice: {
      text: 'Practice slurring two notes and then four notes on the A string. After each run, listen back and judge whether the bow was even and the sound connected.',
      minutes: 10,
    },
    passCriteria: [
      'I can hear that the sound is smooth between the slurred notes: no gaps, no bow jerks.',
      'I can hear that the notes within a slur are equally loud.',
      'I run the “Slurs in twos, then fours (A major)” exercise at 60 BPM in By ear mode and reach at least 70% accuracy.',
    ],
  },
  {
    id: '4.4',
    stage: 4,
    title: 'The fourth finger',
    minutes: 20,
    goals: [
      'Place the pinky (fourth finger) curved, never stretched out straight and locked.',
      'Hear the fourth finger match the neighboring open string: E5 on the A string, A4 on the D string, D4 on the G string.',
      'Know when to stop and rest if you feel tired.',
    ],
    blocks: [
      {
        type: 'p',
        text: 'Your pinky gives you one more note on each string. What’s special is that the fourth finger plays exactly the pitch of the neighboring open string, so you can check yourself by comparing the two directly.',
      },
      {
        type: 'warning',
        title: 'This is the lesson most likely to cause tension',
        text: 'The pinky is short and weak, so beginners often strain their hand to reach. Do little, go slowly and rest often. If you feel tired, pain or numbness, stop right away, shake out your hand, and carry on the next day.',
      },
      {
        type: 'diagram',
        id: 'left-hand-frame',
        caption:
          'The left-hand frame: wrist straight, thumb roughly opposite the index finger, fingers curved over the strings. Keep this frame when you place your pinky.',
      },
      { type: 'heading', text: 'The fourth finger matches the neighboring open string' },
      {
        type: 'list',
        items: [
          'On the A string, the fourth finger is E5, the same pitch as the open E string.',
          'On the D string, the fourth finger is A4, the same pitch as the open A string.',
          'On the G string, the fourth finger is D4, the same pitch as the open D string.',
        ],
      },
      {
        type: 'steps',
        title: 'Placing the pinky',
        items: [
          'Keep the hand frame shown in the diagram and place fingers 1, 2 and 3 on the string first.',
          'Place the pinky curved, pressing with the tip. Don’t stretch it out straight and don’t lock the joint.',
          'If your hand is small, let your whole hand rotate slightly toward the pinky rather than stretching the finger.',
          'Play the stopped note, then the neighboring open string, one note at a time. When the stopped note is in tune, the neighboring open string vibrates along with it (sympathetic resonance) and the sound rings out noticeably; if you don’t get that resonance, adjust the pinky’s position slightly.',
          'Release the pinky and shake out your hand a little before you repeat.',
        ],
      },
      {
        type: 'tool',
        tool: 'tuner',
        preset: { feedback: 'self' },
        caption:
          'Play the fourth finger on the A string, then the open E string, and then check with the Tuner: both notes should be E5.',
      },
      {
        type: 'exercise',
        exerciseId: 'finger4-vs-open',
        caption:
          'The fourth finger against the neighboring open string: E5 with the fourth finger on the A string and then the open E string; A4 with the fourth finger on the D string and then the open A string. Run it in By ear mode at 60 BPM.',
      },
      {
        type: 'tip',
        title: 'Rest more than you practice',
        text: 'Work on this for only a few minutes at a time, then rest. Your pinky gets stronger over weeks, not hours.',
      },
    ],
    selfCheck: [
      { id: 'pinky-curved', text: 'My pinky is curved and presses with the tip; it isn’t stretched out and locked.' },
      { id: 'hand-rotates', text: 'I don’t stretch my pinky: my hand rotates slightly toward it when needed.' },
      { id: 'match-open', text: 'I can compare my fourth finger with the neighboring open string and hear that they match.' },
      { id: 'thumb-loose', text: 'My left thumb stays loose, and my shoulders and neck are relaxed.' },
      { id: 'rest-when-tired', text: 'I stop as soon as I feel tired, and I never push through pain.' },
    ],
    practice: {
      text: 'Keep each day’s practice short: place the pinky on the A string and compare it with the open E string, a few times, then rest. After that, run the fourth-finger-versus-open-string exercise in By ear mode.',
      minutes: 8,
    },
    passCriteria: [
      'I compare the fourth finger with the neighboring open string and can hear for myself that the two sounds match.',
      'I run the “Fourth finger against the neighboring open string (D major)” exercise at 60 BPM in By ear mode and reach at least 70% accuracy.',
      'My hands aren’t sore or stiff after practicing.',
    ],
  },
  {
    id: '4.5',
    stage: 4,
    title: 'Putting it together: a melody',
    minutes: 25,
    goals: [
      'Play the theme of “Ode to Joy (Ode an die Freude)” (Beethoven, 1824) in G major.',
      'Play a melody that crosses two strings (D and A), using the “low 2” pattern on the A string (C natural) and changing between the D and A strings in time.',
      'Slur two pairs of eighth notes.',
    ],
    blocks: [
      {
        type: 'p',
        text: 'This is the finale of Stage 4: the theme of “Ode to Joy (Ode an die Freude)”, from Beethoven’s Ninth Symphony of 1824, which is in the public domain. You’ll play it in G major, bringing together everything you’ve just learned.',
      },
      { type: 'heading', text: 'Look at the piece before you play' },
      {
        type: 'list',
        title: 'Things to watch for',
        items: [
          'The notes B, C and D on the A string: the C uses the “low 2” pattern (C natural).',
          'The G on the D string is played with the third finger; in measure 12 the low D is the open D string.',
          'In two measures there is a pair of eighth notes, B – C, each pair slurred in a single bow.',
          'There’s a dotted quarter note (one and a half beats) followed by an eighth note: count “one, two, and, three”, and the eighth note lands right on the “and” after “two”.',
        ],
      },
      {
        type: 'steps',
        title: 'Practicing in sections',
        items: [
          'Sing or hum the melody softly, counting the beats with the Metronome.',
          'Practice two measures at a time, very slowly (40–50 BPM if you need to).',
          'Practice the slurred measure on its own: B – C in a single bow.',
          'Join the sections, then run the whole piece at 60 BPM.',
        ],
      },
      {
        type: 'exercise',
        exerciseId: 'song-ode-g',
        caption:
          'Ode to Joy (Ode an die Freude), theme, in G major. Start at 60 BPM in By ear mode; then try Listen mode to hear the model and play along.',
      },
      {
        type: 'tool',
        tool: 'drone',
        preset: { note: 'G3' },
        caption: 'Use the G drone for ear training: listen to the tonic as you sing the melody again. Wear headphones if you’re being scored through the microphone.',
      },
      {
        type: 'tip',
        title: 'Don’t rush',
        text: 'A familiar melody makes it tempting to speed up. Keep the tempo slow: get it right first, then get it faster.',
      },
      {
        type: 'warning',
        title: 'Rest to avoid tension',
        text: 'This piece is fairly long. Rest between runs, shake out your hands, and roll your shoulders and neck. If you feel pain, stop.',
      },
    ],
    selfCheck: [
      { id: 'knows-tune', text: 'I can sing the melody and count the beats correctly before I play.' },
      { id: 'both-patterns', text: 'I use “low 2” correctly for the C on the A string and change between the D and A strings in time, without stopping.' },
      { id: 'dotted-rhythm', text: 'I keep the dotted quarter note and the eighth note that follows it in the right rhythm.' },
      { id: 'slurs-smooth', text: 'The two slurred pairs sound smooth and connected in a single bow.' },
      { id: 'relaxed', text: 'My shoulders, neck and both thumbs stay relaxed.' },
    ],
    practice: {
      text: 'Practice two measures at a time and then join them. Each day, run the whole piece a few times in By ear mode, raising the tempo by no more than a few BPM at a time.',
      minutes: 12,
    },
    passCriteria: [
      'I run the “Ode to Joy (Ode an die Freude) — main theme (G major)” exercise at 60 BPM in By ear mode and reach at least 70% accuracy.',
      'I can play the whole piece without tension in my hands or shoulders.',
    ],
  },
]
