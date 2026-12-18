import { SURPRISE_UNLOCK } from '@/config/unlock'
import { flowers } from '@/data/flowers'
import { gameIds } from '@/data/games'
import { letters } from '@/data/letters'
import { memories } from '@/data/memories'
import { DESTINATION_IDS } from '@/lib/routes'
import type { AdventureState } from './types'

function uniqueCount(items: string[]): number {
  return new Set(items.filter((item) => typeof item === 'string' && item.trim().length > 0)).size
}

export interface ProgressPart {
  done: number
  total: number
}

export interface ProgressSummary {
  flowers: ProgressPart
  letters: ProgressPart
  memories: ProgressPart
  games: ProgressPart
  places: ProgressPart
  surpriseUnlocked: boolean
  completed: number
  total: number
  percent: number
}

export interface SurpriseRequirement {
  id: string
  label: string
  detail: string
  met: boolean
}

function part(done: number, total: number): ProgressPart {
  return { done: Math.min(done, total), total }
}

/** Aggregates every collectible into one honest adventure percentage. */
export function getProgressSummary(state: AdventureState): ProgressSummary {
  const { progress } = state

  const parts = [
    part(uniqueCount(progress.flowers), flowers.length),
    part(uniqueCount(progress.letters), letters.length),
    part(uniqueCount(progress.memories), memories.length),
    part(uniqueCount(progress.games), gameIds.length),
    part(uniqueCount(progress.visited), DESTINATION_IDS.length),
    part(progress.surpriseUnlocked ? 1 : 0, 1),
  ]

  const completed = parts.reduce((sum, item) => sum + item.done, 0)
  const total = parts.reduce((sum, item) => sum + item.total, 0)

  return {
    flowers: parts[0],
    letters: parts[1],
    memories: parts[2],
    games: parts[3],
    places: parts[4],
    surpriseUnlocked: progress.surpriseUnlocked,
    completed,
    total,
    percent: total === 0 ? 0 : Math.round((completed / total) * 100),
  }
}

function countMet(done: number, needed: number): string {
  return `${Math.min(done, needed)}/${needed}`
}

/** Readable, configurable checklist shown on the locked surprise door. */
export function surpriseRequirements(state: AdventureState): SurpriseRequirement[] {
  const config = SURPRISE_UNLOCK
  const percent = getProgressSummary(state).percent
  const places = config.requiredDestinations.filter((id) =>
    state.progress.visited.includes(id),
  ).length
  const areas = config.requiredWorldAreas.filter((id) =>
    state.world.unlockedAreas.includes(id),
  ).length
  const quests = config.requiredQuests.filter((id) =>
    state.world.completedQuests.includes(id),
  ).length
  const memoriesCount = uniqueCount(state.progress.memories)
  const lettersCount = uniqueCount(state.progress.letters)
  const gamesCount = uniqueCount(state.progress.games)
  const flowersCount = uniqueCount(state.progress.flowers)

  return [
    {
      id: 'percent',
      label: 'Wander through most of the world',
      detail: `${percent}% / ${config.minPercent}% explored`,
      met: percent >= config.minPercent,
    },
    {
      id: 'places',
      label: 'Visit every corner of the little site',
      detail: countMet(places, config.requiredDestinations.length),
      met: places === config.requiredDestinations.length,
    },
    {
      id: 'areas',
      label: 'Unlock every part of the playable world',
      detail: countMet(areas, config.requiredWorldAreas.length),
      met: areas === config.requiredWorldAreas.length,
    },
    {
      id: 'quests',
      label: 'Finish all five little quests',
      detail: countMet(quests, config.requiredQuests.length),
      met: quests === config.requiredQuests.length,
    },
    {
      id: 'memories',
      label: 'Gather the memories',
      detail: countMet(memoriesCount, config.minimums.memories),
      met: memoriesCount >= config.minimums.memories,
    },
    {
      id: 'letters',
      label: 'Open the letters',
      detail: countMet(lettersCount, config.minimums.letters),
      met: lettersCount >= config.minimums.letters,
    },
    {
      id: 'games',
      label: 'Play the little games',
      detail: countMet(gamesCount, config.minimums.games),
      met: gamesCount >= config.minimums.games,
    },
    {
      id: 'flowers',
      label: 'Find the garden flowers',
      detail: countMet(flowersCount, config.minimums.flowers),
      met: flowersCount >= config.minimums.flowers,
    },
  ]
}

/** The final door opens only when every configured condition is met. */
export function shouldUnlockSurprise(state: AdventureState): boolean {
  return surpriseRequirements(state).every((requirement) => requirement.met)
}
