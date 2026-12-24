// Draws the last year of contributions as an isometric city, one building per active day.
// Needs GITHUB_TOKEN; the login defaults to the repository owner.
import { writeFileSync } from 'node:fs';

const login = process.env.GITHUB_REPOSITORY_OWNER ?? 'hassanbera';
const token = process.env.GITHUB_TOKEN;
if (!token) {
  console.error('GITHUB_TOKEN is not set');
  process.exit(1);
}

const query = `query($login: String!) {
  user(login: $login) {
    contributionsCollection {
      contributionCalendar {
        totalContributions
        weeks { contributionDays { date weekday contributionCount contributionLevel } }
      }
    }
  }
}`;

const response = await fetch('https://api.github.com/graphql', {
  method: 'POST',
  headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json' },
  body: JSON.stringify({ query, variables: { login } }),
});
const payload = await response.json();
if (!response.ok || payload.errors) {
  console.error(JSON.stringify(payload.errors ?? payload));
  process.exit(1);
}
const calendar = payload.data.user.contributionsCollection.contributionCalendar;

const ink = '#eef1f5';
const muted = '#8d98a7';
const line = '#27313d';
const panel = '#0b0e13';
const levels = {
  NONE: '#151b24',
  FIRST_QUARTILE: '#17595d',
  SECOND_QUARTILE: '#1d7d81',
  THIRD_QUARTILE: '#2aacb1',
  FOURTH_QUARTILE: '#55e2e6',
};
const cycle = 16; // seconds between two rebuilds of the city

const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const total = calendar.totalContributions.toLocaleString('en-US');
const n = (value) => +value.toFixed(1);
const shade = (hex, k) =>
  '#' + [1, 3, 5].map((i) => Math.round(parseInt(hex.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('');
const points = (list) => `M${list.map(([x, y]) => `${n(x)},${n(y)}`).join('L')}Z`;

// One block per day: weeks run to the right, weekdays towards the viewer.
function city({ weeks, width, height, origin, week, day, unit, label, note = '' }) {
  const [wx, wy] = week;
  const [dx, dy] = day;
  const at = (w, d) => [origin[0] + w * wx + d * dx, origin[1] + w * wy + d * dy];
  const fill = 0.84;

  const tiles = [];
  const towers = [];
  weeks.forEach((entry, w) => {
    const delay = (w * 2.6) / weeks.length;
    for (const { weekday: d, contributionCount: count, contributionLevel: level } of entry.contributionDays) {
      const [x, y] = at(w, d);
      const [ax, ay] = [wx * fill, wy * fill];
      const [bx, by] = [dx * fill, dy * fill];
      tiles.push(points([[x, y], [x + ax, y + ay], [x + ax + bx, y + ay + by], [x + bx, y + by]]));
      if (!count) continue;
      const h = 4 + Math.log2(count + 1) * unit;
      const color = levels[level];
      let windows = '';
      for (let row = 9, i = 0; row < h - 7; row += 9, i++) {
        for (const slot of [0.18, 0.58]) {
          const lit = (w * 7 + d * 13 + i * 5 + (slot > 0.5 ? 3 : 0)) % 5;
          if (lit > 2) continue;
          const [sx, sy] = [bx + ax * slot, by + ay * slot - row];
          windows += `<path class="w${lit}" d="${points([[sx, sy], [sx + ax * 0.22, sy + ay * 0.22], [sx + ax * 0.22, sy + ay * 0.22 + 4], [sx, sy + 4]])}"/>`;
        }
      }
      towers.push(
        `<g transform="translate(${n(x)} ${n(y)})"><g class="b" style="animation-delay:${delay.toFixed(2)}s">` +
          `<path fill="${shade(color, 0.58)}" d="${points([[bx, by - h], [ax + bx, ay + by - h], [ax + bx, ay + by], [bx, by]])}"/>` +
          `<path fill="${shade(color, 0.36)}" d="${points([[ax, ay - h], [ax + bx, ay + by - h], [ax + bx, ay + by], [ax, ay]])}"/>` +
          `<path fill="${color}" d="${points([[0, -h], [ax, ay - h], [ax + bx, ay + by - h], [bx, by - h]])}"/>${windows}</g></g>`,
      );
    }
  });

  const last = weeks.length;
  const slab = 12;
  const corner = [at(-0.6, -0.6), at(last + 0.4, -0.6), at(last + 0.4, 8.6), at(-0.6, 8.6)];
  const drop = ([x, y]) => [x, y + slab];
  const ground =
    `<path fill="#10151d" d="${points(corner)}"/>` +
    `<path fill="#0d1118" stroke="${line}" stroke-width=".6" d="${points([corner[3], corner[2], drop(corner[2]), drop(corner[3])])}"/>` +
    `<path fill="#090c11" stroke="${line}" stroke-width=".6" d="${points([corner[2], corner[1], drop(corner[1]), drop(corner[2])])}"/>`;

  // Traffic on the road along the front edge.
  const road = (row, reverse) => {
    const ends = [at(-0.4, row), at(last + 0.2, row)];
    if (reverse) ends.reverse();
    return `M${ends.map((p) => p.map(n).join(',')).join('L')}`;
  };
  const cars = [
    ['#ffd98a', false, 7.65, 9, 0], ['#ffd98a', false, 7.65, 9, 3.4], ['#ffd98a', false, 7.65, 9, 5.1],
    ['#ff7a6b', true, 8.2, 11, 1.2], ['#ff7a6b', true, 8.2, 11, 6.5],
  ]
    .map(
      ([color, reverse, row, dur, begin]) =>
        `<circle class="car" r="2.4" fill="${color}"><animateMotion dur="${dur}s" begin="-${begin}s" repeatCount="indefinite" path="${road(row, reverse)}"/></circle>`,
    )
    .join('');

  let previous = -1;
  let lastLabel = -4;
  const months = weeks
    .map((entry, w) => {
      const month = Number(entry.contributionDays[0].date.slice(5, 7)) - 1;
      if (month === previous) return '';
      previous = month;
      if (w - lastLabel < 3 || w > last - 2) return '';
      lastLabel = w;
      const [x, y] = at(w, 8.6);
      return `<text x="${n(x)}" y="${n(y + slab + label + 5)}" font-size="${label}" class="muted">${monthNames[month]}</text>`;
    })
    .join('');

  const stars = Array.from({ length: 70 }, (_, i) => {
    const noise = (seed) => Math.abs(Math.sin(i * seed) * 43758.5453) % 1;
    const [x, y] = [noise(12.9898) * width, noise(78.233) * height * 0.42];
    return `<circle class="s${i % 3}" cx="${n(x)}" cy="${n(y)}" r="${i % 4 ? 0.9 : 1.4}"/>`;
  }).join('');

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-labelledby="t">
<title id="t">${total} contributions in the last year, drawn as a city with one building per active day</title>
<style>
 text{font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif}
 .muted{fill:${muted}}
 .b{animation:rise ${cycle}s cubic-bezier(.2,.9,.3,1) infinite backwards}
 @keyframes rise{0%{transform:scaleY(0)}7%,94%{transform:scaleY(1)}98%,100%{transform:scaleY(0)}}
 .w0,.w1,.w2{fill:#ffd98a}
 .w0{animation:lamp 5s steps(1) infinite}
 .w1{animation:lamp 7s steps(1) -3s infinite}
 @keyframes lamp{60%{opacity:.15}85%{opacity:1}}
 .s0,.s1,.s2{fill:#fff;opacity:.5}
 .s0{animation:star 4s infinite}
 .s1{animation:star 6s -2s infinite}
 @keyframes star{50%{opacity:.1}}
 @media(prefers-reduced-motion:reduce){*{animation:none!important}.car{display:none}}
</style>
<defs><clipPath id="card"><rect x="1" y="1" width="${width - 2}" height="${height - 2}" rx="13"/></clipPath></defs>
<rect x=".5" y=".5" width="${width - 1}" height="${height - 1}" rx="14" fill="${panel}" stroke="${line}"/>
<g clip-path="url(#card)">${stars}
${ground}<path fill="${levels.NONE}" d="${tiles.join('')}"/>
${towers.join('\n')}
${cars}${months}</g>
<text x="40" y="${height - 58}" font-size="44" font-weight="700" fill="${ink}">${total}</text>
<text x="40" y="${height - 30}" font-size="${label + 3}" class="muted">contributions in the last year${note}</text>
</svg>
`;
}

const save = (file, svg) => writeFileSync(new URL(`../assets/${file}`, import.meta.url), svg);
save('activity.svg', city({
  weeks: calendar.weeks, width: 1200, height: 480, origin: [128, 138],
  week: [19, 3.3], day: [-12, 9], unit: 19, label: 15,
}));
// Phones get the last six months, so the buildings stay readable.
save('activity-mobile.svg', city({
  weeks: calendar.weeks.slice(-26), width: 640, height: 500, origin: [128, 160],
  week: [18, 4], day: [-12.5, 9.5], unit: 19, label: 19, note: ', last six months shown',
}));
