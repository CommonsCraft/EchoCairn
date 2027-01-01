// @module: echocairn.features.audio.sonarAudio
// @purpose: Muted-by-default Web Audio API stereo-panned sonar sweep and cavern SFX synthesizer.
// @depends-on: core/types
// @exports: SonarAudioEngine

import {
  DIRECTION_ORDER,
  type Direction,
  type SonarPingResult,
  type SonarTarget
} from "../../core/types";

const DIR_PAN: Record<Direction, number> = {
  north: 0,
  east: 0.85,
  south: 0,
  west: -0.85
};

const DIR_OFFSET_HZ: Record<Direction, number> = {
  north: 80,
  east: 0,
  south: -75,
  west: 0
};

export class SonarAudioEngine {
  private ctx: AudioContext | null = null;
  private enabled = false;

  public setEnabled(next: boolean): void {
    this.enabled = next;
    if (next && this.ctx && this.ctx.state === "suspended") {
      void this.ctx.resume().catch(() => undefined);
    }
  }

  public isEnabled(): boolean {
    return this.enabled;
  }

  private ensureContext(): AudioContext | null {
    if (!this.enabled) {
      return null;
    }
    const Ctor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) {
      return null;
    }
    if (!this.ctx) {
      try {
        this.ctx = new Ctor();
      } catch {
        return null;
      }
    }
    if (this.ctx.state === "suspended") {
      void this.ctx.resume().catch(() => undefined);
    }
    return this.ctx;
  }

  private playTone(
    ctx: AudioContext,
    freq: number,
    delaySec: number,
    durationSec: number,
    gainPeak: number,
    pan: number,
    wave: OscillatorType
  ): void {
    const start = ctx.currentTime + delaySec;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = wave;
    osc.frequency.setValueAtTime(Math.max(80, freq), start);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(gainPeak, start + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + durationSec);

    osc.connect(gain);
    if (typeof ctx.createStereoPanner === "function") {
      const panner = ctx.createStereoPanner();
      panner.pan.setValueAtTime(pan, start);
      gain.connect(panner);
      panner.connect(ctx.destination);
    } else {
      gain.connect(ctx.destination);
    }
    osc.start(start);
    osc.stop(start + durationSec + 0.02);
  }

  public playPingSweep(result: SonarPingResult): void {
    const ctx = this.ensureContext();
    if (!ctx) {
      return;
    }
    DIRECTION_ORDER.forEach((dir, idx) => {
      const primary = result.rays.find((r) => r.direction === dir && !r.bounced);
      if (!primary) {
        return;
      }
      const delay = idx * 0.14;
      const pan = DIR_PAN[dir];
      const baseHz = this.targetFreq(primary.target, primary.distance) + DIR_OFFSET_HZ[dir];
      const wave: OscillatorType = primary.target === "wall" ? "triangle" : "sine";
      this.playTone(ctx, baseHz, delay, 0.12, primary.target === "wall" ? 0.05 : 0.08, pan, wave);
      if (primary.target === "bell" || primary.target === "exit-open") {
        this.playTone(ctx, baseHz * 1.5, delay + 0.04, 0.16, 0.06, pan, "sine");
      } else if (primary.target === "relay") {
        this.playTone(ctx, baseHz * 1.25, delay + 0.05, 0.1, 0.05, pan, "sine");
      }
    });
  }

  private targetFreq(target: SonarTarget, distance: number): number {
    const distDrop = Math.min(distance - 1, 5) * 18;
    switch (target) {
      case "bell":
        return 660 - distDrop;
      case "bell-attuned":
        return 520 - distDrop;
      case "relay":
        return 590 - distDrop;
      case "exit-open":
        return 740 - distDrop;
      case "exit-locked":
        return 300 - distDrop;
      default:
        return Math.max(130, 250 - distDrop);
    }
  }

  public playStep(): void {
    const ctx = this.ensureContext();
    if (!ctx) {
      return;
    }
    this.playTone(ctx, 180, 0, 0.05, 0.03, 0, "triangle");
  }

  public playWallBump(): void {
    const ctx = this.ensureContext();
    if (!ctx) {
      return;
    }
    this.playTone(ctx, 110, 0, 0.09, 0.06, 0, "sawtooth");
  }

  public playBellAttune(): void {
    const ctx = this.ensureContext();
    if (!ctx) {
      return;
    }
    this.playTone(ctx, 523.25, 0, 0.24, 0.08, 0, "sine");
    this.playTone(ctx, 783.99, 0.08, 0.3, 0.07, 0, "sine");
  }

  public playVictory(): void {
    const ctx = this.ensureContext();
    if (!ctx) {
      return;
    }
    [440, 554.37, 659.25, 880].forEach((hz, i) => {
      this.playTone(ctx, hz, i * 0.09, 0.35, 0.075, i % 2 === 0 ? -0.25 : 0.25, "sine");
    });
  }
}
