import type { Lesson } from '../types'

const PLAYER_TIP =
  'Listen to the model first in “Listen” mode, try a few runs in “Look” mode to see which notes tend to drift, then switch to “By ear” so your ears do the work. Rest between runs, and stop completely if your hand or neck starts to hurt.'

export const stage6LessonsEn: Lesson[] = [
  {
    id: '6.1',
    stage: 6,
    title: 'What a position is; finding third position',
    minutes: 25,
    goals: [
      'Understand that a “position” is where the whole hand frame sits on the fingerboard, and how third position differs from first.',
      'Set your hand in third position on the A string: finger 1 on D (D5), then E (E5), F♯ (F♯5), G (G5).',
      'Keep the whole hand, thumb and wrist moving together as one block, without squeezing the neck.',
      'Check pitch by ear against the open strings (open E, open D).',
    ],
    blocks: [
      {
        type: 'p',
        text: 'So far your left hand has always lived in first position: finger 1 sits near the top of the neck, and the A string gives A – B – C♯ – D – E. A “position” is where the whole hand frame sits on the fingerboard. When the whole hand slides toward the body of the violin, the notes change with it, and you reach higher notes on the same string. Third position is the first one you learn after first position.',
      },
      {
        type: 'p',
        text: 'In third position, finger 1 sits exactly where finger 3 used to sit in first position. On the A string, finger 3 in first position is D (D5), so finger 1 in third position is also D. The new hand frame has a “3-and-4-together” pattern: fingers 1 – 2 are a whole step apart, fingers 2 – 3 are a whole step apart, and fingers 3 and 4 sit close together (a half step). Remember it as a new pattern; do not apply the familiar “2 and 3 together” pattern.',
      },
      {
        type: 'list',
        title: 'The notes in third position (fingers 1 – 2 – 3 – 4)',
        items: [
          'A string: D – E – F♯ – G (D5 – E5 – F♯5 – G5).',
          'D string: G – A – B – C (G4 – A4 – B4 – C5).',
          'G string: C – D – E – F (C4 – D4 – E4 – F4). There is no exercise for this string yet; you can listen to it on the fingerboard map.',
        ],
      },
      { type: 'heading', text: 'The whole hand travels together' },
      {
        type: 'steps',
        items: [
          'Play D (D5) with finger 3 in first position and listen closely to its pitch. That is the note you will find again.',
          'Relax your hand and let your arm carry the whole hand toward the body of the violin. The thumb goes along with the hand rather than staying behind, and the wrist stays straight, not bent.',
          'Place finger 1 on the D you just heard and check by ear: if the D is right, the open D string will vibrate along with it and the tone rings out (as in Lesson 3.2).',
          'Keep finger 1 down and place finger 2 a whole step above it: that is E (E5). This note must match the open E string. Play the E with finger 2, then the open E, and compare the two sounds.',
          'Add finger 3 (F♯) and finger 4 (G); fingers 3 and 4 sit close together.',
        ],
      },
      {
        type: 'tip',
        title: 'A landmark for your hand',
        text: 'In third position, the heel of your palm may lightly touch the shoulder of the violin (where the neck meets the body). Treat that as a landmark that says “I have arrived in third position”, not as a place to lean on or to hold the violin up. If you notice yourself pressing your hand into it, let go.',
      },
      {
        type: 'warning',
        title: 'Do not squeeze the neck to stay in place',
        text: 'When the hand goes higher, many people clamp the thumb against the neck to feel safe. Keep your thumb loose, as in Lesson 1.4: it only travels along and never pinches. Do not hunch your shoulder or clamp the violin with your neck. If your hand tires or hurts, stop and rest.',
      },
      {
        type: 'tool',
        tool: 'fingerboard',
        preset: { position: 3 },
        caption: 'The fingerboard map in third position: tap each spot to listen and compare it with what your ears expect.',
      },
      {
        type: 'exercise',
        exerciseId: 'pos3-a-string',
        caption: 'A string in third position: D – E – F♯ – G up and down, half notes, 50 BPM. E (finger 2) matches the open E string; D (finger 1) rings with the open D string.',
      },
      {
        type: 'exercise',
        exerciseId: 'pos3-d-string',
        caption: 'D string in third position: G – A – B – C up and down, half notes, 50 BPM. A (finger 2) matches the open A string; G (finger 1) rings with the open G string.',
      },
      { type: 'tip', title: 'About the player', text: PLAYER_TIP },
    ],
    selfCheck: [
      { id: 'position-defined', text: 'I can explain what a “position” is and how third position differs from first.' },
      { id: 'finger1-on-d', text: 'I can place finger 1 in third position on the A string exactly on D (D5), checked by the open D string vibrating.' },
      { id: 'e-matches-open', text: 'E (finger 2) in third position matches the open E string when I play the two sounds one after the other.' },
      { id: 'pattern-34', text: 'I know that in third position fingers 3 and 4 sit close together, while fingers 1 – 2 and 2 – 3 are a whole step apart.' },
      { id: 'hand-as-block', text: 'My whole hand, thumb and wrist travel together; my thumb is not left behind.' },
      { id: 'no-squeeze', text: 'My thumb is loose, my shoulder and neck are relaxed, and my hand does not hurt.' },
    ],
    practice: {
      text: 'Each round: play D with finger 3 in first position, carry your whole hand to third position and find that same note again with finger 1; check it against the open D string, then find E and compare it with the open E string. Then run the two third-position exercises at 50 BPM. Rest between rounds.',
      minutes: 12,
    },
    passCriteria: [
      'I run “A string in third position: D – E – F♯ – G” at 50 BPM in “By ear” mode with at least 70% accuracy.',
      'I run “D string in third position: G – A – B – C” at 50 BPM in “By ear” mode with at least 70% accuracy.',
      'My left hand stays relaxed throughout, with no pain and no squeezing of the neck.',
    ],
  },
  {
    id: '6.2',
    stage: 6,
    title: 'Shifting on one finger',
    minutes: 25,
    goals: [
      'Shift using the whole arm, not by stretching a finger.',
      'Shift on finger 1 (B ↔ D) and on finger 2 (C♯ ↔ E) on the A string.',
      'Hear the slide when practicing slowly, then make it lighter and quicker.',
    ],
    blocks: [
      {
        type: 'p',
        text: 'In Lesson 6.1 you placed your hand straight into third position. Now you learn to travel from first position to third and back in one connected motion. The easiest way is to shift on one finger: the same finger plays the old note and then slides to the new one, so both your ear and your hand know where they are headed.',
      },
      {
        type: 'steps',
        title: 'One shift',
        items: [
          'Release the pressure. The finger stays on the string but as lightly as if you were just resting it, not pressing.',
          'Your arm carries the whole hand: thumb and wrist travel with it. The finger does not stretch out by itself, and the hand is not left behind.',
          'The finger slides along the string to the new note. In the beginning you will hear a small slide; that is normal and even useful, because your ear can follow the path.',
          'On arrival, press down again with just enough force. Do not wait until you arrive to “look for” the note: your ear already knows it before your hand gets there.',
        ],
      },
      {
        type: 'list',
        title: 'Two shifting exercises (A string)',
        items: [
          'On finger 1: B (B4, first position) ↔ D (D5, third position). The D rings with the open D string.',
          'On finger 2: C♯ (C♯5, first position) ↔ E (E5, third position). The E must match the open E string: play E with finger 2, then the open E string, one after the other, and compare the two sounds.',
        ],
      },
      {
        type: 'warning',
        title: 'Slow and accurate first, fast later',
        text: 'Shift slowly and in tune, and only then speed up. Do not “launch” the whole hand upward and then hunt for the note. If the arriving note is off, slow down and listen to the slide again. Do not hunch your shoulder or squeeze the neck while sliding. If your arm or neck tires, stop and rest.',
      },
      {
        type: 'tool',
        tool: 'fingerboard',
        preset: { position: 3 },
        caption: 'Look again at fingers 1 and 2 in third position on the A string: D and E. Switch to Position 1 to compare with B and C♯.',
      },
      {
        type: 'exercise',
        exerciseId: 'shift-1-a',
        caption: 'Shifting on finger 1 (A string): B ↔ D, whole notes then half notes, 50 BPM. The score shows “III” at the first note in third position, “I” when you return, and a line connecting the notes at each shift.',
      },
      {
        type: 'exercise',
        exerciseId: 'shift-2-a',
        caption: 'Shifting on finger 2 (A string): C♯ ↔ E, whole notes then half notes, 50 BPM. The E must match the open E string.',
      },
      { type: 'tip', title: 'About the player', text: PLAYER_TIP },
    ],
    selfCheck: [
      { id: 'release-pressure', text: 'I release the pressure before sliding, and the finger stays on the string.' },
      { id: 'arm-leads', text: 'My arm carries the hand; the thumb and wrist travel along and are not left behind.' },
      { id: 'hear-slide', text: 'When practicing slowly I can hear the slide, and it gets lighter as I get used to it.' },
      { id: 'd-resonates', text: 'D (finger 1, third position) rings with the open D string.' },
      { id: 'e-matches-open', text: 'E (finger 2, third position) matches the open E string.' },
      { id: 'no-tension', text: 'I do not hunch my shoulder or squeeze the neck while sliding.' },
    ],
    practice: {
      text: 'Practice each shift on finger 1 slowly, with the open D string beside it to compare pitch; then do the same with finger 2 and the open E string. Speed up only when the arriving note is right every time. Then run the two exercises at 50 BPM in By ear mode.',
      minutes: 12,
    },
    passCriteria: [
      'I run “Shifting on finger 1 (A string): B ↔ D” at 50 BPM in “By ear” mode with at least 65% accuracy.',
      'I run “Shifting on finger 2 (A string): C♯ ↔ E” at 50 BPM in “By ear” mode with at least 65% accuracy.',
      'I can hear that D and E in third position match the open D string and the open E string.',
    ],
  },
  {
    id: '6.3',
    stage: 6,
    title: 'G major scale in third position',
    minutes: 20,
    goals: [
      'Play the G major scale in one octave entirely in third position, on two strings (D and A).',
      'Keep the same “3-and-4-together” hand frame when crossing strings, without shifting.',
    ],
    blocks: [
      {
        type: 'p',
        text: 'In Lesson 4.2 you played G major using several open strings. This time the whole scale lives in one single hand frame in third position, with no open strings: G – A – B – C on the D string (fingers 1 – 2 – 3 – 4), then D – E – F♯ – G on the A string (fingers 1 – 2 – 3 – 4). The same “3-and-4-together” pattern repeats on both strings.',
      },
      {
        type: 'list',
        title: 'G major in third position',
        items: [
          'D string: G4 (1) – A4 (2) – B4 (3) – C5 (4). B – C is a half step, with fingers 3 and 4 close together.',
          'A string: D5 (1) – E5 (2) – F♯5 (3) – G5 (4). F♯ – G is a half step, with fingers 3 and 4 close together.',
          'Come down with exactly the same fingers in reverse order.',
        ],
      },
      {
        type: 'steps',
        title: 'Crossing strings without shifting',
        items: [
          'Keep your hand, thumb and wrist where they are; only your right elbow changes string level.',
          'From C (finger 4, D string) to D (finger 1, A string): get finger 1 ready above the A string before the bow crosses.',
          'Finger 1 rings with the open string of the same name: G4 with the open G, D5 with the open D. Use them as anchors for your ear.',
          'Listen for whether the two half steps (B – C and F♯ – G) are equally close on both strings.',
        ],
      },
      {
        type: 'tip',
        title: 'The same scale, two feelings',
        text: 'Once you are comfortable, replay the G major scale from Lesson 4.2 and then this one. Same key, same note names, but your hand is in a completely different place, and the tone color on each string is different too.',
      },
      {
        type: 'exercise',
        exerciseId: 'scale-g-major-pos3',
        caption: 'G major scale in one octave entirely in third position: up and down, 60 BPM.',
      },
      { type: 'tip', title: 'About the player', text: PLAYER_TIP },
    ],
    selfCheck: [
      { id: 'one-frame', text: 'I play the whole scale in one “3-and-4-together” hand frame, with no shift in the middle.' },
      { id: 'cross-strings', text: 'I cross from the D string to the A string without my left hand leaving the position.' },
      { id: 'half-steps', text: 'I can hear both half steps: B – C and F♯ – G.' },
      { id: 'resonance', text: 'D (finger 1, A string) rings with the open D string, and G (finger 1, D string) rings with the open G string.' },
      { id: 'relaxed', text: 'My left hand is relaxed and does not hurt.' },
    ],
    practice: {
      text: 'Play each string on its own: G – A – B – C, then D – E – F♯ – G, checking against the open strings. Then join the two strings into the scale, at 50 – 60 BPM, in By ear mode.',
      minutes: 10,
    },
    passCriteria: [
      'I run “G major scale in third position, one octave” at 60 BPM in “By ear” mode with at least 70% accuracy.',
      'My left hand stays relaxed throughout, with no pain and no squeezing of the neck.',
    ],
  },
  {
    id: '6.4',
    stage: 6,
    title: 'A melody in third position',
    minutes: 20,
    goals: [
      'Play the “Ode an die Freude” theme all the way through in third position.',
      'Compare the feeling with the first-position version you learned in Lesson 4.5.',
    ],
    blocks: [
      {
        type: 'p',
        text: 'You already know this melody from Lesson 4.5, played in first position. Now the very same notes (same pitches, same lengths) are played in third position: most of them sit on the D string, and the high D sits on the A string. Only the low D (D4) is the open D string, while your hand stays in third position.',
      },
      {
        type: 'list',
        title: 'The notes and fingers in third position',
        items: [
          'G (G4): D string, finger 1. A (A4): D string, finger 2.',
          'B (B4): D string, finger 3. C (C5): D string, finger 4.',
          'D (D5): A string, finger 1.',
          'Low D (D4): the open D string. Your hand stays in third position, waiting to return to B.',
        ],
      },
      {
        type: 'steps',
        title: 'How to practice',
        items: [
          'Work one phrase at a time, slowly. Sing or imagine the melody before you play: the ear leads the hand.',
          'B – C uses fingers 3 and 4 close together; do not switch to another finger to make it “easier”.',
          'Keep your hand still in third position. If you feel it drift, stop and place finger 1 on G again.',
          'When it is secure, play the whole tune at 60 BPM.',
        ],
      },
      {
        type: 'tip',
        title: 'Same note, different sound',
        text: 'A note like B (B4) sits on the A string in first position but on the D string in third position. The D string gives a thicker, warmer tone. Hearing that difference is part of mastering positions.',
      },
      {
        type: 'exercise',
        exerciseId: 'song-ode-g-pos3',
        caption: 'Ode an die Freude (Beethoven, 1824), the theme in G major, fingered in third position. 60 BPM; slow down to 40 BPM if needed.',
      },
      { type: 'tip', title: 'About the player', text: PLAYER_TIP },
    ],
    selfCheck: [
      { id: 'whole-tune', text: 'I play the whole melody in third position without slipping back to first.' },
      { id: 'fingering', text: 'I use the right fingers: G – A – B – C are fingers 1 – 2 – 3 – 4 on the D string, and the high D is finger 1 on the A string.' },
      { id: 'open-d', text: 'On the low D (open D string) my hand stays in third position, ready for the next note.' },
      { id: 'compare', text: 'I can name one difference between the third-position version and the first-position version from Lesson 4.5 (hand feel or tone color).' },
      { id: 'relaxed', text: 'My hand and shoulder stay relaxed throughout, with no pain.' },
    ],
    practice: {
      text: 'Practice two bars at a time, slowly, then join them. Compare with the first-position version from Lesson 4.5: play one phrase in each position and notice how your hand and the tone color differ. Finally run the whole tune at 60 BPM in By ear mode.',
      minutes: 10,
    },
    passCriteria: [
      'I run “Ode to Joy (Ode an die Freude) — main theme (G major, third position)” at 60 BPM in By ear mode with at least 70% accuracy.',
      'I can play the whole tune without tensing my hand or shoulder.',
    ],
  },
]
