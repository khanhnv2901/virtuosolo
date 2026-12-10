import type { Block, Lesson } from '../types'

const PLAYER_TIP =
  'Listen to the model first in “Listen” mode, try a few runs in “Look” mode to see which notes tend to drift, then switch to “By ear” so your ears do the work. For vibrato exercises the scorer takes the top of your vibrato as the pitch of the note. Rest between runs, and stop completely if your hand or neck starts to hurt.'

/** Warning shared by every stage 7 lesson (SPEC §12.6). */
const SAFETY: Block = {
  type: 'warning',
  title: 'Keep it short, and stop if it hurts',
  text: 'In the first week, practice vibrato for 5 minutes at most per session, then rest. Stop at once if you feel pain or tiredness in the wrist, thumb or forearm. If your shoulder or jaw tightens, stop, relax, then slow down. Vibrato is the technique most likely to cause tension when you teach yourself, so slow and light is always better.',
}

export const stage7LessonsEn: Lesson[] = [
  {
    id: '7.1',
    stage: 7,
    title: 'What vibrato is; the motion without the violin',
    minutes: 20,
    goals: [
      'Understand that vibrato is a small, even oscillation of pitch: down a little, then back.',
      'Make the vibrato motion from the wrist and hand, without the violin yet.',
      'Let the finger pad roll to and fro, with a soft fingertip joint and a relaxed thumb.',
    ],
    blocks: [
      {
        type: 'p',
        text: 'Vibrato is a small, even oscillation in the pitch of a note that makes the tone warm and “alive” compared with a straight note. Listen closely and the pitch does not go up and down: it goes from the true pitch back a little lower and returns, again and again. Beginners usually vibrate about 4 – 6 times a second.',
      },
      {
        type: 'p',
        text: 'There are several ways to vibrate. In this stage you learn vibrato from the wrist and hand. Another kind starts from the arm, but this course does not teach the two side by side: learn one way properly first.',
      },
      SAFETY,
      { type: 'heading', text: 'The motion without the violin' },
      {
        type: 'steps',
        items: [
          'Raise your left hand as if holding the neck, thumb relaxed. The wrist is soft, not tensed.',
          'Move the hand to and fro from the wrist, like a gentle “goodbye” wave, along the direction of the neck (toward the scroll and back). Keep it slow and light.',
          'Place the tip of finger 2 on your right forearm in place of the string. Let the finger pad roll to and fro on the skin, with a soft fingertip joint. The fingertip does not slide on the skin: only the pad rolls.',
          'Keep the thumb relaxed, not squeezing. Shoulders and jaw loose too.',
          'Count slowly in your head so the rolls stay even. When you feel tired, stop and rest.',
        ],
      },
      {
        type: 'diagram',
        id: 'vibrato-motion',
        caption: 'Top: the fingertip from the side, the pad rolling toward the scroll and back. Bottom: pitch over time; the vibrato goes down from the true pitch and returns, never above it.',
      },
      {
        type: 'tool',
        tool: 'mirror',
        preset: { guide: 'side' },
        caption: 'Camera mirror, side view: check that the wrist does not bend stiffly and that the hand moves to and fro gently.',
      },
      {
        type: 'tip',
        title: 'No violin needed for this lesson',
        text: 'Get used to the motion before you pick up the violin. If your wrist tires, you are working too hard or too long: make the motion smaller and rest.',
      },
    ],
    selfCheck: [
      { id: 'what-is-vibrato', text: 'I can explain that vibrato is pitch dipping slightly and returning, never going above the note.' },
      { id: 'wrist-loose', text: 'My wrist is soft as the hand moves to and fro, not bent stiffly.' },
      { id: 'pad-rolls', text: 'The finger pad rolls to and fro on my forearm; the fingertip does not slide and its joint is soft.' },
      { id: 'thumb-loose', text: 'My thumb is relaxed, not squeezing.' },
      { id: 'no-tension', text: 'My shoulders and jaw are not tense, and my hand does not hurt.' },
      { id: 'time-limit', text: 'I remember to practice vibrato for 5 minutes at most per session in the first week.' },
    ],
    practice: {
      text: 'Do the motion without the violin, slowly: a gentle wrist wave, then let the pad of finger 2 roll on your right forearm. A few short rounds with rests between, 5 minutes in total at most.',
      minutes: 5,
    },
    passCriteria: [
      'I can roll the finger pad evenly for at least 10 seconds in a row while my wrist stays soft.',
      'My thumb is relaxed, my shoulders and jaw are not tense, and my hand does not hurt.',
    ],
  },
  {
    id: '7.2',
    stage: 7,
    title: 'The motion on the violin, without the bow',
    minutes: 20,
    goals: [
      'Bring the vibrato motion onto the violin in third position on the A string, without the bow.',
      'Use the base of the hand lightly touching the shoulder of the violin as a landmark.',
      'Roll the finger pad toward the scroll and back, without the fingertip sliding on the string.',
    ],
    blocks: [
      {
        type: 'p',
        text: 'Vibrato is hardest where there is nothing to lean on. That is why you start in third position on the A string (from Lesson 6.1): there the base of your hand lightly touches the shoulder of the violin, which gives you a landmark you can feel. This lesson has no bow, so your hand and ear do not have to handle two things at once.',
      },
      SAFETY,
      {
        type: 'steps',
        title: 'Three steps, one motion each',
        items: [
          '“Wipe the string”: rest finger 2 lightly on the A string at the E (E5), without pressing down. The whole hand slides a few centimeters to and fro, as if wiping the string, wrist soft.',
          'Press finger 2 down on E (E5). Keep the finger there and let the pad roll toward the scroll, then roll back. The fingertip does not slide on the string and its joint stays soft.',
          'Count slowly: each count is one roll away and back. Make it even before you make it faster.',
        ],
      },
      {
        type: 'tip',
        title: 'A landmark, not a support',
        text: 'The base of the hand only touches the shoulder of the violin lightly, so you know where the hand is. Do not lean or press on it. Thumb relaxed, not squeezing the neck.',
      },
      {
        type: 'tool',
        tool: 'mirror',
        preset: { guide: 'side' },
        caption: 'Camera mirror, side view: check that the wrist is not bent, the thumb is not squeezing the neck and the shoulder is not raised.',
      },
      {
        type: 'warning',
        title: 'Carry on only if it does not hurt',
        text: 'If finger 2 gets stuck, or you feel you must squeeze the neck to vibrate, stop. That is a sign you are tensing: make the motion smaller, slow down, then try again.',
      },
    ],
    selfCheck: [
      { id: 'landmark', text: 'The base of my hand lightly touches the shoulder of the violin in third position as a landmark; I do not lean on it.' },
      { id: 'wipe', text: 'I can “wipe the string”: finger 2 resting lightly, the whole hand moving a few centimeters to and fro.' },
      { id: 'pad-roll', text: 'Pressing E (E5), the pad rolls toward the scroll and back and the fingertip does not slide.' },
      { id: 'count', text: 'I can count slowly, one roll per count, evenly.' },
      { id: 'thumb-loose', text: 'My thumb is not squeezing the neck; my shoulders and jaw are not tense.' },
      { id: 'time-limit', text: 'I practice 5 minutes at most per session and stop when I am tired or in pain.' },
    ],
    practice: {
      text: 'In third position on the A string, with no bow: “wipe the string”, then press finger 2 on E and roll the pad to a slow count. Rest between rounds, 5 minutes in total at most.',
      minutes: 5,
    },
    passCriteria: [
      'I can do all three steps (wipe the string, roll the pad on E, count slowly) without the fingertip sliding on the string.',
      'My thumb is relaxed, my shoulders and jaw are not tense, and my hand does not hurt.',
    ],
  },
  {
    id: '7.3',
    stage: 7,
    title: 'An even pulse with the metronome',
    minutes: 25,
    goals: [
      'Bow a whole note on E5 and vibrate with the click: 2, then 3, then 4 pulses per beat.',
      'Use the Vibrato Meter in “With the beat” mode to see whether your vibrato is even.',
      'Check the top of your vibrato against the open E string.',
    ],
    blocks: [
      {
        type: 'p',
        text: 'Now you bow. The practice note is E5 (finger 2, A string, third position), a whole note held for a full bar. It matches the open E string, so you have a reference: the top of each pulse should return to the pitch of the open E, because vibrato goes down from the true pitch.',
      },
      SAFETY,
      {
        type: 'steps',
        title: 'From slow to even',
        items: [
          'Set the metronome to 60 BPM. Vibrate 2 pulses on each click (two rolls per beat). Keep the pulses even.',
          'When that is even, go to 3 pulses per beat, then 4 pulses per beat, still at 60 BPM.',
          'When 4 pulses per beat is even at 60 BPM, raise the tempo to 72, then 80 BPM.',
          'Now and then play the open E, then E with finger 2, and check: does the top of the vibrato return to the open E?',
        ],
      },
      {
        type: 'tool',
        tool: 'vibrato',
        preset: { bpm: 60, pulses: 2 },
        caption: 'The Vibrato Meter in “With the beat” mode: set the BPM and the pulses per beat, start the click, then bow E5. It shows “On the beat” when the measured speed is within 0.4 Hz of the target.',
      },
      {
        type: 'exercise',
        exerciseId: 'vib-pulse-e5',
        caption: 'E5 (finger 2, A string, third position), whole notes repeated for 8 bars, 60 BPM (adjustable from 40 to 80). The score marks “vib.” above the long notes.',
      },
      {
        type: 'tip',
        title: 'If the meter does not see vibrato',
        text: 'The meter says “No vibrato seen yet” when the oscillation is too small (under about 10 cents) or too slow or too fast to be a vibrato pulse. If the pulses speed up and slow down, it still shows a reading and marks it “Uneven”. Try letting the pad roll a little wider, without tensing. A good width is about 15 – 40 cents.',
      },
      { type: 'tip', title: 'About the player', text: PLAYER_TIP },
    ],
    selfCheck: [
      { id: 'pulses-2-3-4', text: 'I can vibrate 2, then 3, then 4 pulses per beat with the metronome at 60 BPM.' },
      { id: 'even', text: 'My pulses are even, not speeding up and slowing down.' },
      { id: 'width', text: 'The measured width is about 15 – 40 cents (not too narrow, not too wide).' },
      { id: 'top-on-open-e', text: 'The top of my vibrato returns to the pitch of the open E string, never above it.' },
      { id: 'no-tension', text: 'My thumb is relaxed, my shoulders and jaw are not tense, and my hand does not hurt.' },
      { id: 'time-limit', text: 'I practice 5 minutes at most per session and rest between rounds.' },
    ],
    practice: {
      text: 'At 60 BPM, vibrate 2, 3 then 4 pulses per beat on E5 with the Vibrato Meter in “With the beat” mode. Only try 72 BPM once 4 pulses are even. No more than 5 minutes per round, with rests between rounds.',
      minutes: 5,
    },
    passCriteria: [
      'On the Vibrato Meter, 4 pulses per beat at 60 BPM shows “On the beat” and “Even” for 4 beats in a row, with a measured width of 15 – 40 cents.',
      'My left hand stays relaxed, with no pain and no squeezing of the neck.',
    ],
  },
  {
    id: '7.4',
    stage: 7,
    title: 'Continuous vibrato; other fingers and first position',
    minutes: 25,
    goals: [
      'Drop the counting and let the vibrato run continuously, about 4.5 – 6 times a second.',
      'Vibrate with finger 1, 2, 3 in turn (then 4, narrower) in third position on the A and D strings.',
      'Take vibrato back to first position, where the hand has no violin shoulder as a landmark.',
    ],
    blocks: [
      {
        type: 'p',
        text: 'Here you drop the metronome and let the pulse run on continuously and evenly, about 4.5 – 6 times a second. Then you try other fingers, and finally first position, where the hand no longer has the shoulder of the violin as a landmark, so it is harder.',
      },
      SAFETY,
      {
        type: 'steps',
        title: 'Order of practice',
        items: [
          'In third position on the A string: vibrate finger 1 (D), 2 (E), 3 (F♯) in turn, then finger 4 (G). A narrower vibrato on finger 4 is normal.',
          'Also in third position on the D string: finger 1 (G), 2 (A), 3 (B).',
          'Back to first position on the A string: finger 1 (B), 2 (C♯), 3 (D). The hand does not lean on the violin shoulder, so the wrist must be even softer.',
          'On each note: bow a whole note, start straight, then vibrate. Starting without vibrato and adding it a moment later is normal at first.',
        ],
      },
      {
        type: 'tool',
        tool: 'vibrato',
        caption: 'The Vibrato Meter in free mode: bow a long note, vibrate, and watch the speed, width and evenness. Aim for 4.5 – 6 Hz.',
      },
      {
        type: 'exercise',
        exerciseId: 'vib-long-a-pos3',
        caption: 'A string in third position: D – E – F♯ – G and back down, whole notes, fingers 1 – 4, vibrato on each note. A narrower vibrato on finger 4 is normal.',
      },
      {
        type: 'exercise',
        exerciseId: 'vib-long-d-pos3',
        caption: 'D string in third position: G – A – B and back down, whole notes, fingers 1 – 3, vibrato on each note.',
      },
      {
        type: 'exercise',
        exerciseId: 'vib-long-a-pos1',
        caption: 'A string in first position: B – C♯ – D and back down, whole notes, fingers 1 – 3. First position is harder because the hand does not lean on the violin shoulder.',
      },
      { type: 'tip', title: 'About the player', text: PLAYER_TIP },
    ],
    selfCheck: [
      { id: 'continuous', text: 'I vibrate continuously and evenly without counting, about 4.5 – 6 times a second.' },
      { id: 'fingers-123', text: 'I can vibrate with fingers 1, 2 and 3 in third position on the A and D strings.' },
      { id: 'finger-4', text: 'On finger 4 I vibrate more narrowly and without tensing.' },
      { id: 'position-1', text: 'I can vibrate in first position on the A string, even with no violin shoulder as a landmark.' },
      { id: 'top-pitch', text: 'The top of the vibrato stays at the true pitch; it goes down and back, never above.' },
      { id: 'no-tension', text: 'My thumb is relaxed, my shoulders and jaw are not tense, and my hand does not hurt; I practice 5 minutes at most per session.' },
    ],
    practice: {
      text: 'Each round pick one exercise (A string third position, D string third position, or A string first position) and bow slowly, vibrating on each note, watching the Vibrato Meter. No more than 5 minutes per round, with rests between rounds.',
      minutes: 5,
    },
    passCriteria: [
      'I run “Vibrato on the A string in third position: D – E – F♯ – G” at 50 BPM in “By ear” mode with at least 65% accuracy.',
      'I run “Vibrato on the A string in first position: B – C♯ – D” at 50 BPM in “By ear” mode with at least 60% accuracy.',
      'The Vibrato Meter shows about 4.5 – 6 Hz, and my hand does not hurt.',
    ],
  },
  {
    id: '7.5',
    stage: 7,
    title: 'Vibrato in a melody',
    minutes: 25,
    goals: [
      'Vibrate on the long notes at the end of each phrase of “Ode an die Freude” in third position, and keep the short notes straight.',
      'Listen back to your self-recording to judge whether the vibrato is even.',
    ],
    blocks: [
      {
        type: 'p',
        text: 'You already know this melody in third position (Lesson 6.4). Now add vibrato, but only on the long notes at the end of each phrase. Short notes stay straight: vibrato needs time to settle, and not every note needs it.',
      },
      SAFETY,
      {
        type: 'steps',
        title: 'How to practice',
        items: [
          'First play the third-position version without vibrato at 60 BPM, so the notes and fingers are secure.',
          'Find the long notes at the end of each phrase (the score marks “vib.” above them). Vibrate only on those.',
          'Start the note straight, then ease into a light vibrato; the top of the vibrato stays at the true pitch. When the long note ends, go back to straight notes.',
          'Record one run with the Mirror tool and watch it back: is the vibrato even, is the wrist soft, is the shoulder raised?',
        ],
      },
      {
        type: 'tool',
        tool: 'mirror',
        preset: { guide: 'side' },
        caption: 'Camera mirror, side view: record one run and watch it back to judge the vibrato, the wrist and the shoulder.',
      },
      {
        type: 'tip',
        title: 'The scorer understands vibrato',
        text: 'In exercises with the vibrato flag the scorer takes the top of the vibrato as the pitch of the note (because vibrato goes down from the true pitch), so a correct vibrato is not counted as flat. Notes without vibrato are scored as usual.',
      },
      {
        type: 'exercise',
        exerciseId: 'song-ode-g-pos3-vib',
        caption: 'Ode an die Freude (Beethoven, 1824), main theme in G major, third position, the same notes as Lesson 6.4. Vibrate on the long notes at the end of each phrase; 60 BPM, down to 40 BPM if needed.',
      },
      { type: 'tip', title: 'About the player', text: PLAYER_TIP },
    ],
    selfCheck: [
      { id: 'long-notes-only', text: 'I vibrate on the long notes at the end of phrases and keep the short notes straight.' },
      { id: 'top-pitch', text: 'The vibrating notes are still in tune: the top of the vibrato is at the note, never above it.' },
      { id: 'even-vibrato', text: 'When I listen back to my self-recording, the vibrato on the long notes is even.' },
      { id: 'whole-tune', text: 'I play the whole melody in third position without slipping back to first position.' },
      { id: 'no-tension', text: 'My hand, shoulders and jaw stay relaxed through the piece, with no pain.' },
      { id: 'time-limit', text: 'I practice the vibrato for no more than 5 minutes per session.' },
    ],
    practice: {
      text: 'Play phrase by phrase: straight notes first, then add vibrato on the long note at the end of the phrase. Spend no more than 5 minutes per round on the vibrato, with rests between rounds. Finally run the whole piece at 60 BPM in By ear mode.',
      minutes: 8,
    },
    passCriteria: [
      'I run “Ode to Joy (Ode an die Freude) — main theme (G major, third position, with vibrato)” at 60 BPM in “By ear” mode with at least 65% accuracy.',
      'I judge my vibrato on the long notes to be even, and my hand does not hurt.',
    ],
  },
]
