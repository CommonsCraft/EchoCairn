# EchoCairn - Design

## Core Loop
1. Player spawns at the lantern start tile inside a compact stone shrine maze (`5x5` to `7x7`).
2. Press **Ping** (`Space` or `E`) to emit a 4-direction sonar pulse (North, East, South, West).
   - Straight rays illuminate tiles until striking a wall, Resonance Bell, Relay Cairn, or Exit Shrine.
   - **Relay Cairns** bounce the incoming ray 90 degrees clockwise and counter-clockwise when open.
   - Each pulse plays a gentle stereo-panned sweep (when unmuted) and updates the Verbal Compass panel.
3. Step onto every **Resonance Bell** to attune it.
4. Once all bells ring, the **Exit Shrine** unlocks. Reach it to clear the chamber and earn a Par Star when `moves <= parSteps`.

## Accessibility Modes
- **Muted by Default (`M`):** Respects screen readers and quiet spaces on initial load.
- **High Contrast (`H`):** Pure dark-slate/black floor with crisp white/cyan/amber geometry.
- **Echo-Only Veil (`B`):** Hides walls and distant features until illuminated by sonar or footsteps so sighted players can experience echo-memory play.
