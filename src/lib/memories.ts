import {
  MEMORY_CATEGORIES,
  memories,
  type Memory,
  type MemoryCategory,
} from '@/data/memories'

const DATE_FORMATTER = new Intl.DateTimeFormat('en-US', {
  month: 'long',
  day: 'numeric',
  year: 'numeric',
  timeZone: 'UTC',
})

const MONTH_FORMATTER = new Intl.DateTimeFormat('en-US', {
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
})

function toUTCDate(date: string): Date {
  return new Date(`${date}T00:00:00Z`)
}

export function formatMemoryDate(date: string): string {
  const parsed = toUTCDate(date)
  return Number.isNaN(parsed.getTime()) ? date : DATE_FORMATTER.format(parsed)
}

export function formatMemoryMonth(date: string): string {
  const parsed = toUTCDate(date)
  return Number.isNaN(parsed.getTime()) ? date : MONTH_FORMATTER.format(parsed)
}

export function sortMemoriesByDate(items: Memory[]): Memory[] {
  return [...items].sort(
    (a, b) => toUTCDate(b.date).getTime() - toUTCDate(a.date).getTime(),
  )
}

export function filterMemories(
  items: Memory[],
  category: MemoryCategory,
): Memory[] {
  if (category === 'All') return items
  return items.filter((memory) => memory.category === category)
}

/** Wrap around the filtered collection so every note stays reachable. */
export function getAdjacentMemory(
  items: Memory[],
  currentId: string,
  direction: 1 | -1,
): Memory | null {
  if (items.length === 0) return null
  const index = items.findIndex((memory) => memory.id === currentId)
  if (index === -1) return items[0]
  return items[(index + direction + items.length) % items.length]
}

export interface TimelineGroup {
  month: string
  items: Memory[]
}

export function groupMemoriesByMonth(items: Memory[]): TimelineGroup[] {
  const sorted = sortMemoriesByDate(items)
  const groups = new Map<string, Memory[]>()

  for (const memory of sorted) {
    const month = formatMemoryMonth(memory.date)
    const group = groups.get(month)
    if (group) group.push(memory)
    else groups.set(month, [memory])
  }

  return Array.from(groups, ([month, groupItems]) => ({
    month,
    items: groupItems,
  }))
}

export const allMemories = sortMemoriesByDate(memories)
export const memoryCountByCategory = Object.fromEntries(
  MEMORY_CATEGORIES.map((category) => [
    category,
    filterMemories(memories, category).length,
  ]),
) as Record<MemoryCategory, number>
