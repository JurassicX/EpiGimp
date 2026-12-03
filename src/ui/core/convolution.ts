export type Effect = "sharpen" | "edges" | "emboss" | "pixelate";

export const EFFECT_NAMES: Record<Effect, string> = {
  sharpen: "netteté",
  edges: "contours",
  emboss: "relief",
  pixelate: "pixeliser",
};

const KERNELS: Record<Exclude<Effect, "pixelate">, number[]> = {
  sharpen: [0, -1, 0, -1, 5, -1, 0, -1, 0],
  edges: [-1, -1, -1, -1, 8, -1, -1, -1, -1],
  emboss: [-2, -1, 0, -1, 1, 1, 0, 1, 2],
};

function convolve(image: ImageData, kernel: number[]): ImageData {
  const { width, height, data } = image;
  const result = new ImageData(width, height);

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const offset = (y * width + x) * 4;
      let red = 0;
      let green = 0;
      let blue = 0;

      for (let ky = -1; ky <= 1; ky++) {
        const row = Math.min(height - 1, Math.max(0, y + ky)) * width;
        for (let kx = -1; kx <= 1; kx++) {
          const column = Math.min(width - 1, Math.max(0, x + kx));
          const weight = kernel[(ky + 1) * 3 + kx + 1];
          const source = (row + column) * 4;
          red += data[source] * weight;
          green += data[source + 1] * weight;
          blue += data[source + 2] * weight;
        }
      }

      result.data[offset] = red;
      result.data[offset + 1] = green;
      result.data[offset + 2] = blue;
      result.data[offset + 3] = data[offset + 3];
    }
  }

  return result;
}

function pixelate(image: ImageData, block: number): ImageData {
  const { width, height, data } = image;
  const result = new ImageData(width, height);

  for (let top = 0; top < height; top += block) {
    for (let left = 0; left < width; left += block) {
      const bottom = Math.min(height, top + block);
      const right = Math.min(width, left + block);
      const sum = [0, 0, 0, 0];

      for (let y = top; y < bottom; y++) {
        for (let x = left; x < right; x++) {
          const offset = (y * width + x) * 4;
          const alpha = data[offset + 3];
          sum[0] += data[offset] * alpha;
          sum[1] += data[offset + 1] * alpha;
          sum[2] += data[offset + 2] * alpha;
          sum[3] += alpha;
        }
      }

      const count = (bottom - top) * (right - left);
      const alpha = sum[3] || 1;
      const average = [
        sum[0] / alpha,
        sum[1] / alpha,
        sum[2] / alpha,
        sum[3] / count,
      ];
      for (let y = top; y < bottom; y++)
        for (let x = left; x < right; x++)
          result.data.set(average, (y * width + x) * 4);
    }
  }

  return result;
}

export function applyEffect(
  image: ImageData,
  effect: Effect,
  blockSize: number,
): ImageData {
  if (effect === "pixelate") return pixelate(image, Math.max(1, blockSize));
  return convolve(image, KERNELS[effect]);
}
