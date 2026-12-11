import type { Lesson } from '../types'

export const stage0LessonsEn: Lesson[] = [
  {
    id: '0.1',
    stage: 0,
    title: 'Parts of the violin and bow',
    minutes: 10,
    goals: [
      'Name the main parts of the violin and the bow correctly.',
      'Know the four strings from lowest to highest: G–D–A–E.',
      'Know which parts to keep clean and which to never touch.',
    ],
    blocks: [
      {
        type: 'p',
        text: 'Welcome! Before you put your hands on the violin, let’s get to know it the way you’d get to know a new friend. Once you know every part by name, you’ll understand straight away when I say “adjust the fine tuners” or “place the bow close to the bridge”. There’s nothing to play in this lesson – just look and touch gently.',
      },
      { type: 'heading', text: 'The violin' },
      {
        type: 'diagram',
        id: 'violin-parts',
        caption:
          'Parts of the violin: scroll, peg, neck, fingerboard, bridge, f-hole, fine tuner and chinrest. Match each name to the parts on your own instrument.',
      },
      {
        type: 'list',
        title: 'From top to bottom',
        items: [
          'Scroll: the curl at the very top of the violin, the prettiest part of the instrument.',
          'Pegs: the four wooden pegs in the pegbox, used for tuning when a string is far off pitch.',
          'Neck: the long piece of wood connecting the body to the pegbox. The fingerboard is the black strip of wood glued along the neck, where your left-hand fingers will press the strings. A violin has no frets, unlike a guitar.',
          'Bridge: the thin piece of wood that lifts the strings and passes their vibrations down into the body.',
          'F-holes: the two f-shaped openings on either side of the bridge that let the sound out.',
          'Fine tuners: the four small screws on the tailpiece, each one adjusting a single string in tiny steps.',
          'Chinrest: the pad on the left side of the tailpiece, where your jaw will rest.',
        ],
      },
      { type: 'heading', text: 'The four strings' },
      {
        type: 'p',
        text: 'The violin has four strings. From lowest to highest they are G, D, A and E. The G string is the thickest and deepest; the E string is the thinnest and highest. You’ll be hearing and naming these strings throughout the course, so learn them by heart right now.',
      },
      { type: 'heading', text: 'The bow' },
      {
        type: 'diagram',
        id: 'bow-parts',
        caption:
          'Parts of the bow: frog, screw, hair and tip. The stick is the curved piece of wood that joins them all together.',
      },
      {
        type: 'list',
        items: [
          'Frog: the black block of wood at the end you hold. This is where your right-hand fingers will go.',
          'Screw: the knob at the end of the frog, used to tighten and loosen the bow hair.',
          'Hair: the band of white hair running along the stick, the part that actually touches the string to make sound.',
          'Tip: the pointed end at the far side of the bow.',
        ],
      },
      {
        type: 'warning',
        title: 'Never touch the bow hair',
        text: 'The oil on your skin makes the hair slippery, and then it won’t produce a sound. From today, get into the habit of holding the bow by the wooden stick or the frog and never touching the hair. One touch won’t ruin it, but if it becomes a habit the bow will lose its tone quickly.',
      },
      {
        type: 'tip',
        title: 'Handle with care',
        text: 'When you pick up the violin to look at it, hold it gently by the neck or the body with both hands. It’s thin-walled and scratches easily, so there’s no need to grip it tightly.',
      },
    ],
    selfCheck: [
      { id: 'name-violin-parts', text: 'I can point to the scroll, pegs, neck, fingerboard, bridge, f-holes, fine tuners and chinrest on my own violin.' },
      { id: 'name-bow-parts', text: 'I can point to the frog, screw, hair and tip of the bow.' },
      { id: 'say-strings', text: 'I can say the four strings from lowest to highest, G–D–A–E, without looking.' },
      { id: 'no-touch-hair', text: 'I remember why I shouldn’t touch the bow hair.' },
    ],
    practice: {
      text: 'Pick up your violin and bow, point to each part and say its name out loud, then say the four strings from lowest to highest. Do two rounds, and rest if your hands get tired.',
      minutes: 5,
    },
    passCriteria: [
      'I can name the main parts of the violin and the bow.',
      'I remember the order of the four strings, G–D–A–E, from lowest to highest.',
    ],
  },
  {
    id: '0.2',
    stage: 0,
    title: 'Getting ready to practice',
    minutes: 15,
    goals: [
      'Attach the shoulder rest correctly.',
      'Tighten the bow just enough, and know how to loosen it after playing.',
      'Apply the right amount of rosin and wipe down the violin after practice.',
    ],
    quickSteps: [
      'Lay the violin face down on a soft cloth and clip the shoulder rest to the lower edges.',
      'Hold the bow by the stick, hair facing up; turn the screw a little at a time to tighten.',
      'Stop when the hair–stick gap is about a pencil’s width and the stick still curves.',
      'Place the hair on the rosin and draw it evenly from frog to tip, not just in one spot.',
      'After playing: loosen the bow screw, wipe off rosin dust, put everything in the case.',
    ],
    blocks: [
      {
        type: 'p',
        text: 'A good practice session starts with proper preparation and ends with putting the instrument away properly. These little jobs only take a few minutes, but they make practicing more comfortable and keep your violin and bow in good shape for years.',
      },
      { type: 'heading', text: 'Attaching the shoulder rest' },
      {
        type: 'p',
        text: 'The shoulder rest is a pad that attaches to the back of the violin so it sits securely on your shoulder without you having to clamp it with your neck. You’ll use it in Lesson 1.2.',
      },
      {
        type: 'steps',
        items: [
          'Lay the violin face down on a soft surface, such as a folded towel, with the back facing up.',
          'Clip the two feet of the shoulder rest onto the lower edges of the violin’s body, one near the tailpiece end and one toward the neck.',
          'Make sure the feet grip the edges firmly and don’t wobble.',
          'Turn the violin over and give it a gentle check: the rest shouldn’t shift or press against the fine tuners.',
        ],
      },
      {
        type: 'tip',
        text: 'Every type of shoulder rest attaches a little differently. If yours looks different from the description here, follow the instructions that came with it, or ask a music shop to show you the first time.',
      },
      { type: 'heading', text: 'Tightening the bow' },
      {
        type: 'p',
        text: 'When you buy a bow, the hair is loose. Before you play, turn the screw to tighten it.',
      },
      {
        type: 'steps',
        items: [
          'Hold the bow by the wooden stick with the hair facing up (don’t touch the hair).',
          'Turn the screw a little at a time so the hair slowly tightens.',
          'Stop when the gap between the hair and the stick, at the middle of the bow, is about the width of a pencil.',
          'Look at the stick: it should still curve slightly toward the hair, not be straight.',
        ],
      },
      {
        type: 'warning',
        title: 'Don’t over-tighten',
        text: 'Too much tension pulls the stick straight, so the bow loses its spring and can be damaged. If the stick no longer curves inward, loosen the hair a little.',
      },
      { type: 'heading', text: 'Applying rosin' },
      {
        type: 'p',
        text: 'Rosin gives the bow hair the grip it needs to make the string sound. A new bow needs quite a lot of strokes the first time; after that, a few light strokes at the start of each session is enough.',
      },
      {
        type: 'steps',
        items: [
          'Hold the rosin in one hand and the bow in the other.',
          'Place the hair on the rosin and draw it from the frog to the tip and back again.',
          'Cover the whole length of the hair evenly, not just one spot.',
          'With a new bow, do a few dozen strokes the first time; after that, just a few each session.',
        ],
      },
      { type: 'heading', text: 'After you play' },
      {
        type: 'steps',
        title: 'Putting away your violin',
        items: [
          'Turn the screw to loosen the bow hair. Never leave the bow tight when you’re not using it.',
          'Use a soft, dry cloth to wipe the rosin dust off the strings and the top of the violin.',
          'Put the violin and bow back in the case.',
        ],
      },
      {
        type: 'warning',
        title: 'Loosen the bow every time you finish',
        text: 'If a bow stays tightened all day, the stick is under constant strain and slowly loses its curve. Make it a habit to loosen the bow before you put it away.',
      },
    ],
    selfCheck: [
      { id: 'shoulder-rest-secure', text: 'The shoulder rest grips the violin firmly and doesn’t shift when I give it a gentle shake.' },
      { id: 'bow-gap-pencil', text: 'The gap between the hair and the stick at the middle of the bow is about the width of a pencil.' },
      { id: 'bow-stick-curved', text: 'The stick still curves slightly toward the hair and hasn’t been pulled straight.' },
      { id: 'rosin-applied', text: 'I’ve applied rosin evenly from the frog to the tip.' },
      { id: 'loosen-after', text: 'I remember to loosen the bow and wipe off the rosin dust after every practice session.' },
      { id: 'hair-untouched', text: 'I didn’t touch the bow hair at all during this session.' },
    ],
    practice: {
      text: 'Attach the shoulder rest, tighten the bow and apply rosin, then do it all in reverse: loosen the bow, wipe down the violin and put it away. Go through the whole cycle slowly, like a little ritual.',
      minutes: 10,
    },
    passCriteria: [
      'I can attach the shoulder rest and tighten the bow to the right tension without looking at the instructions.',
      'I loosen the bow and wipe down the violin every time I finish playing.',
    ],
  },
  {
    id: '0.3',
    stage: 0,
    title: 'Tuning safely',
    minutes: 20,
    goals: [
      'Tune each string in the order A, D, G, E using the Tuner.',
      'Know when to use the fine tuners and when to use the pegs.',
      'Know the safety rules for tuning, especially for the E string.',
    ],
    quickSteps: [
      'Pluck the open string (pull gently, then let go) or play the Tuner’s reference note.',
      'Watch the Tuner: if flat, tune up; if sharp, go below the note, then tune up again.',
      'Turn the fine tuner a little, pluck again and check, until the needle is centered.',
      'Use a peg only when far off: turn very gently, push it in (never on E: fine tuner only).',
      'Go in the order A, D, G, E; after the E string, check the A string again.',
    ],
    blocks: [
      {
        type: 'p',
        text: 'An out-of-tune violin trains your ear to hear the wrong things. That’s why tuning is the first skill to learn, and also the one that calls for the most care. Here’s how to do it safely, for both you and the instrument.',
      },
      {
        type: 'warning',
        title: 'Keep your face away from the violin',
        text: 'Strings, especially the very thin E string, can snap and whip up while you’re tuning. As you turn, hold the violin at chest height, point the front of it away from you and keep your face well back. Don’t lean in close to the violin while tuning.',
      },
      {
        type: 'warning',
        title: 'Always tune from below',
        text: 'Only turn a string upward in pitch: if the string is higher than the target note, lower it a little below the note first, then bring it up from underneath. This keeps the string more stable and is safer.',
      },
      { type: 'heading', text: 'Using the Tuner' },
      {
        type: 'tool',
        tool: 'tuner',
        preset: { feedback: 'look' },
        caption:
          'The Virtuosolo Tuner in Look mode. Pluck or bow an open string and the needle shows the note and how far off it is. The arrow and text tell you whether to tune up or down. The microphone sound is processed only on your own device and is never sent anywhere.',
      },
      { type: 'tip', title: 'What is a cent?', text: 'A cent measures how far a note is from the right pitch: 100 cents = a semitone (the gap between two neighboring piano keys). Under 10 cents is hard to hear.' },
      { type: 'heading', text: 'Three principles' },
      {
        type: 'list',
        items: [
          'Use the fine tuners first. Each small turn changes the pitch only slightly, so they’re very easy to control.',
          'Use the pegs only when a string is far from the target note. Turn a little at a time, and push the peg into the pegbox as you turn so it doesn’t slip out.',
          'Tune in the order A, then D, then G, then E.',
        ],
      },
      {
        type: 'steps',
        title: 'Steps for each string',
        items: [
          'Pluck the open string with your finger (pull it gently and let go), or use the Tuner’s reference-tone button to hear the target note.',
          'Check the Tuner: if the string is too low, tune up; if it’s too high, tune down below the note and then bring it up from underneath.',
          'Turn the fine tuner a little, pluck again and look again. Repeat until the needle is in the middle.',
          'Only if the string is too far off for the fine tuner to reach, use the peg: turn it very gently and push it in as you turn.',
          'Move on to the next string in the order A, D, G, E.',
        ],
      },
      {
        type: 'p',
        text: 'The A string is tuned to A4, the D string to D4, the G string to G3 and the E string to E5. If you tune A first and then D, G and E, you’ll notice that each time you change a string, the others drift slightly out of tune. That’s normal, so once you’ve finished the E string, go back and check the A string one more time.',
      },
      {
        type: 'warning',
        title: 'The E string is very thin',
        text: 'The E string is the thinnest, so it’s the most likely to snap. Use only the fine tuner on this string, turn it very slowly, and always keep your face away from the violin.',
      },
      { type: 'heading', text: 'Checking the bridge' },
      {
        type: 'p',
        text: 'As the strings come up to pitch, the bridge can get pulled toward the fingerboard. The bridge should stand upright, perpendicular to the top of the violin. Look at the violin from the side to check.',
      },
      {
        type: 'warning',
        title: 'If the bridge is leaning, don’t force it',
        text: 'If the bridge is clearly leaning, don’t try to bend it back with force – you could damage the violin. Take it to an experienced player or a music shop to have it straightened.',
      },
      {
        type: 'tip',
        title: 'Relax',
        text: 'While tuning, your shoulders and arms can tense up for fear of a string snapping. Breathe slowly, drop your shoulders and turn with tiny movements.',
      },
    ],
    selfCheck: [
      { id: 'order-adgE', text: 'I tune the strings in the order A, D, G, E.' },
      { id: 'fine-tuner-first', text: 'I use the fine tuners first and only use the pegs when a string is far off.' },
      { id: 'push-peg-in', text: 'When I turn a peg, I push it in as I turn.' },
      { id: 'bottom-up', text: 'I always tune from below, and never leave a string after turning it down.' },
      { id: 'face-away', text: 'I keep my face away from the violin when tuning, especially the E string.' },
      { id: 'bridge-upright', text: 'I looked at the violin from the side and the bridge is standing upright.' },
    ],
    practice: {
      text: 'Detune the strings slightly, then tune all four in the order A, D, G, E using the Tuner. Finish by checking the A string again. Tune like this every day before you practice.',
      minutes: 10,
    },
    passCriteria: [
      'All four strings read in tune on the Tuner after I’ve tuned them.',
      'I remember the order A, D, G, E and the safety rules.',
    ],
  },
]
