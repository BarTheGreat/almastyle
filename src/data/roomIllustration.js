// roomIllustration.js - Isometric dorm-room illustration (SVG data URI) drawn in a theme's colors.
// Replaces stock photos so every room/style image actually shows a dorm room in AlmaStyle's look.

const shade = (hex, amt) => {
  const n = parseInt(hex.replace('#', ''), 16);
  const f = c => Math.max(0, Math.min(255, Math.round(c * (1 - amt))));
  return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`;
};

// Floor point: u runs along the left wall (toward the viewer), v along the window wall, z is height in px
const p = (u, v, z = 0) => [400 - 250 * u + 250 * v, 230 + 145 * u + 145 * v - z];
const poly = (pts, fill, extra = '') =>
  `<polygon points="${pts.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ')}" fill="${fill}" ${extra}/>`;

// Iso box: top + the two faces that point at the viewer
const box = (u, v, du, dv, h, color, z0 = 0) =>
  poly([p(u + du, v, z0), p(u + du, v + dv, z0), p(u + du, v + dv, z0 + h), p(u + du, v, z0 + h)], shade(color, 0.1)) +
  poly([p(u, v + dv, z0), p(u + du, v + dv, z0), p(u + du, v + dv, z0 + h), p(u, v + dv, z0 + h)], shade(color, 0.2)) +
  poly([p(u, v, z0 + h), p(u + du, v, z0 + h), p(u + du, v + dv, z0 + h), p(u, v + dv, z0 + h)], color);

const bed = (v, bedding, wood) =>
  box(0, v, 0.03, 0.25, 62, wood) + // headboard against the window wall
  box(0.03, v, 0.43, 0.25, 26, wood) + // frame
  box(0.03, v + 0.01, 0.42, 0.23, 14, '#FFFFFF', 26) + // mattress
  box(0.05, v + 0.04, 0.08, 0.17, 8, '#FFFFFF', 40) + // pillow
  box(0.15, v, 0.31, 0.25, 10, bedding, 38) + // duvet
  box(0.38, v - 0.005, 0.06, 0.26, 4, '#E06B4A', 48); // throw

export function roomIllustration(palette = {}) {
  const wall = palette.wallColor || '#F4EFE8';
  const wood = palette.wood || '#D8B48C';
  const rug = palette.rugColor || '#F0E2CC';
  const bedA = palette.beddingA || '#8FA58A';
  const bedB = palette.beddingB || '#F4A784';
  const accent = palette.accent || '#F1B84B';
  const chair = palette.primary || '#1F2244';
  const light = palette.lighting || '#FFF3E0';

  const floor = poly([p(0, 0), p(1, 0), p(1, 1), p(0, 1)], '#E9D3B0');
  const planks = [0.2, 0.4, 0.6, 0.8]
    .map(t => `<line x1="${p(0, t)[0]}" y1="${p(0, t)[1]}" x2="${p(1, t)[0]}" y2="${p(1, t)[1]}" stroke="#D9BE95" stroke-width="2"/>`)
    .join('');
  const leftWall = poly([p(0, 0), p(1, 0), p(1, 0, 200), p(0, 0, 200)], shade(wall, 0.06));
  const backWall = poly([p(0, 0), p(0, 1), p(0, 1, 200), p(0, 0, 200)], wall);
  const window_ =
    poly([p(0, 0.36, 72), p(0, 0.64, 72), p(0, 0.64, 168), p(0, 0.36, 168)], '#FFFFFF') +
    poly([p(0, 0.38, 78), p(0, 0.62, 78), p(0, 0.62, 162), p(0, 0.38, 162)], '#BFE0EC') +
    poly([p(0, 0.38, 78), p(0, 0.62, 78), p(0, 0.62, 104), p(0, 0.38, 104)], '#8FB98A');
  const poster = poly([p(0.58, 0, 100), p(0.76, 0, 100), p(0.76, 0, 160), p(0.58, 0, 160)], chair);
  const rugTop = poly([p(0.42, 0.34, 1), p(0.86, 0.34, 1), p(0.86, 0.68, 1), p(0.42, 0.68, 1)], rug);
  const rugBorder = poly([p(0.47, 0.39, 2), p(0.81, 0.39, 2), p(0.81, 0.63, 2), p(0.47, 0.63, 2)], 'none', `stroke="${shade(rug, 0.18)}" stroke-width="4"`);

  const desk = box(0.55, 0.01, 0.26, 0.13, 48, wood) + box(0.61, 0.03, 0.08, 0.02, 30, '#1F2244', 48);
  const deskChair = box(0.62, 0.17, 0.09, 0.09, 30, chair) + box(0.62, 0.25, 0.09, 0.015, 36, chair, 30);
  const lamp = box(0.77, 0.03, 0.02, 0.02, 34, '#1F2244', 48) + `<circle cx="${p(0.78, 0.04, 86)[0]}" cy="${p(0.78, 0.04, 86)[1]}" r="11" fill="${accent}"/>`;
  const [px, py] = p(0.06, 0.5, 0);
  const plant =
    box(0.03, 0.46, 0.07, 0.07, 28, '#E06B4A') +
    `<g fill="#6E8F5C"><ellipse cx="${px - 4}" cy="${py - 62}" rx="22" ry="14"/><ellipse cx="${px + 16}" cy="${py - 78}" rx="18" ry="12"/><ellipse cx="${px - 18}" cy="${py - 84}" rx="16" ry="11"/></g>`;
  const dresser = box(0.86, 0.72, 0.12, 0.24, 52, wood);

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 560">
<rect width="800" height="560" fill="${light}"/>
<ellipse cx="400" cy="400" rx="330" ry="120" fill="#1F2244" opacity="0.06"/>
${leftWall}${backWall}${floor}${planks}${window_}${poster}${rugTop}${rugBorder}
${bed(0.02, bedA, wood)}${plant}${box(0.34, 0.8, 0.13, 0.13, 26, bedB)}${box(0.34, 0.92, 0.13, 0.02, 44, bedB)}${desk}${lamp}${deskChair}${dresser}
</svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}
