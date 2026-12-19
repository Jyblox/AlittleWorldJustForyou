import { flowers } from '@/data/flowers'
import { defaultLetters as baseLetters } from '@/data/letters'
import { defaultMemories as baseMemories } from '@/data/memories'
import { surpriseContent } from '@/data/surprise'
import type { AdventureContent } from './types'

function now() {
  return Date.now()
}

export function createDefaultAdventure(): AdventureContent {
  const ts = now()
  return {
    meta: {
      id: 'default-adventure',
      title: 'A Little World Made for You',
      welcomeMessage:
        'A little world is waiting, with flowers, memories, tiny games, and a surprise at the end.',
      status: 'draft',
      createdAt: ts,
      updatedAt: ts,
    },
    people: {
      creatorName: 'Someone who loves you',
      recipientName: 'My Love',
    },
    photos: baseMemories.map((memory) => ({
      id: `photo-${memory.id}`,
      title: memory.title,
      caption: memory.caption,
      src: memory.image ?? '',
      isDefault: true,
    })),
    letters: baseLetters.map((letter) => ({
      id: letter.id,
      title: letter.title,
      shortTitle: letter.shortTitle,
      preview: letter.paragraphs[0] ?? '',
      body: [...letter.paragraphs],
      closing: letter.closing,
      signature: letter.signature,
      isDefault: true,
    })),
    memories: baseMemories.map((memory) => ({
      id: memory.id,
      title: memory.title,
      date: memory.date,
      caption: memory.caption,
      story: memory.story,
      image: memory.image,
      imageAlt: memory.imageAlt,
      isDefault: true,
    })),
    quests: [
      { id: 'garden-hearts', title: 'Find the hidden hearts', description: 'Find five hearts hidden around the enchanted garden.', reward: 'A path to the Memory Forest opens', bindsTo: 'garden-hearts', isDefault: true },
      { id: 'forest-memories', title: 'Gather the lost memories', description: 'Find four memory keepsakes among the twilight trees.', reward: 'Lanterns light the road to town', bindsTo: 'forest-memories', isDefault: true },
      { id: 'town-trivia', title: 'Answer the town quiz', description: 'Answer the little questions about us.', reward: 'The road to Dreamy Lake opens', bindsTo: 'town-trivia', isDefault: true },
      { id: 'lake-hearts', title: 'Find the lakeside hearts', description: 'Find five hearts shimmering around the dreamy lake.', reward: 'A hidden doorway appears', bindsTo: 'lake-hearts', isDefault: true },
      { id: 'secret-finale', title: 'Uncover what was kept for you', description: 'Find the final secrets waiting in the hideaway.', reward: 'The final door is ready when you are', bindsTo: 'secret-finale', isDefault: true },
    ],
    finalSurprise: {
      eyebrow: surpriseContent.unlocked.eyebrow,
      title: surpriseContent.unlocked.title,
      message: surpriseContent.unlocked.message,
      dedicationLines: [...surpriseContent.unlocked.dedication.lines],
      signature: surpriseContent.unlocked.dedication.signature,
      photoSrc: surpriseContent.photo.src ?? undefined,
      photoCaption: surpriseContent.photo.caption,
      letterTitle: surpriseContent.letter.title,
      letterParagraphs: [...surpriseContent.letter.paragraphs],
      letterSignature: surpriseContent.letter.signature,
      endingTitle: surpriseContent.ending.title,
      endingLines: [...surpriseContent.ending.lines],
      keepsake: surpriseContent.ending.keepsake,
    },
    gardenMessages: flowers.map((flower) => ({ flowerId: flower.id, message: flower.message })),
  }
}

export function cloneAdventure(content: AdventureContent): AdventureContent {
  return JSON.parse(JSON.stringify(content)) as AdventureContent
}
