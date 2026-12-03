# Snowglobe Aquarium

A browser puzzle about a fish, a Christmas sweater and a shakeable miniature of Warsaw. Tilt the globe to slide across the ice, recover every button and reach the exit. Draw swimming fish in the tank and roll a new sweater between rounds.

[Play on GitHub Pages](https://rafallabedzkideepsense.github.io/advent-of-slop-03-snow-globe/) · [Advent of AI Slop Day 3](https://advent-of-slop.quesma.com/day/3/)

## Run locally

Open `index.html` from disk for standalone play. The contest badge and sharing metadata are part of the Vite website build.

```sh
pnpm install --frozen-lockfile
pnpm dev
pnpm test
pnpm build
```

The `Publish` workflow deploys `dist/` to GitHub Pages when `main` receives a push. In the repository's Pages settings, select **GitHub Actions** as the publishing source.

## Sources

- The [Advent of AI Slop template](https://github.com/QuesmaOrg/advent-of-slop-template) supplies the official badge, build configuration and Pages workflow.
- The [Warsaw illustration](assets/warsaw.jpg) was generated for the game in OpenAI ImageGen. The visual reference is an imagined winter postcard featuring the Palace of Culture and Science, the Old Town and the Vistula.
- The fish sprites, knit patterns, puzzle boards and game code were made for this entry. The [sharing image](public/preview.png) is a screenshot of the running game.

## How it was made

OpenAI GPT-6 worked in the Codex desktop coding agent. The Codex goal tracker recorded 298,489 tokens for the original game development. That count covers the original game goal and excludes the later Day 3 packaging and deployment.
