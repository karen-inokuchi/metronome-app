import { Container, Graphics, Text } from "pixi.js";
import { validateTaskSettings } from "../game/tasks/taskSettings.js";
import { createButton } from "../ui/createButton.js";
import { PixiTextInput } from "../ui/PixiTextInput.js";
import {
  drawPaperPanel,
  storybookFontFamily,
  storybookPalette,
} from "../ui/storybookTheme.js";

export class TaskSetupScene {
  constructor({ onStart }) {
    this.container = new Container();
    this.root = new Container();
    this.container.addChild(this.root);

    this.card = new Graphics();
    this.title = new Text({
      text: "パン屋のタスクタイマー",
      style: {
        fill: storybookPalette.ink,
        fontFamily: storybookFontFamily,
        fontSize: 27,
        fontWeight: "700",
      },
    });
    this.title.anchor.set(0.5);

    this.subtitle = new Text({
      text: "今日の作業を決めて、時間を計ろう",
      style: {
        fill: storybookPalette.softInk,
        fontFamily: storybookFontFamily,
        fontSize: 15,
      },
    });
    this.subtitle.anchor.set(0.5);

    this.taskNameInput = new PixiTextInput({
      label: "タスク名",
      placeholder: "例：新商品の仕込み",
    });
    this.taskNameInput.resize(410);

    this.targetInput = new PixiTextInput({
      label: "目標時間（分）",
      value: "25",
      inputMode: "numeric",
    });
    this.targetInput.container.position.set(-65, -132);
    this.targetInput.resize(130);

    this.decrementButton = createButton({
      label: "−",
      width: 48,
      height: 48,
      onPress: () => this.#changeTarget(-1),
    });

    this.incrementButton = createButton({
      label: "+",
      width: 48,
      height: 48,
      onPress: () => this.#changeTarget(1),
    });

    this.turningPointLabel = new Text({
      text: "ターニングポイント（任意・最大2つ）",
      style: {
        fill: storybookPalette.softInk,
        fontFamily: storybookFontFamily,
        fontSize: 15,
        fontWeight: "600",
      },
    });
    this.turningPointLabel.position.set(-220, -48);
    this.turningPointCountText = new Text({
      text: "0 / 2",
      style: {
        fill: storybookPalette.mutedInk,
        fontFamily: storybookFontFamily,
        fontSize: 14,
      },
    });
    this.turningPointCountText.anchor.set(1, 0);
    this.turningPointCountText.position.set(220, -48);

    this.addTurningPointButton = createButton({
      label: "区切りを追加",
      width: 155,
      height: 40,
      onPress: () => this.#setTurningPointCount(this.turningPointCount + 1),
    });
    this.addTurningPointButton.container.position.set(-195, -26);
    this.removeTurningPointButton = createButton({
      label: "最後を削除",
      width: 155,
      height: 40,
      onPress: () => this.#setTurningPointCount(this.turningPointCount - 1),
    });
    this.removeTurningPointButton.container.position.set(40, -26);

    const defaultTargetMinutes = Number.parseInt(this.targetInput.value, 10);
    const firstInterval = Math.max(1, Math.floor(defaultTargetMinutes / 2));
    const secondInterval = Math.max(1, Math.floor(defaultTargetMinutes / 3));
    this.turningPointRows = [
      {
        activityInput: new PixiTextInput({
          label: "第1区間の作業",
          value: "こね終わり",
          placeholder: "例：こね終わり",
        }),
        durationInput: new PixiTextInput({
          label: "時間（分）",
          value: String(firstInterval),
          inputMode: "numeric",
        }),
      },
      {
        activityInput: new PixiTextInput({
          label: "第2区間の作業",
          value: "発酵終了",
          placeholder: "例：発酵終了",
        }),
        durationInput: new PixiTextInput({
          label: "時間（分）",
          value: String(secondInterval),
          inputMode: "numeric",
        }),
      },
    ];
    this.turningPointRows.forEach((row) => {
      row.activityInput.resize(250);
      row.durationInput.resize(95);
    });
    this.turningPointCount = 0;

    this.errorText = new Text({
      text: "",
      style: {
        fill: storybookPalette.terracotta,
        fontFamily: storybookFontFamily,
        fontSize: 14,
        align: "center",
        wordWrap: true,
        wordWrapWidth: 420,
      },
    });
    this.errorText.anchor.set(0.5);

    this.startButton = createButton({
      label: "タスクを開始",
      width: 220,
      height: 56,
      primary: true,
      onPress: () => this.#startTask(onStart),
    });

    this.root.addChild(
      this.card,
      this.title,
      this.subtitle,
      this.taskNameInput.container,
      this.targetInput.container,
      this.decrementButton.container,
      this.incrementButton.container,
      this.turningPointLabel,
      this.turningPointCountText,
      this.addTurningPointButton.container,
      this.removeTurningPointButton.container,
      this.errorText,
      this.startButton.container,
    );
    for (const row of this.turningPointRows) {
      this.root.addChild(row.activityInput.container, row.durationInput.container);
    }
    this.#setTurningPointCount(0);
    this.resize(window.innerWidth, window.innerHeight);
  }

  resize(width, height) {
    const scale = Math.min(
      1,
      (width - 32) / 520,
      (height - 32) / this.cardHeight,
    );
    this.root.scale.set(Math.max(0.5, scale));
    this.root.position.set(width / 2, height / 2);
    drawPaperPanel(this.card, {
      x: -260,
      y: -this.cardHeight / 2,
      width: 520,
      height: this.cardHeight,
      radius: 24,
    });
  }

  destroy() {
    this.taskNameInput.destroy();
    this.targetInput.destroy();
    for (const row of this.turningPointRows) {
      row.activityInput.destroy();
      row.durationInput.destroy();
    }
    this.container.destroy({ children: true });
  }

  #changeTarget(amount) {
    const current = Number.parseInt(this.targetInput.value, 10);
    const next = Math.max(1, (Number.isSafeInteger(current) ? current : 1) + amount);
    this.targetInput.setValue(String(next));
    this.errorText.text = "";
  }

  #startTask(onStart) {
    const result = validateTaskSettings({
      taskName: this.taskNameInput.value,
      targetMinutes: this.targetInput.value,
      turningPoints: this.turningPointRows
        .slice(0, this.turningPointCount)
        .map((row) => ({
          activity: row.activityInput.value,
          durationMinutes: row.durationInput.value,
        })),
    });

    if (!result.ok) {
      this.errorText.text = result.error;
      return;
    }

    this.errorText.text = "";
    onStart(result.value);
  }

  #setTurningPointCount(count) {
    this.turningPointCount = Math.max(0, Math.min(2, count));
    this.turningPointRows.forEach((row, index) => {
      const isVisible = index < this.turningPointCount;
      row.activityInput.container.visible = isVisible;
      row.durationInput.container.visible = isVisible;
      row.activityInput.setEnabled(isVisible);
      row.durationInput.setEnabled(isVisible);
    });
    this.turningPointCountText.text = `${this.turningPointCount} / 2`;
    this.addTurningPointButton.container.visible = this.turningPointCount < 2;
    this.removeTurningPointButton.container.visible = this.turningPointCount > 0;
    const layouts = [
      {
        height: 520,
        title: -245,
        subtitle: -210,
        taskName: -170,
        target: -76,
        targetButtons: -32,
        turningPointLabel: 20,
        turningPointButtons: 42,
        firstRow: 0,
        error: 110,
        startButton: 150,
      },
      {
        height: 610,
        title: -280,
        subtitle: -245,
        taskName: -205,
        target: -110,
        targetButtons: -66,
        turningPointLabel: -15,
        turningPointButtons: 5,
        firstRow: 55,
        error: 171,
        startButton: 215,
      },
      {
        height: 700,
        title: -310,
        subtitle: -275,
        taskName: -232,
        target: -132,
        targetButtons: -88,
        turningPointLabel: -48,
        turningPointButtons: -26,
        firstRow: 25,
        error: 231,
        startButton: 278,
      },
    ];
    const layout = layouts[this.turningPointCount];
    this.cardHeight = layout.height;
    this.title.position.set(0, layout.title);
    this.subtitle.position.set(0, layout.subtitle);
    this.taskNameInput.container.position.set(-205, layout.taskName);
    this.targetInput.container.position.set(-65, layout.target);
    this.decrementButton.container.position.set(-135, layout.targetButtons);
    this.incrementButton.container.position.set(87, layout.targetButtons);
    this.turningPointLabel.position.set(-220, layout.turningPointLabel);
    this.turningPointCountText.position.set(220, layout.turningPointLabel);
    this.addTurningPointButton.container.position.set(
      -195,
      layout.turningPointButtons,
    );
    this.removeTurningPointButton.container.position.set(
      40,
      layout.turningPointButtons,
    );
    this.turningPointRows.forEach((row, index) => {
      const y = layout.firstRow + index * 88;
      row.activityInput.container.position.set(-220, y);
      row.durationInput.container.position.set(105, y);
    });
    this.errorText.position.set(0, layout.error);
    this.startButton.container.position.set(-110, layout.startButton);
    this.resize(window.innerWidth, window.innerHeight);
  }
}
