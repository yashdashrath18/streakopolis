<p align="center"><img src="assets/banner.svg" alt="Streakopolis banner" width="100%"></p>

# Streakopolis

**Your GitHub contributions as a 3D city for your profile README.**

![Status](https://img.shields.io/badge/status-V1-16a34a)
![Node](https://img.shields.io/badge/Node-18%2B-339933?logo=node.js&logoColor=white)
![Dependencies](https://img.shields.io/badge/dependencies-0-blue)
![Tests](https://img.shields.io/badge/tests-7%2F7_passing-brightgreen)
![License](https://img.shields.io/badge/license-MIT-yellow)

![Streakopolis city](assets/city.svg)

> The city above is regenerated daily for the repository owner by the
> included GitHub Action. Forks start from clearly labelled sample data
> until their first Action run builds the real city.

## Why

A contribution graph shows squares. Streakopolis turns the same year into a
place: busy days rise as towers, quiet days stay as dark lots, and your
current streak glows as a road through the city.

## How the city is mapped

| City element | GitHub data |
| --- | --- |
| Avenue | One week of the contribution calendar |
| Street | Weekday |
| Building plot | One day |
| Building height | Contributions that day, log scale and capped |
| Lit windows | Overall mix of commits, pull requests, issues and reviews |
| Glowing road | Current streak |
| Beacon | Big day, 15 or more contributions |
| Dark lot | Quiet day |

GitHub READMEs do not run JavaScript, so the profile version is an animated
SVG. It respects `prefers-reduced-motion`. The included `index.html` is the
interactive version: drag to orbit, scroll to zoom, hover a tower for its
date and count. It ships with labelled sample data and does not fetch an
account in the browser.

## Quick start

Requires Node.js 18 or newer. No dependencies.

```bash
git clone https://github.com/yashdashrath18/streakopolis.git
cd streakopolis

# Labelled sample city, no token needed
node src/generate.mjs --sample --out assets/city.svg

# Your real public activity
GITHUB_TOKEN=your_token_here node src/generate.mjs --user your-login --out assets/city.svg

npm test
```

Option: `--weeks 26` is the default and controls how many weekly avenues are
built.

## Embed in a profile README

Commit the generated `assets/city.svg` to your profile repository, then add:

```markdown
![My Streakopolis](https://raw.githubusercontent.com/<your-login>/<your-login>/main/assets/city.svg)
```

## Daily regeneration

This repository ships `.github/workflows/daily-city.yml`. It runs daily at
03:17 UTC, regenerates `assets/city.svg` for the repository owner with the
built-in `GITHUB_TOKEN`, and commits only when the city changed.

Fork it, enable Actions, and point your profile embed at the fork:

```markdown
![My Streakopolis](https://raw.githubusercontent.com/<your-login>/streakopolis/main/assets/city.svg)
```

## Status and roadmap

**Status: V1, working and tested.** Generator, animated SVG, interactive
page, daily workflow and 7 tests are in place.

Roadmap, in order:

- Per-repository districts when repository-level data is available.
- Theme choices that stay readable in light and dark GitHub modes.
- A hosted interactive demo using public data only.
- Milestone landmarks for streak and contribution thresholds.

## Honest limits

- Private contributions appear only when your profile setting includes them
  and the token can see them. The daily Action's built-in token sees public
  activity. A personal token can include private counts, but the generated
  SVG then publishes those counts.
- Window colours encode the overall activity mix, not a per-day split,
  because the contribution calendar reports daily totals.
- Height uses a capped log scale so one huge day does not flatten the city.

## Contributing

Issues and pull requests are welcome. Keep changes dependency-free where
possible, add a test for mapping or rendering changes, and run `npm test`
before opening a pull request. Original code and visuals only; similar
contribution-city projects exist and no code or assets are copied from them.

## Licence

MIT. See [LICENSE](LICENSE).

Built by [Yash Dashrath](https://github.com/yashdashrath18).
