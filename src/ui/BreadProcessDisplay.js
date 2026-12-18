import { Container, Graphics, Text } from "pixi.js";
import { breadStage } from "../game/progression/BreadProcess.js";
import {
  drawBakerCharacter,
  drawHandDrawnBun,
} from "./storybookIllustrations.js";
import {
  storybookFontFamily,
  storybookPalette,
} from "./storybookTheme.js";

const stageLabels = Object.freeze({
  [breadStage.kneading]: "こねています",
  [breadStage.fermenting]: "発酵しています",
  [breadStage.baking]: "焼いています",
});

export class BreadProcessDisplay {
  constructor() {
    this.container = new Container();
    this.stageText = new Text({
      text: "",
      style: {
        fill: storybookPalette.ink,
        fontFamily: storybookFontFamily,
        fontSize: 15,
        fontWeight: "700",
      },
    });
    this.stageText.anchor.set(0.5);

    this.art = new Graphics();
    this.art.position.set(-198, 27);
    this.progressTrack = new Graphics()
      .roundRect(-168, 23, 300, 8, 4)
      .fill({ color: storybookPalette.paperInset })
      .stroke({ color: storybookPalette.softInk, width: 0.8 });
    this.progressFill = new Graphics();
    this.progressText = new Text({
      text: "0%",
      style: {
        fill: storybookPalette.mutedInk,
        fontFamily: storybookFontFamily,
        fontSize: 12,
        fontWeight: "700",
      },
    });
    this.progressText.anchor.set(0.5);
    this.progressText.position.set(151, 27);

    this.container.addChild(
      this.stageText,
      this.art,
      this.progressTrack,
      this.progressFill,
      this.progressText,
    );
  }

  update(snapshot) {
    const progressPercent = Math.floor(snapshot.progress * 100);
    const animationFrame =
      snapshot.stage === breadStage.kneading
        ? Math.floor(snapshot.stageElapsedMs / 500)
        : 0;
    const displayKey = `${snapshot.stage}:${progressPercent}:${animationFrame}`;

    if (displayKey === this.lastDisplayKey) {
      return;
    }

    this.lastDisplayKey = displayKey;
    this.stageText.text = stageLabels[snapshot.stage];
    this.progressText.text = `${progressPercent}%`;
    this.progressFill
      .clear()
      .roundRect(-168, 23, 300 * snapshot.progress, 8, 4)
      .fill({
        color:
          snapshot.stage === breadStage.baking
            ? storybookPalette.orange
            : storybookPalette.green,
      });
    this.#drawProcessArt(snapshot);
  }

  #drawProcessArt(snapshot) {
    const progress = snapshot.progress;
    const graphics = this.art;
    graphics.clear();

    if (snapshot.stage === breadStage.kneading) {
      const bounce = Math.floor(snapshot.stageElapsedMs / 500) % 2 === 0 ? 0 : 2;
      graphics
        .ellipse(23, 19 + bounce, 15, 3)
        .fill({ color: storybookPalette.shadow, alpha: 0.22 });
      drawBakerCharacter(graphics, {
        x: -5,
        y: 7 + bounce,
        scale: 0.68,
        pose: "kneading",
      });
      drawHandDrawnBun(graphics, {
        x: 23,
        y: 14 + bounce,
        radiusX: 11,
        radiusY: 7,
        quality:
          snapshot.stageOverrunMs > snapshot.stageDurationMs * 0.1
            ? "hard"
            : "perfect",
      });
      if (snapshot.stageOverrunMs > 0) {
        graphics
          .moveTo(15, 19 + bounce)
          .lineTo(13, 22 + bounce)
          .moveTo(28, 19 + bounce)
          .lineTo(30, 21 + bounce)
          .stroke({
            color: storybookPalette.terracotta,
            width: 1.3,
            cap: "round",
          });
      }
      return;
    }

    if (snapshot.stage === breadStage.fermenting) {
      const overproof = Math.min(
        0.65,
        snapshot.stageOverrunMs / Math.max(snapshot.stageDurationMs, 1),
      );
      const rise = 1 + progress * 0.35 + overproof;
      graphics
        .ellipse(0, 20, 20 * rise, 3.5)
        .fill({ color: storybookPalette.shadow, alpha: 0.2 });
      drawHandDrawnBun(graphics, {
        x: 0,
        y: 13,
        radiusX: 13 * rise,
        radiusY: 8 * rise,
        quality:
          snapshot.stageOverrunMs > snapshot.stageDurationMs * 0.1
            ? "dry"
            : "perfect",
      });
      graphics
        .circle(-9, -5, 1.3)
        .fill({ color: storybookPalette.paperHighlight, alpha: 0.75 });
      graphics
        .circle(10, -3, 1.1)
        .fill({ color: storybookPalette.paperHighlight, alpha: 0.75 });
      return;
    }

    graphics
      .roundRect(-20, -16, 40, 34, 6)
      .fill({ color: storybookPalette.dustyBlue })
      .stroke({ color: storybookPalette.ink, width: 2 });
    graphics
      .roundRect(-14, -10, 28, 22, 4)
      .fill({ color: storybookPalette.ink })
      .stroke({ color: storybookPalette.paperHighlight, width: 1 });
    const overbake = Math.min(
      1,
      snapshot.stageOverrunMs / Math.max(snapshot.stageDurationMs, 1),
    );
    const breadQuality =
      snapshot.stageOverrunMs > snapshot.stageDurationMs * 0.1
        ? "burnt"
        : "perfect";
    drawHandDrawnBun(graphics, {
      x: 0,
      y: 2,
      radiusX: 8 + progress * 2,
      radiusY: 5 + progress,
      quality: breadQuality,
    });
    graphics
      .circle(16, -9, 1.5)
      .fill({ color: storybookPalette.orange })
      .stroke({ color: storybookPalette.ink, width: 0.8 });
    graphics
      .circle(16, -3, 1.5)
      .fill({ color: storybookPalette.terracottaLight })
      .stroke({ color: storybookPalette.ink, width: 0.8 });

    if (overbake > 0) {
      this.#drawSmoke(graphics, overbake);
    }
  }

  #drawSmoke(graphics, overbake) {
    const puffAlpha = Math.min(0.82, 0.3 + overbake * 0.6);
    graphics
      .moveTo(-10, -14)
      .lineTo(-13, -19)
      .lineTo(-10, -24)
      .moveTo(0, -14)
      .lineTo(3, -20)
      .lineTo(0, -26)
      .moveTo(10, -14)
      .lineTo(13, -19)
      .lineTo(10, -24)
      .stroke({
        color: storybookPalette.smoke,
        width: 2,
        alpha: puffAlpha,
        cap: "round",
      });
    for (const [x, y, radius] of [
      [-13, -27, 2.8],
      [0, -29, 3.2],
      [13, -27, 2.8],
    ]) {
      graphics
        .circle(x, y, radius)
        .fill({ color: storybookPalette.smoke, alpha: puffAlpha * 0.48 })
        .stroke({
          color: storybookPalette.ink,
          width: 0.7,
          alpha: puffAlpha * 0.58,
        });
    }
  }
}
