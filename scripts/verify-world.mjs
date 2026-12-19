import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { createServer } from 'vite'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const root = path.resolve(__dirname, '..')

function readPngInfo(filePath) {
  const buf = fs.readFileSync(filePath)
  assert.equal(buf.subarray(0, 8).toString('hex'), '89504e470d0a1a0a', `${filePath} must be valid PNG`)
  const width = buf.readUInt32BE(16)
  const height = buf.readUInt32BE(20)
  const colorType = buf.readUInt8(25)
  assert.equal(colorType, 6, `${filePath} must be RGBA transparent PNG (colorType 6)`)
  return { width, height }
}

async function main() {
  const server = await createServer({
    root,
    logLevel: 'silent',
    server: { middlewareMode: true },
    appType: 'custom',
  })

  try {
    const { playableAreas, getArea } = await server.ssrLoadModule('/src/game/areas/index.ts')
    const { buildAreaColliders, isPointBlocked, rectContains } = await server.ssrLoadModule(
      '/src/game/collision.ts',
    )
    const { reconcileQuests, resolveQuests } = await server.ssrLoadModule('/src/game/quests.ts')
    const { gameInput, setJoystick, requestInteract, consumeInteract, clearInput } =
      await server.ssrLoadModule('/src/game/input.ts')
    const { normalizeState } = await server.ssrLoadModule('/src/lib/storage/migrations.ts')
    const { CURATED_SPOTS, personalObjectsForArea, addPersonalItem, removePersonalItem } =
      await server.ssrLoadModule('/src/game/personal.ts')
    const { getState } = await server.ssrLoadModule('/src/lib/storage/store.ts')
    const {
      CHARACTER_ACTIONS,
      CHARACTER_DIRECTIONS,
      WITCH_ANCHOR,
      WITCH_FRAME_HEIGHT,
      WITCH_FRAME_WIDTH,
      animKey,
    } = await server.ssrLoadModule('/src/game/character/witchConfig.ts')

    // 0. Verify character asset folder, transparent PNGs, spritesheet, and animations
    const charDir = path.join(root, 'public', 'assets', 'character')
    const manifest = JSON.parse(fs.readFileSync(path.join(charDir, 'manifest.json'), 'utf-8'))
    assert.equal(manifest.frameWidth, WITCH_FRAME_WIDTH)
    assert.equal(manifest.frameHeight, WITCH_FRAME_HEIGHT)
    assert.deepEqual(manifest.anchor, WITCH_ANCHOR)

    const sheetInfo = readPngInfo(path.join(charDir, manifest.spritesheet))
    assert.equal(sheetInfo.width, WITCH_FRAME_WIDTH * manifest.columns)
    assert.equal(sheetInfo.height, WITCH_FRAME_HEIGHT * manifest.rows)

    for (const dir of CHARACTER_DIRECTIONS) {
      for (const action of CHARACTER_ACTIONS) {
        const key = animKey(action, dir)
        assert.equal(key, `witch-${action}-${dir}`)
        const entries = manifest.directions[dir][action]
        assert.ok(entries.length >= 2, `${dir}/${action} must have at least 2 frames`)
        for (const entry of entries) {
          const info = readPngInfo(path.join(charDir, entry.file))
          assert.equal(info.width, WITCH_FRAME_WIDTH, `${entry.file} width must match`)
          assert.equal(info.height, WITCH_FRAME_HEIGHT, `${entry.file} height must match`)
        }
      }
    }

    const garden = getArea('garden')
    assert.ok(garden, 'Garden area must exist')
    assert.ok(garden.width >= 2400 && garden.height >= 1800, 'Central garden map must be larger than screen')

    const colliders = buildAreaColliders(garden)

    // Existing saves recover quest completion from collected heart IDs.
    const gardenHeartIds = garden.objects
      .filter((object) => object.kind === 'heart' && object.quest === 'garden-hearts')
      .map((object) => object.id)
    const staleHeartSave = {
      ...normalizeState(null).world,
      hearts: gardenHeartIds,
      quests: {},
      completedQuests: [],
      unlockedAreas: ['garden'],
    }
    const repairedHeartSave = reconcileQuests(staleHeartSave, garden.quests, garden.objects)
    const resolvedHeartSave = resolveQuests(repairedHeartSave, garden.quests).world
    assert.equal(repairedHeartSave.quests['garden-hearts'], 5, 'Collected hearts repair quest progress')
    assert.ok(resolvedHeartSave.completedQuests.includes('garden-hearts'), 'All hearts complete the quest')
    assert.ok(resolvedHeartSave.unlockedAreas.includes('forest'), 'Completed quest unlocks forest')

    assert.ok(garden.paths.some((path) => rectContains(path, 2860, 1520)), 'Fifth heart has a connected path')
    assert.ok(garden.paths.some((path) => rectContains(path, 3040, 1160)), 'Gate has a connected approach path')
    assert.ok(colliders.length > 20, 'Central garden must generate solid collision boxes')

    // 1. Spawn point must be walkable
    assert.equal(
      isPointBlocked(garden, colliders, garden.spawn),
      false,
      `Garden spawn (${garden.spawn.x}, ${garden.spawn.y}) must not be blocked`,
    )

    // 2. Solid buildings, trees, water (outside bridges), and boundaries must block movement
    assert.equal(
      isPointBlocked(garden, colliders, { x: 1120, y: 780 }),
      true,
      'Purple fantasy house interior must be solid',
    )
    assert.equal(
      isPointBlocked(garden, colliders, { x: 680, y: 680 }),
      true,
      'Heart shrine monolith must be solid',
    )
    assert.equal(
      isPointBlocked(garden, colliders, { x: 450, y: 550 }),
      true,
      'Cherry blossom tree trunk must be solid',
    )
    assert.equal(
      isPointBlocked(garden, colliders, { x: 480, y: 1500 }),
      true,
      'Lake water outside wooden bridge must be solid',
    )
    assert.equal(
      isPointBlocked(garden, colliders, { x: -10, y: 1000 }),
      true,
      'Outside world bounds must be blocked',
    )

    // 3. Walkable bridges & rose-arch center must be passable
    assert.equal(
      isPointBlocked(garden, colliders, { x: 715, y: 1450 }),
      false,
      'Wooden lake pier/bridge must be walkable over water',
    )
    assert.equal(
      isPointBlocked(garden, colliders, { x: 2280, y: 615 }),
      false,
      'Arched wooden bridge over stream must be walkable',
    )
    assert.equal(
      isPointBlocked(garden, colliders, { x: 1560, y: 1370 }),
      false,
      'Center of flower-covered rose gate must be walkable',
    )

    // 4. Every area's spawn, objects, and curated personal placement spots must be reachable
    for (const area of playableAreas) {
      const areaColliders = buildAreaColliders(area)
      assert.equal(
        isPointBlocked(area, areaColliders, area.spawn),
        false,
        `${area.id} spawn (${area.spawn.x}, ${area.spawn.y}) must not be blocked`,
      )

      for (const obj of area.objects) {
        const radius = obj.radius ?? 60
        // Either the object center is free, or at least one cardinal approach within interaction radius is free
        const approaches = [
          { x: obj.x, y: obj.y },
          { x: obj.x, y: obj.y + Math.min(44, radius - 8) },
          { x: obj.x, y: obj.y - Math.min(44, radius - 8) },
          { x: obj.x - Math.min(44, radius - 8), y: obj.y },
          { x: obj.x + Math.min(44, radius - 8), y: obj.y },
        ]
        const reachable = approaches.some((pt) => !isPointBlocked(area, areaColliders, pt))
        assert.equal(
          reachable,
          true,
          `${area.id} object "${obj.id}" at (${obj.x}, ${obj.y}) must be reachable`,
        )
      }

      const spots = CURATED_SPOTS[area.id] ?? []
      for (const spot of spots) {
        assert.equal(
          isPointBlocked(area, areaColliders, { x: spot.x, y: spot.y }),
          false,
          `Curated personal spot "${spot.id}" in ${area.id} must not be blocked`,
        )
      }
    }

    // 5. Mobile & desktop input bridge check
    clearInput()
    setJoystick(1.5, -0.5)
    assert.equal(gameInput.x, 1, 'Joystick X clamps to 1')
    assert.equal(gameInput.y, -0.5, 'Joystick Y preserves value')
    requestInteract()
    assert.equal(consumeInteract(), true, 'First consumeInteract returns true')
    assert.equal(consumeInteract(), false, 'Second consumeInteract resets to false')

    // 6. Personalization store & world item placement check
    const normalized = normalizeState({
      world: {
        area: 'garden',
        personalItems: [
          {
            id: 'p1',
            kind: 'photo',
            area: 'garden',
            x: 1340,
            y: 1030,
            title: 'Our Photo',
            message: 'Best evening ever',
            imageUrl: 'data:image/jpeg;base64,abc',
            createdAt: 1,
          },
        ],
      },
    })
    assert.equal(normalized.world.personalItems.length, 1)
    assert.equal(normalized.world.personalItems[0].kind, 'photo')

    const kinds = ['photo', 'letter', 'note', 'memory', 'flower', 'gift']
    const addedIds = kinds.map((kind, i) =>
      addPersonalItem({
        kind,
        area: 'garden',
        x: 1340 + i * 10,
        y: 1030,
        title: `Test ${kind}`,
        message: `Message for ${kind}`,
      }).id,
    )
    assert.equal(personalObjectsForArea('garden').length, 6)
    addedIds.forEach((id) => removePersonalItem(id))
    assert.equal(getState().world.personalItems.length, 0)

    void rectContains
    console.log(
      `PASS: Verified ${playableAreas.length} areas, ${colliders.length} garden colliders, bridges, inputs, and all 6 personal item types.`,
    )
  } finally {
    await server.close()
  }
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
