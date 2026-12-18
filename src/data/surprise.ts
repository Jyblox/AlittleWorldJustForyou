import { getRuntimeAdventureContent } from '@/lib/adventure/runtime-content'

/**
 * Every word and image in the Final Surprise room is editable here.
 * Unlock rules live separately in src/config/unlock.ts.
 */

const defaultSurpriseContent = {
  locked: {
    eyebrow: 'a door still closed',
    title: 'Something sweet is waiting.',
    message:
      'Not yet, my love. Every flower, letter, memory, quest and little game is a key. When they are all gathered, this door will open by itself.',
    signature: 'patience looks lovely on you',
    checklistTitle: 'What opens the door',
  },
  cinematic: {
    eyebrow: 'the final door is opening',
    lines: [
      'Every little path led here.',
      'Every heart knew the way.',
      'This one is only for you.',
    ],
    button: 'Step inside',
  },
  unlocked: {
    eyebrow: 'the final surprise',
    title: 'You made it to the very end.',
    message:
      'If you found your way here, then you have walked through nearly every corner of our little world. Thank you for being here — for every version of us, in every quiet, imagined life after this one.',
    dedication: {
      eyebrow: 'a valentine, just for you',
      lines: [
        'To you — my favourite person, my softest place to land, and the thought that makes ordinary days feel golden.',
        'If I could put every small moment with you into one little world, it would look exactly like this: warm light, familiar paths, and you arriving at the end of every one of them.',
      ],
      signature: 'Yours, in this life and every little one after it.',
    },
  },
  photo: {
    /** Set to e.g. '/surprise/photo.jpg' after adding your own photograph. */
    src: null as string | null,
    caption: 'Our favourite photograph',
    placeholder:
      'This little frame is waiting for the photograph we love most. Add it to public/surprise/ and set photo.src above.',
  },
  letter: {
    button: 'Read the final letter',
    title: 'The last letter',
    paragraphs: [
      'My dearest you,',
      'If you are reading this, then you found all the small things I hid along the way. I hope they felt like little hellos from me.',
      'I do not need a grand ending for us. I want the quiet ones: the shared glances, the unfinished conversations, the walk home that somehow goes too quickly.',
      'Thank you for being my favourite story. Whatever comes next, I hope it has you in it — because every version of my world is brighter when you are there.',
    ],
    signature: 'Always yours, more than words can hold.',
  },
  ending: {
    eyebrow: 'and so, our little world',
    title: 'The end is just another beginning.',
    lines: [
      'Thank you for wandering with me.',
      'Thank you for every heart, every memory and every quiet moment.',
      'I would choose this little world again. Every single time.',
    ],
    keepsake: 'For all the days still waiting for us.',
    button: 'Back to the world we made',
  },
}


const runtimeSurprise = getRuntimeAdventureContent()?.finalSurprise

/** Creator preview uses the active adventure's protected surprise snapshot. */
export const surpriseContent = runtimeSurprise
  ? {
      ...defaultSurpriseContent,
      unlocked: {
        ...defaultSurpriseContent.unlocked,
        eyebrow: runtimeSurprise.eyebrow,
        title: runtimeSurprise.title,
        message: runtimeSurprise.message,
        dedication: {
          ...defaultSurpriseContent.unlocked.dedication,
          lines: runtimeSurprise.dedicationLines,
          signature: runtimeSurprise.signature,
        },
      },
      photo: {
        ...defaultSurpriseContent.photo,
        src: runtimeSurprise.photoSrc ?? null,
        caption: runtimeSurprise.photoCaption,
      },
      letter: {
        ...defaultSurpriseContent.letter,
        title: runtimeSurprise.letterTitle,
        paragraphs: runtimeSurprise.letterParagraphs,
        signature: runtimeSurprise.letterSignature,
      },
      ending: {
        ...defaultSurpriseContent.ending,
        title: runtimeSurprise.endingTitle,
        lines: runtimeSurprise.endingLines,
        keepsake: runtimeSurprise.keepsake,
      },
    }
  : defaultSurpriseContent
