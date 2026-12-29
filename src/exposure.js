// SHUTTER 10 — Real Linear Photon-Accumulator Long-Exposure Engine
// Literally integrates light across all 10.00 seconds onto a virtual 1924 glass plate!
// Still subjects develop razor-sharp; moving wigs, pigeons, sneezes, foam & ghosts
// burn genuine photographic motion-blur streaks directly into the final developed print.

export const PLATE_W = 360;
export const PLATE_H = 480;

export class LongExposurePlate {
  constructor() {
    this.scratch = document.createElement("canvas");
    this.scratch.width = PLATE_W;
    this.scratch.height = PLATE_H;
    this.sctx = this.scratch.getContext("2d", { willReadFrequently: true });

    this.out = document.createElement("canvas");
    this.out.width = PLATE_W;
    this.out.height = PLATE_H;
    this.octx = this.out.getContext("2d");

    this.accum = new Float32Array(PLATE_W * PLATE_H * 3);
    this.samples = 0;
  }

  reset() {
    this.accum.fill(0);
    this.samples = 0;
  }

  // Capture one real light exposure from the live studio scene renderer
  // drawSceneFn(ctx, w, h) renders the clean 3:4 studio scene WITHOUT UI/hints
  captureFrame(drawSceneFn) {
    this.sctx.clearRect(0, 0, PLATE_W, PLATE_H);
    drawSceneFn(this.sctx, PLATE_W, PLATE_H);

    const data = this.sctx.getImageData(0, 0, PLATE_W, PLATE_H).data;
    const acc = this.accum;
    const pxCount = PLATE_W * PLATE_H;
    for (let i = 0, j = 0, k = 0; i < pxCount; i++, j += 4, k += 3) {
      acc[k] += data[j];
      acc[k + 1] += data[j + 1];
      acc[k + 2] += data[j + 2];
    }
    this.samples++;
  }

  // Develop the accumulated photons into a genuine 1924 hand-tinted sepia/autochrome photograph!
  developToDataURL(commissionCode = "PLATE 01") {
    const n = Math.max(1, this.samples);
    const imgData = this.octx.createImageData(PLATE_W, PLATE_H);
    const dst = imgData.data;
    const acc = this.accum;

    const cx = PLATE_W * 0.5;
    const cy = PLATE_H * 0.48;
    const maxR = Math.hypot(cx, cy);

    // Deterministic organic silver-halide grain LCG
    let seed = 192407;

    for (let y = 0; y < PLATE_H; y++) {
      for (let x = 0; x < PLATE_W; x++) {
        const i = y * PLATE_W + x;
        const k = i * 3;
        const j = i * 4;

        const r = acc[k] / n;
        const g = acc[k + 1] / n;
        const b = acc[k + 2] / n;

        // Rich 1924 Platinum-Sepia / Hand-Tinted Autochrome toning (deep velvet blacks + warm cream highlights!)
        const lum = 0.299 * r + 0.587 * g + 0.114 * b;
        const sepR = Math.min(255, lum * 1.09 + 6);
        const sepG = Math.min(255, lum * 0.94 + 1);
        const sepB = Math.min(255, lum * 0.72 - 6);

        let fr = sepR * 0.52 + r * 0.48;
        let fg = sepG * 0.52 + g * 0.48;
        let fb = sepB * 0.52 + b * 0.48;

        // Lush vintage darkroom S-curve contrast
        fr = contrastCurve(fr);
        fg = contrastCurve(fg);
        fb = contrastCurve(fb);

        // Authentic brass barrel lens optical vignette
        const d = Math.hypot(x - cx, y - cy) / maxR;
        const vig = 1 - Math.pow(Math.max(0, d - 0.36), 2.0) * 0.58;

        // Fine silver-halide organic grain
        seed = (seed * 1664525 + 1013904223) >>> 0;
        const grain = ((seed >>> 24) / 255 - 0.5) * 11;

        dst[j] = clampByte(fr * vig + grain);
        dst[j + 1] = clampByte(fg * vig + grain * 0.92);
        dst[j + 2] = clampByte(fb * vig + grain * 0.8);
        dst[j + 3] = 255;
      }
    }

    this.octx.putImageData(imgData, 0, 0);

    // Subtle delicate cream darkroom plate inner border & vintage date watermark in corner
    this.octx.strokeStyle = "rgba(245, 232, 202, 0.32)";
    this.octx.lineWidth = 4;
    this.octx.strokeRect(4, 4, PLATE_W - 8, PLATE_H - 8);

    this.octx.font = '700 10px "SF Mono", Menlo, monospace';
    this.octx.fillStyle = "rgba(245, 232, 202, 0.58)";
    this.octx.textAlign = "right";
    this.octx.fillText(`1924 · ${commissionCode} · 10.0s`, PLATE_W - 12, PLATE_H - 12);

    return this.out.toDataURL("image/png");
  }
}

function contrastCurve(v) {
  const t = Math.max(0, Math.min(1, v / 255));
  // Rich darkroom S-curve preserving deep antique shadows and luminous highlights
  const s = t * t * (3 - 2 * t);
  const curved = s * 0.62 + t * 0.38;
  return curved * 255;
}

function clampByte(v) {
  return v < 0 ? 0 : v > 255 ? 255 : v | 0;
}
