# Crystal Index

<p align="center">
  <a href="https://crystalindex.co.uk"><img src="./docs/media/hero.gif" alt="Crystal Index: opening the directory from the home page, filtering to pink stones and reading about Rose Quartz" width="100%" /></a>
</p>

<p align="center"><strong>A crystal directory and collection app: real photographs, faceted search, traditional associations and a 3D globe.</strong></p>

<p align="center">
  <a href="https://crystalindex.co.uk">Live site</a> ·
  <a href="https://apps.apple.com/app/crystal-index/id6760981052">iOS app</a> ·
  <a href="./docs/media/tour.mp4">Video tour (MP4)</a> ·
  <a href="#quick-start">Quick start</a> ·
  <a href="./CONTRIBUTING.md">Contributing</a>
</p>

---

## Contents

- [What it is](#what-it-is)
- [Features](#features)
- [Project status](#project-status)
- [Quick start](#quick-start)
- [Environment variables](#environment-variables)
- [How it works](#how-it-works)
- [Project structure](#project-structure)
- [Contributing](#contributing)
- [Licence](#licence)

## What it is

Crystal Index is a full-stack Next.js app for cataloguing crystals and minerals. Each entry can have photographs, colours, hardness, chakra, zodiac and element associations, care notes, and places linked to it: where a stone comes from, or where you picked it up as a memento.

It exists to keep a personal collection and a reference guide in one place. The website is the public catalogue. A companion iOS app, not included in this repository, uses this project's API.

Chakra, zodiac and elemental correspondences, and any "healing" descriptions, record traditions and beliefs. They are not scientific or medical claims.

## Features

### Search and filter the directory

Search by name, alternative name, colour or origin, then narrow by colour, chakra, zodiac sign and element. Several values in one group match any of them; different groups narrow the results. Sort by name, date added or hardness. Filters are kept in the address bar, so a view can be shared or returned to.

![Searching the directory for quartz, then filtering by heart chakra and green](./docs/media/directory.gif)

### A page for every crystal

Photographs, quick facts, properties and associations, ways of working with the stone, cleansing and charging, combinations and correspondences. Pages have readable slugs and include structured data for search engines. The rich sections appear when [`data/crystals.json`](./data/crystals.json) has an entry matching the crystal's name.

![Scrolling through the Amethyst page](./docs/media/detail.gif)

### Light, dark and small screens

The interface follows your system theme.

<picture>
  <source media="(prefers-color-scheme: light)" srcset="./docs/media/directory-light.png">
  <img alt="Directory results filtered to violet stones" src="./docs/media/directory-dark.png">
</picture>

![The home page, directory and crystal page on a phone](./docs/media/mobile.png)

### Locations on a 3D globe

Crystals linked to places are plotted on a React Three Fiber globe that you can spin, zoom and click.

![Spinning the globe, opening a marker and closing its panel](./docs/media/globe.gif)

> **This page is currently broken.** `/locations` returns a server error because of how it reads the session. The recording above is from a local run with sample places, with that session lookup temporarily bypassed. It is a good [first contribution](./CONTRIBUTING.md#good-places-to-start).

### Identify a stone from a photo

`POST /api/v1/identify` sends a photograph to a vision model (Qwen3-VL-30B, hosted on DeepInfra) and returns ranked matches with confidence scores. Background removal through Replicate is optional. When a signed-in or API user confirms or corrects a result, a CLIP embedding is stored and used as a hint for similar photos later. Photos from the native app are deleted once analysed; photos from account and API requests are kept.

The website has its own upload page at `/identify`, which requires sign-in. Free accounts are limited to three identifications in 30 days.

### Also in the box

- **Collections** for signed-in users, with notes, tags and photos.
- **API keys** and a public read API at `/api/v1/crystals`.
- **A blog** with an admin editor.
- **Stripe** checkout, billing portal and webhook for paid plans.

## Project status

The catalogue is live and browsable. At the time of writing (December 2026) it lists 71 crystals, and `data/crystals.json` holds 104 reference entries. Some copy on the site quotes a larger figure.

Known to be broken or unfinished:

| Area | State |
| --- | --- |
| `/locations` globe | Server error |
| `/locations/[id]` | Shows "Location not found" |
| `/api/v1/crystals/daily` | Server error: it selects a field the schema does not have |
| AI blog drafts | Fails: the AI SDK and its OpenAI provider are on incompatible versions |
| GPT-4 crystal descriptions | Fails: written for version 3 of the `openai` package, version 4 is installed |
| Prisma migrations | Behind `schema.prisma`; use `prisma db push` for a new database |
| Docker and Fly files | Out of date and not supported |
| Tests | One catalogue UI test (image fallback) fails |

## Quick start

You need:

- Node.js 24 (see `engines` in `package.json`)
- pnpm 10 (see `packageManager`)
- PostgreSQL with the [pgvector](https://github.com/pgvector/pgvector) extension available

No third-party accounts are needed to browse a local catalogue.

```sh
git clone https://github.com/Sammii-HK/crystal-index.git
cd crystal-index
pnpm install

# Export this rather than relying on a .env file, so it takes precedence
export DATABASE_URL="postgresql://user:password@localhost:5432/crystal_index"

psql "$DATABASE_URL" -c 'CREATE EXTENSION IF NOT EXISTS vector;'
pnpm exec prisma db push     # creates the tables in an empty database
pnpm exec prisma generate
pnpm dev                     # http://localhost:3000
```

> `prisma db push` changes whatever database `DATABASE_URL` points at. Check it is your own local or throwaway database first.

A new database is empty, and there is no catalogue seed. To see something straight away, add a sample record:

```sh
psql "$DATABASE_URL" <<'SQL'
INSERT INTO "User" (id, role, "updatedAt") VALUES ('local-owner', 'user', now());
INSERT INTO "Location" ("placeName", country, lat, long)
  VALUES ('Ouro Preto, Brazil', 'Brazil', '-20.386', '-43.503');
INSERT INTO "Crystal" ("createdById", name, slug, origin)
  VALUES ('local-owner', 'Amethyst', 'amethyst', 'Ouro Preto, Brazil');
SQL
```

Sample records have no photograph; uploads need Vercel Blob. If you run on a port other than 3000, set `NEXT_PUBLIC_SITE_URL` to match, because the directory fetches its data from that address.

### Commands

| Command | What it does |
| --- | --- |
| `pnpm dev` | Development server |
| `pnpm build` | Icon checks and production build, then regenerates the sitemap files in `public/` |
| `pnpm start` | Serves the production build |
| `pnpm lint` | Icon checks and Next.js lint |
| `pnpm test` | Icon, catalogue, auth dependency and Jest tests, stopping at the first failing group |
| `pnpm test:catalogue` | Directory filter and gallery tests |

## Environment variables

Only the database is required. Add the rest to `.env.local` for the features you want, and never commit real values.

| Name | Used for |
| --- | --- |
| `DATABASE_URL` | PostgreSQL connection (required) |
| `NEXT_PUBLIC_SITE_URL` | Base URL for data fetching, metadata and the sitemap |
| `SUPER_USER_ID` | User whose crystals make up the public catalogue; unset shows all |
| `NEXT_PUBLIC_UNICORN_USER` | Email address of the owner account |
| `AUTH0_CLIENT_ID`, `AUTH0_CLIENT_SECRET`, `AUTH0_ISSUER` | Sign-in with Auth0 |
| `COOKIE_SECRET`, `NEXTAUTH_URL` | NextAuth secret and callback URL |
| `BLOB_READ_WRITE_TOKEN` | Image uploads (Vercel Blob) |
| `DEEPINFRA_API_TOKEN` | Identification and image embeddings (paid) |
| `REPLICATE_API_TOKEN` | Background removal (paid) |
| `IOS_APP_SECRET` | Lets the native app call the identify API |
| `OPENAI_API_KEY` | Blog drafts and crystal descriptions (paid, see project status) |
| `NEXT_PUBLIC_OPENCAGE_API_KEY` | Geocoding in the location forms |
| `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET` | Payments |
| `STRIPE_PRICE_ID_PRO`, `STRIPE_PRICE_ID_COLLECTOR`, `STRIPE_PRICE_ID_RETAIL` | Stripe prices for each plan |
| `NEXT_PUBLIC_POSTHOG_KEY`, `NEXT_PUBLIC_POSTHOG_HOST` | Analytics |

`STOREAGE_POSTGRES_PRISMA_URL`, `STOREAGE_DATABASE_URL` and `STOREAGE_POSTGRES_URL` (spelt that way) are fallbacks for `DATABASE_URL` in [`lib/env.ts`](./lib/env.ts).

## How it works

```mermaid
flowchart LR
  web[Website] --> next[Next.js]
  ios[iOS app] --> api[API routes]
  next --> prisma[Prisma]
  api --> prisma
  prisma --> db[(PostgreSQL + pgvector)]
  next --> json[data/crystals.json]
  api --> blob[Vercel Blob]
  api --> di[DeepInfra: Qwen3-VL and CLIP]
  api -. optional .-> rep[Replicate: background removal]
```

- **Two routers.** The directory, crystal pages, blog and newer APIs use the App Router. Locations, profiles, editing forms and older APIs use the Pages Router.
- **Two layers of content.** The database holds the collection: names, photographs, colours and places. `data/crystals.json` adds the encyclopaedia text, matched by name or alternative name.
- **Filtering happens in the browser.** The logic is in [`lib/catalogue-filters.ts`](./lib/catalogue-filters.ts), with its own tests.
- **The globe** is a textured sphere with day, normal, specular and cloud maps, a star field and spring-animated camera moves ([`Map.tsx`](./components/Organisms/Map.tsx)).

**Built with** Next.js 13, React 18, TypeScript, Prisma 5, NextAuth 4, React Three Fiber, Bulma with Sass, and Lucide icons.

## Project structure

```text
app/              App Router: home, directory, crystal pages, identify, blog, /api
pages/            Pages Router: locations, profiles, editing forms, older /api
components/       Atoms, molecules, organisms, landing and shared layout
lib/              Database, auth, identification, filtering and helpers
data/             crystals.json, the reference entries
prisma/           Schema, migrations and seed
public/           Icons, Earth textures, sitemap files
styles/           Global and page styles
scripts/          Icon lint and database maintenance scripts
tests/            Catalogue and auth tests (more in __tests__/ and site-quality/)
docs/             Older working notes, some out of date; docs/media holds README media
```

Several scripts in `scripts/` change or delete data. Read one before running it.

## Contributing

Bug reports and pull requests are welcome. Start with [CONTRIBUTING.md](./CONTRIBUTING.md).

## Licence

The source code is released under the [MIT licence](./LICENSE). Copyright (c) 2026 Sammii Kellow.

The licence does **not** cover photographs (including those visible in the README media), 3D models, the Earth textures, crystal reference and blog text, third-party text, or the Crystal Index name and logos. Third-party dependencies and trademarks keep their own terms. See [LICENSE](./LICENSE) for the exact wording.
