const millisecondsPerMinute = 60_000;
const bakeWindowMs = 5 * millisecondsPerMinute;
const shortTaskBakeStartRatio = 0.9;
const kneadingDurationRatio = 0.5;

export const breadStage = Object.freeze({
  kneading: "kneading",
  fermenting: "fermenting",
  baking: "baking",
});

export class BreadProcess {
  constructor(targetMs) {
    if (!Number.isSafeInteger(targetMs) || targetMs <= 0) {
      throw new RangeError("Bread process target must be a positive duration.");
    }

    this.targetMs = targetMs;
    this.kneadingDurationMs = targetMs * kneadingDurationRatio;
    const requestedBakeStartMs =
      targetMs <= bakeWindowMs
        ? targetMs * shortTaskBakeStartRatio
        : targetMs - bakeWindowMs;

    this.bakeStartMs = Math.max(
      this.kneadingDurationMs,
      requestedBakeStartMs,
    );
    this.fermentingDurationMs = this.bakeStartMs - this.kneadingDurationMs;
    this.bakingDurationMs = this.targetMs - this.bakeStartMs;
  }

  getSnapshot(elapsedMs) {
    if (!Number.isFinite(elapsedMs) || elapsedMs < 0) {
      throw new RangeError("Bread process elapsed time must be non-negative.");
    }

    if (elapsedMs < this.kneadingDurationMs) {
      return this.#createStageSnapshot(
        breadStage.kneading,
        elapsedMs,
        this.kneadingDurationMs,
      );
    }

    if (elapsedMs < this.bakeStartMs) {
      return this.#createStageSnapshot(
        breadStage.fermenting,
        elapsedMs - this.kneadingDurationMs,
        this.fermentingDurationMs,
      );
    }

    return {
      ...this.#createStageSnapshot(
        breadStage.baking,
        elapsedMs - this.bakeStartMs,
        this.bakingDurationMs,
      ),
      bakingOverrunMs: Math.max(0, elapsedMs - this.targetMs),
    };
  }

  #createStageSnapshot(stage, stageElapsedMs, stageDurationMs) {
    return {
      stage,
      stageElapsedMs,
      stageDurationMs,
      progress: Math.min(1, stageElapsedMs / stageDurationMs),
    };
  }
}
