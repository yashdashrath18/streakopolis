import test from 'node:test';
import assert from 'node:assert/strict';
import { buildingHeight, computeStats, fetchContributions, levelFor, renderCitySvg, sampleCalendar } from '../src/city.mjs';

test('height grows with contributions and caps', () => {
  assert.equal(buildingHeight(0), 0);
  assert.ok(buildingHeight(1) < buildingHeight(5));
  assert.ok(buildingHeight(5) < buildingHeight(20));
  assert.equal(buildingHeight(500), buildingHeight(40));
});

test('levels bucket counts', () => {
  assert.deepEqual([0, 1, 3, 8, 30].map(levelFor), [0, 1, 2, 3, 4]);
});

test('stats: streaks, totals, best day', () => {
  const days = [
    { date: '2026-12-10', count: 2 }, { date: '2026-12-11', count: 0 },
    { date: '2026-12-12', count: 5 }, { date: '2026-12-13', count: 9 },
    { date: '2026-12-14', count: 1 }, { date: '2026-12-15', count: 0 },
  ];
  const s = computeStats(days);
  assert.equal(s.total, 17);
  assert.equal(s.activeDays, 4);
  assert.equal(s.longestStreak, 3);
  assert.equal(s.currentStreak, 3); // trailing empty today does not break it
  assert.equal(s.bestDay.date, '2026-12-13');
});

test('sample calendar is deterministic and labelled', () => {
  const a = sampleCalendar(26, new Date('2026-12-17T00:00:00Z'));
  const b = sampleCalendar(26, new Date('2026-12-17T00:00:00Z'));
  assert.deepEqual(a.days, b.days);
  assert.equal(a.sample, true);
  assert.equal(a.days.length, 182);
});

test('svg renders city, stats, legend, reduced motion, sample label', () => {
  const svg = renderCitySvg(sampleCalendar(26, new Date('2026-12-17T00:00:00Z')));
  assert.match(svg, /<svg[^>]+viewBox="0 0 1200 630"/);
  assert.match(svg, /SAMPLE DATA/);
  assert.match(svg, /prefers-reduced-motion/);
  assert.match(svg, /current streak road/);
  assert.ok((svg.match(/<polygon/g) || []).length > 300);
  assert.ok(!svg.includes('<script'));
});

test('svg escapes username', () => {
  const svg = renderCitySvg({ username: '<x>', sample: false, days: [{ date: '2026-12-17', count: 3, weekday: 4 }], mix: { commits: 3 } });
  assert.ok(!svg.includes('@<x>'));
  assert.match(svg, /@&lt;x&gt;/);
});

test('fetch drops future calendar days so they cannot break the streak', async () => {
  const day = offset => {
    const d = new Date(); d.setUTCDate(d.getUTCDate() + offset);
    return { date: d.toISOString().slice(0, 10), contributionCount: offset < 0 ? 2 : 0, weekday: d.getUTCDay() };
  };
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async () => ({
    ok: true,
    json: async () => ({ data: { user: { contributionsCollection: {
      totalCommitContributions: 6, totalPullRequestContributions: 0,
      totalIssueContributions: 0, totalPullRequestReviewContributions: 0,
      restrictedContributionsCount: 0,
      contributionCalendar: { totalContributions: 6, weeks: [{ contributionDays: [-3, -2, -1, 0, 1, 2].map(day) }] },
    } } } }),
  });
  try {
    const data = await fetchContributions('someone', 'dummy-token');
    assert.equal(data.days.length, 4); // 3 active + today, future zeros dropped
    assert.equal(computeStats(data.days).currentStreak, 3);
  } finally {
    globalThis.fetch = originalFetch;
  }
});
