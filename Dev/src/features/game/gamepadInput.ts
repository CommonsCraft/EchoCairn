// @module: echocairn.features.game.gamepadInput
// @purpose: Optional Web Gamepad D-pad and button polling helper for EchoCairn.
// @depends-on: core/types
// @exports: startGamepadPolling

import type { Direction } from "../../core/types";

export interface GamepadCallbacks {
  onMove: (dir: Direction) => void;
  onPing: () => void;
  onUndo: () => void;
  onReset: () => void;
}

export function startGamepadPolling(cb: GamepadCallbacks): () => void {
  if (typeof navigator.getGamepads !== "function") {
    return () => undefined;
  }
  let rafId = 0;
  let lastActionAt = 0;

  const tick = (now: number): void => {
    const pads = navigator.getGamepads();
    const pad = pads.find((p): p is Gamepad => p !== null);
    if (pad && now - lastActionAt >= 210) {
      const buttons = pad.buttons;
      const axX = pad.axes[0] ?? 0;
      const axY = pad.axes[1] ?? 0;

      if (buttons[12]?.pressed || axY < -0.55) {
        cb.onMove("north");
        lastActionAt = now;
      } else if (buttons[13]?.pressed || axY > 0.55) {
        cb.onMove("south");
        lastActionAt = now;
      } else if (buttons[14]?.pressed || axX < -0.55) {
        cb.onMove("west");
        lastActionAt = now;
      } else if (buttons[15]?.pressed || axX > 0.55) {
        cb.onMove("east");
        lastActionAt = now;
      } else if (buttons[0]?.pressed) {
        cb.onPing();
        lastActionAt = now;
      } else if (buttons[1]?.pressed) {
        cb.onUndo();
        lastActionAt = now;
      } else if (buttons[3]?.pressed) {
        cb.onReset();
        lastActionAt = now;
      }
    }
    rafId = window.requestAnimationFrame(tick);
  };

  rafId = window.requestAnimationFrame(tick);
  return () => window.cancelAnimationFrame(rafId);
}
