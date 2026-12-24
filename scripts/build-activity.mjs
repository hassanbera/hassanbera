// Draws the last year of contributions as an SVG heatmap.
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
  FIRST_QUARTILE: '#134a4d',
  SECOND_QUARTILE: '#1d7d81',
  THIRD_QUARTILE: '#2aacb1',
  FOURTH_QUARTILE: '#55e2e6',
};

const pitch = 19;
const cell = 15;
const left = 112;
const top = 100;
const width = 1200;
const height = 262;

const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
let lastMonth = -1;
let lastLabelWeek = -4;
const monthLabels = [];
const columns = calendar.weeks.map((week, w) => {
  const month = Number(week.contributionDays[0].date.slice(5, 7)) - 1;
  if (month !== lastMonth) {
    if (w - lastLabelWeek >= 3) {
      monthLabels.push(`<text x="${left + w * pitch}" y="86" class="axis">${months[month]}</text>`);
      lastLabelWeek = w;
    }
    lastMonth = month;
  }
  const days = week.contributionDays
    .map(
      (day) =>
        `<rect x="${left + w * pitch}" y="${top + day.weekday * pitch}" width="${cell}" height="${cell}" rx="3" fill="${levels[day.contributionLevel]}">` +
        `<title>${day.date}: ${day.contributionCount}</title></rect>`,
    )
    .join('');
  return `<g class="week" style="animation-delay:${(w * 0.07).toFixed(2)}s">${days}</g>`;
});

const dayLabels = [
  [1, 'Mon'],
  [3, 'Wed'],
  [5, 'Fri'],
]
  .map(([d, t]) => `<text x="56" y="${top + d * pitch + 12}" class="axis">${t}</text>`)
  .join('');

const scale = Object.values(levels)
  .map((color, i) => `<rect x="${1010 + i * pitch}" y="38" width="${cell}" height="${cell}" rx="3" fill="${color}"/>`)
  .join('');

const total = calendar.totalContributions.toLocaleString('en-US');

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-labelledby="t">
<title id="t">${total} contributions in the last year</title>
<style>
 text{font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif}
 .total{font-size:24px;font-weight:600;fill:${ink}}
 .axis{font-size:15px;fill:${muted}}
 .week{animation:ripple 9s infinite}
 @keyframes ripple{0%{opacity:1}3%{opacity:.4}9%,100%{opacity:1}}
 @media(prefers-reduced-motion:reduce){.week{animation:none}}
</style>
<rect x=".5" y=".5" width="${width - 1}" height="${height - 1}" rx="14" fill="${panel}" stroke="${line}"/>
<text x="56" y="54" class="total">${total} contributions in the last year</text>
<text x="960" y="51" class="axis">Less</text>${scale}<text x="${1010 + 5 * pitch + 4}" y="51" class="axis">More</text>
${monthLabels.join('')}
${dayLabels}
${columns.join('\n')}
</svg>
`;

writeFileSync(new URL('../assets/activity.svg', import.meta.url), svg);
