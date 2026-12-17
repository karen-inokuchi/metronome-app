import { Container, Graphics } from "pixi.js";
import { breadOutcomeType } from "../game/progression/resolveBreadOutcome.js";

export class BreadOutcomeIllustration {
  constructor(outcome) {
    this.container = new Container();
    this.graphics = new Graphics();
    this.container.addChild(this.graphics);

    if (outcome.type === breadOutcomeType.home) {
      this.#drawHome();
    } else {
      this.#drawBread(outcome.defects);
    }
  }

  #drawHome() {
    this.graphics
      .moveTo(-42, -4)
      .lineTo(0, -34)
      .lineTo(42, -4)
      .closePath()
      .fill({ color: 0xb45336 });
    this.graphics
      .roundRect(-34, -5, 68, 45, 4)
      .fill({ color: 0xf2c078 });
    this.graphics
      .roundRect(-8, 14, 16, 26, 3)
      .fill({ color: 0x7c4930 });
    this.graphics
      .ellipse(50, 20, 12, 12)
      .fill({ color: 0xf2c078 });
    this.graphics
      .ellipse(50, 20, 12, 12)
      .stroke({ color: 0xe2e8f0, width: 2 });
  }

  #drawBread(defects) {
    const color = defects.includes("burnt")
      ? 0x493027
      : defects.includes("dry")
        ? 0xd8ae78
        : defects.includes("hard")
          ? 0xc07832
          : 0xf2c078;

    this.graphics
      .ellipse(0, 7, 42, 25)
      .fill({ color })
      .stroke({ color: 0xf8d49a, width: 2 });
    this.graphics
      .moveTo(-12, 2)
      .lineTo(-7, -7)
      .lineTo(-2, 2)
      .stroke({ color: 0xffe6bd, width: 3, cap: "round" });
    this.graphics
      .moveTo(3, 1)
      .lineTo(8, -8)
      .lineTo(13, 1)
      .stroke({ color: 0xffe6bd, width: 3, cap: "round" });

    if (defects.includes("burnt")) {
      this.graphics
        .moveTo(-22, -24)
        .lineTo(-16, -33)
        .lineTo(-20, -40)
        .stroke({ color: 0x94a3b8, width: 3, cap: "round" });
      this.graphics
        .moveTo(0, -26)
        .lineTo(6, -36)
        .lineTo(2, -44)
        .stroke({ color: 0x94a3b8, width: 3, cap: "round" });
      this.graphics
        .moveTo(22, -24)
        .lineTo(28, -33)
        .lineTo(24, -40)
        .stroke({ color: 0x94a3b8, width: 3, cap: "round" });
    }
  }
}
