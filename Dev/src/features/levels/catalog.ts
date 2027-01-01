// @module: echocairn.features.levels.catalog
// @purpose: Chapters 1-2 (Stages 1-8) handcrafted audio-sonar shrine mazes.
// @depends-on: core/types
// @exports: CHAPTER_1_2_STAGES

import type { StageBlueprint } from "../../core/types";

export const CHAPTER_1_2_STAGES: StageBlueprint[] = [
  {
    id: "ch1-01-first-ping",
    index: 1,
    chapter: "Ch 1: First Echoes",
    title: "First Ping",
    hint: "Press Space or Ping to echo ahead, touch the diamond Bell, then enter the Exit.",
    rows: ["#####", "#S.B#", "#.#.#", "#..E#", "#####"],
    parSteps: 6
  },
  {
    id: "ch1-02-lantern-corner",
    index: 2,
    chapter: "Ch 1: First Echoes",
    title: "Lantern Corner",
    hint: "Follow the southern corridor echo to find the Bell behind the stone pillar.",
    rows: ["#####", "#S..#", "#.#.#", "#B.E#", "#####"],
    parSteps: 7
  },
  {
    id: "ch1-03-hall-of-steps",
    index: 3,
    chapter: "Ch 1: First Echoes",
    title: "Hall of Steps",
    hint: "Open halls bounce distant wall thuds. Listen for pitch shifts as walls approach.",
    rows: ["######", "#S...#", "#.##.#", "#.B.E#", "######"],
    parSteps: 8
  },
  {
    id: "ch1-04-alcove-chime",
    index: 4,
    chapter: "Ch 1: First Echoes",
    title: "Alcove Chime",
    hint: "Check both east and south echoes before picking your turn.",
    rows: ["######", "#S.#B#", "#..#.#", "#....#", "#..#E#", "######"],
    parSteps: 14
  },
  {
    id: "ch2-05-twin-chimes",
    index: 5,
    chapter: "Ch 2: Twin Chimes",
    title: "Twin Chimes",
    hint: "Both Resonance Bells must ring before the Exit Shrine unlocks.",
    rows: ["######", "#S..B#", "#.##.#", "#B..E#", "######"],
    parSteps: 12
  },
  {
    id: "ch2-06-pillar-court",
    index: 6,
    chapter: "Ch 2: Twin Chimes",
    title: "Pillar Court",
    hint: "Circle the center stones to attune both Bells without backtracking.",
    rows: ["######", "#S.#.#", "#..B.#", "#.##.#", "#B..E#", "######"],
    parSteps: 12
  },
  {
    id: "ch2-07-north-south-echo",
    index: 7,
    chapter: "Ch 2: Twin Chimes",
    title: "North-South Echo",
    hint: "Plan the shortest loop between the upper and lower Bells.",
    rows: ["#######", "#S..#B#", "#.#.#.#", "#...#.#", "#B#..E#", "#######"],
    parSteps: 18
  },
  {
    id: "ch2-08-courtyard-loop",
    index: 8,
    chapter: "Ch 2: Twin Chimes",
    title: "Courtyard Loop",
    hint: "A central stone island hides the exit seal until both bells sing.",
    rows: ["#######", "#S.B..#", "#.##.##", "#..#..#", "#.##B.#", "#...E.#", "#######"],
    parSteps: 10
  }
];
