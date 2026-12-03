import { activeTarget, type EpiDocument } from "../core/document";
import type { Point } from "../mouse/mouseEvent";
import type { BrushSettings } from "./drawSquare";

export type GradientShape = "linear" | "radial";

export const GRADIENT_SHAPES: GradientShape[] = ["linear", "radial"];

export function drawGradient(
  doc: EpiDocument,
  brush: BrushSettings,
  start: Point,
  end: Point,
) {
  const target = activeTarget(doc);
  if (!target) return;

  const { ctx } = target;
  const radius = Math.hypot(end.x - start.x, end.y - start.y);
  const gradient =
    brush.gradientShape === "radial"
      ? ctx.createRadialGradient(start.x, start.y, 0, start.x, start.y, radius)
      : ctx.createLinearGradient(start.x, start.y, end.x, end.y);
  gradient.addColorStop(0, brush.color);
  gradient.addColorStop(1, brush.gradientColor);

  ctx.save();
  if (doc.selection) ctx.clip(doc.selection.path);
  ctx.globalAlpha = brush.opacity;
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, doc.width, doc.height);
  ctx.restore();
}
