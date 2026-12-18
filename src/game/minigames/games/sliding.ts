export type Tiles = number[]

export const SOLVED: Tiles = [1, 2, 3, 4, 5, 6, 7, 8, 0]

export function neighbours(index: number): number[] {
  const row = Math.floor(index / 3)
  const col = index % 3
  const result: number[] = []
  if (row > 0) result.push(index - 3)
  if (row < 2) result.push(index + 3)
  if (col > 0) result.push(index - 1)
  if (col < 2) result.push(index + 1)
  return result
}

/** Shuffle by making legal moves from the solved state — always solvable. */
export function createShuffle(steps = 120, random = Math.random): Tiles {
  const tiles = [...SOLVED]
  let blank = 8
  for (let step = 0; step < steps; step += 1) {
    const options = neighbours(blank)
    const next = options[Math.floor(random() * options.length)]
    tiles[blank] = tiles[next]
    tiles[next] = 0
    blank = next
  }
  return tiles
}

export function isSolved(tiles: Tiles): boolean {
  return tiles.every((value, index) => value === SOLVED[index])
}

/** Slide one tile into the gap; returns null when the move is illegal. */
export function slide(tiles: Tiles, index: number): Tiles | null {
  const blank = tiles.indexOf(0)
  if (blank < 0 || !neighbours(blank).includes(index)) return null
  const next = [...tiles]
  next[blank] = next[index]
  next[index] = 0
  return next
}
