import { activeTarget, type EpiDocument } from "../core/document";
import type { MousePos } from "../mouse/mouseEvent";
import { dabArea, drawClone } from "./clone";
import type { BrushSettings } from "./drawSquare";

const picked = new OffscreenCanvas(1, 1);
const pickedCtx = picked.getContext("2d")!;

export function pickUp(pos: MousePos, doc: EpiDocument, brush: BrushSettings) {
  const target = activeTarget(doc);
  if (!target) return;

  const { side, left, top } = dabArea(pos, brush);
  picked.width = side;
  picked.height = side;
  pickedCtx.drawImage(target.canvas, -left, -top);
}

export function drawSmudge(
  pos: MousePos,
  doc: EpiDocument,
  brush: BrushSettings,
) {
  const { left, top } = dabArea(pos, brush);
  const offset = { x: -left, y: -top };

  drawClone(pos, doc, { ...brush, opacity: brush.strength }, picked, offset);
  pickUp(pos, doc, brush);
}
