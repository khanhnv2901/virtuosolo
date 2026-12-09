import type { Lesson } from '../types'

const PLAYER_TIP =
  'The player has three feedback modes. “Listen” lets the app play the example first. “Look” shows a live needle for how many cents you are off. “By ear” hides every right-or-wrong sign while you play and only shows a report after you stop. Listen to the example first, do a few passes with “Look”, then switch to “By ear” so your ear does the work. That is the real goal.'

export const stage3LessonsEn: Lesson[] = [
  {
    id: '3.1',
    stage: 3,
    title: 'Placing your first finger',
    minutes: 20,
    goals: [
      'Place finger 1 on the A string to play B4, a whole step above the open string.',
      'Press with the tip of a curved finger, using just enough force for the string to touch the fingerboard. Never squeeze the neck.',
      'Find the pitch by ear first (with an A drone), and only then check it with the tuner.',
    ],
    blocks: [
      {
        type: 'p',
        text: 'From this lesson on, your left hand goes to work. The most important thing to remember: everything must still stay light and relaxed, as in Lesson 1.4. Your finger is only there to touch the string gently, not to push it down.',
      },
      { type: 'heading', text: 'Preparing your hand' },
      {
        type: 'steps',
        items: [
          'Cut your left-hand nails very short. Long nails stop you from pressing with the fingertip, and the string won’t reach the fingerboard cleanly.',
          'Set the violin on your shoulder as in Lesson 1.2, and relax your left hand as in Lesson 1.4: straight wrist, thumb roughly opposite your index finger, elbow under the body of the violin.',
          'Curve your fingers as if you were holding a small egg. Each finger drops straight down onto the string and presses with the fleshy part near the tip.',
        ],
      },
      {
        type: 'diagram',
        id: 'left-hand-frame',
        caption: 'The left-hand frame: straight wrist, thumb loose beneath the neck, fingers curved and dropping onto the string from above.',
      },
      {
        type: 'warning',
        title: 'Don’t squeeze the neck',
        text: 'You only need enough pressure for the string to touch the fingerboard. If your thumb presses into the neck to “push back” against the finger, your hand will tire quickly and stiffen. If your hand trembles, aches or cramps, stop, shake it out and rest for at least a minute.',
      },
      {
        type: 'tool',
        tool: 'mirror',
        preset: { guide: 'side' },
        caption:
          'Stand sideways to the camera. The horizontal line helps you see whether the violin stays level, and the vertical line shows whether your back and neck are straight as your left fingers begin to work. Record a few seconds to review your wrist and elbow.',
      },
      { type: 'heading', text: 'Finger 1 on the A string' },
      {
        type: 'p',
        text: 'Place finger 1 on the A string a whole step (two half steps) above the open string, which gives B4. This is the first finger of the “high 2” pattern: from the open string, finger 1 is a whole step up, finger 2 is another whole step above that, and fingers 2 and 3 sit right next to each other, only a half step apart. Today we only get to know finger 1.',
      },
      {
        type: 'diagram',
        id: 'pattern-high2',
        caption: 'The “high 2” pattern on the A string. Today, focus only on the open A and finger 1 (B). The other two fingers come in Lesson 3.2.',
      },
      {
        type: 'tip',
        title: 'Tape markers: optional and temporary',
        text: 'If you like, you can stick a small piece of tape on the fingerboard where finger 1 goes, as a visual anchor for the first few weeks. Think of it as a crutch: the goal is to drop it and let your ear lead the way. You don’t have to use it at all.',
      },
      { type: 'heading', text: 'Find it by ear, check it with the tuner' },
      {
        type: 'tool',
        tool: 'drone',
        preset: { note: 'A4' },
        caption: 'Turn on the A drone. Bow the open A string next to the drone and hear the two sounds blend, then place finger 1 and listen to the B.',
      },
      {
        type: 'steps',
        title: 'How to practice',
        items: [
          'Pluck or gently bow the open A string and listen closely to its pitch.',
          'Place finger 1 on the string and bow a long note. Listen to the B. B is a whole step above A; if it still sounds too close to A, or jumps too close to C♯, slide your finger gently up or down until your ear says it’s right.',
          'Only now look at the tuner to check. The tuner is there to confirm, not to guide your hand.',
          'Lift your finger, bow the open A again, then place finger 1 again. Repeat a few times so your hand remembers the spot.',
        ],
      },
      {
        type: 'tool',
        tool: 'tuner',
        preset: { feedback: 'self' },
        caption: 'The Tuner in “By ear” mode: guess the note first, play it, and only then look at the result.',
      },
      { type: 'heading', text: 'Exercise: alternating A and B' },
      { type: 'p', text: PLAYER_TIP },
      {
        type: 'exercise',
        exerciseId: 'a-string-a-b',
        caption: 'Open A and finger 1 alternating (A – B), at a slow tempo with the metronome.',
      },
      {
        type: 'tip',
        title: 'Drop your shoulder, loosen your thumb',
        text: 'Between rounds, lower the violin, shrug your shoulders and let them drop, and gently shake out your left hand. If your shoulder is creeping up, let it down before you carry on.',
      },
    ],
    selfCheck: [
      { id: 'nails-short', text: 'My left-hand nails are cut short.' },
      { id: 'finger-curved', text: 'Finger 1 is curved and presses with the tip, not flat.' },
      { id: 'thumb-loose', text: 'My left thumb stays loose and isn’t squeezing the neck.' },
      { id: 'wrist-straight', text: 'My left wrist is straight and my elbow is under the body of the violin.' },
      { id: 'find-by-ear', text: 'I find the B by ear (with the A drone) before looking at the tuner.' },
      { id: 'relax-breaks', text: 'I rest and shake out my hand between rounds.' },
    ],
    practice: {
      text: 'Every day: turn on the A drone, bow the open A and then place finger 1 for B. Hold each note for a few beats and repeat about ten times, slowly, resting between rounds. Then run the “Alternating A and B” exercise at 60 BPM.',
      minutes: 10,
    },
    passCriteria: [
      'I play the “A string: alternating A – B” exercise at 60 BPM in “By ear” mode with at least 70% accuracy (notes rated “in tune” and “close” count, based on the cent thresholds in Settings).',
      'My left hand stays relaxed throughout, with no pain and no squeezing of the neck.',
    ],
  },
  {
    id: '3.2',
    stage: 3,
    title: 'Fingers 2 and 3 on the A string',
    minutes: 20,
    goals: [
      'Place finger 2 on C♯5 and finger 3 on D5 on the A string.',
      'Keep the lower fingers down when you place the upper ones.',
      'Check finger 3 using sympathetic resonance with the open D string.',
    ],
    blocks: [
      {
        type: 'p',
        text: 'Now we add two more fingers to complete the “high 2” pattern. Remember the rule: finger 1 to finger 2 is a whole step, but fingers 2 and 3 are right next to each other, only a half step apart, so when you press them they almost touch.',
      },
      {
        type: 'diagram',
        id: 'pattern-high2',
        caption: 'The A string: A (open), B (1), C♯ (2), D (3). Fingers 2 and 3 are only a half step apart, so they touch.',
      },
      { type: 'heading', text: 'Keep the lower fingers down' },
      {
        type: 'steps',
        items: [
          'Place finger 1 on B as in the last lesson and keep it on the string.',
          'Add finger 2 on C♯, close to finger 1 rather than far away. Finger 1 stays on the string.',
          'Add finger 3 on D, right up against finger 2. All three fingers are on the string together.',
          'Coming back down, lift the fingers one at a time from the top: finger 3, then finger 2, then finger 1, back to the open A.',
        ],
      },
      {
        type: 'tip',
        title: 'Why keep the fingers down?',
        text: 'The fingers already pressed are landmarks for the next one, and your hand keeps its frame, so you don’t have to search from scratch each time. Keep every finger curved and dropping straight onto the string, too.',
      },
      { type: 'heading', text: 'Check D with resonance' },
      {
        type: 'p',
        text: 'D5 on the A string is exactly one octave above the open D string. When you play the D in tune, the open D string (which you aren’t touching) rings along in sympathy and the whole sound blooms. If the D is off, that ringing gets much weaker. It’s a free way to check by ear, no tuner needed.',
      },
      { type: 'heading', text: 'Exercise: 0 – 1 – 2 – 3 – 2 – 1 – 0' },
      { type: 'p', text: PLAYER_TIP },
      {
        type: 'exercise',
        exerciseId: 'a-string-0123',
        caption: 'The A string up and down through all four fingers, then at a slower pace. There’s a rest so you can relax your hand.',
      },
      {
        type: 'warning',
        title: 'If you tire, rest',
        text: 'If finger 3 or your wrist gets tired, stop, let your hand drop and roll your wrist a few times before you carry on. Don’t press harder to “make it right”.',
      },
    ],
    selfCheck: [
      { id: 'keep-fingers', text: 'When I place finger 3, fingers 1 and 2 stay on the string.' },
      { id: 'two-three-touch', text: 'Fingers 2 and 3 touch each other (half step).' },
      { id: 'one-two-gap', text: 'There is a clear whole-step gap between fingers 1 and 2.' },
      { id: 'resonance-d5', text: 'When the D (finger 3) is right, I hear the open D string ringing along and the sound blooms.' },
      { id: 'no-squeeze', text: 'My hand isn’t squeezing the neck and my thumb stays loose.' },
    ],
    practice: {
      text: 'Turn on the A drone and slowly bow A – B – C♯ – D and back down, holding each note for three or four beats and listening for each one to sound full. Then run the “0 – 1 – 2 – 3 – 2 – 1 – 0” exercise at 60 BPM.',
      minutes: 10,
    },
    passCriteria: [
      'I play the “A string: 0 – 1 – 2 – 3 – 2 – 1 – 0” exercise at 60 BPM in “By ear” mode with at least 70% accuracy.',
      'I can hear the open D string ringing when I play the D (finger 3) in tune.',
    ],
  },
  {
    id: '3.3',
    stage: 3,
    title: 'The same pattern on the E string',
    minutes: 15,
    goals: [
      'Use the “high 2” pattern on the E string: F♯5, G♯5, A5.',
      'Adjust your left elbow when you change strings.',
      'Check the A (finger 3) using sympathetic resonance with the open A string.',
    ],
    blocks: [
      {
        type: 'p',
        text: 'The finger pattern doesn’t change, you just move to a different string. On the E string: open E, finger 1 is F♯, finger 2 is G♯, finger 3 is A. Fingers 2 and 3 are still right next to each other (G♯ – A is a half step).',
      },
      { type: 'heading', text: 'The elbow goes with the string' },
      {
        type: 'list',
        title: 'Adjusting your left elbow',
        items: [
          'When you move down to the lower strings, bring your elbow gently to the right (toward the middle underneath the violin).',
          'When you go up to a higher string like the E string, move your elbow gently to the left.',
          'The movement only needs to be very small. Your hand stays relaxed, and you never twist your wrist.',
        ],
      },
      {
        type: 'warning',
        title: 'The E string is thin and breaks easily',
        text: 'The E string is very thin. Don’t press very hard, and keep your face away from the strings when tuning or whenever the string is under tension. If it sounds screechy or hurts your ears, ease off the bow pressure.',
      },
      { type: 'heading', text: 'Check A with resonance' },
      {
        type: 'p',
        text: 'A5 on the E string is exactly one octave above the open A string. Play finger 3 in tune and the open A string will ring along in sympathy. This is how you check finger 3 by yourself on the E string.',
      },
      { type: 'p', text: PLAYER_TIP },
      {
        type: 'exercise',
        exerciseId: 'e-string-0123',
        caption: 'The E string: E – F♯ – G♯ – A and back down, with a rest to relax your hand.',
      },
      {
        type: 'tip',
        title: 'Drop your shoulder',
        text: 'The E string sits high, which can make your shoulder hike up with it. Let your shoulder drop, rest the violin on your collarbone, and don’t lift your chin.',
      },
    ],
    selfCheck: [
      { id: 'pattern-on-e', text: 'On the E string, fingers 2 and 3 still sit right next to each other.' },
      { id: 'elbow-moves', text: 'I move my elbow gently to the left when going up to the E string.' },
      { id: 'resonance-a5', text: 'When the A (finger 3) is right, I hear the open A string ringing along.' },
      { id: 'shoulder-down', text: 'My shoulder and neck stay relaxed when I play the E string.' },
    ],
    practice: {
      text: 'Slowly bow E – F♯ – G♯ – A and back down, holding each note for a few beats, and listen for the open A string ringing on the last note. Then run the “E string” exercise at 60 BPM.',
      minutes: 8,
    },
    passCriteria: [
      'I play the “E string: 0 – 1 – 2 – 3 – 2 – 1 – 0” exercise at 60 BPM in “By ear” mode with at least 70% accuracy.',
    ],
  },
  {
    id: '3.4',
    stage: 3,
    title: 'The A major scale, one octave',
    minutes: 20,
    goals: [
      'Play the A major scale from A4 up to A5 and back down.',
      'Cross smoothly from the A string to the E string without breaking the sound.',
      'Use the A drone to help your ear lock onto the pitch.',
    ],
    blocks: [
      {
        type: 'p',
        text: 'A scale is a series of notes climbing in a set pattern. The A major scale over one octave goes like this: on the A string, A – B – C♯ – D (0 1 2 3), then on the E string, E – F♯ – G♯ – A (0 1 2 3). Both strings use the same “high 2” pattern.',
      },
      {
        type: 'list',
        title: 'The notes of the scale',
        items: [
          'Going up: A, B, C♯, D, E, F♯, G♯, A.',
          'Going down: A, G♯, F♯, E, D, C♯, B, A.',
          'The A string uses fingers 0 1 2 3, and so does the E string.',
        ],
      },
      {
        type: 'tool',
        tool: 'drone',
        preset: { note: 'A4' },
        caption: 'Turn on the A drone and hear the first and last notes of the scale blend into it. If your A is in tune, it blends right away.',
      },
      {
        type: 'tool',
        tool: 'metronome',
        preset: { bpm: 60 },
        caption: 'Each half note lasts two beats at 60 BPM. Count out loud: one, two, then the next note.',
      },
      { type: 'p', text: PLAYER_TIP },
      {
        type: 'exercise',
        exerciseId: 'scale-a-major-1oct',
        caption: 'The A major scale up and down, half notes at 60 BPM. If you turn on the drone, use headphones so the microphone doesn’t pick up the speaker.',
      },
      {
        type: 'tip',
        title: 'Smooth string crossings',
        text: 'When you go from D (finger 3, A string) to the open E string, keep your hand frame where it is (don’t pull your hand back), lift your fingers gently once the bow has moved to the E string, and don’t stop the bow. Listen for the D and the E joining up seamlessly.',
      },
    ],
    selfCheck: [
      { id: 'know-notes', text: 'I can name the notes of the A major scale going up and down.' },
      { id: 'two-strings', text: 'I know to use fingers 0 1 2 3 on the A string and then on the E string.' },
      { id: 'with-drone', text: 'I have practiced with the A drone and heard the first and last notes blend into it.' },
      { id: 'smooth-change', text: 'When I cross from the A string to the E string, the bow doesn’t stop.' },
      { id: 'relaxed-hand', text: 'My left hand stays light and my thumb stays loose.' },
    ],
    practice: {
      text: 'With the A drone on, play the scale slowly up and down five times. Rest for a beat after each round and shake out your hand. At the end of the session, run the scale exercise at 60 BPM in “By ear” mode.',
      minutes: 10,
    },
    passCriteria: [
      'I play the “A major scale, one octave” exercise at 60 BPM in “By ear” mode with at least 75% accuracy.',
    ],
  },
  {
    id: '3.5',
    stage: 3,
    title: 'The D and G strings; the D major scale',
    minutes: 25,
    goals: [
      'Use the “high 2” pattern on the D string (E, F♯, G) and the G string (A, B, C).',
      'Check the G (finger 3) using sympathetic resonance with the open G string.',
      'Play the D major scale over one octave from D4 to D5.',
    ],
    blocks: [
      {
        type: 'p',
        text: 'The finger pattern stays the same. On the D string: open D, finger 1 is E, finger 2 is F♯, finger 3 is G, with F♯ and G right next to each other. The G string is the lowest string: open G, finger 1 is A, finger 2 is B, finger 3 is C, and your hand presses in the same shape.',
      },
      {
        type: 'warning',
        title: 'The lower strings are thicker',
        text: 'The D and G strings are thicker than the A and E strings, so you may need to press a touch harder. Still press only enough for the string to touch the fingerboard, and never squeeze. If the sound turns buzzy, check that your finger is curved and pressing with the tip, rather than pushing harder.',
      },
      { type: 'heading', text: 'Check G with resonance' },
      {
        type: 'p',
        text: 'G4, played with finger 3 on the D string, is exactly one octave above the open G string. When the G is in tune, the open G string rings along in sympathy.',
      },
      { type: 'p', text: PLAYER_TIP },
      {
        type: 'exercise',
        exerciseId: 'g-string-0123',
        caption: 'The G string: G – A – B – C and back down, with a rest to relax your hand. This string will appear in the G major scale in Stage 4.',
      },
      {
        type: 'exercise',
        exerciseId: 'd-string-0123',
        caption: 'The D string: D – E – F♯ – G and back down, with a rest to relax your hand.',
      },
      { type: 'heading', text: 'The D major scale' },
      {
        type: 'p',
        text: 'D major over one octave, D4 up to D5: on the D string, fingers 0 1 2 3 (D, E, F♯, G), then on the A string, fingers 0 1 2 3 (A, B, C♯, D). The finger pattern is exactly the same as A major, just on different strings.',
      },
      {
        type: 'tool',
        tool: 'drone',
        preset: { note: 'D4' },
        caption: 'Switch the drone to D to hear the tonic of the D major scale.',
      },
      {
        type: 'exercise',
        exerciseId: 'scale-d-major-1oct',
        caption: 'The D major scale up and down, half notes at 60 BPM.',
      },
      {
        type: 'tip',
        title: 'Rest between rounds',
        text: 'This lesson is longer, so don’t try to play it all in one go. Rest for a minute after every ten minutes of practice: shake out your hand, roll your wrists and breathe.',
      },
    ],
    selfCheck: [
      { id: 'd-string-pattern', text: 'On the D string, F♯ and G (fingers 2 and 3) sit right next to each other.' },
      { id: 'resonance-g4', text: 'When the G (finger 3 on the D string) is right, the open G string rings along.' },
      { id: 'd-scale-notes', text: 'I know the names of the notes of the D major scale going up and down.' },
      { id: 'd-scale-drone', text: 'I have practiced the D major scale with the D drone.' },
      { id: 'no-force', text: 'I’m not squeezing or forcing, even though the strings are thicker.' },
    ],
    practice: {
      text: 'With the D drone on, play the D major scale slowly three times, then practice the D string exercise. The next day, alternate A major and D major so your hand remembers the same pattern on different strings.',
      minutes: 12,
    },
    passCriteria: [
      'I play the “G string: 0 – 1 – 2 – 3 – 2 – 1 – 0” exercise at 60 BPM in “By ear” mode with at least 70% accuracy.',
      'I play the “D string: 0 – 1 – 2 – 3 – 2 – 1 – 0” exercise at 60 BPM in “By ear” mode with at least 75% accuracy.',
      'I play the “D major scale, one octave” exercise at 60 BPM in “By ear” mode with at least 75% accuracy.',
    ],
  },
  {
    id: '3.6',
    stage: 3,
    title: 'Your first melodies',
    minutes: 25,
    goals: [
      'Play short melodies using only fingers 0–3 and the “high 2” pattern, in A major and D major.',
      'Read the report after each run and practice exactly the spots that are still weak.',
      'Gradually rely less on the screen and more on your ear.',
    ],
    blocks: [
      {
        type: 'p',
        text: 'Time to play real music. Every melody below is a folk or classical tune in the public domain, rearranged into A major or D major to fit your finger pattern. The title and origin are given with each piece.',
      },
      {
        type: 'list',
        title: 'The melodies',
        items: [
          'Hot Cross Buns (A major) — English folk tune, a street vendor’s cry from the 18th century. Just three notes, C♯, B and A, which makes it a good place to start.',
          'Au clair de la lune, opening phrase (A major) — French folk song, 18th century.',
          'Ah! vous dirai-je, maman (A major) — French folk song, 18th century, better known abroad with the words “Twinkle, Twinkle, Little Star”.',
          'Mary Had a Little Lamb (D major) — 1830s.',
          'Frère Jacques (D major) — French folk song, 18th century. It has eighth notes and a low A (A3), played with finger 1 on the G string.',
        ],
      },
      {
        type: 'steps',
        title: 'How to practice each piece',
        items: [
          'Choose “Listen” mode and hear the app play the example once, humming along.',
          'Set the slowest tempo you feel comfortable with and play a few rounds in “Look” mode to see which notes tend to drift.',
          'Switch to “By ear” and play the whole piece, then read the report: which notes tend to be sharp and which flat.',
          'Follow the advice in the report, usually practicing the tricky measure on its own with the drone, then playing the whole piece again.',
          'Only speed up once your accuracy is steady. Slow and in tune first, fast later.',
        ],
      },
      { type: 'p', text: PLAYER_TIP },
      {
        type: 'exercise',
        exerciseId: 'song-hot-cross-buns-a',
        caption: 'Hot Cross Buns (A major): three notes, C♯ – B – A, on the A string.',
      },
      {
        type: 'exercise',
        exerciseId: 'song-au-clair-a',
        caption: 'Au clair de la lune, opening phrase (A major).',
      },
      {
        type: 'exercise',
        exerciseId: 'song-twinkle-a',
        caption: 'Ah! vous dirai-je, maman (A major): uses both the A string and the E string.',
      },
      {
        type: 'exercise',
        exerciseId: 'song-mary-d',
        caption: 'Mary Had a Little Lamb (D major).',
      },
      {
        type: 'exercise',
        exerciseId: 'song-frere-jacques-d',
        caption: 'Frère Jacques (D major): it has eighth notes, so your hand needs to be a little quicker.',
      },
      {
        type: 'warning',
        title: 'Don’t play for too long at a stretch',
        text: 'Rest for one minute out of every ten: lower the violin, drop your shoulders, shake out your left hand and roll your wrists. If your neck, shoulder or fingers feel tired or sore, stop the session completely.',
      },
    ],
    selfCheck: [
      { id: 'listened-first', text: 'I listen to the example before playing each piece.' },
      { id: 'played-self-mode', text: 'I have played at least two pieces in “By ear” mode and read the report.' },
      { id: 'fixed-weak-bar', text: 'I have practiced one tricky measure on its own, following the report’s advice.' },
      { id: 'steady-time', text: 'I keep steady time with the metronome and don’t rush the easy parts.' },
      { id: 'hand-relaxed', text: 'My shoulder, neck and left hand stay relaxed through a whole piece.' },
    ],
    practice: {
      text: 'Each day, pick one melody: listen to the example, practice slowly, play in “By ear” mode, read the report, work on the weak spots and then play the whole piece again. Alternate between the pieces so you don’t get bored.',
      minutes: 12,
    },
    passCriteria: [
      'I play at least two of the five melodies in “By ear” mode with at least 70% accuracy (at a tempo of my choice, no faster than 80 BPM).',
      'I can read the report and name one note I tend to get wrong, along with how to fix it.',
    ],
  },
]
