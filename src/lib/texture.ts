import { seeded } from "./random";

/** Tileable value noise rendered to a data URL (same-origin, so PNG export keeps it). */
function noise(size: number, cells: number[], contrast: number, salt: number): string {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) return "";
  const img = ctx.createImageData(size, size);
  const smooth = (t: number) => t * t * (3 - 2 * t);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      let value = 0;
      let total = 0;
      cells.forEach((n, octave) => {
        const gx = (x / size) * n;
        const gy = (y / size) * n;
        const x0 = Math.floor(gx);
        const y0 = Math.floor(gy);
        const tx = smooth(gx - x0);
        const ty = smooth(gy - y0);
        const at = (i: number, j: number) => seeded((i % n) + (j % n) * n, salt + octave);
        const top = at(x0, y0) * (1 - tx) + at(x0 + 1, y0) * tx;
        const bottom = at(x0, y0 + 1) * (1 - tx) + at(x0 + 1, y0 + 1) * tx;
        const weight = 1 / (octave + 1);
        value += (top * (1 - ty) + bottom * ty) * weight;
        total += weight;
      });
      const shade = 255 - Math.max(0, value / total - 0.35) * contrast;
      const i = (y * size + x) * 4;
      img.data[i] = shade;
      img.data[i + 1] = shade - 6;
      img.data[i + 2] = shade - 18;
      img.data[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  return canvas.toDataURL("image/png");
}

let cache: { fiber: string; blotch: string } | null = null;

export function paperTextures() {
  cache ??= {
    fiber: noise(180, [90, 45, 12], 150, 1),
    blotch: noise(256, [4, 9, 17], 190, 7),
  };
  return cache;
}
