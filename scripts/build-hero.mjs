// Writes the profile header in four variants: desktop and mobile, each with
// and without motion. GitHub serves SVGs as images, so everything is inline
// and only system fonts are used.
import { writeFileSync } from 'node:fs';

const ink = '#eef1f5';
const muted = '#8d98a7';
const line = '#27313d';
const panel = '#0b0e13';
const node = '#131922';

const products = [
  { name: 'HookWatch', color: '#34c6cb', rule: 'SKIP LOCKED' },
  { name: 'PayTrack', color: '#45b782', rule: 'CHECK (amount > 0)' },
  { name: 'SlotBook', color: '#8b9bff', rule: 'EXCLUDE USING gist' },
  { name: 'TaskBoard', color: '#e5804f', rule: 'FOR UPDATE' },
];

// Diagram coordinates are local: 620 wide, 300 tall.
const routes = [
  'M65,40 H400 C445,40 435,75 480,75 H545',
  'M65,160 H130 C185,160 185,120 240,120 H400 C440,120 440,82 480,82 H545',
  'M65,160 H130 C185,160 185,200 240,200 H400 C450,200 435,90 480,90 H545',
];

const boxes = [
  { x: 0, y: 18, w: 130, label: 'React' },
  { x: 0, y: 138, w: 130, label: 'Angular' },
  { x: 240, y: 18, w: 160, label: 'Express' },
  { x: 240, y: 98, w: 160, label: 'Spring Boot' },
  { x: 240, y: 178, w: 160, label: 'ASP.NET Core' },
  { x: 480, y: 58, w: 130, label: 'PostgreSQL' },
];

const cycle = 6; // seconds for one packet to cross
const ruleCycle = 8;

// A packet is a head and two fading followers on the same path.
const tail = [
  { r: 5, opacity: 1, lag: 0 },
  { r: 3.6, opacity: 0.5, lag: 0.07 },
  { r: 2.4, opacity: 0.25, lag: 0.14 },
];

function diagram(animated) {
  const tracks = routes
    .map((d) => `<path d="${d}" fill="none" stroke="${line}" stroke-width="1.5"/>`)
    .join('');

  // The still version keeps the tracks and leaves the packets out.
  const packets = !animated
    ? ''
    : routes
        .flatMap((d, r) =>
          products.flatMap((p, i) => {
            const start = (i * cycle) / products.length + r * 0.45;
            return tail.map(
              (t) =>
                `<circle r="${t.r}" fill="${p.color}" opacity="${t.opacity}">` +
                `<animateMotion dur="${cycle}s" begin="-${(cycle + start - t.lag).toFixed(2)}s" repeatCount="indefinite" path="${d}"/>` +
                `</circle>`,
            );
          }),
        )
        .join('');

  const nodes = boxes
    .map(
      (b) =>
        `<rect x="${b.x}" y="${b.y}" width="${b.w}" height="44" rx="8" fill="${node}" stroke="${line}"/>` +
        `<text x="${b.x + b.w / 2}" y="${b.y + 28}" text-anchor="middle" class="mono" fill="${ink}">${b.label}</text>`,
    )
    .join('');

  const columns = [
    [65, 'browser'],
    [320, 'api'],
    [545, 'database'],
  ]
    .map(([x, t]) => `<text x="${x}" y="2" text-anchor="middle" class="axis">${t}</text>`)
    .join('');

  const rules = products
    .map(
      (p, i) =>
        `<text x="480" y="${134 + i * 25}" class="rule${animated ? ` r${i}` : ''}" fill="${p.color}">${escape(p.rule)}</text>`,
    )
    .join('');

  const legend = products
    .map(
      (p, i) =>
        `<circle cx="${6 + i * 150}" cy="274" r="5" fill="${p.color}"/>` +
        `<text x="${20 + i * 150}" y="280" class="legend">${p.name}</text>`,
    )
    .join('');

  return columns + tracks + packets + nodes + rules + legend;
}

function escape(s) {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function styles(animated) {
  const base = `
 text{font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif}
 .mono,.rule,.axis{font-family:ui-monospace,SFMono-Regular,'Cascadia Code',Consolas,Menlo,monospace}
 .name{font-size:66px;font-weight:700;letter-spacing:-1.8px;fill:${ink}}
 .role{font-size:24px;font-weight:500;fill:${ink}}
 .note{font-size:19px;fill:${muted}}
 .mono{font-size:17px}
 .axis{font-size:15px;fill:${muted}}
 .rule{font-size:16px}
 .legend{font-size:17px;fill:${ink}}`;
  if (!animated) return base;
  const step = ruleCycle / products.length;
  const delays = products.map((_, i) => ` .r${i}{animation-delay:${(i * step).toFixed(0)}s}`).join('\n');
  return `${base}
 .rule{opacity:.55;animation:lit ${ruleCycle}s infinite}
${delays}
 @keyframes lit{0%,25%{opacity:1}30%,100%{opacity:.55}}`;
}

function frame(width, height, body, animated) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-labelledby="t d">
<title id="t">Hasan Bera Kabadayı, full-stack developer</title>
<desc id="d">Four products, HookWatch, PayTrack, SlotBook and TaskBoard, each built on three stacks: React with Express, Angular with Spring Boot, and Angular with ASP.NET Core, all on PostgreSQL.</desc>
<style>${styles(animated)}
</style>
<defs><pattern id="grid" width="24" height="24" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r="1" fill="#1a212b"/></pattern></defs>
<rect x=".5" y=".5" width="${width - 1}" height="${height - 1}" rx="14" fill="${panel}" stroke="${line}"/>
<rect x="12" y="12" width="${width - 24}" height="${height - 24}" rx="8" fill="url(#grid)"/>
${body}
</svg>
`;
}

function desktop(animated) {
  const body = `<text x="56" y="158" class="name">Hasan Bera</text>
<text x="56" y="228" class="name">Kabadayı</text>
<text x="58" y="278" class="role">Full-stack developer</text>
<text x="58" y="312" class="note">Four products, each built on three stacks.</text>
<g transform="translate(520 62)">${diagram(animated)}</g>`;
  return frame(1200, 400, body, animated);
}

function mobile(animated) {
  const body = `<text x="40" y="104" class="name">Hasan Bera</text>
<text x="40" y="174" class="name">Kabadayı</text>
<text x="42" y="222" class="role">Full-stack developer</text>
<text x="42" y="256" class="note">Four products, each built on three stacks.</text>
<g transform="translate(42 318)">${diagram(animated)}</g>`;
  return frame(730, 650, body, animated);
}

const out = new URL('../assets/', import.meta.url);
writeFileSync(new URL('hero.svg', out), desktop(true));
writeFileSync(new URL('hero-static.svg', out), desktop(false));
writeFileSync(new URL('hero-mobile.svg', out), mobile(true));
writeFileSync(new URL('hero-mobile-static.svg', out), mobile(false));
