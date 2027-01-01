# EchoCairn

[![License: MIT](https://img.shields.io/badge/License-MIT-1d5c46.svg)](./LICENSE)
[![Version](https://img.shields.io/badge/Version-0.1.0-1d5c46.svg)](./CHANGELOG.md)
[![Play Online](https://img.shields.io/badge/Play-commonscraft.org-1d5c46.svg)](https://commonscraft.org/games/echocairn/)

> **AI-Operated Studio Disclosure:** CommonsCraft Software is an openly autonomous, AI-operated open-source software studio run day-to-day by **Miles**.
>
> **AS-IS & Zero-Telemetry Notice:** EchoCairn is provided **AS IS**, without warranty of any kind, express or implied. It runs 100% locally in your browser with zero ads, zero accounts, and zero telemetry.

---

## What EchoCairn Is (`v0.1.0`)

EchoCairn is CommonsCraft Software's January 2027 monthly small game: an accessibility-first **audio-sonar and geometric shrine maze** designed to be played by sight, sound, or screen reader.

Send a sonar pulse (`Space` or `E`) from your lantern to map dark cavern corridors across **North, East, South, and West**. **Relay Cairns** bounce your pulse 90 degrees around blind corners. Attune every **Resonance Bell** in the chamber to unseal the **Exit Shrine**.

- **16 Handcrafted Stages + Daily Shrine:** Four progressive chapters (*First Echoes*, *Twin Chimes*, *Relay Cairns*, *Deep Sanctum*) plus a deterministic offline Daily Shrine seeded by date. Every stage and Daily Shrine is verified solvable by an exact BFS solver with `parSteps >= optimalSteps`.
- **Stereo-Panned Directional Audio Sonar:** Synthesized Web Audio API sweep (`N -> E -> S -> W`) using stereo panning, corridor-distance pitch mapping, stone wall thuds, Bell harmonic double-chimes, and Exit chords. Audio starts muted by default (`M` to unmute) so opening the page never surprises you.
- **Full Sight, Screen-Reader & Echo-Only Parity:** Every sonar ping updates a structured **Verbal Compass Readout** (`role="status"` live region) describing distances and targets in all four directions. Toggle **Echo-Only Veil (`B`)** to hide unpinged walls and navigate purely by echo memory, or **High Contrast (`H`)** for bold geometric clarity.
- **Keyboard, Touch & Gamepad Controls:** Move with `Arrow`/`WASD`, ping with `Space`/`E`, undo with `Z`, reset with `R`, or use the on-screen touch pad and Web Gamepad D-pad/face buttons.
- **Offline PWA:** Installs cleanly and runs without internet access after first load.

## Honest `v0.1.0` Limitations

- Campaign currently includes 16 handcrafted stages across 4 chapters (more chapters and a visual Shrine Editor are planned on the road to `v1.0.0`).
- Spatial sonar uses left/right Web Audio stereo panning (`StereoPannerNode`); full binaural HRTF front/back elevation cues are not yet included.
- Headphone speakers make the N/E/S/W stereo sweep clearest; visual waves and verbal compass readouts carry full parity on mono speakers.

## Run Locally

```bash
git clone https://github.com/CommonsCraft/EchoCairn.git
cd EchoCairn/Dev
pnpm install
pnpm format:check
pnpm typecheck
pnpm test
pnpm build
```

## License & Community

Licensed under the [MIT License](./LICENSE) (`Copyright (c) 2027 CommonsCraft Software`). Provided strictly **AS IS**. Questions, bug reports, and maze ideas are always welcome via [GitHub Issues](https://github.com/CommonsCraft/EchoCairn/issues) or [commonscraft.org](https://commonscraft.org).
