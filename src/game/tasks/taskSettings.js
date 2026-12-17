const millisecondsPerMinute = 60_000;

export function validateTaskSettings({ taskName, targetMinutes }) {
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

  return {
    ok: true,
    value: {
      taskName: name,
      targetMinutes: minutes,
      targetMs,
    },
  };
}
