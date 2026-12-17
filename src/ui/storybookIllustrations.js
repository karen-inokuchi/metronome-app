import { storybookPalette } from "./storybookTheme.js";

export function drawHandDrawnBun(
  graphics,
  { x, y, radiusX, radiusY, quality = "perfect" },
) {
  const fillColor = quality.includes("burnt")
    ? storybookPalette.darkCrust
    : quality.includes("dry")
      ? 0xd4ad79
      : quality.includes("hard")
        ? 0xbe7439
        : storybookPalette.orange;
  const offset = radiusX * 0.045;

  graphics
    .ellipse(x + offset, y + radiusY * 0.14, radiusX, radiusY)
    .fill({ color: storybookPalette.shadow, alpha: 0.24 });
  graphics
    .ellipse(x, y, radiusX, radiusY)
    .fill({ color: fillColor })
    .stroke({ color: storybookPalette.ink, width: Math.max(1.4, radiusX * 0.055) });
  graphics
    .ellipse(x - offset, y - offset, radiusX * 0.9, radiusY * 0.86)
    .stroke({ color: storybookPalette.paperHighlight, width: 1, alpha: 0.64 });

  graphics
    .moveTo(x - radiusX * 0.34, y - radiusY * 0.12)
    .lineTo(x - radiusX * 0.22, y - radiusY * 0.55)
    .lineTo(x - radiusX * 0.08, y - radiusY * 0.14)
    .stroke({
      color: storybookPalette.paperHighlight,
      width: Math.max(1, radiusX * 0.07),
      cap: "round",
    });
  graphics
    .moveTo(x + radiusX * 0.04, y - radiusY * 0.1)
    .lineTo(x + radiusX * 0.2, y - radiusY * 0.56)
    .lineTo(x + radiusX * 0.32, y - radiusY * 0.08)
    .stroke({
      color: storybookPalette.paperHighlight,
      width: Math.max(1, radiusX * 0.07),
      cap: "round",
    });

  for (let index = 0; index < 5; index += 1) {
    const seed = index * 13 + Math.round(radiusX);
    const grainX =
      x - radiusX * 0.55 + ((seed * 17) % 100) / 100 * radiusX * 1.1;
    const grainY =
      y + ((seed * 29) % 100) / 100 * radiusY * 0.65;
    graphics
      .circle(grainX, grainY, Math.max(0.7, radiusX * 0.025))
      .fill({ color: storybookPalette.darkCrust, alpha: 0.32 });
  }
}

export function drawBakerCharacter(
  graphics,
  { x, y, scale = 1, pose = "idle" },
) {
  const s = scale;
  const ink = storybookPalette.ink;
  const handY = pose === "kneading" ? y + 1 * s : y + 4 * s;

  graphics
    .roundRect(x - 9 * s, y - 7 * s, 18 * s, 19 * s, 6 * s)
    .fill({ color: storybookPalette.dustyBlue })
    .stroke({ color: ink, width: 1.8 * s });
  graphics
    .roundRect(x - 6 * s, y + 1 * s, 12 * s, 11 * s, 3 * s)
    .fill({ color: storybookPalette.paperHighlight })
    .stroke({ color: storybookPalette.softInk, width: 1.1 * s });

  graphics
    .moveTo(x - 7 * s, y - 1 * s)
    .lineTo(x - 14 * s, handY)
    .lineTo(x - 17 * s, handY + 2 * s)
    .stroke({ color: storybookPalette.terracotta, width: 3 * s, cap: "round" });
  graphics
    .moveTo(x + 7 * s, y - 1 * s)
    .lineTo(x + 14 * s, handY)
    .lineTo(x + 17 * s, handY + 2 * s)
    .stroke({ color: storybookPalette.terracotta, width: 3 * s, cap: "round" });
  graphics
    .circle(x - 17 * s, handY + 2 * s, 2.2 * s)
    .fill({ color: storybookPalette.orange })
    .stroke({ color: ink, width: 0.8 * s });
  graphics
    .circle(x + 17 * s, handY + 2 * s, 2.2 * s)
    .fill({ color: storybookPalette.orange })
    .stroke({ color: ink, width: 0.8 * s });
  graphics
    .moveTo(x - 4 * s, y + 11 * s)
    .lineTo(x - 5 * s, y + 16 * s)
    .moveTo(x + 4 * s, y + 11 * s)
    .lineTo(x + 5 * s, y + 16 * s)
    .stroke({ color: ink, width: 1.8 * s, cap: "round" });

  graphics
    .ellipse(x, y - 16 * s, 8.5 * s, 9.5 * s)
    .fill({ color: 0xe9b879 })
    .stroke({ color: ink, width: 1.6 * s });
  graphics
    .ellipse(x - 8 * s, y - 16 * s, 2.2 * s, 2.8 * s)
    .fill({ color: 0xe9b879 })
    .stroke({ color: ink, width: 1 * s });
  graphics
    .ellipse(x + 8 * s, y - 16 * s, 2.2 * s, 2.8 * s)
    .fill({ color: 0xe9b879 })
    .stroke({ color: ink, width: 1 * s });
  graphics
    .circle(x - 2.7 * s, y - 17 * s, 0.8 * s)
    .fill({ color: ink });
  graphics
    .circle(x + 2.7 * s, y - 17 * s, 0.8 * s)
    .fill({ color: ink });
  graphics
    .moveTo(x - 2 * s, y - 12 * s)
    .lineTo(x, y - 11 * s)
    .lineTo(x + 2 * s, y - 12 * s)
    .stroke({ color: storybookPalette.terracotta, width: 1 * s, cap: "round" });
  graphics
    .ellipse(x, y - 25 * s, 10 * s, 4 * s)
    .fill({ color: storybookPalette.paperHighlight })
    .stroke({ color: ink, width: 1.5 * s });
  graphics
    .ellipse(x, y - 28 * s, 6.5 * s, 4.5 * s)
    .fill({ color: storybookPalette.paperHighlight })
    .stroke({ color: ink, width: 1.4 * s });
  graphics
    .ellipse(x - 5 * s, y - 26 * s, 4 * s, 3.2 * s)
    .fill({ color: storybookPalette.paperHighlight })
    .stroke({ color: ink, width: 1.2 * s });
  graphics
    .ellipse(x + 5 * s, y - 26 * s, 4 * s, 3.2 * s)
    .fill({ color: storybookPalette.paperHighlight })
    .stroke({ color: ink, width: 1.2 * s });
}
