import type { Lesson } from '../types'

const PLAYER_TIP =
  'Listen to the model first in “Listen” mode, try a few runs in “Look” mode to see which notes tend to drift, then switch to “By ear” so your ears do the work. Rest between runs, and stop completely if your hand or neck starts to hurt.'

export const stage5LessonsEn: Lesson[] = [
  {
    id: '5.1',
    stage: 5,
    title: 'What an arpeggio is; A major',
    minutes: 20,
    goals: [
      'Understand that an arpeggio is degrees 1 – 3 – 5 – 8 of a scale.',
      'Play the A major arpeggio A4 – C♯5 – E5 – A5, up and down.',
      'Prepare your finger and your bow-arm level before the bow arrives, at the jumps of a third and the string crossings.',
    ],
    blocks: [
      {
        type: 'p',
        text: 'An arpeggio is the notes of a chord played one after another instead of together. In a major key, those are degrees 1, 3, 5 and 8 of the scale. Unlike a scale, which moves by step, an arpeggio leaps, so both hands have to prepare ahead of time.',
      },
      {
        type: 'list',
        title: 'A major: A4 – C♯5 – E5 – A5',
        items: [
          'A4: open A string (finger 0).',
          'C♯5: A string, finger 2 (“high 2”, as in Lesson 3.2).',
          'E5: open E string (finger 0).',
          'A5: E string, finger 3.',
        ],
      },
      { type: 'heading', text: 'Prepare before the bow arrives' },
      {
        type: 'steps',
        items: [
          'Play the open A4. While it is still ringing, hold your second finger ready just above the C♯5 spot, without touching the string (touching it now would change the note that is sounding).',
          'When it is time to change notes, drop the finger onto C♯5 and play it. At the end of the C♯5, before the bow changes, lower your right elbow to the E-string level so the bow is ready to cross to E5.',
          'Cross to the open E5. While it rings, hold your third finger ready just above the A5 spot, then drop it as you change notes.',
          'Come back down in reverse: raise your right elbow to the A-string level before the bow crosses, and keep preparing your finger one note ahead.',
        ],
      },
      {
        type: 'tip',
        title: 'Preparation is the secret',
        text: 'When you change strings, don’t wait until the bow gets there to think about your finger and elbow. Both hands should be one beat ahead of the sound. Listen for the open A4 and E5 to ring clean; they are the two anchors for your ear.',
      },
      {
        type: 'tool',
        tool: 'drone',
        preset: { note: 'A4' },
        caption: 'A drone (A4): listen to each note of the arpeggio against the drone.',
      },
      {
        type: 'exercise',
        exerciseId: 'arp-a-major',
        caption: 'A major arpeggio, one octave: up and back down. 60 BPM, “By ear” mode.',
      },
      { type: 'tip', title: 'About the player', text: PLAYER_TIP },
    ],
    selfCheck: [
      { id: 'arp-defined', text: 'I can say which degrees of the scale make up an arpeggio.' },
      { id: 'a-major-notes', text: 'I can play A4 – C♯5 – E5 – A5 on the right strings with the right fingers.' },
      { id: 'prepare-finger', text: 'I hold my finger ready above the next note and drop it only as the note changes.' },
      { id: 'prepare-elbow', text: 'My right elbow reaches the new string level before the bow crosses.' },
      { id: 'relaxed', text: 'My left hand and shoulders stay relaxed through the jumps.' },
    ],
    practice: {
      text: 'Play slowly, one note at a time, with the A drone, checking each preparation step. Then run the arpeggio at 60 BPM in “By ear” mode.',
      minutes: 10,
    },
    passCriteria: ['I run “A major arpeggio (one octave)” at 60 BPM in “By ear” mode and reach 70% accuracy or better.'],
  },
  {
    id: '5.2',
    stage: 5,
    title: 'D major',
    minutes: 20,
    goals: [
      'Review the one-octave D major scale.',
      'Play the D major arpeggio D4 – F♯4 – A4 – D5.',
    ],
    blocks: [
      {
        type: 'p',
        text: 'D major has two sharps (F♯ and C♯). The scale moves from the open D string onto the A string, and the arpeggio leaps back and forth between those two strings. Review the scale first so your ear settles into the key, then start leaping.',
      },
      {
        type: 'exercise',
        exerciseId: 'scale-d-major-1oct',
        caption: 'Review the one-octave D major scale: up and back down. 60 BPM.',
      },
      {
        type: 'list',
        title: 'D major: D4 – F♯4 – A4 – D5',
        items: [
          'D4: open D string.',
          'F♯4: D string, finger 2 (“high 2”).',
          'A4: open A string.',
          'D5: A string, finger 3. This note resonates with the open D string: listen for it to ring along.',
        ],
      },
      {
        type: 'tool',
        tool: 'drone',
        preset: { note: 'D4' },
        caption: 'A D drone (D4): the arpeggio starts and ends on the tonic.',
      },
      {
        type: 'exercise',
        exerciseId: 'arp-d-major',
        caption: 'D major arpeggio, one octave. 60 BPM, “By ear” mode.',
      },
      {
        type: 'warning',
        title: 'No rush',
        text: 'If the exercise makes your hand or neck tense, lower the tempo to 40 BPM. Accurate leaps matter more than speed.',
      },
    ],
    selfCheck: [
      { id: 'd-scale-ok', text: 'I can play the D major scale again, with F♯ and C♯ in the right places.' },
      { id: 'd-arp-notes', text: 'I can play D4 – F♯4 – A4 – D5 on the right strings with the right fingers.' },
      { id: 'd5-resonance', text: 'I hear the open D string ring along when D5 is in tune.' },
      { id: 'd-prepare', text: 'I prepare my finger and elbow before I change strings.' },
    ],
    practice: {
      text: 'Play the D major scale, then the D major arpeggio, two runs of each at 60 BPM with the D drone.',
      minutes: 10,
    },
    passCriteria: ['I run “D major arpeggio (one octave)” at 60 BPM in “By ear” mode and reach 70% accuracy or better.'],
  },
  {
    id: '5.3',
    stage: 5,
    title: 'G major, two octaves',
    minutes: 25,
    goals: [
      'Play the G major arpeggio G3 – B3 – D4 – G4 – B4 – D5 – G5 across all four strings.',
      'Know which finger goes on which string for every note, including the “low 2” on the E string.',
    ],
    blocks: [
      {
        type: 'p',
        text: 'The G major arpeggio travels across all four strings, from the lowest open G up to a high G on the E string. Because it leaps between strings, it is the best exercise there is for practicing finger preparation and bow-arm level.',
      },
      {
        type: 'list',
        title: 'Fingers on each string',
        items: [
          'G string: open (G3) and finger 2 (B3).',
          'D string: open (D4) and finger 3 (G4).',
          'A string: finger 1 (B4) and finger 3 (D5).',
          'E string: “low 2” (G5), because G major uses G natural on the E string.',
        ],
      },
      {
        type: 'tool',
        tool: 'drone',
        preset: { note: 'G3' },
        caption: 'A G drone (G3). G4 and G5 are octaves of the drone note: listen for them to blend in.',
      },
      {
        type: 'exercise',
        exerciseId: 'arp-g-major-2oct',
        caption: 'G major arpeggio, two octaves, up and back down. 60 BPM, “By ear” mode.',
      },
      {
        type: 'tip',
        title: 'Break it up',
        text: 'If it feels hard, practice it in halves: G3 – B3 – D4 – G4 first, then G4 – B4 – D5 – G5, and only then join them. Going down more slowly than up is perfectly fine.',
      },
      {
        type: 'warning',
        title: 'The E string',
        text: 'On the E string, use an even bow with enough weight and a steady contact point, and avoid touching the A string. Don’t press the low second finger down too hard.',
      },
    ],
    selfCheck: [
      { id: 'g-arp-fingering', text: 'I can name the finger and string for every note of the G major arpeggio.' },
      { id: 'g-arp-two-octaves', text: 'I can play two octaves, up and down, without stopping the bow.' },
      { id: 'g-g5-natural', text: 'I place G natural on the E string correctly with a low second finger.' },
      { id: 'g-arp-relaxed', text: 'My shoulders and neck stay relaxed through the string crossings.' },
    ],
    practice: {
      text: 'Practice in halves with the G drone, then join them. Run the exercise at 60 BPM in “By ear” mode, resting between runs.',
      minutes: 12,
    },
    passCriteria: ['I run “G major arpeggio (two octaves)” at 60 BPM in “By ear” mode and reach 70% accuracy or better.'],
  },
  {
    id: '5.4',
    stage: 5,
    title: 'C major, one octave',
    minutes: 25,
    goals: [
      'Play the C major scale C4 → C5 and the arpeggio C4 – E4 – G4 – C5.',
      'Use a “low 2” on the D string for the first time (F natural).',
    ],
    blocks: [
      {
        type: 'p',
        text: 'C major has no sharps or flats at all. That sounds simple, but on the violin it asks for a low second finger on the D string (F natural) and on the A string (C natural), and a third finger on the G string for the lowest C.',
      },
      {
        type: 'list',
        title: 'Fingering for the C major scale',
        items: [
          'G string: finger 3 (C4).',
          'D string: 0, 1, low 2, 3 (D4, E4, F4, G4). F natural sits right up against finger 1.',
          'A string: 0, 1, low 2 (A4, B4, C5).',
        ],
      },
      {
        type: 'diagram',
        id: 'pattern-low2',
        caption: 'The “low 2” pattern (second finger close to the first). On the D string it gives F natural (F4); on the A string, C natural (C5).',
      },
      {
        type: 'exercise',
        exerciseId: 'scale-c-major-1oct',
        caption: 'C major scale, one octave, up and back down. 60 BPM, “By ear” mode.',
      },
      {
        type: 'tool',
        tool: 'drone',
        preset: { note: 'C4' },
        caption: 'A C drone (C4). Listen to F (F4) and B (B4) against the drone to settle the pitch.',
      },
      {
        type: 'exercise',
        exerciseId: 'arp-c-major',
        caption: 'C major arpeggio C4 – E4 – G4 – C5. 60 BPM, “By ear” mode.',
      },
      {
        type: 'tip',
        title: 'Let your ear lead',
        text: 'If the F sounds too high or too low, compare it with the C drone, or with the open A string (F and A form a major third, which sounds smooth when both are in tune), before you place the finger. A note that is in tune sits comfortably against the drone.',
      },
    ],
    selfCheck: [
      { id: 'c-fingering', text: 'I can name the finger and string for every note of the C major scale.' },
      { id: 'c-f-natural', text: 'I place F natural on the D string correctly with a low second finger.' },
      { id: 'c-arp-notes', text: 'I can play C4 – E4 – G4 – C5 on the right strings with the right fingers.' },
      { id: 'c-relaxed', text: 'My left hand stays relaxed and my thumb is not squeezing the neck.' },
    ],
    practice: {
      text: 'Practice the C major scale with the C drone, then the arpeggio, two runs of each at 60 BPM.',
      minutes: 12,
    },
    passCriteria: [
      'I run “C major scale, one octave” at 60 BPM in “By ear” mode and reach 70% accuracy or better.',
      'I run “C major arpeggio (one octave)” and reach 70% accuracy or better.',
    ],
  },
  {
    id: '5.5',
    stage: 5,
    title: 'The daily scale routine',
    minutes: 20,
    goals: [
      'Know a four-step way to practice a scale, from long notes to slur four.',
      'Pick one key a day and listen for the open strings ringing along.',
    ],
    blocks: [
      {
        type: 'p',
        text: 'Scales are the daily bread of nearly every violinist. Their value lies in how you practice them: the same scale, with four different bowings for four different purposes.',
      },
      {
        type: 'steps',
        title: 'The four-step routine',
        items: [
          'Long notes with a drone: one slow bow per note (half notes), listening for each note to blend with the drone.',
          'Quarter notes: one bow per note, alternating down and up, evenly.',
          'Slur two: two notes in one bow.',
          'Slur four: four notes in one bow, sharing the bow evenly among them.',
        ],
      },
      {
        type: 'exercise',
        exerciseId: 'scale-a-major-1oct',
        caption: 'Step 1: the A major scale in long notes (half notes). Use the A drone.',
      },
      {
        type: 'exercise',
        exerciseId: 'scale-a-major-1oct-quarters',
        caption: 'Step 2: the A major scale in quarter notes, one bow per note.',
      },
      {
        type: 'exercise',
        exerciseId: 'scale-a-major-1oct-slur2',
        caption: 'Step 3: the A major scale, two notes to a bow.',
      },
      {
        type: 'exercise',
        exerciseId: 'scale-a-major-1oct-slur4',
        caption: 'Step 4: the A major scale, four notes to a bow.',
      },
      {
        type: 'tip',
        title: 'One key a day',
        text: 'A major today, D major tomorrow, G major the day after, then C major. The Virtuosolo daily session rotates the key for you.',
      },
      {
        type: 'tip',
        title: 'Open strings ringing along',
        text: 'When the G, D, A or E in your scale is in tune, the open string with the same name hums along and the violin rings. Listen for that resonance: it is a free intonation check.',
      },
      { type: 'tip', title: 'About the player', text: PLAYER_TIP },
    ],
    selfCheck: [
      { id: 'cycle-four-steps', text: 'I can name the four steps of the scale routine.' },
      { id: 'slur-bow-even', text: 'In slur two and slur four, I share the bow evenly and the bow doesn’t stop.' },
      { id: 'resonance-heard', text: 'I hear the open string of the same name ring along when a note is in tune (in A major: A, E and D).' },
      { id: 'one-key-a-day', text: 'I know I practice one key a day, and I remember today’s key.' },
    ],
    practice: {
      text: 'Practice the A major scale through all four steps with the A drone. Two runs per step, resting and relaxing between runs.',
      minutes: 12,
    },
    passCriteria: ['I run “A major scale, one octave — slur 2” at 60 BPM in “By ear” mode and reach 70% accuracy or better.'],
  },
]
