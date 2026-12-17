import { Container, Graphics } from "pixi.js";
import {
  drawPaperGrain,
  storybookPalette,
} from "./storybookTheme.js";

export class StorybookBackdrop {
  constructor() {
    this.container = new Container();
    this.paper = new Graphics();
    this.grain = new Graphics();
    this.container.addChild(this.paper, this.grain);
  }

  resize(width, height) {
    this.paper
      .clear()
      .rect(0, 0, width, height)
      .fill({ color: storybookPalette.background });
    drawPaperGrain(this.grain.clear(), {
      x: 8,
      y: 8,
      width: Math.max(0, width - 16),
      height: Math.max(0, height - 16),
      count: Math.max(120, Math.floor((width * height) / 1_900)),
      seed: 8_341,
    });
    this.#drawCornerSprigs(width, height);
  }

  destroy() {
    this.container.destroy({ children: true });
  }

  #drawCornerSprigs(width, height) {
    const graphics = this.grain;
    const drawSprig = (x, y, direction) => {
      graphics
        .moveTo(x, y)
        .lineTo(x + direction * 24, y - 32)
        .stroke({ color: storybookPalette.green, width: 1.4, alpha: 0.36 });
      for (let index = 0; index < 4; index += 1) {
        const leafX = x + direction * (6 + index * 5);
        const leafY = y - 8 - index * 6;
        graphics
          .ellipse(leafX, leafY, 3.2, 1.6)
          .fill({ color: storybookPalette.green, alpha: 0.3 })
          .stroke({ color: storybookPalette.softInk, width: 0.55, alpha: 0.4 });
      }
    };

    drawSprig(24, height - 22, 1);
    drawSprig(width - 24, 22, -1);
  }
}
