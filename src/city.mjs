// Streakopolis core: contribution calendar -> isometric city SVG.
// Original mapping: week = avenue, weekday = street, day = building plot,
// contribution count = building height, lit windows = overall activity mix,
// glowing road = current streak.

export const TYPE_COLORS = {
  commits: '#ffd166',
  pullRequests: '#7ee0a3',
  issues: '#6ecbff',
  reviews: '#ff9ecb',
};

export function buildingHeight(count, max = 40) {
  if (!count || count <= 0) return 0;
  const capped = Math.min(count, max);
  return Math.round(12 + 96 * (Math.log1p(capped) / Math.log1p(max)));
}

export function levelFor(count) {
  if (count <= 0) return 0;
  if (count <= 2) return 1;
  if (count <= 5) return 2;
  if (count <= 10) return 3;
  return 4;
}

export function computeStats(days) {
  const sorted = [...days].sort((a, b) => a.date.localeCompare(b.date));
  const total = sorted.reduce((s, d) => s + d.count, 0);
  const activeDays = sorted.filter(d => d.count > 0).length;
  const bestDay = sorted.reduce((b, d) => (d.count > (b?.count ?? -1) ? d : b), null);
  let longest = 0, run = 0;
  for (const d of sorted) { run = d.count > 0 ? run + 1 : 0; longest = Math.max(longest, run); }
  // Current streak: walk back from the last day; today may still be empty.
  let current = 0;
  let i = sorted.length - 1;
  if (i >= 0 && sorted[i].count === 0) i -= 1;
  for (; i >= 0 && sorted[i].count > 0; i -= 1) current += 1;
  return { total, activeDays, bestDay, longestStreak: longest, currentStreak: current };
}

// Deterministic sample calendar (labelled sample data, never presented as real).
export function sampleCalendar(weeks = 26, endDate = new Date()) {
  let seed = 20261217;
  const rand = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
  const days = [];
  const end = new Date(Date.UTC(endDate.getUTCFullYear(), endDate.getUTCMonth(), endDate.getUTCDate()));
  const start = new Date(end); start.setUTCDate(start.getUTCDate() - (weeks * 7 - 1));
  for (let i = 0; i < weeks * 7; i += 1) {
    const d = new Date(start); d.setUTCDate(start.getUTCDate() + i);
    const dow = d.getUTCDay();
    const wave = Math.sin(i / 11) * 0.5 + 0.5;
    let count = Math.floor(rand() * rand() * 26 * (0.35 + wave));
    if (dow === 0 && rand() < 0.55) count = 0;
    if (i > weeks * 7 - 16 && count === 0) count = 1 + Math.floor(rand() * 6); // sample streak
    days.push({ date: d.toISOString().slice(0, 10), count, weekday: dow });
  }
  return {
    username: 'sample-dev',
    sample: true,
    days,
    mix: { commits: 412, pullRequests: 38, issues: 27, reviews: 19 },
  };
}

const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function mixPalette(mix) {
  const entries = Object.entries(mix || {}).filter(([, v]) => v > 0);
  const total = entries.reduce((s, [, v]) => s + v, 0) || 1;
  const palette = [];
  for (const [type, v] of entries) {
    const n = Math.max(1, Math.round((v / total) * 20));
    for (let i = 0; i < n; i += 1) palette.push(TYPE_COLORS[type] || '#ffd166');
  }
  return palette.length ? palette : ['#ffd166'];
}

export function renderCitySvg(data, { weeks = 26, title } = {}) {
  const days = [...data.days].sort((a, b) => a.date.localeCompare(b.date)).slice(-weeks * 7);
  const stats = computeStats(days);
  const palette = mixPalette(data.mix);
  const W = 1200, H = 630;
  // Isometric tile geometry.
  const tileW = 34, tileH = 17;
  const originX = 545, originY = 168;
  const r1 = n => Math.round(n * 10) / 10;
  const iso = (col, row) => [r1(originX + (col - row) * tileW / 2), r1(originY + (col + row) * tileH / 2)];
  // Lay out week columns compressed: col = week index scaled, row = weekday.
  const colScale = 21.5 / weeks * 26 / 26; // keep city inside frame for any week count
  const plots = days.map((d, i) => {
    const week = Math.floor(i / 7), row = d.weekday ?? (i % 7);
    const [x, y] = iso(week * colScale * (26 / weeks) * 1.32, row * 1.5);
    return { ...d, week, row, x, y, h: buildingHeight(d.count) };
  }).sort((a, b) => (a.x + a.y) - (b.x + b.y) || a.y - b.y);

  const face = ['#123524', '#175733', '#1e7a43', '#27a35a', '#3ddc84'];
  const left = ['#0c2418', '#103d24', '#14522e', '#1a6e3d', '#239653'];
  const right = ['#081a10', '#0b2c19', '#0f3f22', '#13552d', '#18753f'];
  let buildings = '';
  let windows = '';
  plots.forEach((p, idx) => {
    const hw = tileW * 0.42, hh = tileH * 0.42;
    // Ground plot (empty days stay as dark lots / park tiles).
    buildings += `<polygon points="${p.x},${p.y - hh} ${p.x + hw},${p.y} ${p.x},${p.y + hh} ${p.x - hw},${p.y}" fill="${p.count ? '#0e2a1a' : '#0a1f14'}" stroke="#1d4d30" stroke-width="0.6"/>`;
    if (!p.count) return;
    const lvl = levelFor(p.count);
    const top = p.y - p.h;
    buildings += `<polygon points="${p.x - hw},${p.y} ${p.x},${p.y + hh} ${p.x},${top + hh} ${p.x - hw},${top}" fill="${left[lvl]}"/>`;
    buildings += `<polygon points="${p.x + hw},${p.y} ${p.x},${p.y + hh} ${p.x},${top + hh} ${p.x + hw},${top}" fill="${right[lvl]}"/>`;
    buildings += `<polygon points="${p.x},${top - hh} ${p.x + hw},${top} ${p.x},${top + hh} ${p.x - hw},${top}" fill="${face[lvl]}"/>`;
    if (p.count >= 15) buildings += `<circle cx="${p.x}" cy="${top - hh - 5}" r="2.4" fill="#ffe9a8" class="beacon"/>`;
    // Lit windows on the two visible faces; colour mix = overall activity mix.
    const rows = Math.min(7, Math.floor(p.h / 16));
    for (let r = 0; r < rows; r += 1) {
      for (let c = 0; c < 2; c += 1) {
        if ((idx * 7 + r * 3 + c * 5) % 2 === 0) continue;
        const color = palette[(idx + r * 2 + c) % palette.length];
        const wy = top + 10 + r * 14;
        windows += `<rect x="${p.x - hw + 4 + c * 7}" y="${wy + c * 3.5}" width="3.4" height="4.6" fill="${color}" class="win" style="animation-delay:${((idx + r) % 9) * 0.35}s"/>`;
        windows += `<rect x="${p.x + 3 + c * 7}" y="${wy + 3.5 - c * 3.5}" width="3.4" height="4.6" fill="${color}" class="win" style="animation-delay:${((idx + r + 4) % 9) * 0.35}s"/>`;
      }
    }
  });

  // Streak road: glowing polyline through the most recent active plots.
  const streakPlots = [...plots].sort((a, b) => a.date.localeCompare(b.date)).filter(p => p.count > 0).slice(-Math.max(2, stats.currentStreak));
  const road = streakPlots.length > 1
    ? `<polyline points="${streakPlots.map(p => `${p.x},${p.y + 4}`).join(' ')}" fill="none" stroke="#ffd166" stroke-width="2.6" stroke-linecap="round" stroke-dasharray="7 6" class="road" opacity="0.9"/>`
    : '';

  const label = data.sample ? 'SAMPLE DATA' : `@${esc(data.username)}`;
  const heading = title || `Streakopolis · ${label}`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(heading)}: ${stats.total} contributions, ${stats.currentStreak} day current streak">
<style>
  .win{animation:twinkle 3.2s ease-in-out infinite}
  .beacon{animation:twinkle 1.8s ease-in-out infinite}
  .road{animation:dash 1.6s linear infinite}
  @keyframes twinkle{0%,100%{opacity:1}50%{opacity:.35}}
  @keyframes dash{to{stroke-dashoffset:-26}}
  @media (prefers-reduced-motion: reduce){.win,.beacon,.road{animation:none}}
  text{font-family:'Segoe UI',system-ui,sans-serif}
</style>
<defs>
  <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#07130d"/><stop offset="0.62" stop-color="#0b2417"/><stop offset="1" stop-color="#0e2f1c"/>
  </linearGradient>
</defs>
<rect width="${W}" height="${H}" fill="url(#sky)"/>
<circle cx="1052" cy="86" r="30" fill="#f4f1d6" opacity="0.92"/>
<circle cx="1040" cy="78" r="26" fill="#0a2013" opacity="0.35"/>
<text x="48" y="66" font-size="40" font-weight="800" fill="#eafff1">Streakopolis</text>
<text x="50" y="96" font-size="17" fill="#9fd8b4">${label} · every contribution is a building · last ${weeks} weeks</text>
${buildings}
${road}
${windows}
<g font-size="15" fill="#dff7e7">
  <rect x="48" y="516" width="1104" height="74" rx="14" fill="#081b10" stroke="#1d4d30"/>
  <text x="76" y="548" font-weight="700" font-size="24" fill="#3ddc84">${stats.total}</text><text x="76" y="574" fill="#9fd8b4">contributions</text>
  <text x="300" y="548" font-weight="700" font-size="24" fill="#ffd166">${stats.currentStreak} days</text><text x="300" y="574" fill="#9fd8b4">current streak road</text>
  <text x="540" y="548" font-weight="700" font-size="24" fill="#6ecbff">${stats.longestStreak} days</text><text x="540" y="574" fill="#9fd8b4">longest streak</text>
  <text x="780" y="548" font-weight="700" font-size="24" fill="#ff9ecb">${stats.activeDays}</text><text x="780" y="574" fill="#9fd8b4">active days</text>
  <text x="990" y="548" font-weight="700" font-size="24" fill="#7ee0a3">${stats.bestDay ? stats.bestDay.count : 0}</text><text x="990" y="574" fill="#9fd8b4">best day${stats.bestDay ? ` · ${esc(stats.bestDay.date)}` : ''}</text>
</g>
<g font-size="13" fill="#c9ecd6">
  <rect x="50" y="470" width="10" height="10" fill="${TYPE_COLORS.commits}"/><text x="66" y="479">commits</text>
  <rect x="140" y="470" width="10" height="10" fill="${TYPE_COLORS.pullRequests}"/><text x="156" y="479">pull requests</text>
  <rect x="262" y="470" width="10" height="10" fill="${TYPE_COLORS.issues}"/><text x="278" y="479">issues</text>
  <rect x="338" y="470" width="10" height="10" fill="${TYPE_COLORS.reviews}"/><text x="354" y="479">reviews</text>
  <text x="440" y="479" fill="#7fae8f">window colours show overall mix, height shows each day</text>
</g>
</svg>
`;
}

export async function fetchContributions(username, token) {
  const query = `query($login:String!){user(login:$login){contributionsCollection{
    totalCommitContributions totalPullRequestContributions totalIssueContributions
    totalPullRequestReviewContributions restrictedContributionsCount
    contributionCalendar{totalContributions weeks{contributionDays{date contributionCount weekday}}}}}}`;
  const res = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json', 'User-Agent': 'streakopolis' },
    body: JSON.stringify({ query, variables: { login: username } }),
  });
  if (!res.ok) throw new Error(`GitHub GraphQL ${res.status}: ${await res.text()}`);
  const json = await res.json();
  if (json.errors?.length) throw new Error(json.errors.map(e => e.message).join('; '));
  const c = json.data?.user?.contributionsCollection;
  if (!c) throw new Error(`No contribution data for ${username}`);
  // GitHub calendars are whole weeks and may include future zero-count days
  // of the current week; those must not break the current streak.
  const todayUtc = new Date().toISOString().slice(0, 10);
  return {
    username,
    sample: false,
    days: c.contributionCalendar.weeks.flatMap(w => w.contributionDays.map(d => ({
      date: d.date, count: d.contributionCount, weekday: d.weekday,
    }))).filter(d => d.date <= todayUtc),
    mix: {
      commits: c.totalCommitContributions,
      pullRequests: c.totalPullRequestContributions,
      issues: c.totalIssueContributions,
      reviews: c.totalPullRequestReviewContributions,
    },
    restricted: c.restrictedContributionsCount,
  };
}
