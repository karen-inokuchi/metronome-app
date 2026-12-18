import { Container, Graphics, Sprite, Text } from "pixi.js";
import { breadStage } from "../game/progression/BreadProcess.js";
import { BakeryWorkArea } from "../ui/BakeryWorkArea.js";
import { createButton } from "../ui/createButton.js";
import { formatClockTime } from "../ui/formatClockTime.js";
import { formatDuration } from "../ui/formatDuration.js";
import {
  storybookFontFamily,
  storybookPalette,
} from "../ui/storybookTheme.js";

const stagePresentation = Object.freeze({
  [breadStage.kneading]: { number: 1, label: "こね" },
  [breadStage.fermenting]: { number: 2, label: "発酵" },
  [breadStage.baking]: { number: 3, label: "焼き" },
});

export class TaskTimerScene {
  constructor({
    task,
    timer,
    breadProcess,
    assetManager,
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

    this.workArea = new BakeryWorkArea(assetManager);
    this.hud = new Graphics();
    this.taskBadge = new Graphics();
    this.elapsedBadge = new Graphics();
    this.taskLabel = `${task.taskName}  ·  目標 ${task.targetMinutes} 分`;
    this.taskText = this.#createText(
      this.taskLabel,
      15,
      storybookPalette.ink,
      "700",
    );

    this.stageText = this.#createText("", 24, storybookPalette.terracotta, "700");
    this.remainingText = this.#createText(
      "",
      22,
      storybookPalette.ink,
      "700",
    );
    this.elapsedText = this.#createText(
      "00:00:00",
      40,
      storybookPalette.ink,
      "700",
    );
    this.elapsedText.anchor.set(0.5);
    this.elapsedLabel = this.#createText(
      "経過時間",
      13,
      storybookPalette.softInk,
      "700",
    );
    this.elapsedLabel.anchor.set(0.5, 0);
    this.progressTrack = new Graphics();
    this.progressFill = new Graphics();
    this.turningPointText = this.#createText(
      "",
      14,
      storybookPalette.ink,
      "700",
    );
    this.turningPointText.anchor.set(0.5);
    this.turningPointText.visible = false;
    this.alarmPanel = new Graphics();
    this.alarmPanel.visible = false;
    this.alarmWarningText = this.#createText(
      "",
      15,
      storybookPalette.terracotta,
      "700",
    );
    this.alarmWarningText.anchor.set(0.5);
    this.alarmWarningText.visible = false;

    this.pauseButton = createButton({
      label: "きゅうけい",
      width: 180,
      height: 66,
      outlined: true,
      onPress: onTogglePause,
    });
    this.turningPointButton = createButton({
      label: "工程を終了",
      width: 180,
      height: 66,
      primary: true,
      onPress: onCompleteTurningPoint,
    });
    this.turningPointButton.container.visible = false;
    this.finishButton = createButton({
      label: "おわった！",
      width: 180,
      height: 66,
      primary: true,
      onPress: onFinish,
    });

    this.root.addChild(
      this.workArea.container,
      this.hud,
      this.taskBadge,
      this.elapsedBadge,
      this.progressTrack,
      this.progressFill,
      this.stageText,
      this.remainingText,
      this.elapsedLabel,
      this.elapsedText,
      this.turningPointText,
      this.alarmPanel,
      this.alarmWarningText,
      this.taskText,
      this.pauseButton.container,
      this.turningPointButton.container,
      this.finishButton.container,
    );
    this.resize(window.innerWidth, window.innerHeight);
    this.update();
  }

  resize(width, height) {
    this.width = width;
    this.height = height;
    this.workArea.resize(width, height);

    const isCompact = width < 720;
    const hudHeight = isCompact
      ? Math.min(168, Math.max(136, height * 0.24))
      : Math.min(150, Math.max(120, height * 0.17));
    this.hudTop = height - hudHeight;
    this.hud
      .clear()
      .rect(0, this.hudTop, width, hudHeight)
      .fill({ color: storybookPalette.paper })
      .moveTo(0, this.hudTop + 1)
      .lineTo(width * 0.22, this.hudTop + 0.3)
      .lineTo(width * 0.51, this.hudTop + 1.4)
      .lineTo(width * 0.77, this.hudTop + 0.6)
      .lineTo(width, this.hudTop + 1.2)
      .stroke({ color: storybookPalette.terracotta, width: 2.4 });

    const elapsedFontSize = Math.min(42, Math.max(20, width * 0.055));
    this.elapsedText.style.fontSize = elapsedFontSize;
    const elapsedBadgeWidth = Math.min(
      width * 0.48,
      Math.max(144, elapsedFontSize * 6.8 + 24),
    );
    const taskBadgeWidth = Math.max(
      96,
      width - elapsedBadgeWidth - 36,
    );
    const taskFontSize = Math.min(16, Math.max(11, width * 0.026));
    this.taskText.style.fontSize = taskFontSize;
    const maxTaskLabelLength = Math.max(
      3,
      Math.floor((taskBadgeWidth - 20) / taskFontSize),
    );
    const taskLabelCharacters = Array.from(this.taskLabel);
    this.taskText.text =
      taskLabelCharacters.length > maxTaskLabelLength
        ? `${taskLabelCharacters.slice(0, maxTaskLabelLength - 1).join("")}…`
        : this.taskLabel;
    this.taskBadge
      .clear()
      .roundRect(12, 12, taskBadgeWidth, 64, 14)
      .fill({ color: storybookPalette.paper, alpha: 0.88 })
      .stroke({ color: storybookPalette.softInk, width: 1.4 });
    this.taskText.position.set(20, 36);

    const elapsedBadgeX = width - elapsedBadgeWidth - 12;
    this.elapsedBadge
      .clear()
      .roundRect(elapsedBadgeX, 12, elapsedBadgeWidth, 64, 14)
      .fill({ color: storybookPalette.paper, alpha: 0.94 })
      .stroke({ color: storybookPalette.terracotta, width: 1.8 });
    this.elapsedLabel.position.set(
      elapsedBadgeX + elapsedBadgeWidth / 2,
      17,
    );
    this.elapsedText.position.set(
      elapsedBadgeX + elapsedBadgeWidth / 2,
      50,
    );

    const baseFontSize = isCompact
      ? Math.min(24, Math.max(17, width * 0.04))
      : Math.min(24, Math.max(18, width * 0.024));
    this.baseStageFontSize = baseFontSize;
    this.stageText.style.fontSize = baseFontSize;
    this.remainingText.style.fontSize = isCompact
      ? Math.min(19, Math.max(16, baseFontSize - 2))
      : baseFontSize - 1;
    this.elapsedLabel.style.fontSize = Math.min(14, Math.max(11, width * 0.02));

    const progressX = 12;
    const progressWidth = isCompact
      ? width - 24
      : Math.max(180, width * 0.48 - 18);
    const progressHeight = isCompact ? 12 : 18;
    const progressY = this.hudTop + hudHeight * (isCompact ? 0.5 : 0.44);
    this.progressWidth = progressWidth;
    this.progressFillHeight = progressHeight - 10;
    this.progressTrack
      .clear()
      .roundRect(progressX, progressY, progressWidth, progressHeight, 7)
      .fill({ color: storybookPalette.paperHighlight })
      .stroke({ color: storybookPalette.terracottaLight, width: 3 });
    this.progressFill.position.set(progressX + 5, progressY + 5);

    if (isCompact) {
      this.stageText.anchor.set(0, 0.5);
      this.remainingText.anchor.set(1, 0.5);
      this.stageText.position.set(12, this.hudTop + 17);
      this.remainingText.position.set(width - 12, this.hudTop + 43);
      this.turningPointText.position.set(width / 2, this.hudTop - 14);
    } else {
      this.stageText.anchor.set(0, 0.5);
      this.remainingText.anchor.set(1, 0.5);
      this.stageText.position.set(12, this.hudTop + hudHeight * 0.2);
      this.remainingText.position.set(
        progressWidth + 12,
        this.hudTop + hudHeight * 0.2,
      );
      this.turningPointText.position.set(width / 2, this.hudTop - 18);
    }

    this.alarmPanel
      .clear()
      .roundRect(0, 0, Math.min(width - 32, 500), 54, 18)
      .fill({ color: storybookPalette.paper, alpha: 0.96 })
      .stroke({ color: storybookPalette.terracotta, width: 2.2 });
    this.alarmPanel.position.set(
      (width - Math.min(width - 32, 500)) / 2,
      Math.max(88, height * 0.15),
    );
    this.alarmWarningText.position.set(
      width / 2,
      this.alarmPanel.y + 27,
    );

    this.#layoutButtons(hudHeight, isCompact);
    if (this.stageText.text) {
      this.#fitStageText();
    }
    this.#drawProgress(this.lastProgress ?? 0);
  }

  update() {
    const elapsedMs = this.timer.getElapsedMs();
    const isPaused = this.timer.state === "paused";
    const displayedSecond = Math.floor(elapsedMs / 1000);
    const displayedClockTime = formatClockTime(new Date());
    const processSnapshot = this.breadProcess.getSnapshot(elapsedMs);
    const animationFrame = Math.floor(processSnapshot.stageElapsedMs / 500);
    this.workArea.update(processSnapshot);

    if (processSnapshot.shouldPlayAlarm) {
      this.onAlarm?.();
    }

    const hasTurningPoint = Boolean(processSnapshot.turningPoint);
    if (this.turningPointButton.container.visible !== hasTurningPoint) {
      this.turningPointButton.container.visible = hasTurningPoint;
      this.#layoutButtons(
        this.height - this.hudTop,
        this.width < 720,
      );
    }

    this.turningPointText.visible = hasTurningPoint;
    if (hasTurningPoint) {
      const { activity } = processSnapshot.turningPoint;
      this.turningPointText.text = processSnapshot.alarmDue
        ? `「${activity}」の区切りです · +${formatDuration(processSnapshot.stageOverrunMs)}`
        : `「${activity}」まであと ${formatDuration(
            processSnapshot.stageDurationMs - processSnapshot.stageElapsedMs,
          )}`;
    }

    if (
      this.lastDisplayedSecond === displayedSecond &&
      this.lastDisplayedClockTime === displayedClockTime &&
      this.lastPausedState === isPaused &&
      this.lastDisplayedStage === processSnapshot.stage &&
      this.lastAnimationFrame === animationFrame
    ) {
      return;
    }

    this.lastDisplayedSecond = displayedSecond;
    this.lastDisplayedClockTime = displayedClockTime;
    this.lastPausedState = isPaused;
    this.lastDisplayedStage = processSnapshot.stage;
    this.lastAnimationFrame = animationFrame;

    const stage = stagePresentation[processSnapshot.stage];
    const turningPoints = this.task.turningPoints ?? [];
    const stageTurningPointIndex =
      processSnapshot.stage === breadStage.kneading
        ? 0
        : processSnapshot.stage === breadStage.fermenting &&
            turningPoints.length > 1
          ? 1
          : -1;
    const stageTurningPoint =
      stageTurningPointIndex >= 0
        ? turningPoints[stageTurningPointIndex]
        : null;
    const stageLabel = stageTurningPoint
      ? `${stage.label} · ${stageTurningPoint.activity}`
      : stage.label;
    this.stageText.text = `ステージ${stage.number} - ${stageLabel}`;
    this.remainingText.text = this.#formatStageRemaining(processSnapshot);
    this.elapsedText.text = formatDuration(elapsedMs);
    this.elapsedLabel.text = `現在 ${displayedClockTime} · 経過時間`;
    this.pauseButton.text.text = isPaused ? "さいかい" : "きゅうけい";
    this.#fitStageText();

    this.lastProgress = processSnapshot.progress;
    this.#drawProgress(processSnapshot.progress);
  }

  showAlarmWarning(message) {
    this.alarmWarningText.text = message;
    this.alarmPanel.visible = true;
    this.alarmWarningText.visible = true;
    this.workArea.showManager(true);
  }

  destroy() {
    this.root.removeChild(this.workArea.container);
    this.workArea.destroy();
    this.container.destroy({ children: true });
  }

  #createText(text, fontSize, fill, fontWeight = "700") {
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

  #drawProgress(progress) {
    const width = Math.max(0, this.progressWidth - 10);
    this.progressFill
      .clear()
      .roundRect(
        0,
        0,
        width * Math.max(0, Math.min(1, progress)),
        this.progressFillHeight,
        4,
      )
      .fill({ color: 0xf2df91 });
  }

  #formatStageRemaining(snapshot) {
    if (snapshot.stageOverrunMs > 0) {
      return `超過 ${formatDuration(snapshot.stageOverrunMs)}`;
    }

    const remainingMs = snapshot.stageDurationMs - snapshot.stageElapsedMs;
    if (remainingMs < 60_000) {
      return `のこり ${formatDuration(remainingMs)}`;
    }

    const remainingMinutes = Math.ceil(remainingMs / 60_000);
    return `のこり ${remainingMinutes}分`;
  }

  #fitStageText() {
    const availableWidth = Math.max(
      80,
      this.remainingText.x -
        this.remainingText.width -
        this.stageText.x -
        18,
    );
    const textWidth = Math.max(this.stageText.width, 1);
    this.stageText.style.fontSize = Math.max(
      12,
      Math.min(this.baseStageFontSize, this.baseStageFontSize * availableWidth / textWidth),
    );
  }

  #layoutButtons(hudHeight, isCompact) {
    const buttonGap = isCompact ? 8 : 12;
    const buttonCount = this.turningPointButton.container.visible ? 3 : 2;
    const buttonHeight = isCompact
      ? Math.min(62, Math.max(44, hudHeight * 0.34))
      : Math.min(78, Math.max(54, hudHeight * 0.74));
    const buttonY = isCompact
      ? this.hudTop + hudHeight - buttonHeight - 12
      : this.hudTop + (hudHeight - buttonHeight) / 2;
    const x = isCompact ? 12 : this.width * 0.515;
    const availableWidth = isCompact ? this.width - 24 : this.width - x - 12;
    const buttonWidth = Math.max(
      56,
      (availableWidth - buttonGap * (buttonCount - 1)) / buttonCount,
    );
    const buttons = [
      this.pauseButton,
      ...(this.turningPointButton.container.visible
        ? [this.turningPointButton]
        : []),
      this.finishButton,
    ];

    buttons.forEach((button, index) => {
      button.container.position.set(
        x + index * (buttonWidth + buttonGap),
        buttonY,
      );
      button.resize(buttonWidth, buttonHeight);
      button.text.style.fontSize = Math.min(22, Math.max(13, buttonHeight * 0.31));
      button.text.style.fill =
        button === this.pauseButton
          ? storybookPalette.softInk
          : storybookPalette.paperHighlight;
    });
  }
}
