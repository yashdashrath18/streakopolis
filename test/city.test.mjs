import test from 'node:test';
import assert from 'node:assert/strict';
import { buildingHeight, computeStats, levelFor, renderCitySvg, sampleCalendar } from '../src/city.mjs';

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
