# Project Lucia

A minimal, modular starting point using Next.js App Router, React, strict TypeScript, and Tailwind CSS 4. The home and event pages are placeholders with shared navigation.

## Getting started

Use Node.js 24 or newer.

```sh
npm ci
npm run dev
```

Open http://localhost:3000. On Windows with PowerShell script restrictions, use `npm.cmd` in place of `npm`.

## Structure

```text
assets/                Source art and the OpenStreetMap campus map generator (not served)
src/
  app/                 Routes, root layout, and global styles
    page.tsx           Home: scroll intro that lands on the game-style main menu
    (site)/            Content pages sharing the header and footer (URL unchanged)
  components/
    ui/                Shared UI primitives (ui/letter: the letter pop-up animation, see its README)
    layout/            Shared page shells and navigation
  features/            Feature-specific components and logic
    intro/             Scroll-driven HACKNITR wordmark reveal
    main-menu/         Main menu, gallery, info scenes, loading screen
    event-map/         Campus event map with GPS routing
    coconut/           Hidden easter egg on the menu palm: falling coconut, letter and puzzle
  config/              Shared application configuration
  content/             Static copy and content data (menu, tips, events, generated campus map)
  hooks/               Reusable client-side hooks
  lib/                 Shared utilities and service integrations
  types/               Types shared across features
public/                Static assets (intro art and wordmark in public/intro)
tests/                Future automated tests
```

Empty folders contain `.gitkeep` files so the structure survives a clone. Remove them when adding real files.

## Building on the starter

- The home page is `src/app/page.tsx`; add other pages with `src/app/(site)/<route>/page.tsx` so they get the header and footer. Give each page a metadata title and one `<main>`.
- Add new destinations to `src/config/routes.ts`. Entries appear in the footer in declaration order; set `header: true` to also include them in the header. Set `external: true` for links outside the site, which do not need a local page.
- Keep route files thin. Put feature-specific implementation in `src/features/<feature>/`, with its components, logic, and types together.
- Move code into shared folders only when multiple features need it. Import source files through the `@/` alias.
- Components are server components by default. Add `"use client"` only where browser APIs, state, or effects are required.
- Update site metadata in `src/config/site.ts`. Add design tokens and global styles in `src/app/globals.css`; Tailwind is already wired up.
- Keep secrets in `.env.local`, which Git ignores. Only use `NEXT_PUBLIC_` for values intended to be public.
- Add behavior-focused tests with new features and wire their runner into `npm run check` when introduced.

- The event schedule in `src/content/events.ts` is a placeholder. The intro scene and menu backdrop are stacked from the Gemini layers in `assets/layers/`: positions are in `src/content/scene-layout.ts` (edit and save, the page updates). After adding or replacing a raw layer, run `npm run art -- --recut` to cut it out into `public/intro/layers/`. Regenerate the campus map with `node assets/map/build-map.mjs`; image prompts for missing art are in `IMAGE-PROMPTS.md`.

- The main menu hides an easter egg: tap the palm tree three times and a coconut falls, cracks open by the auto, and its letter opens a short puzzle. The letter animation is a shared component, `src/components/ui/letter` (usage in its README), for showing any message the same way. The puzzle questions are in `src/content/coconut-puzzles.ts`; anyone can add, edit or remove them there (instructions and a template are at the top of the file), and `npm run check` catches a question without answers.

No backend services or authentication are included.

## Verification

```sh
npm run check
npm run build
npm start
```

`check` runs ESLint and TypeScript validation. GitHub Actions runs both checks and a production build on pushes and pull requests.

Read the installed Next.js guides in `node_modules/next/dist/docs/` before changing framework code, as required by `AGENTS.md`. Dependency versions and existing Babel overrides are retained from the foundation.
