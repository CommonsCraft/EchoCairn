// @module: echocairn.features.game.ariaAnnouncer
// @purpose: Persistent polite aria-live announcer for immediate game events and verbal sonar readouts.
// @depends-on: none
// @exports: AriaAnnouncer

export class AriaAnnouncer {
  private readonly getNode: () => HTMLElement | null;

  public constructor(getNode: () => HTMLElement | null) {
    this.getNode = getNode;
  }

  public announce(message: string): void {
    const el = this.getNode();
    if (!el) {
      return;
    }
    el.textContent = "";
    window.setTimeout(() => {
      const target = this.getNode();
      if (target) {
        target.textContent = message;
      }
    }, 10);
  }
}
