// Landscapes drawn for the effects' examples and kept in the file, so they
// don't depend on another site. Use your own photos in their place. Each
// has a width and a height, which a picture drawn on a canvas needs.
const picture = (defs: string, body: string) =>
  `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600" viewBox="0 0 800 600"><defs>${defs}${grainFilter}</defs>${body}${grain}</svg>`,
  )}`;

// A fine grain over each picture, so it reads more like a photo than a
// flat drawing.
const grainFilter = `<filter id="grain"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 0.5 0 0 0 0 0.5 0 0 0 0 0.5 0 0 0 0.09 0"/></filter>`;
const grain = `<rect width="800" height="600" filter="url(#grain)"/>`;

const down = (id: string, stops: [number, string][]) =>
  `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">${stops
    .map(([at, color]) => `<stop offset="${at}" stop-color="${color}"/>`)
    .join("")}</linearGradient>`;
const glow = (id: string, color: string) =>
  `<radialGradient id="${id}"><stop offset="0" stop-color="${color}" stop-opacity="0.9"/><stop offset="0.35" stop-color="${color}" stop-opacity="0.35"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></radialGradient>`;

/** A bay at sunset, with cliffs on both sides and the sun on the water. */
export const coast = picture(
  `${down("sky", [
    [0, "#5b4a8b"],
    [0.45, "#e9837a"],
    [0.75, "#fbc58b"],
  ])}${down("sea", [
    [0, "#f2a07f"],
    [0.15, "#6f86a8"],
    [1, "#25395a"],
  ])}${down("rock", [
    [0, "#5a4544"],
    [1, "#1f1718"],
  ])}${glow("sun", "#fff1c9")}`,
  `<rect width="800" height="600" fill="url(#sky)"/>
  <circle cx="540" cy="318" r="190" fill="url(#sun)"/>
  <circle cx="540" cy="318" r="52" fill="#fff4d8"/>
  <rect y="330" width="800" height="270" fill="url(#sea)"/>
  <g fill="#ffe3b0" opacity="0.8">
    <rect x="470" y="345" width="140" height="4" rx="2"/>
    <rect x="495" y="372" width="96" height="4" rx="2"/>
    <rect x="512" y="402" width="64" height="4" rx="2"/>
    <rect x="525" y="436" width="40" height="3" rx="1.5"/>
  </g>
  <path d="M0 190c70 0 120 50 160 110s60 120 90 300H0z" fill="url(#rock)"/>
  <path d="M0 300c60 10 100 70 120 150s20 110 30 150H0z" fill="#140f10" opacity="0.75"/>
  <path d="M800 230c-90 10-140 80-180 160s-40 130-50 210h230z" fill="url(#rock)"/>
  <path d="M800 340c-50 20-80 90-95 160s-10 70-15 100h110z" fill="#140f10" opacity="0.7"/>`,
);

/** Green hills under a summer sky, with a road over them. */
export const hills = picture(
  `${down("sky", [
    [0, "#3d8ed8"],
    [0.6, "#a9d8f2"],
    [1, "#eef8fb"],
  ])}${down("far", [
    [0, "#9cc98a"],
    [1, "#6fa765"],
  ])}${down("mid", [
    [0, "#6faa55"],
    [1, "#3e7f3a"],
  ])}${down("near", [
    [0, "#4b8c3c"],
    [1, "#22502a"],
  ])}${glow("sun", "#fffbe0")}`,
  `<rect width="800" height="600" fill="url(#sky)"/>
  <circle cx="150" cy="110" r="150" fill="url(#sun)"/>
  <circle cx="150" cy="110" r="38" fill="#fffdf0"/>
  <g fill="#ffffff" opacity="0.85">
    <ellipse cx="520" cy="120" rx="80" ry="20"/><ellipse cx="575" cy="104" rx="48" ry="24"/>
    <ellipse cx="660" cy="190" rx="60" ry="14"/>
  </g>
  <path d="M0 330c140-70 260-80 400-30s260 40 400-20v320H0z" fill="url(#far)"/>
  <path d="M0 400c160-60 300-40 440 10s240 30 360-10v200H0z" fill="url(#mid)"/>
  <path d="M0 480c180-40 340-30 480 10s220 20 320 0v110H0z" fill="url(#near)"/>
  <path d="M380 600c20-80 60-150 120-200s110-60 140-70" stroke="#efe3c4" stroke-width="20" stroke-linecap="round" fill="none"/>
  <path d="M380 600c20-80 60-150 120-200s110-60 140-70" stroke="#d8c79f" stroke-width="3" stroke-dasharray="14 16" fill="none"/>
  <g fill="#244f2a"><circle cx="622" cy="296" r="24"/><circle cx="650" cy="304" r="18"/><circle cx="210" cy="372" r="20"/></g>
  <g fill="#4f3b2a"><rect x="618" y="314" width="7" height="26"/><rect x="207" y="388" width="6" height="22"/></g>`,
);

/** Dunes in the desert, in the afternoon light. */
export const dunes = picture(
  `${down("sky", [
    [0, "#e9a25a"],
    [0.7, "#f8d6a0"],
    [1, "#fbe9c9"],
  ])}${down("back", [
    [0, "#eab47a"],
    [1, "#d1874a"],
  ])}${down("front", [
    [0, "#d48a47"],
    [1, "#93511f"],
  ])}${glow("sun", "#fff6dc")}`,
  `<rect width="800" height="600" fill="url(#sky)"/>
  <circle cx="620" cy="130" r="170" fill="url(#sun)"/>
  <circle cx="620" cy="130" r="46" fill="#fffaee"/>
  <path d="M0 300c120-40 240-30 340 20s220 50 460-30v310H0z" fill="url(#back)"/>
  <path d="M0 380c200-90 380-50 520 10s200 40 280 20v190H0z" fill="url(#front)"/>
  <path d="M120 600c80-120 220-190 420-210s200 30 260 50v160z" fill="#7a3f17" opacity="0.85"/>
  <path d="M340 322c40 10 90 40 120 80M150 420c60-30 120-35 180-20" stroke="#f5cf98" stroke-width="4" fill="none" opacity="0.7"/>`,
);

/** A lake in a pine forest, at dawn. */
export const lake = picture(
  `${down("sky", [
    [0, "#6a5aa8"],
    [0.6, "#d7a6c6"],
    [1, "#fbd4bd"],
  ])}${down("water", [
    [0, "#c9a8c8"],
    [0.2, "#7f8fc2"],
    [1, "#2e3b6c"],
  ])}${glow("mist", "#fbe3e3")}`,
  `<rect width="800" height="600" fill="url(#sky)"/>
  <ellipse cx="400" cy="300" rx="420" ry="70" fill="url(#mist)"/>
  <path d="M0 305l40-95 40 95 30-125 40 125 40-105 40 105 30-85 30 85h490v25H0z" fill="#33504d"/>
  <path d="M520 305l30-115 40 115 30-95 40 95 40-135 40 135 60-95v115H520z" fill="#22393a"/>
  <rect y="318" width="800" height="282" fill="url(#water)"/>
  <path d="M0 318l40 75 40-75 30 105 40-105 40 85 40-85 30 65 30-65h490" fill="#3e4f7a" opacity="0.55"/>
  <g stroke="#e8dcf2" stroke-linecap="round" opacity="0.75">
    <path d="M90 470h220" stroke-width="4"/><path d="M420 430h260" stroke-width="4"/><path d="M200 530h300" stroke-width="3"/>
  </g>`,
);

/** Mountains with snow on them, under an evening sky. */
export const peaks = picture(
  `${down("sky", [
    [0, "#25306b"],
    [0.55, "#8a5c9a"],
    [1, "#f4a37c"],
  ])}${down("rock", [
    [0, "#6c6f9a"],
    [1, "#3b3f63"],
  ])}${down("near", [
    [0, "#3a3e66"],
    [1, "#1b1e38"],
  ])}${glow("sun", "#ffd9b0")}`,
  `<rect width="800" height="600" fill="url(#sky)"/>
  <g fill="#ffffff" opacity="0.7"><circle cx="90" cy="60" r="1.6"/><circle cx="300" cy="40" r="1.2"/><circle cx="520" cy="80" r="1.4"/><circle cx="690" cy="50" r="1.8"/></g>
  <circle cx="230" cy="260" r="140" fill="url(#sun)"/>
  <circle cx="230" cy="260" r="30" fill="#ffe7c6"/>
  <path d="M0 420l160-220 90 110 130-190 150 210 110-120 160 210v180H0z" fill="url(#rock)"/>
  <path d="M380 120l60 85-40-10-30 40-25-30-30 20z" fill="#f4f1ff"/>
  <path d="M160 200l40 55-30-8-20 25-18-20z" fill="#f4f1ff"/>
  <path d="M640 290l40 50-28-6-18 22-16-18z" fill="#e8e4fb"/>
  <path d="M0 470l200-140 160 120 180-150 260 190v110H0z" fill="url(#near)"/>
  <path d="M0 540c200-50 400-40 800 0v60H0z" fill="#13152a"/>`,
);

/** A city at night, with lit windows and the moon over it. */
export const city = picture(
  `${down("sky", [
    [0, "#0b1030"],
    [0.7, "#2b2766"],
    [1, "#5b3b7a"],
  ])}${glow("moon", "#f6f1d3")}${glow("haze", "#ff9fb3")}`,
  `<rect width="800" height="600" fill="url(#sky)"/>
  <ellipse cx="400" cy="600" rx="520" ry="200" fill="url(#haze)" opacity="0.6"/>
  <circle cx="650" cy="110" r="110" fill="url(#moon)"/>
  <circle cx="650" cy="110" r="34" fill="#f8f4dc"/>
  <g fill="#161a3d">
    <rect x="0" y="360" width="800" height="240"/>
    <rect x="30" y="250" width="90" height="350"/><rect x="250" y="290" width="70" height="310"/><rect x="520" y="230" width="80" height="370"/><rect x="700" y="270" width="80" height="330"/>
  </g>
  <g fill="#0b0e26">
    <rect x="20" y="300" width="110" height="300"/><rect x="140" y="220" width="90" height="380"/>
    <rect x="240" y="330" width="120" height="270"/><rect x="370" y="180" width="80" height="420"/>
    <rect x="460" y="280" width="130" height="320"/><rect x="600" y="240" width="90" height="360"/>
    <rect x="700" y="320" width="100" height="280"/>
  </g>
  <g fill="#ffd27a">
    <rect x="40" y="330" width="14" height="18"/><rect x="80" y="370" width="14" height="18"/><rect x="60" y="430" width="14" height="18"/>
    <rect x="160" y="250" width="12" height="16"/><rect x="190" y="300" width="12" height="16"/><rect x="160" y="360" width="12" height="16"/>
    <rect x="270" y="360" width="16" height="18"/><rect x="320" y="420" width="16" height="18"/>
    <rect x="390" y="210" width="12" height="16"/><rect x="420" y="280" width="12" height="16"/><rect x="390" y="340" width="12" height="16"/>
    <rect x="490" y="310" width="16" height="18"/><rect x="550" y="370" width="16" height="18"/>
    <rect x="620" y="270" width="12" height="16"/><rect x="650" y="330" width="12" height="16"/><rect x="730" y="350" width="16" height="18"/>
  </g>
  <g fill="#9ad7ff" opacity="0.8"><rect x="300" y="470" width="12" height="16"/><rect x="560" y="440" width="12" height="16"/></g>`,
);

/** Every landscape, for the examples that use several. */
export const landscapes = [coast, hills, dunes, lake, peaks, city];
