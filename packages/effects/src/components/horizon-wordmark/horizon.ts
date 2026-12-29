import { onFrame } from "../../core/loop";
import { forcedColors, lessMotion, pixelRatio } from "../../core/media";

export interface HorizonOptions {
  interactive: boolean;
  /** Sets the word's size so that it fills the box from side to side. */
  fit: boolean;
}

export interface HorizonMount {
  update(options: HorizonOptions): void;
  destroy(): void;
}

interface Point {
  x: number;
  y: number;
}

// How long the sun takes to come up, in seconds, and how quickly it
// follows the pointer: the share of the way it closes in a second.
const riseTime = 1.6;
const follow = 6;
// How long the sun stays where a finger put it before it goes back.
const tapHold = 1800;
// How far the shadows reach, and how far they fan out, for each unit the
// sun is low.
const reach = 0.9;
const fan = 0.9;
// The width of each strip a shadow is drawn in, in CSS pixels.
const strip = 2;
// A long gap between frames, such as after the tab was in the background,
// counts as one ordinary frame.
const longestStep = 1 / 20;

const easeOut = (t: number) => 1 - (1 - t) ** 3;
const smooth = (edge: number, value: number) => {
  const t = Math.min(1, Math.max(0, value / edge));
  return t * t * (3 - 2 * t);
};

/**
 * Draws the sky, the horizon, the sun and the letters' shadows under the
 * text of a wordmark. The text is in the page: this only reads where it
 * is, and where the sun's place at the end of it is.
 */
export function mountHorizon(
  root: HTMLElement,
  canvas: HTMLCanvasElement,
  text: HTMLElement,
  spot: HTMLElement,
  initial: HorizonOptions,
): HorizonMount {
  const context = canvas.getContext("2d");
  if (!context) return { update() {}, destroy() {} };

  const glyphs = document.createElement("canvas");
  const shade = document.createElement("canvas");
  const lit = document.createElement("canvas");
  let options = initial;
  let width = 0;
  let height = 0;
  let ratio = 1;
  let baseline = 0;
  let left = 0;
  let right = 0;
  let radius = 8;
  let size = 16;
  let rest: Point = { x: 0, y: 0 };
  let sun: Point = { x: 0, y: 0 };
  let target: Point = { x: 0, y: 0 };
  let placed = false;
  // How far the sun has come up, from 0 to 1, and whether it's on its way.
  // For anyone who asked for less motion, it's up from the start.
  let risen = lessMotion() || forcedColors() ? 1 : 0;
  let rising = false;
  let seen = false;
  let inView = false;
  let stop: (() => void) | null = null;
  let last = 0;
  let back = 0;
  let colors = {
    sun: "",
    core: "",
    glow: "",
    haze: "",
    clear: "",
    shadow: "",
    line: "",
  };

  const still = () => lessMotion() || forcedColors();

  function readTheme() {
    // A color is read through the canvas's own `color`, which the browser
    // works out from any variable or mix. It's set from script, which a
    // Content Security Policy allows.
    const color = (value: string) => {
      canvas.style.color = value;
      const read = getComputedStyle(canvas).color;
      canvas.style.color = "";
      return read;
    };
    const sun = "var(--nuv-horizon-sun)";
    colors = {
      sun: color(sun),
      // The middle of the sun, nearly white, and its light at three
      // strengths, down to none.
      core: color(`color-mix(in oklab, ${sun}, var(--color-white) 60%)`),
      glow: color(`color-mix(in oklab, ${sun} 75%, transparent)`),
      haze: color(`color-mix(in oklab, ${sun} 22%, transparent)`),
      clear: color(`color-mix(in oklab, ${sun} 0%, transparent)`),
      shadow: color("var(--nuv-horizon-shadow)"),
      line: color("var(--nuv-horizon-line)"),
    };
  }

  // The word, the sun's place and the padding all grow with the font size,
  // so the size that fills the box is the stylesheet's, scaled by how much
  // of the box it fills now. It's set from script, which a Content Security
  // Policy allows.
  function fitWord(words: ChildNode) {
    text.style.fontSize = "";
    const style = getComputedStyle(text);
    const base = Number.parseFloat(style.fontSize) || 16;
    const range = document.createRange();
    range.selectNodeContents(words);
    const word = range.getBoundingClientRect().width;
    const dot = spot.getBoundingClientRect().width;
    const gap =
      Number.parseFloat(getComputedStyle(spot).marginInlineStart) || 0;
    const padding =
      (Number.parseFloat(style.paddingInlineStart) || 0) +
      (Number.parseFloat(style.paddingInlineEnd) || 0);
    const used = word + dot + gap + padding;
    if (used <= 0 || text.clientWidth <= 0) return;
    // A little under, so a rounding of the font doesn't wrap the sun onto
    // a line of its own.
    text.style.fontSize = `${(base * text.clientWidth * 0.97) / used}px`;
  }

  function layout() {
    const words = text.firstChild;
    if (words && words.nodeType === Node.TEXT_NODE) {
      if (options.fit) fitWord(words);
      else text.style.fontSize = "";
    }
    width = root.clientWidth;
    height = root.clientHeight;
    if (width === 0 || height === 0) return false;
    ratio = pixelRatio();
    for (const each of [canvas, glyphs, shade, lit]) {
      each.width = Math.round(width * ratio);
      each.height = Math.round(height * ratio);
    }
    const box = root.getBoundingClientRect();
    const dot = spot.getBoundingClientRect();
    radius = Math.max(1, dot.width / 2);
    baseline = dot.bottom - box.top;
    rest = { x: dot.left - box.left + radius, y: baseline - radius };
    if (!placed) {
      sun = { ...rest };
      target = { ...rest };
      placed = true;
    } else if (!options.interactive || still()) {
      sun = { ...rest };
      target = { ...rest };
    } else {
      target = { ...rest };
    }

    const style = getComputedStyle(text);
    size = Number.parseFloat(style.fontSize) || 16;
    const ink = glyphs.getContext("2d");
    if (!ink || !words || words.nodeType !== Node.TEXT_NODE) return true;
    const range = document.createRange();
    range.selectNodeContents(words);
    const span = range.getBoundingClientRect();
    left = span.left - box.left;
    right = span.right - box.left;

    // The same letters, in the same font, where the page drew them.
    ink.setTransform(ratio, 0, 0, ratio, 0, 0);
    ink.clearRect(0, 0, width, height);
    ink.font = `${style.fontStyle} ${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
    const spacing =
      style.letterSpacing === "normal" ? "0px" : style.letterSpacing;
    if ("letterSpacing" in ink) {
      (ink as { letterSpacing: string }).letterSpacing = spacing;
    }
    const rtl = style.direction === "rtl";
    ink.direction = rtl ? "rtl" : "ltr";
    ink.textAlign = rtl ? "right" : "left";
    ink.textBaseline = "alphabetic";
    ink.fillStyle = colors.shadow;
    ink.fillText(words.textContent ?? "", rtl ? right : left, baseline);
    return true;
  }

  // Where the sun is drawn: where it is, lowered below the horizon for as
  // much as it has still to come up.
  const drawnSun = (): Point => ({
    x: sun.x,
    y: sun.y + (1 - easeOut(risen)) * (radius * 2.5 + size * 0.15),
  });

  // The letters' shadows on the ground, in `shade`: a point of a letter at
  // a height above the horizon falls on the ground in front of it, further
  // the lower the sun, and away from the sun on either side. Each strip is
  // turned on its own, so the shadows fan out. They fade as they reach.
  function castShadows(at: Point, lift: number) {
    const ink = shade.getContext("2d");
    if (!ink) return false;
    ink.setTransform(1, 0, 0, 1, 0, 0);
    ink.clearRect(0, 0, shade.width, shade.height);
    if (lift <= 0) return false;
    const low = Math.max(lift, radius * 0.6);
    const down = (size * reach) / low;
    for (let x = Math.floor(left); x < right; x += strip) {
      const across = ((x + strip / 2 - at.x) * fan) / low;
      ink.setTransform(
        ratio,
        0,
        -across * ratio,
        -down * ratio,
        across * baseline * ratio,
        (1 + down) * baseline * ratio,
      );
      // A pixel wider than the step, so no seam shows between strips.
      ink.drawImage(
        glyphs,
        x * ratio,
        0,
        (strip + 1) * ratio,
        baseline * ratio,
        x,
        0,
        strip + 1,
        baseline,
      );
    }
    ink.setTransform(1, 0, 0, 1, 0, 0);
    ink.globalCompositeOperation = "destination-in";
    const fade = ink.createLinearGradient(0, baseline * ratio, 0, shade.height);
    fade.addColorStop(0, "rgb(0 0 0 / 1)");
    fade.addColorStop(1, "rgb(0 0 0 / 0)");
    ink.fillStyle = fade;
    ink.fillRect(0, 0, shade.width, shade.height);
    ink.globalCompositeOperation = "source-over";
    return true;
  }

  function draw() {
    if (!context || width === 0) return;
    context.setTransform(1, 0, 0, 1, 0, 0);
    context.clearRect(0, 0, canvas.width, canvas.height);
    if (forcedColors()) return;
    const at = drawnSun();
    const lift = baseline - at.y;
    const shown = easeOut(risen);
    const far = Math.max(width, height);
    context.setTransform(ratio, 0, 0, ratio, 0, 0);

    // The sky lights up from the horizon under the sun.
    context.save();
    context.beginPath();
    context.rect(0, 0, width, baseline);
    context.clip();
    const sky = context.createRadialGradient(
      at.x,
      baseline,
      0,
      at.x,
      baseline,
      far * 0.85,
    );
    sky.addColorStop(0, colors.glow);
    sky.addColorStop(0.3, colors.haze);
    sky.addColorStop(1, colors.clear);
    context.globalAlpha = shown;
    context.fillStyle = sky;
    context.fillRect(0, 0, width, baseline);
    context.restore();

    // The ground in front of the word is lit by the sun, except where the
    // letters' shadows fall, so the shadows are streaks without light,
    // darkened a little, between streaks of it.
    const shadows = castShadows(at, lift);
    const light = lit.getContext("2d");
    if (light) {
      light.setTransform(1, 0, 0, 1, 0, 0);
      light.clearRect(0, 0, lit.width, lit.height);
      light.setTransform(ratio, 0, 0, ratio, 0, 0);
      const ground = light.createRadialGradient(
        at.x,
        baseline,
        0,
        at.x,
        baseline,
        far * 0.75,
      );
      ground.addColorStop(0, colors.glow);
      ground.addColorStop(0.45, colors.haze);
      ground.addColorStop(1, colors.clear);
      light.fillStyle = ground;
      light.fillRect(0, baseline, width, height - baseline);
      if (shadows) {
        light.setTransform(1, 0, 0, 1, 0, 0);
        light.globalCompositeOperation = "destination-out";
        light.drawImage(shade, 0, 0);
        light.globalCompositeOperation = "source-over";
      }
      context.setTransform(1, 0, 0, 1, 0, 0);
      context.globalAlpha = shown;
      context.drawImage(lit, 0, 0);
      if (shadows) {
        context.globalAlpha = 0.22 * shown * smooth(radius * 2, lift);
        context.drawImage(shade, 0, 0);
      }
      context.globalAlpha = 1;
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
    }

    // The horizon, brightest under the sun.
    context.fillStyle = colors.line;
    context.globalAlpha = 0.7;
    context.fillRect(0, baseline, width, 1);
    const shine = context.createLinearGradient(
      at.x - far / 3,
      0,
      at.x + far / 3,
      0,
    );
    shine.addColorStop(0, colors.clear);
    shine.addColorStop(0.5, colors.sun);
    shine.addColorStop(1, colors.clear);
    context.globalAlpha = shown;
    context.fillStyle = shine;
    context.fillRect(0, baseline - 0.5, width, 2);
    context.globalAlpha = 1;

    // The sun, glowing, and cut off by the horizon while it comes up.
    context.save();
    context.beginPath();
    context.rect(0, 0, width, baseline);
    context.clip();
    const disc = context.createRadialGradient(
      at.x - radius * 0.3,
      at.y - radius * 0.3,
      0,
      at.x,
      at.y,
      radius,
    );
    disc.addColorStop(0, colors.core);
    disc.addColorStop(1, colors.sun);
    context.shadowColor = colors.glow;
    context.shadowBlur = radius * 4 * ratio;
    context.fillStyle = disc;
    context.beginPath();
    context.arc(at.x, at.y, radius, 0, Math.PI * 2);
    context.fill();
    context.restore();
  }

  function tick(now: number) {
    const seconds = last === 0 ? 0 : Math.min((now - last) / 1000, longestStep);
    last = now;
    if (rising) {
      risen = Math.min(1, risen + seconds / riseTime);
      if (risen >= 1) rising = false;
    }
    const share = 1 - Math.exp(-seconds * follow);
    sun = {
      x: sun.x + (target.x - sun.x) * share,
      y: sun.y + (target.y - sun.y) * share,
    };
    const near = Math.hypot(target.x - sun.x, target.y - sun.y) < 0.25;
    if (near) sun = { ...target };
    draw();
    if (!rising && near) sleep();
  }

  function sleep() {
    stop?.();
    stop = null;
  }

  // Frames run only while something moves and it can be seen.
  function wake() {
    if (stop || !inView || still() || width === 0) return;
    last = 0;
    stop = onFrame(tick);
  }

  function show() {
    if (seen) return;
    seen = true;
    if (still()) {
      risen = 1;
      draw();
      return;
    }
    rising = true;
    wake();
  }

  const pointOf = (event: PointerEvent): Point => {
    const box = root.getBoundingClientRect();
    return {
      x: Math.min(width, Math.max(0, event.clientX - box.left)),
      // Never below the horizon, where it would be hidden.
      y: Math.min(baseline - radius, Math.max(radius, event.clientY - box.top)),
    };
  };
  const answers = () => options.interactive && !still() && seen;
  const onMove = (event: PointerEvent) => {
    if (!answers() || event.pointerType !== "mouse") return;
    target = pointOf(event);
    wake();
  };
  const onLeave = (event: PointerEvent) => {
    if (event.pointerType !== "mouse") return;
    target = { ...rest };
    wake();
  };
  const onDown = (event: PointerEvent) => {
    if (!answers() || event.pointerType === "mouse" || !event.isPrimary) return;
    target = pointOf(event);
    window.clearTimeout(back);
    back = window.setTimeout(() => {
      target = { ...rest };
      wake();
    }, tapHold);
    wake();
  };

  const relayout = () => {
    if (layout()) draw();
    wake();
  };
  const resizes = new ResizeObserver(relayout);
  resizes.observe(root);

  const views = new IntersectionObserver((entries) => {
    inView = entries.some((entry) => entry.isIntersecting);
    if (inView) show();
    if (inView) wake();
    else sleep();
  });
  views.observe(root);

  // A theme is a class or an attribute on the page or around the wordmark.
  let themeFrame = 0;
  const retheme = () => {
    if (themeFrame !== 0) return;
    themeFrame = requestAnimationFrame(() => {
      themeFrame = 0;
      readTheme();
      relayout();
    });
  };
  const themes = new MutationObserver((records) => {
    if (records.some((record) => record.target.contains(root))) retheme();
  });
  themes.observe(document.documentElement, {
    attributes: true,
    subtree: true,
    attributeFilter: ["class", "data-theme", "dir"],
  });
  const dark = matchMedia("(prefers-color-scheme: dark)");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const forced = matchMedia("(forced-colors: active)");
  const onMotion = () => {
    if (still()) {
      sleep();
      risen = seen ? 1 : risen;
      sun = { ...rest };
      target = { ...rest };
    }
    draw();
  };
  dark.addEventListener("change", retheme);
  reduced.addEventListener("change", onMotion);
  forced.addEventListener("change", onMotion);

  const listen = { passive: true } as const;
  root.addEventListener("pointermove", onMove, listen);
  root.addEventListener("pointerleave", onLeave, listen);
  root.addEventListener("pointerdown", onDown, listen);

  readTheme();
  relayout();
  // The letters' shadows are drawn in the page's font, once it's loaded.
  document.fonts?.ready.then(relayout, () => {});

  return {
    update(next) {
      const refit = next.fit !== options.fit;
      options = next;
      if (refit) relayout();
      if (!options.interactive) {
        target = { ...rest };
        wake();
      }
    },
    destroy() {
      sleep();
      text.style.fontSize = "";
      window.clearTimeout(back);
      cancelAnimationFrame(themeFrame);
      resizes.disconnect();
      views.disconnect();
      themes.disconnect();
      dark.removeEventListener("change", retheme);
      reduced.removeEventListener("change", onMotion);
      forced.removeEventListener("change", onMotion);
      root.removeEventListener("pointermove", onMove);
      root.removeEventListener("pointerleave", onLeave);
      root.removeEventListener("pointerdown", onDown);
    },
  };
}
