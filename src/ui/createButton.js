import { Container, Graphics, Rectangle, Text } from "pixi.js";
import {
  drawStorybookControl,
  storybookFontFamily,
  storybookPalette,
} from "./storybookTheme.js";

export function createButton({
  label,
  width,
  height,
  onPress,
  primary = false,
}) {
  const container = new Container();
  const background = new Graphics();
  const text = new Text({
    text: label,
    style: {
      fill: storybookPalette.paperHighlight,
      fontFamily: storybookFontFamily,
      fontSize: primary ? 18 : 19,
      fontWeight: primary ? "700" : "600",
    },
  });

  const drawBackground = (hovered = false) => {
    drawStorybookControl(background, {
      x: 0,
      y: 0,
      width,
      height,
      primary,
      hovered,
    });
  };

  drawBackground();
  text.anchor.set(0.5);
  text.position.set(width / 2, height / 2);
  container.addChild(background, text);
  container.eventMode = "static";
  container.cursor = "pointer";
  container.hitArea = new Rectangle(0, 0, width, height);
  container.on("pointerover", () => drawBackground(true));
  container.on("pointerout", () => drawBackground());
  container.on("pointertap", onPress);

  return { container, text };
}
