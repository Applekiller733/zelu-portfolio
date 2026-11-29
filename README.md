# horatiu-portfolio

My personal site, in English and Romanian: who I am on the left, and on the
right the projects I've built, where I've worked and studied, and what I'm
doing now. Built with [Astro](https://astro.build), hand-written CSS, and no
component libraries.

## Running it

```sh
npm install
npm run dev
```

Then open http://localhost:4321. Other scripts:

- `npm run build` — build the static site to `dist/`
- `npm run preview` — serve the build locally
- `npm run check` — type-check the Astro and TypeScript files

## Layout

```
src/
  components/   Shell (the identity column), Glyphs, CustomCursor, Shot, Rich,
                TraceChart, and the page bodies
  content/      projects (en/ and ro/) and writing, as MDX
  data/         site.ts — name, links, about, experience, languages, Now
  i18n/         ui.ts — interface copy in both languages and the path helpers
  layouts/      Base.astro — the shared <head> and fonts
  pages/        English pages, Romanian ones under ro/, the 404, the RSS feed
  scripts/      glyphs.ts — the Greek letters and pixel dust behind the page
  styles/       global.css — colors, type, and the reset
```

## Adding a project

Add an `.mdx` file to both `src/content/projects/en/` and
`src/content/projects/ro/`; the filename becomes the URL slug. The frontmatter
schema lives in `src/content.config.ts`, and `src/assets/projects/README.md`
explains screenshots and recordings.

Deployed on Vercel: `main` is production, every branch and pull request gets a
preview URL.
