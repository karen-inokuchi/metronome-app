import { Container, Graphics, Rectangle, Text } from "pixi.js";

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
      fill: primary ? "#0f172a" : "#e2e8f0",
      fontFamily: "system-ui, sans-serif",
      fontSize: primary ? 18 : 20,
      fontWeight: primary ? "600" : "500",
    },
  });

  const drawBackground = (hovered = false) => {
    background
      .clear()
      .roundRect(0, 0, width, height, Math.min(14, height / 2))
      .fill({
        color: primary
          ? hovered
            ? 0x7dd3fc
            : 0x38bdf8
          : hovered
            ? 0x334155
            : 0x1e293b,
      })
      .stroke({ color: primary ? 0x38bdf8 : 0x475569, width: 1 });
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
