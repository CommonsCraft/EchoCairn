# EchoCairn - Features (`v0.1.0`)

- 16 handcrafted shrine mazes grouped into 4 chapters (*First Echoes*, *Twin Chimes*, *Relay Cairns*, *Deep Sanctum*).
- Deterministic offline **Daily Shrine** seeded by local date (`YYYY-MM-DD`), guaranteed solvable via BFS.
- Directional 4-way sonar ping with **Relay Cairn** 90-degree bounce rays and illuminated echo trail.
- Structured **Verbal Compass Readout** (`North / East / South / West`) with screen-reader `role="status"` announcements.
- Muted-by-default **Web Audio stereo-panned sonar sweep** (`M` toggle) + subtle movement, bell, and exit cues.
- **High Contrast (`H`)** and **Echo-Only Veil (`B`)** accessibility and challenge toggles.
- Full keyboard (`Arrow`/`WASD`, `Space`/`E`, `Z`, `R`), on-screen touch pad, and Web Gamepad input support.
- Local progress saving (`localStorage`) tracking cleared stages, best steps, and `Par` stars.
- Offline-first PWA (`manifest.webmanifest` + `sw.js`).
