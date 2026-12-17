const timerStates = Object.freeze({
  ready: "ready",
  running: "running",
  paused: "paused",
  finished: "finished",
});

export class TaskTimer {
  #now;
  #state = timerStates.ready;
  #startedAt = null;
  #pausedAt = null;
  #pausedDurationMs = 0;
  #finalElapsedMs = null;

  constructor({ now = () => Date.now() } = {}) {
    if (typeof now !== "function") {
      throw new TypeError("TaskTimer now must be a function.");
    }

    this.#now = now;
  }

  get state() {
    return this.#state;
  }

  start() {
    this.#requireState(timerStates.ready, "start");
    this.#startedAt = this.#now();
    this.#state = timerStates.running;
  }

  pause() {
    this.#requireState(timerStates.running, "pause");
    this.#pausedAt = this.#now();
    this.#state = timerStates.paused;
  }

  resume() {
    this.#requireState(timerStates.paused, "resume");
    this.#pausedDurationMs += Math.max(0, this.#now() - this.#pausedAt);
    this.#pausedAt = null;
    this.#state = timerStates.running;
  }

  finish() {
    if (
      this.#state !== timerStates.running &&
      this.#state !== timerStates.paused
    ) {
      throw new Error(`Cannot finish a task timer while ${this.#state}.`);
    }

    const now = this.#state === timerStates.paused ? this.#pausedAt : this.#now();
    this.#finalElapsedMs = this.#calculateElapsed(now);
    this.#state = timerStates.finished;
    this.#pausedAt = null;

    return this.#finalElapsedMs;
  }

  getElapsedMs() {
    if (this.#state === timerStates.ready) {
      return 0;
    }

    if (this.#state === timerStates.finished) {
      return this.#finalElapsedMs;
    }

    const now = this.#state === timerStates.paused ? this.#pausedAt : this.#now();
    return this.#calculateElapsed(now);
  }

  #calculateElapsed(now) {
    return Math.max(0, now - this.#startedAt - this.#pausedDurationMs);
  }

  #requireState(expectedState, action) {
    if (this.#state !== expectedState) {
      throw new Error(
        `Cannot ${action} a task timer while ${this.#state}.`,
      );
    }
  }
}
