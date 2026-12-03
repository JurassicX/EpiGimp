import { activeTarget, type EpiDocument } from "../core/document";
import type { MousePos, Point } from "../mouse/mouseEvent";
import type { BrushSettings } from "./drawSquare";

const dab = new OffscreenCanvas(1, 1);
const dabCtx = dab.getContext("2d")!;

export function dabArea(pos: MousePos, brush: BrushSettings) {
  const radius = (brush.size / 2) * pos.pressure;
  const side = Math.ceil(radius * 4) + 2;
  return {
    radius,
    side,
    left: Math.floor(pos.x - side / 2),
    top: Math.floor(pos.y - side / 2),
  };
}

export function drawClone(
  pos: MousePos,
  doc: EpiDocument,
  brush: BrushSettings,
  source: OffscreenCanvas,
  offset: Point,
) {
  const target = activeTarget(doc);
  if (!target) return;

  const { radius, side, left, top } = dabArea(pos, brush);

  dab.width = side;
  dab.height = side;
  dabCtx.filter = `blur(${(1 - brush.hardness) * radius * 0.5}px)`;
  dabCtx.beginPath();
  dabCtx.arc(pos.x - left, pos.y - top, radius, 0, Math.PI * 2);
  dabCtx.fill();
  dabCtx.filter = "none";
  dabCtx.globalCompositeOperation = "source-in";
  dabCtx.drawImage(source, -(left + offset.x), -(top + offset.y));
  dabCtx.globalCompositeOperation = "source-over";

  target.ctx.save();
  if (doc.selection) target.ctx.clip(doc.selection.path);
  target.ctx.globalAlpha = brush.opacity;
  target.ctx.drawImage(dab, left, top);
  target.ctx.restore();
}
