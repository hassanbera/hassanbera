// Writes the profile header: a terminal with a spinning ASCII torus on one
// side and a typed summary on the other. Four variants: desktop and mobile,
// each with and without motion. GitHub serves SVGs as images, so everything is
// inline and only system fonts are used.
import { writeFileSync } from 'node:fs';

const ink = '#eef1f5';
const muted = '#8d98a7';
const line = '#27313d';
const panel = '#0b0e13';
const bar = '#131922';
const accent = '#34c6cb';
const green = '#45b782';

const rows = [
  ['Role', 'Full-stack developer'],
  ['Languages', 'TypeScript, PHP, Java, C#, Go'],
  ['Frontend', 'React, Next.js, Angular'],
  ['Backend', 'Node.js, Laravel, Spring Boot, .NET'],
  ['Data', 'PostgreSQL, Redis, Prisma'],
  ['Products', 'HookWatch, PayTrack, SlotBook, TaskBoard'],
];

const frames = 72;
const seconds = 7.2;
const cols = 44;
const lines = 23;
const shades = '.,-~:;=!*#$@';

// The classic rotating torus, one full turn on both axes so the loop closes.
function torus(turn) {
  const a = turn * 2 * Math.PI;
  const b = turn * 2 * Math.PI;
  const [sa, ca, sb, cb] = [Math.sin(a), Math.cos(a), Math.sin(b), Math.cos(b)];
  const chars = Array.from({ length: lines }, () => Array(cols).fill(' '));
  const depth = Array.from({ length: lines }, () => Array(cols).fill(0));
  for (let j = 0; j < 2 * Math.PI; j += 0.07) {
    for (let i = 0; i < 2 * Math.PI; i += 0.025) {
      const [si, ci, sj, cj] = [Math.sin(i), Math.cos(i), Math.sin(j), Math.cos(j)];
      const ring = 0.72 * cj + 2;
      const near = 1 / (si * ring * sa + 0.72 * sj * ca + 5);
      const t = si * ring * ca - 0.72 * sj * sa;
      const x = Math.floor(cols / 2 + 30 * near * (ci * ring * cb - t * sb));
      const y = Math.floor(lines / 2 + 15 * near * (ci * ring * sb + t * cb));
      if (x < 0 || x >= cols || y < 0 || y >= lines || near <= depth[y][x]) continue;
      const light = 8 * ((sj * sa - si * cj * ca) * cb - si * cj * sa - sj * ca - ci * cj * sb);
      depth[y][x] = near;
      chars[y][x] = shades[Math.max(0, Math.floor(light))];
    }
  }
  // Renderers collapse runs of plain spaces in SVG text, so pad with no-break ones.
  return chars.map((row) => row.join('').trimEnd().replaceAll(' ', '\u00a0'));
}

function spinner({ x, y, size, leading, motion }) {
  const height = lines * leading;
  const count = motion ? frames : 1;
  const text = [];
  for (let f = 0; f < count; f++) {
    torus(motion ? f / frames : 0.12).forEach((row, i) => {
      if (row) text.push(`<text y="${+(f * height + (i + 0.8) * leading).toFixed(1)}">${row}</text>`);
    });
  }
  return {
    css: motion
      ? `.reel{animation:reel ${seconds}s steps(${frames}) infinite}@keyframes reel{to{transform:translateY(-${frames * height}px)}}`
      : '',
    svg:
      `<defs><clipPath id="window"><rect width="${cols * size * 0.62}" height="${height - 3}"/></clipPath>` +
      `<linearGradient id="tint" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="${height}" spreadMethod="repeat">` +
      `<stop offset=".1" stop-color="#7ff0f3"/><stop offset=".55" stop-color="${accent}"/><stop offset=".95" stop-color="#8b9bff"/></linearGradient></defs>` +
      `<g transform="translate(${x} ${y})" clip-path="url(#window)"><g class="reel" fill="url(#tint)" font-size="${size}">${text.join('')}</g></g>`,
  };
}

function build({ width, height, reel, x, y, name, font, gap, step, motion }) {
  const spin = spinner({ ...reel, motion });
  let clock = 0.4;
  const typed = (text, seconds) => {
    if (!motion) return '';
    const style = ` class="type" style="animation-duration:${seconds.toFixed(2)}s;animation-delay:${clock.toFixed(2)}s;animation-timing-function:steps(${text.length})"`;
    clock += seconds + 0.12;
    return style;
  };
  const command = 'neofetch';
  const out = [
    `<text x="${x}" y="${y}" font-size="${font}" fill="${green}">$</text>`,
    `<text x="${x + font * 1.3}" y="${y}" font-size="${font}" fill="${ink}"${typed(command, 0.7)}>${command}</text>`,
    `<text x="${x}" y="${y + name * 1.6}" font-size="${name}" font-weight="700" fill="${ink}"${typed('Hasan Bera Kabadayı', 0.7)}>Hasan Bera Kabadayı</text>`,
  ];
  const start = y + name * 1.6 + step * 1.35;
  rows.forEach(([key, value], i) => {
    const top = start + i * step;
    out.push(
      `<g${typed(key + value, 0.45)}><text x="${x}" y="${top}" font-size="${font}" fill="${accent}">${key}</text>` +
        `<text x="${x + gap}" y="${top}" font-size="${font}" fill="#c9d1db">${value}</text></g>`,
    );
  });
  const end = start + rows.length * step + step * 0.2;
  out.push(
    `<g${motion ? ` class="show" style="animation-delay:${clock.toFixed(2)}s"` : ''}><text x="${x}" y="${end}" font-size="${font}" fill="${green}">$</text>` +
      `<rect class="cursor" x="${x + font * 1.3}" y="${end - font * 0.85}" width="${font * 0.6}" height="${font * 1.1}" fill="${ink}"/></g>`,
  );
  const lights = ['#ff5f57', '#febc2e', '#28c840']
    .map((color, i) => `<circle cx="${28 + i * 22}" cy="22" r="6.5" fill="${color}"/>`)
    .join('');
  const css = motion
    ? `${spin.css}
 .type{animation-name:type;animation-fill-mode:backwards}
 @keyframes type{from{clip-path:inset(-20% 100% -20% 0)}to{clip-path:inset(-20% 0 -20% 0)}}
 .show{animation:show .01s backwards}
 @keyframes show{from{opacity:0}}
 .cursor{animation:blink 1.1s steps(1) infinite}
 @keyframes blink{50%{opacity:0}}`
    : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-labelledby="t d">
<title id="t">Hasan Bera Kabadayı, full-stack developer</title>
<desc id="d">${rows.map(([key, value]) => `${key}: ${value}`).join('. ')}.</desc>
<style>
 text{font-family:ui-monospace,SFMono-Regular,'Cascadia Mono',Consolas,Menlo,'DejaVu Sans Mono',monospace}
 ${css}
</style>
<rect x=".5" y=".5" width="${width - 1}" height="${height - 1}" rx="14" fill="${panel}" stroke="${line}"/>
<path d="M1,44 V15 A14,14 0 0 1 15,1 H${width - 15} A14,14 0 0 1 ${width - 1},15 V44 Z" fill="${bar}"/>
<path d="M1,44.5 H${width - 1}" stroke="${line}"/>
${lights}<text x="${width / 2}" y="28" text-anchor="middle" font-size="16" fill="${muted}">hassanbera@github</text>
${spin.svg}
${out.join('\n')}
</svg>
`;
}

const desktop = {
  width: 1200, height: 460, x: 500, y: 104, name: 38, font: 20, gap: 138, step: 34,
  reel: { x: 34, y: 66, size: 16, leading: 16.4 },
};
const mobile = {
  width: 640, height: 830, x: 34, y: 450, name: 38, font: 19, gap: 118, step: 38,
  reel: { x: 112, y: 58, size: 15, leading: 15.4 },
};

for (const [file, options] of [
  ['hero', { ...desktop, motion: true }],
  ['hero-static', { ...desktop, motion: false }],
  ['hero-mobile', { ...mobile, motion: true }],
  ['hero-mobile-static', { ...mobile, motion: false }],
]) {
  writeFileSync(new URL(`../assets/${file}.svg`, import.meta.url), build(options));
}
