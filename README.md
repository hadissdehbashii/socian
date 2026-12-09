# Socion

A classical **Model A** Socionics workspace: an adaptive typing engine, a connected knowledge hub, and a directory of people explained by intertype relations — not a quiz site and not a dating app.

Type is a hypothesis. Results arrive with alternatives, a confidence cap, and the evidence that moved them. The model is educational, not a diagnosis, and not a tool for hiring or medicine.

## What you can do

- Read original pages for the eight information elements, sixteen TIMs, Model A, quadras, and intertype relations.
- Create an 18+ account and take a situational assessment (hidden IM-element scoring, adaptive discriminators).
- Confirm or override a type on your profile; retakes do not silently overwrite a confirmed type.
- Browse members by type and quadra and read the classical relation from you toward them.
- Block, report, export your data, or anonymize the account.

Feeds, DMs, communities, maps, and dating UI are intentionally absent.

## Stack

pnpm workspace:

- Next.js App Router at the repo root (so the host detects a Next server, not a static `public` folder)
- `apps/api` — NestJS REST (`/api/v1`)
- `packages/domain` — TIM catalog, ITR matrix, question bank, scoring
- `packages/types` — shared Zod contracts

PostgreSQL via Docker Compose or a local server.

## Local setup

```bash
cp .env.example .env
docker compose up -d postgres
# Compose publishes Postgres on 5433. If you use that, set
# DATABASE_URL=postgresql://socion:socion_dev@127.0.0.1:5433/socion
pnpm install
pnpm db:generate
pnpm db:migrate
pnpm --filter @socion/domain build
pnpm dev
```

- Web: [http://127.0.0.1:4317](http://127.0.0.1:4317)
- API: [http://127.0.0.1:4318/api/v1/health](http://127.0.0.1:4318/api/v1/health)

`pnpm start` runs a production-style pair (migrate, API, then Next) after `pnpm build`.

## Google and GitHub sign-in

Optional. Set `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GITHUB_CLIENT_ID`, and `GITHUB_CLIENT_SECRET`. Callback URLs:

- `{WEB_ORIGIN}/api/v1/auth/google/callback`
- `{WEB_ORIGIN}/api/v1/auth/github/callback`

Without those values, Continue with Google / GitHub stay off and email sign-in still works. New social accounts still confirm they are 18+.

## MCP server

`packages/mcp` is a local stdio server for the TIM catalog (`socion_list_tims`, `socion_get_tim`, `socion_relation`). See `packages/mcp/README.md`.

## Sample directory members

Optional sample profiles (`SEED_DEMO_PROFILES=true`, set `false` to skip) fill the people
directory. They use unguessable passwords and cannot sign in.

## Tests

```bash
pnpm test
```

Domain tests cover Model A completeness, ITR invariants, confidence cap, and synthetic scoring. API tests cover the age gate.

## Theory notes

- Identifiers: `ILE SEI ESE LII SLE IEI EIE LSI SEE ILI LIE ESI IEE SLI LSE EII`
- Western lookalikes (`ENTp`) use **j/p for the rationality of the leading function**, which is not MBTI J/P.
- Model A visual grid is inert | contact. Position numbers are not left-to-right.
- Other schools (SHS, DCNH, Reinin as typing axes) are labeled variants and never enter scoring.
