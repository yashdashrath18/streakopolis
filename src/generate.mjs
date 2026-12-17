#!/usr/bin/env node
// Usage:
//   GITHUB_TOKEN=... node src/generate.mjs --user <login> --out assets/city.svg
//   node src/generate.mjs --sample --out assets/city.svg
import { writeFile, mkdir } from 'node:fs/promises';
import { dirname } from 'node:path';
import { fetchContributions, renderCitySvg, sampleCalendar } from './city.mjs';

const args = Object.fromEntries(process.argv.slice(2).reduce((acc, a, i, arr) => {
  if (a.startsWith('--')) acc.push([a.slice(2), arr[i + 1]?.startsWith('--') || arr[i + 1] === undefined ? true : arr[i + 1]]);
  return acc;
}, []));

const out = args.out || 'assets/city.svg';
const weeks = Number(args.weeks || 26);
let data;
if (args.sample) {
  data = sampleCalendar(weeks);
} else {
  const user = args.user || process.env.GITHUB_USER;
  const token = process.env.GITHUB_TOKEN;
  if (!user || !token) {
    console.error('Need --user <login> and GITHUB_TOKEN, or pass --sample for labelled sample data.');
    process.exit(2);
  }
  data = await fetchContributions(user, token);
}
await mkdir(dirname(out), { recursive: true });
await writeFile(out, renderCitySvg(data, { weeks }));
console.log(`Wrote ${out} (${data.sample ? 'sample data' : '@' + data.username}, ${weeks} weeks)`);
