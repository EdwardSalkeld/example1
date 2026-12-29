This is an EmDash site -- a CMS built on Astro with a full admin UI.

## Commands

```bash
npm run dev              # Start the Astro dev server
npx emdash types      # Regenerate TypeScript types from a running site
```

The admin UI is at `http://localhost:4321/_emdash/admin`.

## Key Files

| File                     | Purpose                                                                            |
| ------------------------ | ---------------------------------------------------------------------------------- |
| `astro.config.mjs`       | Astro config with `emdash()` integration, database, and storage                    |
| `src/live.config.ts`     | EmDash loader registration (boilerplate -- don't modify)                           |
| `seed/seed.json`         | Schema definition + demo content (collections, fields, taxonomies, menus, widgets) |
| `emdash-env.d.ts`        | Generated types for collections (auto-regenerated on dev server start)             |
| `src/layouts/Base.astro` | Base layout with EmDash wiring (menus, page contributions)                 |
| `src/pages/`             | Astro pages -- all server-rendered                                                 |

## Skills

Agent skills are in `.agents/skills/`. Load them when working on specific tasks:

- **building-emdash-site** -- Querying content, rendering Portable Text, schema design, seed files, site features (menus, widgets, search, SEO, comments, bylines). Start here.
- **creating-plugins** -- Building EmDash plugins with hooks, storage, admin UI, API routes, and Portable Text block types.
- **emdash-cli** -- CLI commands for content management, seeding, type generation, and visual editing flow.

## Documentation

The EmDash docs are available as an MCP server at `https://docs.emdashcms.com/mcp`. When you need to verify an API, hook, config option, field type, or pattern, call `search_docs` against the live documentation rather than relying on training-data recall. The docs reflect current behaviour; assumptions may not.

This template ships with `.mcp.json`, `.cursor/mcp.json`, and `.vscode/mcp.json` so Claude Code, Cursor, and VS Code auto-discover the docs server. Other tools (OpenCode, Windsurf, etc.) need a manual one-time setup -- see [docs.emdashcms.com/docs-mcp](https://docs.emdashcms.com/docs-mcp).

## Rules

- All content pages must be server-rendered (`output: "server"`). No `getStaticPaths()` for CMS content.
- Image fields are objects (`{ src, alt }`), not strings. Use `<Image image={...} />` from `"emdash/ui"`.
- `entry.id` is the slug (for URLs). `entry.data.id` is the database ULID (for API calls like `getEntryTerms`).
- When Astro's cache is enabled, pass content-query hints to `Astro.cache.set(cacheHint)`. Use the `WithCacheHint` variants for site settings, menus, taxonomies, and widget areas rendered by cached routes.
- Taxonomy names in queries must match the seed's `"name"` field exactly (e.g., `"category"` not `"categories"`).

## This site

Photographs, paintings and writing by one person, edited in the admin by someone who does not touch the code. The design started as EmDash's portfolio template: a cool gallery grey, Alegreya for titles and writing, and ultramarine for links, so that the pictures hold the colour. Colours and type are set in `src/styles/theme.css`.

| Path | Collection | Page |
| --- | --- | --- |
| `/` | the `home` entry in `pages` | Its Layout blocks |
| `/photographs`, `/photographs/[slug]` | `photographs` | Grid, then one photograph or a series |
| `/paintings`, `/paintings/[slug]` | `paintings` | Grid, then one painting |
| `/writing`, `/writing/[slug]` | `writings` | List, then one piece |
| `/[slug]` | `pages` | About, Contact and any page added later |

- Paintings and photographs each have their own list of types (`painting_type`, `photo_type`), a page for each at `/paintings/[type]` and `/photographs/[type]`. Works share those addresses, and a type wins a clash. A type with no work in it is hidden.
- Never crop a picture. `WorkGrid.astro` and `WorkPage.astro` show each one in its own shape.
- Writing keeps line breaks and indents, for poems.
- Block types are in `seed/seed.json`, with a component each in `src/components/blocks/`, mapped in `PageBlocks.astro`.
- The seed only applies to a new database. To change the content types of a site that is already set up, change them in its admin too, and deploy the code first.
- Restyle through `src/styles/theme.css`, not `tokens.css`.
- The placeholder pictures and poem are in the public domain. Do not present them as the site owner's work.
- Fonts come from npm, because the Nix build has no network.
