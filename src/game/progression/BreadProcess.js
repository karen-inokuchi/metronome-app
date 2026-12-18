const millisecondsPerMinute = 60_000;
const bakeWindowMs = 5 * millisecondsPerMinute;
const shortTaskBakeDurationRatio = 0.1;
const shortTaskMaximumMs = 5 * millisecondsPerMinute;
const kneadingDurationRatio = 0.5;

export const breadStage = Object.freeze({
  kneading: "kneading",
  fermenting: "fermenting",
  baking: "baking",
});

export class BreadProcess {
  constructor(targetMs, turningPoints = []) {
    if (!Number.isSafeInteger(targetMs) || targetMs <= 0) {
      throw new RangeError("Bread process target must be a positive duration.");
    }

    if (!Array.isArray(turningPoints) || turningPoints.length > 2) {
      throw new RangeError("Bread process supports up to two turning points.");
    }

    const plannedIntervals = turningPoints.map((point) => {
      if (
        typeof point?.activity !== "string" ||
        !point.activity.trim() ||
        !Number.isSafeInteger(point.durationMs) ||
        point.durationMs <= 0
      ) {
        throw new RangeError("Turning points require an activity and duration.");
      }

      return { ...point, activity: point.activity.trim() };
    });

    const turningPointDurationMs = plannedIntervals.reduce(
      (total, point) => total + point.durationMs,
      0,
    );
    if (turningPointDurationMs >= targetMs) {
      throw new RangeError("Turning points must leave time for baking.");
    }

    this.targetMs = targetMs;
    this.hasTurningPoints = plannedIntervals.length > 0;
    this.segments = this.#createSegments(plannedIntervals);
    this.kneadingDurationMs = this.segments[0].durationMs;
    this.fermentingDurationMs = this.segments[1].durationMs;
    this.bakingDurationMs = this.segments[2].durationMs;
    this.bakeStartMs =
      this.kneadingDurationMs + this.fermentingDurationMs;
    this.completedStages = [];
    this.currentStageIndex = 0;
    this.stageStartedAtMs = 0;
    this.alarmPlayed = false;
  }

  getSnapshot(elapsedMs) {
    this.#validateElapsed(elapsedMs);
    this.#advanceAutomaticStages(elapsedMs);

    const segment = this.segments[this.currentStageIndex];
    const stageElapsedMs = Math.max(0, elapsedMs - this.stageStartedAtMs);
    const progress =
      segment.durationMs === 0
        ? 1
        : Math.min(1, stageElapsedMs / segment.durationMs);
    const alarmDue =
      Boolean(segment.turningPoint) && stageElapsedMs >= segment.durationMs;
    const shouldPlayAlarm = alarmDue && !this.alarmPlayed;

    if (shouldPlayAlarm) {
      this.alarmPlayed = true;
    }

    return {
      stage: segment.stage,
      stageElapsedMs,
      stageDurationMs: segment.durationMs,
      stageOverrunMs: Math.max(0, stageElapsedMs - segment.durationMs),
      progress,
      turningPoint: segment.turningPoint,
      alarmDue,
      shouldPlayAlarm,
    };
  }

  completeTurningPoint(elapsedMs) {
    this.#validateElapsed(elapsedMs);
    this.#advanceAutomaticStages(elapsedMs);

    const segment = this.segments[this.currentStageIndex];
    if (!segment?.turningPoint) {
      throw new Error("There is no active turning point to complete.");
    }

    const actualDurationMs = Math.max(0, elapsedMs - this.stageStartedAtMs);
    const record = this.#recordStage(
      segment,
      this.stageStartedAtMs,
      elapsedMs,
      actualDurationMs,
    );
    this.completedStages.push(record);
    this.currentStageIndex += 1;
    this.stageStartedAtMs = elapsedMs;
    this.alarmPlayed = false;
    this.#advanceAutomaticStages(elapsedMs);

    return record;
  }

  getStageRecords(elapsedMs) {
    this.#validateElapsed(elapsedMs);
    this.#advanceAutomaticStages(elapsedMs);

    const records = [...this.completedStages];
    const segment = this.segments[this.currentStageIndex];
    if (segment) {
      const actualDurationMs = Math.max(
        0,
        elapsedMs - this.stageStartedAtMs,
      );
      records.push(
        this.#recordStage(
          segment,
          this.stageStartedAtMs,
          elapsedMs,
          actualDurationMs,
        ),
      );
    }

    return records;
  }

  #createSegments(turningPoints) {
    if (turningPoints.length === 0) {
      const kneadingDurationMs = this.targetMs * kneadingDurationRatio;
      const requestedBakeStartMs =
        this.targetMs <= shortTaskMaximumMs
          ? this.targetMs * (1 - shortTaskBakeDurationRatio)
          : this.targetMs - bakeWindowMs;
      const bakeStartMs = Math.max(kneadingDurationMs, requestedBakeStartMs);

      return [
        {
          stage: breadStage.kneading,
          durationMs: kneadingDurationMs,
          turningPoint: null,
        },
        {
          stage: breadStage.fermenting,
          durationMs: bakeStartMs - kneadingDurationMs,
          turningPoint: null,
        },
        {
          stage: breadStage.baking,
          durationMs: this.targetMs - bakeStartMs,
          turningPoint: null,
        },
      ];
    }

    const bakeWindowDurationMs =
      this.targetMs <= shortTaskMaximumMs
        ? this.targetMs * shortTaskBakeDurationRatio
        : bakeWindowMs;

    if (turningPoints.length === 1) {
      const kneadingDurationMs = turningPoints[0].durationMs;
      const remainingDurationMs = this.targetMs - kneadingDurationMs;
      const bakingDurationMs = Math.min(
        bakeWindowDurationMs,
        remainingDurationMs,
      );

      return [
        {
          stage: breadStage.kneading,
          durationMs: kneadingDurationMs,
          turningPoint: turningPoints[0],
        },
        {
          stage: breadStage.fermenting,
          durationMs: remainingDurationMs - bakingDurationMs,
          turningPoint: null,
        },
        {
          stage: breadStage.baking,
          durationMs: bakingDurationMs,
          turningPoint: null,
        },
      ];
    }

    const [kneading, fermenting] = turningPoints;
    const turningPointDurationMs = turningPoints.reduce(
      (total, point) => total + point.durationMs,
      0,
    );
    return [
      {
        stage: breadStage.kneading,
        durationMs: kneading.durationMs,
        turningPoint: kneading,
      },
      {
        stage: breadStage.fermenting,
        durationMs: fermenting.durationMs,
        turningPoint: fermenting,
      },
      {
        stage: breadStage.baking,
        durationMs: this.targetMs - turningPointDurationMs,
        turningPoint: null,
      },
    ];
  }

  #advanceAutomaticStages(elapsedMs) {
    while (this.currentStageIndex < this.segments.length - 1) {
      const segment = this.segments[this.currentStageIndex];
      if (segment.turningPoint) {
        return;
      }

      const stageEndMs = this.stageStartedAtMs + segment.durationMs;
      if (segment.durationMs > 0 && elapsedMs < stageEndMs) {
        return;
      }

      this.completedStages.push(
        this.#recordStage(
          segment,
          this.stageStartedAtMs,
          stageEndMs,
          segment.durationMs,
        ),
      );
      this.currentStageIndex += 1;
      this.stageStartedAtMs = stageEndMs;
      this.alarmPlayed = false;
    }
  }

  #recordStage(segment, startedAtMs, endedAtMs, actualDurationMs) {
    return {
      stage: segment.stage,
      turningPoint: segment.turningPoint,
      plannedDurationMs: segment.durationMs,
      actualDurationMs,
      differenceMs: actualDurationMs - segment.durationMs,
      startedAtMs,
      endedAtMs,
    };
  }

  #validateElapsed(elapsedMs) {
    if (!Number.isFinite(elapsedMs) || elapsedMs < 0) {
      throw new RangeError("Bread process elapsed time must be non-negative.");
    }
  }
}
