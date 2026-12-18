const millisecondsPerMinute = 60_000;

export function validateTaskSettings({
  taskName,
  targetMinutes,
  turningPoints = [],
}) {
  const name = typeof taskName === "string" ? taskName.trim() : "";
  const minutesText = String(targetMinutes ?? "").trim();

  if (!name) {
    return { ok: false, error: "タスク名を入力してください。" };
  }

  if (!/^\d+$/.test(minutesText)) {
    return { ok: false, error: "目標時間は1分以上の整数で入力してください。" };
  }

  const minutes = Number(minutesText);
  const targetMs = minutes * millisecondsPerMinute;

  if (
    !Number.isSafeInteger(minutes) ||
    minutes < 1 ||
    !Number.isSafeInteger(targetMs)
  ) {
    return { ok: false, error: "目標時間が有効な範囲を超えています。" };
  }

  if (!Array.isArray(turningPoints) || turningPoints.length > 2) {
    return {
      ok: false,
      error: "ターニングポイントは2つまで設定できます。",
    };
  }

  const parsedTurningPoints = [];
  let turningPointDurationMinutes = 0;

  for (const [index, turningPoint] of turningPoints.entries()) {
    const activity =
      typeof turningPoint?.activity === "string"
        ? turningPoint.activity.trim()
        : "";
    const durationText = String(turningPoint?.durationMinutes ?? "").trim();

    if (!activity) {
      return {
        ok: false,
        error: `第${index + 1}ターニングポイントの作業内容を入力してください。`,
      };
    }

    if (!/^\d+$/.test(durationText)) {
      return {
        ok: false,
        error: `第${index + 1}ターニングポイントの時間は1分以上の整数で入力してください。`,
      };
    }

    const durationMinutes = Number(durationText);
    if (!Number.isSafeInteger(durationMinutes) || durationMinutes < 1) {
      return {
        ok: false,
        error: `第${index + 1}ターニングポイントの時間が有効な範囲を超えています。`,
      };
    }

    turningPointDurationMinutes += durationMinutes;
    parsedTurningPoints.push({
      activity,
      durationMinutes,
      durationMs: durationMinutes * millisecondsPerMinute,
    });
  }

  if (turningPointDurationMinutes >= minutes) {
    return {
      ok: false,
      error: "ターニングポイントの合計時間は目標時間未満にしてください。",
    };
  }

  return {
    ok: true,
    value: {
      taskName: name,
      targetMinutes: minutes,
      targetMs,
      turningPoints: parsedTurningPoints,
    },
  };
}
