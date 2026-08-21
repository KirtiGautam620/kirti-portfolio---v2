import React, { useCallback, useEffect, useRef } from "react";
import placeholderBust from "../lib/placeholderBust";
import { PROFILE_IMAGE } from "../data/site";
import "../styles/DecodePlate.css";

/* A portrait decoded into an ASCII density ramp.
   Only the *subject* is drawn — the background is cut away, so the glyphs
   form her silhouette floating on the panel rather than a solid rectangle.
   Each glyph is one cell of the cut-out; brighter pixel -> denser character,
   so shadows read as '.' and highlights as '@'.
   Cells "settle" from noise into their real character, and the pointer
   re-scrambles whatever it passes over. */

/* Sparse -> dense. Swap this for "*" alone if you want a single symbol. */
const CHARS = ".:-=+*#%@".split("");

const CELL = 5;            // column pitch in px — how finely the portrait is sampled
const FONT = 7;            // glyph size in px; larger than the pitch so glyphs knit together
const RATIO = 1.6;         // cell height / cell width — monospace glyphs are tall
const DECODE_SPEED = 0.05; // how fast a cell settles per frame
const SCRAMBLE_R = 70;     // pointer scramble radius in px
const EASE = 0.14;         // pointer follow easing
const NOISE_HZ = 0.3;      // chance an unsettled cell re-rolls its noise character

const SUB = 3;             // subpixels per cell edge — gives the cut a soft edge
const BG_TOL = 0.17;       // colour distance from the border tone still counted as background
const MIN_COVER = 0.28;    // a cell needs this much subject in it to draw at all
const FLOOR = 0.16;        // opacity of the darkest tone — keeps shadows present, not solid
const PCT = 0.03;          // tone clip: ignore the top/bottom 3% when setting the range
const GAIN = 1.7;          // local contrast: how hard a cell is pushed off its neighbourhood
const KEEP = 0.55;         // how much of the overall light-and-shade survives that push

/* The single colour the whole portrait is drawn in — brightness is carried by
   opacity alone, so the face reads without a second hue. Matches --acc in
   styles/Global.css. The canvas itself stays transparent. */
const GLYPH_RGB = "216,160,71";

export default function DecodePlate() {
  const canvasRef = useRef(null);
  const wrapRef = useRef(null);
  const grid = useRef(null);
  const src = useRef(null);
  const mouse = useRef({ x: -999, y: -999, tx: -999, ty: -999, live: false });
  const raf = useRef(0);
  const dims = useRef({ w: 0, h: 0 });
  const visible = useRef(true);
  const aspect = useRef(1 / 1.18); // portrait width/height; refined once the photo loads

  /* Rasterise `draw` at subpixel resolution, cut the background away, then
     bake per-cell coverage + luminance/characters from the subject only. */
  const build = useCallback((draw) => {
    const { w, h } = dims.current;
    if (!w) return;
    const cw = CELL,
      chh = CELL * RATIO;
    const cols = Math.max(8, Math.floor(w / cw));
    const rows = Math.max(8, Math.floor(h / chh));

    const sw = cols * SUB,
      sh = rows * SUB;
    const off = document.createElement("canvas");
    off.width = sw;
    off.height = sh;
    const o = off.getContext("2d", { willReadFrequently: true });
    o.clearRect(0, 0, sw, sh); // transparent — anything undrawn is already "cut"
    draw(o, sw, sh);
    const d = o.getImageData(0, 0, sw, sh).data;

    const fg = cutout(d, sw, sh);

    /* Fold subpixels into cells: coverage = how much subject is in the cell,
       luminance = mean brightness of the subject pixels only. */
    const n = cols * rows;
    const lum = new Float32Array(n);
    const cover = new Float32Array(n);
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        let hits = 0,
          sum = 0;
        for (let sy = 0; sy < SUB; sy++) {
          const row = (y * SUB + sy) * sw + x * SUB;
          for (let sx = 0; sx < SUB; sx++) {
            const p = row + sx;
            if (!fg[p]) continue;
            hits++;
            sum += 0.2126 * d[p * 4] + 0.7152 * d[p * 4 + 1] + 0.0722 * d[p * 4 + 2];
          }
        }
        const i = y * cols + x;
        cover[i] = hits / (SUB * SUB);
        lum[i] = hits ? sum / hits / 255 : 0;
      }
    }

    /* Stretch the subject's tones across the full ramp. Clip to percentiles
       rather than min/max: one specular highlight — a glint on the lip or a
       stray bright hair — would otherwise compress every other tone into the
       bottom of the range and flatten the face into a blob. */
    const vals = [];
    for (let i = 0; i < n; i++) if (cover[i] >= MIN_COVER) vals.push(lum[i]);
    vals.sort((a, b) => a - b);
    const lo = vals.length ? vals[Math.floor((vals.length - 1) * PCT)] : 0;
    const hi = vals.length ? vals[Math.floor((vals.length - 1) * (1 - PCT))] : 1;
    const span = Math.max(0.001, hi - lo);
    for (let i = 0; i < n; i++)
      lum[i] = cover[i] < MIN_COVER ? 0 : Math.min(1, Math.max(0, (lum[i] - lo) / span));

    localContrast(lum, cover, cols, rows);

    const glyph = new Uint8Array(n),
      settle = new Float32Array(n),
      noise = new Uint8Array(n);
    const last = CHARS.length - 1;
    for (let i = 0; i < n; i++) {
      glyph[i] = Math.min(last, Math.round(lum[i] * last));
      noise[i] = (Math.random() * CHARS.length) | 0;
      const x = i % cols,
        y = (i / cols) | 0;
      // Negative start = staggered delay, sweeping in from the top-left.
      settle[i] = -((x / cols) * 0.5 + (y / rows) * 0.5) * 1.7 - Math.random() * 0.3;
    }
    grid.current = { cols, rows, cw, ch: chh, lum, cover, glyph, settle, noise };
  }, []);

  const frame = useCallback(() => {
    const c = canvasRef.current,
      g = grid.current;
    if (!c || !g || !visible.current) return;
    const ctx = c.getContext("2d");
    const { w, h } = dims.current;

    ctx.clearRect(0, 0, w, h); // transparent — the portrait floats on the page

    const m = mouse.current;
    m.x += (m.tx - m.x) * EASE;
    m.y += (m.ty - m.y) * EASE;

    ctx.font = `400 ${FONT}px 'JetBrains Mono', ui-monospace, monospace`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    const { cols, rows, cw, ch, lum, cover, glyph, settle, noise } = g;
    const ox = (w - cols * cw) / 2,
      oy = (h - rows * ch) / 2;
    const r2 = SCRAMBLE_R * SCRAMBLE_R;

    for (let y = 0; y < rows; y++) {
      const py = oy + y * ch + ch / 2;
      for (let x = 0; x < cols; x++) {
        const i = y * cols + x;
        const cv = cover[i];
        if (cv < MIN_COVER) continue; // outside the cut-out — leave the panel bare
        const px = ox + x * cw + cw / 2;

        if (m.live) {
          const dx = px - m.x,
            dy = py - m.y,
            dd = dx * dx + dy * dy;
          if (dd < r2) {
            const k = 1 - Math.sqrt(dd) / SCRAMBLE_R;
            settle[i] = Math.min(settle[i], 1 - k * k * 1.4);
          }
        }
        if (settle[i] < 1) {
          settle[i] += DECODE_SPEED;
          if (settle[i] > 1) settle[i] = 1;
          if (Math.random() < NOISE_HZ) noise[i] = (Math.random() * CHARS.length) | 0;
        }
        const s = settle[i];
        if (s <= 0) continue;

        // Fade the last partial cells so the silhouette edge isn't a hard staircase.
        const edge = Math.min(1, (cv - MIN_COVER) / (0.7 - MIN_COVER));
        // Shadows stay present as faint dots rather than dropping out and
        // hollowing the silhouette — but faint enough that the lit face leads.
        const bright = FLOOR + (1 - FLOOR) * lum[i];
        const done = s >= 0.999;
        const alpha = bright * edge * (0.2 + 0.8 * s) * (done ? 1 : 0.5);
        if (alpha < 0.04) continue;

        ctx.fillStyle = `rgba(${GLYPH_RGB},${alpha})`;
        ctx.fillText(CHARS[done ? glyph[i] : noise[i]], px, py);
      }
    }
  }, []);

  const resize = useCallback(() => {
    const c = canvasRef.current,
      wr = wrapRef.current;
    if (!c || !wr) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = wr.clientWidth;
    // Height follows the photo so it fills the stage instead of floating in it.
    const h = Math.round(Math.min(w * 1.35, Math.max(w * 0.75, w / aspect.current)));
    c.width = w * dpr;
    c.height = h * dpr;
    c.style.height = h + "px";
    c.getContext("2d").setTransform(dpr, 0, 0, dpr, 0, 0);
    dims.current = { w, h };
    if (src.current) build(src.current);
  }, [build]);

  /* Fit the whole subject inside the stage (never crop a cut-out) and stand it
     on the bottom edge, the way a bust sits on its plinth.

     The offscreen buffer is a square grid — SUB x SUB pixels per cell — but each
     cell is painted RATIO times taller than it is wide. Fitting the image at its
     natural aspect would therefore stretch it vertically by RATIO on screen, so
     squash it by the same factor here and the tall cells undo it. */
  const drawFit = useCallback(
    (img) => (ctx, sw, sh) => {
      const ih = img.height / RATIO;
      const s = Math.min((sw * 0.96) / img.width, (sh * 0.98) / ih);
      const dw = img.width * s,
        dh = ih * s;
      ctx.drawImage(img, (sw - dw) / 2, sh - dh, dw, dh);
    },
    []
  );

  useEffect(() => {
    src.current = placeholderBust;
    resize();

    /* Prefer a transparent PNG cut-out if one is there; fall back to the jpg. */
    const sources = ["/profile.png", PROFILE_IMAGE];
    const load = (n) => {
      if (n >= sources.length) return;
      const img = new Image();
      img.onload = () => {
        src.current = drawFit(img);
        aspect.current = img.width / img.height;
        resize(); // re-height the stage to the photo, then rebuild the grid
      };
      img.onerror = () => load(n + 1);
      img.src = sources[n];
    };
    load(0);

    // Stop drawing while the plate is scrolled off screen.
    const obs = new IntersectionObserver(([e]) => {
      visible.current = e.isIntersecting;
    }, { threshold: 0 });
    const wrap = wrapRef.current;
    if (wrap) obs.observe(wrap);
    window.addEventListener("resize", resize);
    return () => {
      window.removeEventListener("resize", resize);
      obs.disconnect();
    };
  }, [build, drawFit, resize]);

  useEffect(() => {
    const tick = () => {
      frame();
      raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf.current);
  }, [frame]);

  const onMove = (e) => {
    const r = canvasRef.current.getBoundingClientRect();
    const m = mouse.current;
    const p = { x: e.clientX - r.left, y: e.clientY - r.top };
    if (!m.live) {
      m.x = p.x;
      m.y = p.y;
    }
    m.tx = p.x;
    m.ty = p.y;
    m.live = true;
  };

  const upload = (file) => {
    if (!file || !file.type.startsWith("image/")) return;
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      src.current = drawFit(img);
      aspect.current = img.width / img.height;
      resize();
      URL.revokeObjectURL(url);
    };
    img.src = url;
  };

  return (
    <div
      ref={wrapRef}
      className="plate-stage"
      onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => {
        e.preventDefault();
        upload(e.dataTransfer.files?.[0]);
      }}
    >
      <canvas
        ref={canvasRef}
        onPointerMove={onMove}
        onPointerDown={onMove}
        onPointerLeave={() => {
          mouse.current.live = false;
        }}
      />
    </div>
  );
}

/* Subject mask for RGBA data at `sw`x`sh`.
   Transparent pixels are background for free (a PNG cut-out needs nothing else).
   For an opaque photo we flood-fill inward from the frame: any pixel connected
   to the border and close in colour to the border tone is background. If that
   finds nothing to remove (a busy backdrop), fall back to a portrait oval so
   the plate still reads as a cut-out and not a rectangle. */
function cutout(d, sw, sh) {
  const n = sw * sh;
  const fg = new Uint8Array(n).fill(1);

  let opaque = 0;
  for (let i = 0; i < n; i++) {
    if (d[i * 4 + 3] < 24) fg[i] = 0;
    else opaque++;
  }
  if (opaque < n * 0.98) return fg; // already a cut-out — trust its alpha

  // Average border colour = the background tone we chase inward.
  let br = 0,
    bg = 0,
    bb = 0,
    bn = 0;
  const edge = (i) => {
    br += d[i * 4];
    bg += d[i * 4 + 1];
    bb += d[i * 4 + 2];
    bn++;
  };
  for (let x = 0; x < sw; x++) {
    edge(x);
    edge((sh - 1) * sw + x);
  }
  for (let y = 0; y < sh; y++) {
    edge(y * sw);
    edge(y * sw + sw - 1);
  }
  br /= bn * 255;
  bg /= bn * 255;
  bb /= bn * 255;

  const tol2 = BG_TOL * BG_TOL * 3;
  const near = (i) => {
    const dr = d[i * 4] / 255 - br,
      dg = d[i * 4 + 1] / 255 - bg,
      db = d[i * 4 + 2] / 255 - bb;
    return dr * dr + dg * dg + db * db < tol2;
  };

  const stack = [];
  const push = (i) => {
    if (fg[i] && near(i)) {
      fg[i] = 0;
      stack.push(i);
    }
  };
  for (let x = 0; x < sw; x++) {
    push(x);
    push((sh - 1) * sw + x);
  }
  for (let y = 0; y < sh; y++) {
    push(y * sw);
    push(y * sw + sw - 1);
  }
  let removed = stack.length;
  while (stack.length) {
    const i = stack.pop();
    const x = i % sw,
      y = (i / sw) | 0;
    const before = stack.length;
    if (x > 0) push(i - 1);
    if (x < sw - 1) push(i + 1);
    if (y > 0) push(i - sw);
    if (y < sh - 1) push(i + sw);
    removed += stack.length - before;
  }

  // Too little cut away (busy background) or too much (subject matched it):
  // fall back to a head-and-shoulders oval so the silhouette still holds.
  if (removed < n * 0.06 || removed > n * 0.94) {
    fg.fill(1);
    const cx = sw / 2,
      cy = sh * 0.46,
      rx = sw * 0.42,
      ry = sh * 0.52;
    for (let y = 0; y < sh; y++) {
      for (let x = 0; x < sw; x++) {
        const dx = (x - cx) / rx,
          dy = (y - cy) / ry;
        if (dx * dx + dy * dy > 1) fg[y * sw + x] = 0;
      }
    }
  }
  return fg;
}

/* Re-grade each cell against its neighbourhood rather than the whole frame.
   A globally-normalised portrait fails whenever the face is not the brightest
   thing in it — coloured stage light, a rim-lit edge, or bright clothing will
   take the top of the ramp and leave the face flat in the middle. Subtracting
   a local mean restores the face's own light and shade; KEEP puts back enough
   of the global tone that the portrait still reads as lit from somewhere. */
function localContrast(lum, cover, cols, rows) {
  const n = cols * rows;
  const r = Math.max(3, Math.round(cols / 7));
  const hs = new Float32Array(n),
    hc = new Float32Array(n);
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      let sum = 0,
        cnt = 0;
      for (let dx = -r; dx <= r; dx++) {
        const nx = x + dx;
        if (nx < 0 || nx >= cols) continue;
        const j = y * cols + nx;
        if (cover[j] < MIN_COVER) continue;
        sum += lum[j];
        cnt++;
      }
      hs[y * cols + x] = sum;
      hc[y * cols + x] = cnt;
    }
  }
  const blur = new Float32Array(n);
  for (let x = 0; x < cols; x++) {
    for (let y = 0; y < rows; y++) {
      let sum = 0,
        cnt = 0;
      for (let dy = -r; dy <= r; dy++) {
        const ny = y + dy;
        if (ny < 0 || ny >= rows) continue;
        sum += hs[ny * cols + x];
        cnt += hc[ny * cols + x];
      }
      blur[y * cols + x] = cnt > 0 ? sum / cnt : 0.5;
    }
  }
  for (let i = 0; i < n; i++) {
    const detail = lum[i] - blur[i];
    lum[i] = Math.min(1, Math.max(0, 0.5 + detail * GAIN + (blur[i] - 0.5) * KEEP));
  }
}
