// @module: echocairn.features.game.gameUi
// @purpose: Wires EchoCairn state, keyboard/touch/gamepad controls, audio sonar, compass readout, and persistence.
// @depends-on: core/storage, core/types, features/audio/sonarAudio, features/engine/*, features/levels/catalogDeep, features/game/*
// @exports: mountEchoCairnApp

import { loadProgress, recordStageClear, saveProgress } from "../../core/storage";
import { DIRECTION_LABEL, DIRECTION_ORDER, type Direction, type GameState } from "../../core/types";
import { SonarAudioEngine } from "../audio/sonarAudio";
import {
  createStageState,
  isExitUnlocked,
  resetStage,
  stepPlayer,
  triggerSonarPing,
  undoMove
} from "../engine/maze";
import { generateDailyShrine } from "../engine/solver";
import { ALL_STAGES } from "../levels/catalogDeep";
import { AriaAnnouncer } from "./ariaAnnouncer";
import { renderBoardSvg } from "./boardSvg";
import { startGamepadPolling } from "./gamepadInput";
import { buildGameShellHtml } from "./gameShell";

function byId<T extends HTMLElement>(id: string): T {
  const el = document.getElementById(id);
  if (!el) {
    throw new Error(`Missing element #${id}`);
  }
  return el as T;
}

function localDateKey(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function mountEchoCairnApp(root: HTMLElement): void {
  const dateKey = localDateKey();
  const dailyStage = generateDailyShrine(dateKey);
  root.innerHTML = buildGameShellHtml(ALL_STAGES, dateKey);

  const progress = loadProgress();
  const audio = new SonarAudioEngine();
  audio.setEnabled(progress.soundEnabled);
  const announcer = new AriaAnnouncer(() => document.getElementById("status-banner"));

  let state: GameState = createStageState(ALL_STAGES[0]!);
  const selectStage = byId<HTMLSelectElement>("select-stage");
  const stageChapter = byId<HTMLElement>("stage-chapter");
  const stageHeading = byId<HTMLElement>("stage-heading");
  const stageHint = byId<HTMLElement>("stage-hint");
  const metricSteps = byId<HTMLElement>("metric-steps");
  const metricPar = byId<HTMLElement>("metric-par");
  const metricBells = byId<HTMLElement>("metric-bells");
  const metricCleared = byId<HTMLElement>("metric-cleared");
  const victoryBanner = byId<HTMLElement>("victory-banner");
  const boardMount = byId<HTMLElement>("board-mount");
  const btnUndo = byId<HTMLButtonElement>("btn-undo");
  const btnSound = byId<HTMLButtonElement>("btn-sound");
  const btnContrast = byId<HTMLButtonElement>("btn-contrast");
  const btnEchoOnly = byId<HTMLButtonElement>("btn-echo-only");
  const btnNext = byId<HTMLButtonElement>("btn-next");

  const syncToggles = (): void => {
    document.body.classList.toggle("hc-mode", progress.highContrast);
    btnSound.setAttribute("aria-pressed", String(progress.soundEnabled));
    btnSound.textContent = `Audio Sonar: ${progress.soundEnabled ? "On" : "Off"} (M)`;
    btnContrast.setAttribute("aria-pressed", String(progress.highContrast));
    btnContrast.textContent = `High Contrast: ${progress.highContrast ? "On" : "Off"} (H)`;
    btnEchoOnly.setAttribute("aria-pressed", String(progress.echoOnly));
    btnEchoOnly.textContent = `Echo-Only Veil: ${progress.echoOnly ? "On" : "Off"} (B)`;
  };

  const render = (): void => {
    stageChapter.textContent = state.stage.chapter;
    stageHeading.textContent =
      state.stage.id === dailyStage.id
        ? state.stage.title
        : `${state.stage.index}. ${state.stage.title}`;
    stageHint.textContent = state.stage.hint;
    metricSteps.textContent = String(state.moves);
    metricPar.textContent = String(state.stage.parSteps);
    metricBells.textContent = `${state.attunedKeys.length}/${state.bells.length}`;
    const cleared = ALL_STAGES.filter((s) => Boolean(progress.records[s.id])).length;
    metricCleared.textContent = `${cleared}/${ALL_STAGES.length}`;
    btnUndo.disabled = state.history.length === 0 || state.won;
    btnNext.disabled = state.stage.id === dailyStage.id;

    for (const dir of DIRECTION_ORDER) {
      byId<HTMLElement>(`compass-${dir}`).textContent = state.lastPing
        ? state.lastPing.compassLines[dir]
        : "Not pinged yet";
    }

    if (state.won) {
      const parNote = state.moves <= state.stage.parSteps ? " Par earned!" : "";
      victoryBanner.hidden = false;
      victoryBanner.textContent = `Chamber cleared in ${state.moves} steps (Par ${state.stage.parSteps}).${parNote}`;
    } else {
      victoryBanner.hidden = true;
      victoryBanner.textContent = "";
    }

    boardMount.innerHTML = renderBoardSvg(state, progress.highContrast, progress.echoOnly);
  };

  const loadStageByValue = (val: string): void => {
    const picked = val === "daily" ? dailyStage : ALL_STAGES.find((s) => s.id === val);
    if (!picked) {
      return;
    }
    state = createStageState(picked);
    selectStage.value = val;
    render();
    announcer.announce(`Loaded ${picked.title}. Press Ping to scan the chamber.`);
  };

  const handleMove = (dir: Direction): void => {
    const outcome = stepPlayer(state, dir);
    if (outcome.bumpedWall) {
      audio.playWallBump();
      render();
      announcer.announce(`Stone wall to the ${DIRECTION_LABEL[dir]}.`);
      return;
    }
    if (!outcome.moved) {
      return;
    }
    if (outcome.won) {
      recordStageClear(progress, state.stage.id, state.moves, state.stage.parSteps);
      audio.playVictory();
      render();
      const parMsg = state.moves <= state.stage.parSteps ? " Par star earned!" : "";
      announcer.announce(`Chamber cleared in ${state.moves} steps!${parMsg}`);
      return;
    }
    if (outcome.attunedBell) {
      audio.playBellAttune();
      render();
      const unlocked = isExitUnlocked(state);
      announcer.announce(
        unlocked
          ? "Bell attuned! All bells ring - Exit Shrine is now unlocked."
          : `Bell attuned (${state.attunedKeys.length} of ${state.bells.length}).`
      );
      return;
    }
    audio.playStep();
    render();
    if (outcome.reachedLockedExit) {
      announcer.announce(
        `Exit Shrine is sealed. Attune ${state.bells.length - state.attunedKeys.length} more bell(s).`
      );
    } else {
      announcer.announce(`Moved ${DIRECTION_LABEL[dir]}. Step ${state.moves}.`);
    }
  };

  const handlePing = (): void => {
    const ping = triggerSonarPing(state);
    audio.playPingSweep(ping);
    render();
    announcer.announce(`Ping! ${ping.summaryText}`);
  };

  const handleUndo = (): void => {
    if (undoMove(state)) {
      render();
      announcer.announce(`Undid move. Back to step ${state.moves}.`);
    }
  };

  const handleReset = (): void => {
    state = resetStage(state);
    render();
    announcer.announce(`Reset ${state.stage.title}.`);
  };

  const handleNext = (): void => {
    const idx = ALL_STAGES.findIndex((s) => s.id === state.stage.id);
    if (idx === -1) {
      return;
    }
    const next = ALL_STAGES[(idx + 1) % ALL_STAGES.length]!;
    loadStageByValue(next.id);
  };

  const toggleSound = (): void => {
    progress.soundEnabled = !progress.soundEnabled;
    audio.setEnabled(progress.soundEnabled);
    saveProgress(progress);
    syncToggles();
    announcer.announce(`Audio sonar ${progress.soundEnabled ? "enabled" : "muted"}.`);
  };

  const toggleContrast = (): void => {
    progress.highContrast = !progress.highContrast;
    saveProgress(progress);
    syncToggles();
    render();
    announcer.announce(`High contrast ${progress.highContrast ? "on" : "off"}.`);
  };

  const toggleEchoOnly = (): void => {
    progress.echoOnly = !progress.echoOnly;
    saveProgress(progress);
    syncToggles();
    render();
    announcer.announce(`Echo-only veil ${progress.echoOnly ? "on" : "off"}.`);
  };

  selectStage.addEventListener("change", () => loadStageByValue(selectStage.value));
  byId<HTMLButtonElement>("btn-daily").addEventListener("click", () => loadStageByValue("daily"));
  byId<HTMLButtonElement>("btn-ping").addEventListener("click", handlePing);
  byId<HTMLButtonElement>("btn-undo").addEventListener("click", handleUndo);
  byId<HTMLButtonElement>("btn-reset").addEventListener("click", handleReset);
  btnNext.addEventListener("click", handleNext);
  btnSound.addEventListener("click", toggleSound);
  btnContrast.addEventListener("click", toggleContrast);
  btnEchoOnly.addEventListener("click", toggleEchoOnly);

  byId<HTMLButtonElement>("pad-north").addEventListener("click", () => handleMove("north"));
  byId<HTMLButtonElement>("pad-east").addEventListener("click", () => handleMove("east"));
  byId<HTMLButtonElement>("pad-south").addEventListener("click", () => handleMove("south"));
  byId<HTMLButtonElement>("pad-west").addEventListener("click", () => handleMove("west"));
  byId<HTMLButtonElement>("pad-ping").addEventListener("click", handlePing);

  window.addEventListener("keydown", (event) => {
    const target = event.target as HTMLElement | null;
    if (target && (target.tagName === "SELECT" || target.tagName === "INPUT")) {
      return;
    }
    const key = event.key.toLowerCase();
    if (key === "arrowup" || key === "w") {
      event.preventDefault();
      handleMove("north");
    } else if (key === "arrowright" || key === "d") {
      event.preventDefault();
      handleMove("east");
    } else if (key === "arrowdown" || key === "s") {
      event.preventDefault();
      handleMove("south");
    } else if (key === "arrowleft" || key === "a") {
      event.preventDefault();
      handleMove("west");
    } else if (key === " " || key === "e") {
      event.preventDefault();
      handlePing();
    } else if (key === "z") {
      event.preventDefault();
      handleUndo();
    } else if (key === "r") {
      event.preventDefault();
      handleReset();
    } else if (key === "m") {
      toggleSound();
    } else if (key === "h") {
      toggleContrast();
    } else if (key === "b") {
      toggleEchoOnly();
    }
  });

  startGamepadPolling({
    onMove: handleMove,
    onPing: handlePing,
    onUndo: handleUndo,
    onReset: handleReset
  });

  syncToggles();
  render();
}
