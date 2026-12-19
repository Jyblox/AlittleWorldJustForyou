import type { WorldAreaId, WorldState } from '@/lib/storage'
import type { QuestDef, WorldObjectDef } from './types'

/** Advance a generic objective (memories, puzzle wins, found objects). */
export function advanceObjective(world: WorldState, questId: string): WorldState {
  return {
    ...world,
    quests: {
      ...world.quests,
      [questId]: (world.quests[questId] ?? 0) + 1,
    },
  }
}

/** Record a found heart and advance the objective it belongs to. */
export function collectHeart(
  world: WorldState,
  heartId: string,
  questId: string,
): WorldState {
  if (world.hearts.includes(heartId)) return world
  return {
    ...advanceObjective(world, questId),
    hearts: [...world.hearts, heartId],
  }
}

/** Mark every objective that reached its target and apply its unlock. */
export function resolveQuests(
  world: WorldState,
  quests: QuestDef[],
): { world: WorldState; completed: QuestDef[] } {
  const completed = quests.filter(
    (quest) =>
      !world.completedQuests.includes(quest.id) &&
      (world.quests[quest.id] ?? 0) >= quest.target,
  )

  if (completed.length === 0) return { world, completed }

  return {
    world: {
      ...world,
      completedQuests: [...world.completedQuests, ...completed.map((q) => q.id)],
      unlockedAreas: Array.from(
        new Set<WorldAreaId>([
          ...world.unlockedAreas,
          ...completed.flatMap((q) => (q.unlocks ? [q.unlocks] : [])),
        ]),
      ),
    },
    completed,
  }
}

/**
 * Rebuild heart-objective counters from collected heart IDs. This repairs saves
 * where heart IDs persisted but quest progress metadata did not.
 */
export function reconcileQuests(world: WorldState, quests: QuestDef[], objects: WorldObjectDef[]): WorldState {
  const repairedCounts = { ...world.quests }
  quests.forEach((quest) => {
    const count = objects.filter((object) => object.kind === 'heart' && object.quest === quest.id && world.hearts.includes(object.id)).length
    repairedCounts[quest.id] = Math.min(quest.target, Math.max(repairedCounts[quest.id] ?? 0, count))
  })
  return { ...world, quests: repairedCounts }
}
/** True when the objective is met, whatever the saved counter says. */
export function questProgress(world: WorldState, quest: QuestDef): number {
  return Math.min(world.quests[quest.id] ?? 0, quest.target)
}
