import { Container, Graphics, Text } from "pixi.js";
import { BreadProcessDisplay } from "../ui/BreadProcessDisplay.js";
import { createButton } from "../ui/createButton.js";
import { formatDuration } from "../ui/formatDuration.js";
import {
  drawPaperPanel,
  storybookFontFamily,
  storybookPalette,
} from "../ui/storybookTheme.js";

export class TaskTimerScene {
  constructor({
    task,
    timer,
    breadProcess,
    onTogglePause,
    onCompleteTurningPoint,
    onFinish,
    onAlarm,
  }) {
    this.task = task;
    this.timer = timer;
    this.breadProcess = breadProcess;
    this.hasTurningPoints = breadProcess.hasTurningPoints;
    this.onAlarm = onAlarm;
    this.container = new Container();
    this.root = new Container();
    this.container.addChild(this.root);

    this.card = new Graphics();
    this.taskNameText = this.#createText(
      task.taskName,
      22,
      storybookPalette.ink,
      "700",
    );
    this.taskNameText.anchor.set(0.5);
    this.taskNameText.position.set(0, -200);

    this.targetText = this.#createText(
      `目標 ${task.targetMinutes} 分`,
      16,
      storybookPalette.mutedInk,
    );
    this.targetText.anchor.set(0.5);
    this.targetText.position.set(0, -155);

    this.elapsedText = this.#createText(
      "00:00:00",
      56,
      storybookPalette.ink,
      "600",
    );
    this.elapsedText.anchor.set(0.5);
    this.elapsedText.position.set(0, -68);

    this.statusText = this.#createText("", 16, storybookPalette.softInk);
    this.statusText.anchor.set(0.5);
    this.statusText.position.set(0, 4);

    this.breadProcessDisplay = new BreadProcessDisplay();
    this.breadProcessDisplay.container.position.set(0, 37);
    this.taskProgressLabel = this.#createText(
      "タスクの進行",
      12,
      storybookPalette.mutedInk,
    );
    this.taskProgressLabel.anchor.set(0.5);
    this.taskProgressLabel.position.set(0, this.hasTurningPoints ? 100 : 80);

    this.turningPointText = this.#createText(
      "",
      13,
      storybookPalette.terracotta,
    );
    this.turningPointText.anchor.set(0.5);
    this.turningPointText.position.set(0, 79);
    this.alarmWarningText = this.#createText(
      "",
      11,
      storybookPalette.terracotta,
    );
    this.alarmWarningText.anchor.set(0.5);
    this.alarmWarningText.position.set(0, 63);
    this.alarmWarningText.visible = false;

    this.progressTrack = new Graphics();
    this.progressFill = new Graphics();

    this.pauseButton = createButton({
      label: "一時停止",
      width: this.hasTurningPoints ? 120 : 150,
      height: this.hasTurningPoints ? 48 : 54,
      onPress: onTogglePause,
    });
    this.pauseButton.container.position.set(
      this.hasTurningPoints ? -245 : -170,
      this.hasTurningPoints ? 154 : 125,
    );

    this.turningPointButton = createButton({
      label: "工程を終了",
      width: 160,
      height: 48,
      primary: true,
      onPress: onCompleteTurningPoint,
    });
    this.turningPointButton.container.position.set(-80, 154);
    this.turningPointButton.container.visible = false;

    this.finishButton = createButton({
      label: this.hasTurningPoints ? "終了" : "タスクを終了",
      width: this.hasTurningPoints ? 120 : 170,
      height: this.hasTurningPoints ? 48 : 54,
      primary: !this.hasTurningPoints,
      onPress: onFinish,
    });
    this.finishButton.container.position.set(
      this.hasTurningPoints ? 125 : 0,
      this.hasTurningPoints ? 154 : 125,
    );

    this.root.addChild(
      this.card,
      this.taskNameText,
      this.targetText,
      this.elapsedText,
      this.statusText,
      this.breadProcessDisplay.container,
      this.turningPointText,
      this.alarmWarningText,
      this.taskProgressLabel,
      this.progressTrack,
      this.progressFill,
      this.pauseButton.container,
      this.turningPointButton.container,
      this.finishButton.container,
    );
    this.resize(window.innerWidth, window.innerHeight);
    this.update();
  }

  resize(width, height) {
    const scale = Math.min(1, (width - 32) / 520, (height - 32) / 430);
    this.root.scale.set(Math.max(0.5, scale));
    this.root.position.set(width / 2, height / 2);
    drawPaperPanel(this.card, {
      x: -260,
      y: -215,
      width: 520,
      height: 430,
      radius: 24,
    });
    this.progressTrack
      .clear()
      .roundRect(
        -190,
        this.hasTurningPoints ? 118 : 98,
        380,
        10,
        5,
      )
      .fill({ color: storybookPalette.paperInset });
  }

  update() {
    const elapsedMs = this.timer.getElapsedMs();
    const isPaused = this.timer.state === "paused";
    const displayedSecond = Math.floor(elapsedMs / 1000);
    const processSnapshot = this.breadProcess.getSnapshot(elapsedMs);
    const animationFrame = Math.floor(processSnapshot.stageElapsedMs / 500);
    this.breadProcessDisplay.update(processSnapshot);
    if (processSnapshot.shouldPlayAlarm) {
      this.onAlarm?.();
    }

    this.turningPointButton.container.visible =
      Boolean(processSnapshot.turningPoint);
    this.turningPointText.visible = Boolean(processSnapshot.turningPoint);
    if (processSnapshot.turningPoint) {
      const { activity } = processSnapshot.turningPoint;
      this.turningPointText.text = processSnapshot.alarmDue
        ? `「${activity}」の区切りです · +${formatDuration(processSnapshot.stageOverrunMs)}`
        : `「${activity}」まであと ${formatDuration(
            processSnapshot.stageDurationMs - processSnapshot.stageElapsedMs,
          )}`;
    }

    if (
      this.lastDisplayedSecond === displayedSecond &&
      this.lastPausedState === isPaused &&
      this.lastDisplayedStage === processSnapshot.stage &&
      this.lastAnimationFrame === animationFrame
    ) {
      return;
    }

    this.lastDisplayedSecond = displayedSecond;
    this.lastPausedState = isPaused;
    this.lastDisplayedStage = processSnapshot.stage;
    this.lastAnimationFrame = animationFrame;
    const remainingMs = Math.max(0, this.task.targetMs - elapsedMs);

    this.elapsedText.text = formatDuration(elapsedMs);
    if (isPaused) {
      this.statusText.text = `一時停止中 · 残り ${formatDuration(remainingMs)}`;
      this.statusText.style.fill = storybookPalette.orange;
      this.pauseButton.text.text = "再開";
    } else if (elapsedMs >= this.task.targetMs) {
      const overtimeMs = elapsedMs - this.task.targetMs;
      this.statusText.text = `目標時間を超過 · +${formatDuration(overtimeMs)}`;
      this.statusText.style.fill = storybookPalette.terracotta;
      this.pauseButton.text.text = "一時停止";
    } else {
      this.statusText.text = `残り ${formatDuration(remainingMs)}`;
      this.statusText.style.fill = storybookPalette.softInk;
      this.pauseButton.text.text = "一時停止";
    }

    const progress = Math.min(elapsedMs / this.task.targetMs, 1);
    const progressY = this.hasTurningPoints ? 118 : 98;
    this.progressFill
      .clear()
      .roundRect(-190, progressY, 380 * progress, 10, 5)
      .fill({
        color:
          elapsedMs >= this.task.targetMs
            ? storybookPalette.terracotta
            : storybookPalette.green,
      });
  }

  showAlarmWarning(message) {
    this.alarmWarningText.text = message;
    this.alarmWarningText.visible = true;
  }

  destroy() {
    this.container.destroy({ children: true });
  }

  #createText(text, fontSize, fill, fontWeight = "400") {
    return new Text({
      text,
      style: {
        fill,
        fontFamily: storybookFontFamily,
        fontSize,
        fontWeight,
      },
    });
  }
}
