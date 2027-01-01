// @module: echocairn.features.levels.catalogDeep
// @purpose: Chapters 3-4 (Stages 9-16) featuring Relay Cairns and deeper Echo-Only chambers.
// @depends-on: core/types, features/levels/catalog
// @exports: ALL_STAGES

import type { StageBlueprint } from "../../core/types";
import { CHAPTER_1_2_STAGES } from "./catalog";

const CHAPTER_3_4_STAGES: StageBlueprint[] = [
  {
    id: "ch3-09-first-relay",
    index: 9,
    chapter: "Ch 3: Relay Cairns",
    title: "First Relay",
    hint: "Octagonal Relay Cairns bounce your sonar pulse 90 degrees around corners.",
    rows: ["######", "#S..R#", "###..#", "#B..E#", "#...##", "######"],
    parSteps: 12
  },
  {
    id: "ch3-10-corner-listen",
    index: 10,
    chapter: "Ch 3: Relay Cairns",
    title: "Corner Listen",
    hint: "Ping toward the Relay to hear both side passages at once.",
    rows: ["#######", "#S..R.#", "#.#.#.#", "#B#..B#", "#.#.#.#", "#...E.#", "#######"],
    parSteps: 16
  },
  {
    id: "ch3-11-twin-bounces",
    index: 11,
    chapter: "Ch 3: Relay Cairns",
    title: "Twin Bounces",
    hint: "Use the twin Relays along the cross-hall to locate every Bell.",
    rows: ["#######", "#S.R.B#", "#.##.##", "#..R..#", "#.##.##", "#B...E#", "#######"],
    parSteps: 18
  },
  {
    id: "ch3-12-quiet-cross",
    index: 12,
    chapter: "Ch 3: Relay Cairns",
    title: "Quiet Cross",
    hint: "Three paths meet at the Relay. Keep track of which alcove you attuned.",
    rows: ["#######", "#B#S#B#", "#.#.#.#", "#..R..#", "#.##.##", "#..E..#", "#######"],
    parSteps: 24
  },
  {
    id: "ch4-13-deep-vault",
    index: 13,
    chapter: "Ch 4: Deep Sanctum",
    title: "Deep Vault",
    hint: "Three Bells guard the vault seal. Try Echo-Only Veil (B) for a listening challenge.",
    rows: ["#######", "#S.R.B#", "#.#.#.#", "#B...R#", "#.#.#.#", "#..B.E#", "#######"],
    parSteps: 18
  },
  {
    id: "ch4-14-stone-choir",
    index: 14,
    chapter: "Ch 4: Deep Sanctum",
    title: "Stone Choir",
    hint: "The middle corridor links all three wings of the choir.",
    rows: ["#######", "#B.R.B#", "#.##.##", "#S...E#", "#.##.##", "#..R.B#", "#######"],
    parSteps: 20
  },
  {
    id: "ch4-15-lantern-weave",
    index: 15,
    chapter: "Ch 4: Deep Sanctum",
    title: "Lantern Weave",
    hint: "Short hops save steps; echo from intersections to avoid dead-end walls.",
    rows: ["#######", "#S#B.R#", "#.#.#.#", "#..R..#", "#.#.#.#", "#B.E#B#", "#######"],
    parSteps: 24
  },
  {
    id: "ch4-16-inner-sanctum",
    index: 16,
    chapter: "Ch 4: Deep Sanctum",
    title: "Inner Sanctum",
    hint: "Final chamber: four Relay angles map the sanctum around three Resonance Bells.",
    rows: ["#######", "#S.R.B#", "#.##.##", "#R.B.R#", "#.##.##", "#B.R.E#", "#######"],
    parSteps: 20
  }
];

export const ALL_STAGES: StageBlueprint[] = [...CHAPTER_1_2_STAGES, ...CHAPTER_3_4_STAGES];
