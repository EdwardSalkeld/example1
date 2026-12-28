# example-site

A demo site for photographs, paintings and writing, built with [EmDash](https://docs.emdashcms.com/) on Astro. Content is edited at `/admin`, which redirects to EmDash's fixed address, `/_emdash/admin`; saving there needs no build or deploy.

## Working on it

```sh
nix develop
npm ci
npm run dev
```

Then open <http://localhost:4321/_emdash/api/setup/dev-bypass?redirect=/_emdash/admin>, which fills the site with the placeholder content and signs you in. The database and uploads stay in this directory and are not committed. Delete `data.db*` and `uploads/` to start again.

`npm run typecheck` checks types. Use it rather than `astro check` directly: it caps the memory, which a stray link into the Nix store once used up.

## Running it

`nix build` makes the server, `result/bin/example-site`. It keeps its database and sessions in the directory it starts in, and images in an S3-compatible bucket. It reads:

| Variable | Value |
| --- | --- |
| `HOST`, `PORT` | Where to listen. Keep it on loopback, behind nginx |
| `EMDASH_SITE_URL` | The public address. Passkeys are bound to its hostname |
| `EMDASH_ENCRYPTION_KEY` | From `npx emdash secrets generate` |
| `S3_ENDPOINT`, `S3_BUCKET`, `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY` | The bucket |

The proxy must set `X-Real-IP`, which the sign-in rate limits use. The public hostname is also in `astro.config.mjs`.

**Protect a new site before it is reachable.** Whoever finishes the setup page first becomes its administrator.

After changing dependencies, update `npmDepsHash` in `flake.nix` with `nix run nixpkgs#prefetch-npm-deps -- package-lock.json`.

## Backups

There are none yet. Real content needs a copy of the database, the bucket and `EMDASH_ENCRYPTION_KEY`.
