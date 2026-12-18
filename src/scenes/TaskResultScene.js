import { Container, Graphics, Sprite, Text } from "pixi.js";
import { taskTimeClass } from "../game/time/classifyTaskTime.js";
import { breadQualityLabel } from "../game/progression/judgeBreadQuality.js";
import { BreadOutcomeIllustration } from "../ui/BreadOutcomeIllustration.js";
import { formatDuration } from "../ui/formatDuration.js";
import {
  drawPaperGrain,
  storybookFontFamily,
  storybookPalette,
} from "../ui/storybookTheme.js";

const panelColor = 0xfff1c5;
const panelBorderColor = 0xe98270;
const landscapePanelRatio = 0.68;

export class TaskResultScene {
  constructor({
    task,
    elapsedMs,
    result,
    breadOutcome,
    managerDialogue,
    assetManager,
    onRestart,
  }) {
    this.container = new Container();
    this.root = new Container();
    this.container.addChild(this.root);

    this.background = this.#createSprite(assetManager, "bakeryBackground");
    this.manager = this.#createSprite(assetManager, "manager");
    this.managerBody = new Graphics();
    this.panel = new Graphics();
    this.speechBubble = this.#createSprite(assetManager, "speechBubble");
    this.speechBubble.visible = result.classification === taskTimeClass.early;
    this.isEarly = result.classification === taskTimeClass.early;

    this.title = this.#createText(managerDialogue.text, 28, storybookPalette.ink);
    this.title.anchor.set(0.5);
    this.title.visible = !this.isEarly;

    this.bubbleText = this.#createText(
      managerDialogue.text,
      22,
      storybookPalette.ink,
    );
    this.bubbleText.anchor.set(0.5);
    this.bubbleText.style.align = "center";
    this.bubbleText.visible = this.isEarly;

    this.taskName = this.#createText(
      `「${task.taskName}」`,
      16,
      storybookPalette.ink,
    );
    this.taskName.anchor.set(0.5);

    this.breadIllustration = new BreadOutcomeIllustration(
      breadOutcome,
      assetManager,
    );
    this.breadIllustration.container.visible = !this.isEarly;
    this.illustrationBaseScale = this.breadIllustration.container.scale.x;

    this.breadQuality = this.#createText(
      breadQualityLabel[breadOutcome.quality],
      18,
      breadOutcome.quality.includes("burnt")
        ? storybookPalette.terracotta
        : storybookPalette.orange,
    );
    this.breadQuality.anchor.set(0.5);
    this.breadQuality.visible = !this.isEarly;

    this.elapsed = this.#createText(
      `かかった時間  ${formatDuration(elapsedMs)}`,
      20,
      storybookPalette.ink,
    );
    this.target = this.#createText(
      `目標時間  ${task.targetMinutes} 分`,
      17,
      storybookPalette.softInk,
    );
    const differenceSign =
      result.differenceMs > 0 ? "+" : result.differenceMs < 0 ? "−" : "±";
    this.difference = this.#createText(
      `目標との差  ${differenceSign}${formatDuration(Math.abs(result.differenceMs))}`,
      17,
      storybookPalette.mutedInk,
    );
    for (const text of [this.elapsed, this.target, this.difference]) {
      text.anchor.set(0, 0.5);
    }

    this.restartButton = this.#createSprite(assetManager, "restartButton");
    this.restartButton.eventMode = "static";
    this.restartButton.cursor = "pointer";
    this.restartButton.on("pointertap", onRestart);
    this.restartButton.on("pointerover", () => {
      this.restartButton.alpha = 0.82;
    });
    this.restartButton.on("pointerout", () => {
      this.restartButton.alpha = 1;
    });

    this.root.addChild(
      this.background,
      this.managerBody,
      this.manager,
      this.panel,
      this.speechBubble,
      this.breadIllustration.container,
      this.title,
      this.bubbleText,
      this.taskName,
      this.breadQuality,
      this.elapsed,
      this.target,
      this.difference,
      this.restartButton,
    );
    this.resize(window.innerWidth, window.innerHeight);
  }

  resize(width, height) {
    const isCompact = width < 760;
    const backgroundScale = Math.max(
      width / this.background.texture.width,
      height / this.background.texture.height,
    );
    this.background.scale.set(backgroundScale);
    this.background.position.set(width / 2, height / 2);

    const managerScale = Math.min(
      (width * 0.58) / this.manager.texture.width,
      (height * 0.56) / this.manager.texture.height,
    );
    this.manager.scale.set(managerScale);
    this.manager.position.set(
      width * (isCompact ? 0.88 : 0.87),
      height * (isCompact ? 0.66 : 0.58),
    );
    this.#drawManagerBody(width, height, isCompact);

    if (this.isEarly) {
      this.#layoutEarlyResult(width, height, isCompact);
    } else {
      this.#layoutBreadResult(width, height, isCompact);
    }
    this.#layoutRestartButton(width, height);
  }

  destroy() {
    this.container.destroy({ children: true });
  }

  #layoutEarlyResult(width, height, isCompact) {
    const bubbleWidth = width * (isCompact ? 0.9 : 0.64);
    const bubbleHeight =
      bubbleWidth *
      (this.speechBubble.texture.height / this.speechBubble.texture.width);
    const bubbleX = width * (isCompact ? 0.05 : 0.045);
    const bubbleY = height * (isCompact ? 0.11 : 0.17);
    this.speechBubble.scale.set(bubbleWidth / this.speechBubble.texture.width);
    this.speechBubble.position.set(
      bubbleX + bubbleWidth / 2,
      bubbleY + bubbleHeight / 2,
    );

    this.bubbleText.style.fontSize = isCompact ? 15 : 22;
    this.bubbleText.style.wordWrap = true;
    this.bubbleText.style.wordWrapWidth = bubbleWidth * 0.76;
    this.bubbleText.position.set(
      bubbleX + bubbleWidth * 0.46,
      bubbleY + bubbleHeight * 0.49,
    );

    const panelX = width * (isCompact ? 0.04 : 0.055);
    const panelY = height * (isCompact ? 0.49 : 0.59);
    const panelWidth = width * (isCompact ? 0.72 : 0.59);
    const panelHeight = height * (isCompact ? 0.34 : 0.27);
    this.#drawPanel(panelX, panelY, panelWidth, panelHeight);

    const left = panelX + (isCompact ? 18 : 28);
    const lineHeight = isCompact ? 35 : 44;
    this.taskName.anchor.set(0, 0.5);
    this.taskName.style.fontSize = isCompact ? 14 : 18;
    this.taskName.position.set(left, panelY + lineHeight * 0.72);
    this.elapsed.style.fontSize = isCompact ? 16 : 21;
    this.target.style.fontSize = isCompact ? 14 : 17;
    this.difference.style.fontSize = isCompact ? 14 : 17;
    this.elapsed.position.set(left, panelY + lineHeight * 1.7);
    this.target.position.set(left, panelY + lineHeight * 2.45);
    this.difference.position.set(left, panelY + lineHeight * 3.2);
  }

  #layoutBreadResult(width, height, isCompact) {
    const panelX = width * 0.035;
    const panelY = height * (isCompact ? 0.1 : 0.14);
    const panelWidth = width * (isCompact ? 0.72 : landscapePanelRatio);
    const panelHeight = height * (isCompact ? 0.69 : 0.68);
    this.#drawPanel(panelX, panelY, panelWidth, panelHeight);

    const centerX = panelX + panelWidth / 2;
    this.title.style.fontSize = isCompact ? 19 : 28;
    this.title.style.wordWrap = true;
    this.title.style.wordWrapWidth = panelWidth - 48;
    this.title.position.set(centerX, panelY + panelHeight * 0.085);

    this.taskName.style.fontSize = isCompact ? 13 : 16;
    this.taskName.position.set(centerX, panelY + panelHeight * 0.16);

    const illustrationScale = isCompact ? 1.25 : 2.3;
    this.breadIllustration.container.scale.set(
      this.illustrationBaseScale * illustrationScale,
    );
    this.breadIllustration.container.position.set(
      centerX,
      panelY + panelHeight * 0.39,
    );

    this.breadQuality.style.fontSize = isCompact ? 14 : 18;
    this.breadQuality.position.set(centerX, panelY + panelHeight * 0.73);

    const left = panelX + (isCompact ? 18 : 30);
    this.elapsed.style.fontSize = isCompact ? 15 : 20;
    this.target.style.fontSize = isCompact ? 13 : 16;
    this.difference.style.fontSize = isCompact ? 13 : 16;
    this.elapsed.position.set(left, panelY + panelHeight * 0.79);
    this.target.position.set(left, panelY + panelHeight * 0.87);
    this.difference.position.set(left, panelY + panelHeight * 0.95);
  }

  #layoutRestartButton(width, height) {
    const buttonWidth = Math.min(width * 0.42, 270);
    this.restartButton.scale.set(buttonWidth / this.restartButton.texture.width);
    this.restartButton.position.set(width / 2, height - 52);
  }

  #drawPanel(x, y, width, height) {
    const radius = Math.min(34, height * 0.12);
    this.panel
      .clear()
      .roundRect(x + 3, y + 5, width, height, radius)
      .fill({ color: storybookPalette.shadow, alpha: 0.24 })
      .roundRect(x, y, width, height, radius)
      .fill({ color: panelColor })
      .stroke({ color: panelBorderColor, width: 5 });
    drawPaperGrain(this.panel, {
      x: x + radius,
      y: y + radius,
      width: width - radius * 2,
      height: height - radius * 2,
      count: Math.max(20, Math.floor((width * height) / 5_500)),
      seed: x * 17 + y * 31 + width * 13 + height,
    });
  }

  #drawManagerBody(width, height, isCompact) {
    const centerX = width * (isCompact ? 0.88 : 0.87);
    const armStrokeWidth = Math.max(24, width * 0.035);
    const maxBodyWidth = Math.max(
      0,
      (width - centerX - armStrokeWidth / 2 - 10) / 0.47,
    );
    const bodyWidth = Math.min(
      width * (isCompact ? 0.18 : 0.32),
      isCompact ? 180 : 360,
      maxBodyWidth,
    );
    const bodyTop = height * 0.64;
    const bodyHeight = height - bodyTop;
    const graphics = this.managerBody;
    graphics
      .clear()
      .roundRect(
        centerX - bodyWidth / 2,
        bodyTop,
        bodyWidth,
        bodyHeight,
        bodyWidth * 0.3,
      )
      .fill({ color: storybookPalette.paperHighlight })
      .stroke({ color: storybookPalette.softInk, width: 1.8, alpha: 0.65 });
    graphics
      .moveTo(centerX - bodyWidth * 0.31, bodyTop + bodyHeight * 0.15)
      .lineTo(centerX - bodyWidth * 0.47, bodyTop + bodyHeight * 0.55)
      .moveTo(centerX + bodyWidth * 0.31, bodyTop + bodyHeight * 0.15)
      .lineTo(centerX + bodyWidth * 0.47, bodyTop + bodyHeight * 0.55)
      .stroke({
        color: storybookPalette.softInk,
        width: armStrokeWidth,
        cap: "round",
      });
    graphics
      .moveTo(centerX - bodyWidth * 0.31, bodyTop + bodyHeight * 0.15)
      .lineTo(centerX - bodyWidth * 0.47, bodyTop + bodyHeight * 0.55)
      .moveTo(centerX + bodyWidth * 0.31, bodyTop + bodyHeight * 0.15)
      .lineTo(centerX + bodyWidth * 0.47, bodyTop + bodyHeight * 0.55)
      .stroke({
        color: storybookPalette.paperHighlight,
        width: Math.min(armStrokeWidth, Math.max(20, width * 0.03)),
        cap: "round",
      });
  }

  #createSprite(assetManager, assetKey) {
    const sprite = new Sprite(assetManager.getTexture(assetKey));
    sprite.anchor.set(0.5);
    return sprite;
  }

  #createText(text, fontSize, fill) {
    return new Text({
      text,
      style: {
        fill,
        fontFamily: storybookFontFamily,
        fontSize,
        fontWeight: "700",
      },
    });
  }
}
