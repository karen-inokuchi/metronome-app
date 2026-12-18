import { Container, Graphics, Sprite, Text } from "pixi.js";
import { validateTaskSettings } from "../game/tasks/taskSettings.js";
import { createButton } from "../ui/createButton.js";
import { PixiTextInput } from "../ui/PixiTextInput.js";
import {
  storybookFontFamily,
  storybookPalette,
} from "../ui/storybookTheme.js";

const setupLayout = Object.freeze([
  { height: 330, add: 222, start: 281 },
  { height: 430, add: 310, start: 370 },
  { height: 530, add: 400, start: 460 },
]);

export class TaskSetupScene {
  constructor({ onStart, assetManager }) {
    this.container = new Container();
    this.background = new Sprite(assetManager.getTexture("bakeryBackground"));
    this.background.anchor.set(0.5);
    this.root = new Container();
    this.container.addChild(this.background, this.root);

    this.card = new Graphics();
    this.title = new Sprite(assetManager.getTexture("setupTitle"));
    this.title.anchor.set(0.5);
    this.taskNameLabel = new Sprite(
      assetManager.getTexture("taskNameLabel"),
    );
    this.targetTimeLabel = new Sprite(
      assetManager.getTexture("targetTimeLabel"),
    );

    this.taskNameInput = new PixiTextInput({
      label: "",
      placeholder: "今日は何する？",
      appearance: "startScreen",
    });
    this.taskNameInput.resize(310);

    this.targetInput = new PixiTextInput({
      label: "",
      value: "25",
      inputMode: "numeric",
      appearance: "startScreen",
    });
    this.targetInput.resize(84);

    this.decrementButton = createButton({
      label: "",
      width: 40,
      height: 40,
      texture: assetManager.getTexture("decrementButton"),
      onPress: () => this.#changeTarget(-1),
    });
    this.incrementButton = createButton({
      label: "",
      width: 40,
      height: 40,
      texture: assetManager.getTexture("incrementButton"),
      onPress: () => this.#changeTarget(1),
    });

    this.addTurningPointButton = createButton({
      label: "",
      width: 250,
      height: 47,
      texture: assetManager.getTexture("addTurningPointButton"),
      onPress: () => this.#setTurningPointCount(this.turningPointCount + 1),
    });
    this.removeTurningPointButton = createButton({
      label: "最後を削除",
      width: 128,
      height: 40,
      onPress: () => this.#setTurningPointCount(this.turningPointCount - 1),
    });

    const defaultTargetMinutes = Number.parseInt(this.targetInput.value, 10);
    const firstInterval = Math.max(1, Math.floor(defaultTargetMinutes / 2));
    const secondInterval = Math.max(1, Math.floor(defaultTargetMinutes / 3));
    this.turningPointRows = [
      {
        activityInput: new PixiTextInput({
          label: "第1ターニングポイント名",
          value: "こね終了",
          placeholder: "例：こね終了",
          appearance: "startScreen",
        }),
        durationInput: new PixiTextInput({
          label: "時間（分）",
          value: String(firstInterval),
          inputMode: "numeric",
          appearance: "startScreen",
        }),
      },
      {
        activityInput: new PixiTextInput({
          label: "第2ターニングポイント名",
          value: "発酵終了",
          placeholder: "例：発酵終了",
          appearance: "startScreen",
        }),
        durationInput: new PixiTextInput({
          label: "時間（分）",
          value: String(secondInterval),
          inputMode: "numeric",
          appearance: "startScreen",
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
        fontWeight: "700",
        align: "center",
        wordWrap: true,
        wordWrapWidth: 420,
      },
    });
    this.errorText.anchor.set(0.5);

    this.startButton = createButton({
      label: "",
      width: 156,
      height: 35,
      primary: true,
      texture: assetManager.getTexture("startTaskButton"),
      onPress: () => this.#startTask(onStart),
    });

    this.root.addChild(
      this.card,
      this.title,
      this.taskNameLabel,
      this.targetTimeLabel,
      this.taskNameInput.container,
      this.targetInput.container,
      this.decrementButton.container,
      this.incrementButton.container,
      this.addTurningPointButton.container,
      this.removeTurningPointButton.container,
      this.errorText,
      this.startButton.container,
    );
    for (const row of this.turningPointRows) {
      this.root.addChild(row.activityInput.container, row.durationInput.container);
    }

    this.#setTurningPointCount(0);
  }

  resize(width, height) {
    const cardHeight = this.cardHeight;
    const cardTop = -cardHeight / 2;
    const scale = Math.min(
      1,
      (width - 32) / 520,
      (height - 32) / (cardHeight + 100),
    );
    this.root.scale.set(Math.max(0.5, scale));
    this.root.position.set(width / 2, height / 2);

    const backgroundScale = Math.max(
      width / this.background.texture.width,
      height / this.background.texture.height,
    );
    this.background.scale.set(backgroundScale);
    this.background.position.set(width / 2, height / 2);

    this.card
      .clear()
      .roundRect(-260, cardTop, 520, cardHeight, 24)
      .fill({ color: 0xfff0bf })
      .stroke({ color: 0xe98270, width: 3.5 });

    this.title.width = 430;
    this.title.height = 57;
    this.title.position.set(0, cardTop - 36);

    this.taskNameLabel.width = 96;
    this.taskNameLabel.height = 31;
    this.taskNameLabel.position.set(-155, cardTop + 18);
    this.taskNameInput.resize(310);
    this.taskNameInput.container.position.set(-155, cardTop + 28);

    this.targetTimeLabel.width = 184;
    this.targetTimeLabel.height = 31;
    this.targetTimeLabel.position.set(-92, cardTop + 109);
    this.targetInput.resize(84);
    this.targetInput.container.position.set(-42, cardTop + 106);

    const targetCenterY = cardTop + 160;
    this.decrementButton.resize(40, 40);
    this.decrementButton.container.position.set(-102, targetCenterY - 20);
    this.incrementButton.resize(40, 40);
    this.incrementButton.container.position.set(62, targetCenterY - 20);

    this.#layoutTurningPoints(cardTop);
    this.errorText.position.set(0, cardTop + this.startButtonOffset - 28);

    this.startButton.resize(156, 35);
    this.startButton.container.position.set(
      -78,
      cardTop + this.startButtonOffset - 17.5,
    );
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
    const layout = setupLayout[this.turningPointCount];
    this.cardHeight = layout.height;
    this.startButtonOffset = layout.start;
    this.resize(window.innerWidth, window.innerHeight);
  }

  #layoutTurningPoints(cardTop) {
    this.turningPointRows.forEach((row, index) => {
      const isVisible = index < this.turningPointCount;
      row.activityInput.container.visible = isVisible;
      row.durationInput.container.visible = isVisible;
      row.activityInput.setEnabled(isVisible);
      row.durationInput.setEnabled(isVisible);
      if (isVisible) {
        const rowY = cardTop + 190 + index * 88;
        row.activityInput.container.position.set(-220, rowY);
        row.durationInput.container.position.set(105, rowY);
      }
    });

    const layout = setupLayout[this.turningPointCount];
    this.addTurningPointButton.container.visible = this.turningPointCount < 2;
    this.removeTurningPointButton.container.visible = this.turningPointCount > 0;

    const addCenterX = this.turningPointCount === 1 ? -70 : 0;
    this.addTurningPointButton.resize(250, 47);
    this.addTurningPointButton.container.position.set(
      addCenterX - 125,
      cardTop + layout.add - 23.5,
    );

    const removeCenterX = this.turningPointCount === 1 ? 125 : 0;
    this.removeTurningPointButton.container.position.set(
      removeCenterX - 64,
      cardTop + layout.add - 20,
    );
  }
}
