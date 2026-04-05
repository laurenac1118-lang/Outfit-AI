# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Each package manages its own dependencies.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/api-server run dev` — run API server locally

See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details.

## Outfit Planner App (artifacts/outfit-planner)

Expo React Native app for building a digital wardrobe and generating styled outfits.

### Key Features
- **Closet**: Add clothing items by pasting product URLs (auto-import image/name), uploading photos, or pasting image URLs
- **Categories**: tops, bottoms, dresses, outerwear, shoes, jewelry, accessories, other
- **Style Tags** (11): casual, streetwear, business casual, business professional, old money, minimalist, comfortable, going out, formal, coastal, semi formal
- **Outfit Generation**: 5 outfits at a time for a selected style; card-by-card UX with ❤️ save / ✕ dismiss quick actions; includes shoes and jewelry when available
- **Saved**: Organized by style category with horizontal scroll per group
- **Inspo Board**: Upload inspiration images (from camera roll or URL), tag with style, generate outfits from a vibe
- **Home**: Time-based greeting, Outfit of the Day feature, quick actions

### Architecture
- `context/WardrobeContext.tsx` — items and outfits state (AsyncStorage v3 keys)
- `context/InspoContext.tsx` — inspiration images state (AsyncStorage v1 key)
- `components/OutfitMontage.tsx` — smart outfit collage layout (1–5 items)
- `app/(tabs)/` — 5 tabs: index, closet, generate, saved, inspo
- `app/_layout.tsx` — root layout, wraps WardrobeProvider + InspoProvider
- AsyncStorage keys: `@closet_items_v3`, `@closet_outfits_v3`, `@inspo_images_v1`

### API Server (artifacts/api-server)
- `/api/scrape` — scrapes product pages for images/names; handles JSON-LD, mobile subdomains, URL slugs
