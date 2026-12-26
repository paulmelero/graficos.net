# Integrating `@graficos/nuxt-comments` (roadblocks & doc feedback)

Integration status: **works locally and in `wrangler dev`** on Nuxt 4.7.0 / Nitro 3.0.261103-rc / rsbuild. Findings below are what was missing or wrong in `@graficos/nuxt-comments@0.5.2` and its docs while wiring it into this site.

## Architecture used here

The blog stays a static, assets-only Worker (`.output/public` from the `static` Nitro preset; `nuxt.config.ts` still prerenders every page). Comments + Better Auth live in a separate Nuxt app in [`comments/`](../comments):

- `comments/nuxt.config.ts` builds a Worker (`cloudflare-module` preset, production only) with `@graficos/nuxt-comments`, D1 persistence for comments and Better Auth, and GitHub + Google OAuth.
- `comments/wrangler.json` deploys it with a Cloudflare route `graficos.net/api/*` on zone `graficos.net`. Routes take precedence over the static custom domain, so `/api/_comments/*` and `/api/auth/*` are same-origin with the blog (session cookies work, no CORS, no API base override needed).
- The static site keeps the module for `<Comments>`/composables only. In dev, `/api/**` is proxied to the comments Worker via a `routeRules` proxy (`nitro.devProxy` was shadowed by the module's own server handlers).
- `comments/server/plugins/cloudflare-context.ts` bridges Nitro 3's Cloudflare bindings into `event.context.cloudflare`.
- `commentsD1Compat` in `comments/nuxt.config.ts` patches the D1 provider template from the module.

## Local development

```bash
pnpm install
pnpm comments:migrate
pnpm comments:migrate:auth
# terminal 1
NUXT_BETTER_AUTH_SECRET=<32+ chars> pnpm comments:dev   # :1338
# terminal 2
NUXT_BETTER_AUTH_SECRET=<same> pnpm dev                 # :1337, proxies /api to :1338
```

Local D1 state: `comments/.wrangler/state/v3`. `pnpm comments:dev` runs Node + `nitro-cloudflare-dev` (not workerd). `pnpm comments:build` + `npx wrangler dev --config comments/wrangler.json --port 8787 --var NUXT_BETTER_AUTH_SECRET:<...>` exercises the real built Worker.

## Production setup still required (manual)

1. `npx wrangler d1 create graficos-net-comments`, then replace the placeholder `database_id` (`local-graficos-net-comments`) in both `comments/wrangler.json` and `comments/wrangler.auth.json`.
2. Apply migrations remotely:
   - `npx wrangler d1 migrations apply graficos-net-comments --remote --config comments/wrangler.json`
   - `npx wrangler d1 migrations apply graficos-net-comments --remote --config comments/wrangler.auth.json`
3. Secrets on the comments Worker (`npx wrangler secret put <NAME> --config comments/wrangler.json`): `NUXT_BETTER_AUTH_SECRET`, `NUXT_PUBLIC_SITE_URL=https://graficos.net`, `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`.
4. Register OAuth callbacks:
   - GitHub: `https://graficos.net/api/auth/callback/github`
   - Google: `https://graficos.net/api/auth/callback/google`
5. Deploy the comments Worker (`pnpm comments:deploy`) and the static site (`pnpm deploy:cf`). Requires `graficos.net` to be a zone in the same Cloudflare account.
6. Rate limiting: the default `memory` limiter is per-isolate. Plan for Workers rate limiting / WAF before traffic matters (already noted in the package docs).

## Roadblocks encountered

### 1. API base is not configurable (requested upstream change)

`useComments` hardcodes `const API_BASE = '/api/_comments'`. It works here only because the API Worker is mounted on the same origin at `graficos.net/api/*`. Pointing the static site at a separate subdomain (e.g. `comments.graficos.net`) or local Worker port is impossible without a proxy.

**Suggested change:** add an `apiBase` module/runtime-config option (e.g. `runtimeConfig.public.comments.apiBase`, default `/api/_comments`, or `NUXT_PUBLIC_COMMENTS_API_BASE`) and use it for every fetch in `useComments`; document the CORS/credentials requirements for cross-origin use. Better Auth already allows a client `baseURL` via `defineClientAuth`, but comments has no equivalent.

### 2. Better Auth 0.3.19 provider contract broke the D1 helper

Build error:

```
[MISSING_EXPORT] "isRequestScopedDatabase" is not exported by ".nuxt/better-auth/database.mjs".
```

`@nuxtjs/better-auth@0.3.19` imports `{ createDatabase, db, isRequestScopedDatabase }` from `#auth/database`. The generated code from `@graficos/nuxt-comments@0.5.2` (`buildD1DatabaseCode` in `src/module.ts`) only exports `createDatabase` and `db`. The module's peer range (`>=0.3.0 <1.0.0`) still claims compatibility.

**Workaround here:** `commentsD1Compat` in `comments/nuxt.config.ts` appends `export function isRequestScopedDatabase() { return false }` to the provider's code.

**Suggested fix:** emit that export from `buildD1DatabaseCode`; pin/test against the newest `@nuxtjs/better-auth` and document the tested version in the README.

### 3. Nitro 3 renamed the Cloudflare preset and needs runtime env bridging

The package's playground and docs use `nitro: { preset: 'cloudflare' }`. On Nitro 3 (`nitro@3.0.261103-rc`, Nuxt 4.7) build fails with `Cannot extend config from cloudflare in ...` / `Nitro entry is missing!`. The preset is now `cloudflare-module`.

More importantly, Nitro 3's Cloudflare handler exposes bindings on `event.req.runtime.cloudflare` (and sets `globalThis.__env__`), **not** on `event.context.cloudflare`. Both `nuxt-comments`' `getCommentsStore` and its Better Auth D1 provider read `event.context.cloudflare.env`, so on Nitro 3 production every request fails with `D1 binding "DB" not found on event.context.cloudflare.env`. (`@nuxtjs/better-auth`'s own runtime uses a `createDatabase(event)` provider, which is also fed the legacy shape.)

**Workaround here:** `comments/server/plugins/cloudflare-context.ts` copies `event.req.runtime.cloudflare` / `__env__` to `event.context.cloudflare` in a `request` hook.

**Suggested fix/docs:** support Nitro 3 (`event.context.cloudflare?.env ?? event.req.runtime?.cloudflare?.env`), add a Nuxt 4.7 / Nitro 3 compatibility note, and fix the `cloudflare` preset name. The build also warns `[NUXT_B9003] Nitro v2 compatibility was applied to server code from 1 module` because `nuxt-comments` imports `#imports` and `h3`; it still works today but is transitional to Nuxt 6.

### 4. `cloudflare-module` dev mode fails under Nitro 3's workerd runner

Running `nuxt dev` with the preset enabled starts Nitro's `cloudflare-dev` miniflare runner, which crashes with:

```
No such module "node:worker_threads" (imported from .nuxt/dev/index.mjs)
```

`nitro-cloudflare-dev`'s documented setup (preset + module) therefore does not run in dev on Nuxt 4.7.

**Workaround here:** set the preset only under `$production` in `comments/nuxt.config.ts`, so dev runs Node + `nitro-cloudflare-dev` and builds use `cloudflare-module`. Note `nitro-cloudflare-dev@0.2.2` itself also triggers the Nitro v2 compatibility warning.

### 5. `nitro-cloudflare-dev` resolves the wrong Wrangler config for subdirectory apps

With the Nuxt app in `comments/` and commands run from the repo root, `nitro-cloudflare-dev` looked up `wrangler.json` from the repo root (the static site's assets-only config, no D1). The dev server booted but `env` only contained `.env` values and no `DB` binding, producing the same "D1 binding not found" 500.

**Workaround here:** explicit `nitro.cloudflareDev.configPath` and `persistDir` (absolute paths) in `comments/nuxt.config.ts`.

**Suggested docs:** tell subdirectory/monorepo apps to set `cloudflareDev.configPath`; the current docs only show `modules: ["nitro-cloudflare-dev", "nuxt-comments"]`.

### 6. Package name & migration paths are wrong in the docs

- README minimal setup uses `modules: ["nuxt-comments"]`; with this package the specifier is `"@graficos/nuxt-comments"` (or the local path).
- `docs/cloudflare-d1.md` says migrations live in `node_modules/nuxt-comments/migrations/` and shows `cp -r node_modules/nuxt-comments/migrations/* ./migrations/`; the published package is scoped (`node_modules/@graficos/nuxt-comments/migrations/`).
- The main `migrations/` copy includes an `auth/` subdirectory, but Wrangler's `migrations_dir` is not recursive. The docs mention this in a note, but doing the README's recommended `cp -r .../migrations/* ./migrations/` then applying leaves auth tables unapplied unless a second config points at `migrations/auth`. Here we keep `comments/migrations/` (comments SQL only) and `comments/migrations-auth/` with `comments/wrangler.auth.json`; a shipped example second config would remove the footgun.

### 7. Peer auto-install claim is not true for this repo's pnpm setup

README says `@nuxtjs/better-auth` is auto-installed as a peer/module dependency. This repo sets `auto-install-peers=false` in `.npmrc`. We had to add `@nuxtjs/better-auth` and `better-auth` explicitly (plus `nitro-cloudflare-dev` as a dev dependency). Docs should say "install explicitly if `auto-install-peers=false`" and name `better-auth` as a required peer too.

### 8. Static/prerendered deployment and multiple apps are undocumented

Good news: `useComments` already handles prerender (`server: !import.meta.prerender`, client fetches after hydration), so fully prerendered pages keep working. Nothing in the docs says this, and the deployment section only says "deploy however you deploy Nuxt on Cloudflare", which doesn't cover assets-only static output or a separate API Worker.

Also elsewhere:

- The comments module registers server handlers in every app that imports it (including the static blog). In dev, `nitro.devProxy` did **not** override those handlers; `/api/**` route-rule proxy did. A note for split deployments would save debugging.
- `@nuxtjs/better-auth` auto-adds itself to any app depending on the comments module, and auto-creates `server/auth.config.ts` / `app/auth.config.ts` with **email/password enabled** if missing. The split setup needs the client config on the static app and the server config on the API Worker; neither is described.
- The module docs say `NUXT_PUBLIC_SITE_URL` is required, but examples assume port 3000. This site's dev port is 1337, so OAuth callback URLs and `NUXT_PUBLIC_SITE_URL` must use `http://localhost:1337` even though the API Worker itself listens on 1338 (dev proxy keeps the browser origin). The calls also assume the callback URL is `/api/auth/callback/<provider>` on the site origin, which is only true because of the same-origin route.

### 9. Wrangler config examples are incomplete

`docs/cloudflare-d1.md` only shows `d1_databases`. A working Worker config also needs `main` and `compatibility_flags: ["nodejs_compat"]` (as the playground's `wrangler.jsonc` has). With Nitro 3, the build also writes `.output/server/wrangler.json` and warns `Wrangler config main is overridden and will be ignored`; deploying with the source `comments/wrangler.json` (`main: "./.output/server/index.mjs"`) still works. Worth documenting which config to deploy and that the route/migrations config differs.

### 10. Minor

- `@nuxtjs/better-auth@0.3.19` prints a warning during static prerender: `Rate limiting could not determine a client IP...` even though the static app serves no auth routes (module server code is still evaluated). Harmless, but noisy.
- If `NUXT_BETTER_AUTH_SECRET` is missing during a build/dev with a TTY, the Better Auth module prompts interactively and may write the secret to `.env`; in non-TTY it warns. Documents should recommend setting it in `.env` / CI explicitly.
- The repo's `.nuxtrc` is auto-updated with `setups.@nuxtjs/better-auth="0.3.19"` by the module's setup tooling.

## Verified locally

- `pnpm comments:build` succeeds (Worker bundle ~574 KiB gzip).
- `npx wrangler deploy --dry-run --config comments/wrangler.json` accepts the config and lists the D1 binding.
- Local D1 migrations apply (comments + auth).
- Dev (`comments:dev` + root `pnpm dev` proxy) and built Worker (`wrangler dev`) both return `{"items":[],...}` for `GET /api/_comments/<resource>`, `401` for unauthenticated `POST`, `null` for `/api/auth/get-session`, and a GitHub authorize URL with dummy credentials.
- Root `pnpm build` still outputs only `.output/public` (static), with comments shell rendered and no server-side comment fetch.
- Not verified: real GitHub/Google OAuth round-trip, remote D1/Cloudflare route, actual deploy (needs credentials & DB creation).
