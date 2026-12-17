const millisecondsPerMinute = 60_000;
const shortTaskMaximumMs = 5 * millisecondsPerMinute;
const shortTaskToleranceRatio = 0.1;
const standardTaskToleranceMs = 5 * millisecondsPerMinute;

export const taskTimeClass = Object.freeze({
  early: "early",
  onTime: "on-time",
  late: "late",
});

export function classifyTaskTime(elapsedMs, targetMs) {
  if (
    !Number.isFinite(elapsedMs) ||
    elapsedMs < 0 ||
    !Number.isSafeInteger(targetMs) ||
    targetMs <= 0
  ) {
    throw new RangeError("Elapsed and target times must be valid durations.");
  }

  const toleranceMs =
    targetMs <= shortTaskMaximumMs
      ? targetMs * shortTaskToleranceRatio
      : standardTaskToleranceMs;
  const differenceMs = elapsedMs - targetMs;

  let classification = taskTimeClass.onTime;

  if (differenceMs < -toleranceMs) {
    classification = taskTimeClass.early;
  } else if (differenceMs > toleranceMs) {
    classification = taskTimeClass.late;
  }

  return { classification, differenceMs, toleranceMs };
}
