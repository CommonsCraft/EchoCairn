# EchoCairn - Architecture

## Module Layout
- `src/core/types.ts`: Shared grid, stage, sonar ray, verbal compass, and progress types.
- `src/core/storage.ts`: Safe localStorage persistence for stage records and accessibility toggles.
- `src/core/pwaRegister.ts`: Service worker registration helper.
- `src/features/engine/maze.ts`: Pure grid movement, bell attunement, undo/reset, and 4-way sonar + Relay bounce raycaster.
- `src/features/engine/solver.ts`: Exact BFS shortest-path solver over `(x, y, attunedMask)` and deterministic Daily Shrine generator.
- `src/features/levels/catalog.ts`: Chapters 1-2 (Stages 1-8: *First Echoes* and *Twin Chimes*).
- `src/features/levels/catalogDeep.ts`: Chapters 3-4 (Stages 9-16: *Relay Cairns* and *Deep Sanctum*).
- `src/features/audio/sonarAudio.ts`: Muted-by-default Web Audio stereo-panned sonar sweep and SFX synthesizer.
- `src/features/game/boardSvg.ts`: Geometric colorblind-safe SVG shrine renderer with Echo-Only veil and ping halos.
- `src/features/game/ariaAnnouncer.ts`: Persistent polite `aria-live` announcer with debounce support.
- `src/features/game/gamepadInput.ts`: Web Gamepad polling helper for D-pad/face controls.
- `src/features/game/gameShell.ts`: Native HTML shell (zero custom ARIA comboboxes).
- `src/features/game/gameUi.ts`: App state wiring, keyboard/touch bindings, compass readout, and victory panel.
