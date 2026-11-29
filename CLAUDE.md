# CLAUDE.md

Personal portfolio site of Horațiu-Gabriel Maier (data engineer, Cluj-Napoca).
Audience: hiring managers and engineers at US/EU companies hiring remotely.
The site is in English at `/` and in Romanian under `/ro/`, with the same paths
otherwise; every page and project exists in both. The owner talks to Claude in
Romanian; reply in Romanian.

Design and code started from mihaicristian.dev, adapted with permission; the
layout now follows its current split design. Keep that look: the identity
column on the left (name, role, status, sections, links, EN/RO) and the page on
the right, no header or footer, light/dark from the system only (no toggle),
Inter plus Meslo mono, the custom cursor, Lenis smooth scroll, the entrance
stagger, and the glyph layer: Greek letters and pixel dust behind the page and
the name written in glyphs on the home page, adapted from the engine written
for laracons.ro.

## Stack rules

- Astro 7, static output, TypeScript strict, MDX content collections.
- No new dependencies without asking. No CSS frameworks, no UI kits, no React.
- Client JS stays limited to what exists: ClientRouter, Lenis, CustomCursor,
  the glyph layer (`src/scripts/glyphs.ts`), Shot's video controls and pixel
  reveal. All of it is ornament: the site must read fine with JS off and under
  reduced motion.
- Deployed on Vercel: `main` is production, every other branch gets a preview URL.

## Commands

- `npm run dev` — local server on http://localhost:4321
- `npm run check` — type-check
- `npm run build` — build to `dist/`
- `bash scripts/guard.sh` — never-publish check (run after build)
- `/?intro` replays the home page's glyph intro (it plays once per visit)

In a worktree under `.claude/worktrees/`, Astro's bundler also reads the main
checkout's `tsconfig.json`; if `astro sync` fails with "Tsconfig not found
astro/tsconfigs/strict", run `npm ci` in the main checkout too.

The owner is the only person working here and pushes straight to `main`, which
deploys to production. So before every push to `main`: `npm run check`,
`npm run build`, `bash scripts/guard.sh`, all clean. If a push breaks the live
site, roll back with Vercel's Instant Rollback, then fix forward. For bigger or
riskier changes, push a branch first and check its Vercel preview URL.

## Where things live

- `src/data/site.ts` — name, role, links, the X handle, the `showCV` flag, and,
  in both languages, the home page text (`about`), the experience list
  (`experience`, which carries the approved employer paragraphs), the degrees
  (`education`) and the spoken languages (`languages`), both shown on the
  same page, and the Now page (`now`,
  `nowUpdated`). This is the ONLY place the employer is described.
- `src/i18n/ui.ts` — interface copy in both languages and the path helpers.
- `src/content/projects/{en,ro}/<slug>.mdx` — one file per project per
  language; a new project needs both. Schema in `src/content.config.ts`:
  `group` (client | products | concepts | research), `order`, `featured`
  (shown on the home page, keep it to four), `homeOrder` (position there),
  `years` (only on the project's own page, not in lists), `role`, `status`
  (the part naming a link's domain or label becomes that link), `tech`,
  `links`, `features`, `shots`.
- `src/assets/projects/` — screenshots and recordings; see the README there.
  Every image needs real `alt` text. Videos: H.264 MP4, no audio, faststart,
  ideally under 4 MB, with a poster still beside it.
- `src/content/writing/<slug>.mdx` — posts, English only. The Writing section
  and /writing/ stay out of the section links and the sitemap until the first
  post exists.

## Tone

Confident, plain, concrete, first person. Every claim carries a number, a link,
or a concrete noun. No "passionate", "cutting-edge", "leveraging", "seamless",
no emojis, no exclamation marks. Never round numbers up; if something was not
measured, say "designed for", not "handles". Use only numbers that come from a
source (the thesis, a benchmark CSV, the repo).

Project pages sell the result, not the recipe: what it does for its owner or
user, and what a client would care about (speed on weak phones, bot
protection, SEO, GDPR, two languages, tests). No step-by-step accounts of how
an animation or an engine works; a curious reader can open the site. Shared
work is described in the plural ("we built"), not split person by person.

## Never publish

- Anything about Porsche Engineering beyond the approved paragraph in
  `site.ts`: no client names, internal numbers, internal project names, or
  screenshots of internal tools.
- Any claim that Perfect Shift was built at or for an employer. It is a
  personal project; it may be described as a proof of concept for in-vehicle
  infotainment.
- Client work that is not finished or not agreed by the client. Lara Cons and
  Aquora Spa are live and agreed. On Aquora Spa, I designed and built the
  site, wrote the Blender render scripts and modelled part of the products;
  the 3D app in Unity is a colleague's, which takes one line, not the role
  field. Almax Residence is a demo nobody commissioned and must always say
  so.
- TAHARA beyond one line on the Now page, marked as not public yet, until it
  launches.
- Personal contact details beyond the email in `site.ts` (no phone, no address).
- Private keys, `.pem` files, `.env` contents, API keys.
- Inflated claims: no "enterprise-grade", no "production" unless it is live,
  no invented user counts.

`scripts/guard.sh` enforces part of this in CI; it does not replace judgment.

## Before pushing

- Links work (internal links are checked in CI; check external ones by hand).
- Alt text on every new image.
- Looks right at 375 px wide, in light and in dark, in both languages.
