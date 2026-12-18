import { Container, Graphics, Sprite } from "pixi.js";
import { breadOutcomeType } from "../game/progression/resolveBreadOutcome.js";
import {
  drawBakerCharacter,
  drawHandDrawnBun,
} from "./storybookIllustrations.js";
import { storybookPalette } from "./storybookTheme.js";

export class BreadOutcomeIllustration {
  constructor(outcome, assetManager) {
    this.container = new Container();

    if (
      outcome.type === breadOutcomeType.bread &&
      assetManager &&
      (outcome.quality === "perfect" || outcome.quality === "burnt")
    ) {
      const texture = assetManager.getTexture(
        outcome.quality === "perfect" ? "perfectBread" : "burntBread",
      );
      const illustration = new Sprite(texture);
      illustration.anchor.set(0.5);
      illustration.scale.set(
        Math.min(320 / texture.width, 180 / texture.height),
      );
      this.container.addChild(illustration);
      return;
    }

    this.graphics = new Graphics();
    this.container.addChild(this.graphics);

    if (outcome.type === breadOutcomeType.home) {
      this.#drawHome();
    } else {
      this.#drawBread(outcome);
    }
    this.container.scale.set(2.3);
  }

  #drawHome() {
    this.graphics
      .ellipse(0, 29, 58, 8)
      .fill({ color: storybookPalette.green, alpha: 0.4 });
    this.graphics
      .moveTo(-49, -10)
      .lineTo(-4, -43)
      .lineTo(43, -11)
      .closePath()
      .fill({ color: storybookPalette.terracotta })
      .stroke({ color: storybookPalette.ink, width: 2.2 });
    this.graphics
      .roundRect(-40, -11, 76, 43, 5)
      .fill({ color: storybookPalette.paper })
      .stroke({ color: storybookPalette.ink, width: 2 });
    this.graphics
      .roundRect(16, 7, 12, 24, 3)
      .fill({ color: storybookPalette.dustyBlue })
      .stroke({ color: storybookPalette.ink, width: 1.4 });
    this.graphics
      .roundRect(-29, -1, 16, 15, 3)
      .fill({ color: storybookPalette.dustyBlueLight })
      .stroke({ color: storybookPalette.ink, width: 1.2 });
    this.graphics
      .moveTo(-21, -1)
      .lineTo(-21, 14)
      .moveTo(-29, 6)
      .lineTo(-13, 6)
      .stroke({ color: storybookPalette.paperHighlight, width: 1.2 });
    drawBakerCharacter(this.graphics, {
      x: -9,
      y: 29,
      scale: 1.15,
      pose: "idle",
    });
    drawHandDrawnBun(this.graphics, {
      x: 45,
      y: 25,
      radiusX: 10,
      radiusY: 7,
    });
  }

  #drawBread(outcome) {
    const defects = outcome.defects;
    this.graphics
      .ellipse(0, 29, 49, 7)
      .fill({ color: storybookPalette.shadow, alpha: 0.22 });
    drawHandDrawnBun(this.graphics, {
      x: 0,
      y: 6,
      radiusX: 43,
      radiusY: 26,
      quality: outcome.quality,
    });

    if (outcome.quality.includes("burnt")) {
      this.graphics
        .moveTo(-28, -25)
        .lineTo(-33, -34)
        .lineTo(-27, -42)
        .moveTo(-5, -24)
        .lineTo(-1, -35)
        .lineTo(-7, -44)
        .moveTo(20, -25)
        .lineTo(25, -34)
        .lineTo(20, -42)
        .stroke({
          color: storybookPalette.smoke,
          width: 3,
          cap: "round",
        });
    } else if (defects.includes("hard") || defects.includes("dry")) {
      this.graphics
        .moveTo(-31, -24)
        .lineTo(-28, -17)
        .lineTo(-21, -21)
        .moveTo(26, -18)
        .lineTo(31, -25)
        .stroke({
          color: storybookPalette.paperHighlight,
          width: 1.4,
          alpha: 0.75,
        });
    }
  }
}
