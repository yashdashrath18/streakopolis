# Streakopolis

Your GitHub contributions as a 3D city for your profile README.

![Streakopolis sample city](assets/city.svg)

> The image above is generated from clearly labelled **sample data**. Run the
> generator with your own token to build your real city.

## How the city is mapped

| City element | GitHub data |
| --- | --- |
| Avenue | One week of the contribution calendar |
| Street | Weekday |
| Building plot | One day |
| Building height | Contributions that day (log scale, capped) |
| Lit windows | Overall mix of commits, pull requests, issues and reviews |
| Glowing road | Your current streak |
| Beacon | A big day, 15 or more contributions |
| Dark lot | A quiet day |

GitHub profile READMEs do not run JavaScript, so the README version is an
animated SVG. Window twinkle and the streak road respect
`prefers-reduced-motion`. For the interactive version, open `index.html`:
drag to orbit, scroll to zoom, hover a tower for its date and count.

## Generate your city

Requires Node.js 18 or newer. No dependencies.

```bash
# Real data (token needs only public read access for public activity)
GITHUB_TOKEN=<your-token> node src/generate.mjs --user <your-login> --out assets/city.svg

# Labelled sample data, no token
node src/generate.mjs --sample --out assets/city.svg
```

Options: `--weeks 26` (default) controls how many weeks of avenues are built.

## Embed in your profile README

Commit the generated `assets/city.svg` to your profile repository, then:

```markdown
![My Streakopolis](https://raw.githubusercontent.com/<your-login>/<your-login>/main/assets/city.svg)
```

## Regenerate daily with GitHub Actions

This repo ships `.github/workflows/daily-city.yml`. It runs every day at
03:17 UTC, regenerates `assets/city.svg` for the repository owner using the
built-in `GITHUB_TOKEN`, and commits only when the city changed. Fork it,
enable Actions, and your city rebuilds itself. To point the README embed at
the auto-updated file, use this repo's raw URL:

```markdown
![My Streakopolis](https://raw.githubusercontent.com/<your-login>/streakopolis/main/assets/city.svg)
```

## Honest limits

- **Private contributions:** the calendar only includes private activity if
  your profile setting "Include private contributions on my profile" is on,
  and a token can only see what it is allowed to see. The daily Action's
  built-in token sees public activity; use a personal token secret if you
  want private counts included, and understand that the resulting SVG then
  publishes those counts.
- **Window colours are an overall mix**, not a per-day breakdown. GitHub's
  contribution calendar reports a daily total, not daily commit/PR/issue/
  review splits, so windows encode your year-level proportions.
- Height is a capped log scale so one huge day does not flatten the city.
- The interactive page ships with sample data; it does not fetch your
  account in the browser.

## Tests

```bash
npm test
```

## Licence

MIT. Original code and visuals; similar contribution-city projects exist,
this one shares no code or assets with them.
