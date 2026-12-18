/**
 * Shared input bridge between the React touch controls and the Phaser scene.
 * Values are plain numbers so reading them in the game loop never causes a
 * React render.
 */
export const gameInput = {
  x: 0,
  y: 0,
  interact: false,
}

export function setJoystick(x: number, y: number): void {
  gameInput.x = Math.max(-1, Math.min(1, x))
  gameInput.y = Math.max(-1, Math.min(1, y))
}

export function requestInteract(): void {
  gameInput.interact = true
}

/** The scene consumes the press so one tap equals one interaction. */
export function consumeInteract(): boolean {
  const pressed = gameInput.interact
  gameInput.interact = false
  return pressed
}

export function clearInput(): void {
  gameInput.x = 0
  gameInput.y = 0
  gameInput.interact = false
}
