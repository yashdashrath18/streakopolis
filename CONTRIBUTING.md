# Contributing to Streakopolis

Thanks for helping turn GitHub contribution graphs into cities.

## Local setup

Requirements: Node.js 18 or newer. There are no runtime dependencies to install.

```bash
npm test
npm run sample
```

`npm run sample` regenerates `assets/city.svg` from clearly labelled sample data.
Do not commit sample output as if it were a real contribution city.

## Making a change

1. Open an issue first for behaviour changes, so the mapping from contributions
   to buildings stays predictable.
2. Keep the generator dependency-free unless there is a strong reason not to.
3. Add or update a test in `test/` for every mapping, streak, or SVG change.
4. Respect `prefers-reduced-motion` in the animated SVG and interactive page.
5. Never commit a GitHub token. Real data is read from the `GITHUB_TOKEN`
   environment variable only.

## Pull requests

- One focused change per pull request.
- Describe what changed, why, and how you tested it.
- Include a screenshot or the generated SVG when the visual output changes.
