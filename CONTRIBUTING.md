# Contributing to Crystal Index

Thank you for helping. Bug reports, fixes, accessibility improvements and corrections to crystal facts are all welcome.

## Before you start

- Search the existing issues. For a large change, open one first so we can agree the shape.
- **Security problems:** please do not open a public issue. Get in touch through the [support page](https://crystalindex.co.uk/support).

## Set up

Follow the [quick start](./README.md#quick-start). Use your own local database. You do not need any paid service to work on the directory or crystal pages.

## Make a change

1. Fork the repository and branch from `master`.
2. Keep each pull request to one thing.
3. Run `pnpm lint` and `pnpm test`. One catalogue UI test currently fails on `master`; please do not add to it. Because `pnpm test` stops there, also run `node --test tests/auth-dependency.test.mjs` and `pnpm exec jest --ci`.
4. Describe what you changed and how you checked it. Add screenshots for visual changes.

`next build` ignores TypeScript and ESLint errors (see `next.config.js`), so a passing build does not mean the types are sound.

## Conventions

- UK English in interface copy and documentation.
- Icons come from [Lucide](https://lucide.dev); `pnpm lint` enforces this.
- Keep keyboard access, visible focus and both colour themes working.
- Write about metaphysical properties as traditions or beliefs, never as medical claims.
- Never commit secrets, `.env` values or personal data.

## Content and images

Only submit text and images that you made or have the right to share, and say where facts came from. Do not copy descriptions from other websites. Code contributions are accepted under the [MIT licence](./LICENSE).

## Good places to start

- `/locations`: the session lookup in `lib/session.ts` calls `getServerSession` in a way that does not fit `getServerSideProps`.
- `/locations/[id]`: the page expects a `location` prop but receives the location's fields.
- `/api/v1/crystals/daily`: the query selects `description`, which `Crystal` does not have.
- The failing image fallback test in `tests/catalogue-ui.test.tsx`.
- A migration that brings `prisma/migrations` up to date with the schema.
- Heading contrast on the blog, identify and API docs cards in dark mode.
