# Planning Poker — Atlassian Forge App

Planning Poker panel integrated with Jira, displayed as `jira:issuePanel` on each issue. Allows teams to estimate story points using the Fibonacci scale with real-time voting.

## Technologies

| Layer | Stack |
|---|---|
| Backend | Atlassian Forge (Node 20), `@forge/resolver`, `@forge/kvs` |
| Frontend | Vite + React 18 + TypeScript, CSS Modules |
| Communication | `@forge/bridge` (`invoke` / `view`) |
| Deploy | Forge CLI (`forge deploy`) |

---

## Prerequisites

- Node.js 20+
- npm 10+
- Forge CLI installed globally: `npm install -g @forge/cli`
- Atlassian account with access to a Jira site (e.g., `skapitao.atlassian.net`)
- Log in to Forge CLI: `forge login`

---

## Project Structure

```
atlassian-planning-poker/
├── manifest.yml                  # Forge app configuration
├── package.json                  # Backend dependencies
├── tsconfig.json                 # Backend TypeScript (CommonJS)
└── src/
    ├── resolvers/
    │   └── index.ts              # Backend resolvers (getSession, submitVote, etc.)
    └── frontend/                 # Custom UI (compiled by Vite)
        ├── package.json
        ├── vite.config.ts
        ├── index.html
        └── src/
            ├── main.tsx
            ├── App.tsx
            ├── types/index.ts
            ├── mock/bridge.ts    # @forge/bridge mock for local development
            ├── styles/globals.css
            └── components/
                ├── VoteCard.tsx
                ├── ParticipantList.tsx
                └── SessionControls.tsx
```

---

## Installation (first time)

### 1. Install backend dependencies

```bash
npm install
```

### 2. Install frontend dependencies

```bash
npm --prefix src/frontend install
```

> The `src/frontend/.npmrc` file already contains `legacy-peer-deps=true` to avoid React peer dependency conflicts.

### 3. Build frontend

```bash
npm run build:frontend
```

This generates `src/frontend/dist/`, which is what Forge serves as the Custom UI.

### 4. Deploy to development environment

```bash
forge deploy
```

### 5. Install on Jira site

```bash
forge install --product jira --site <your-domain>.atlassian.net
```

After installation, the **Planning Poker** panel appears on all Jira issues.

---

## Development Flow

### Option A — Tunnel (recommended for testing on real Jira)

The tunnel serves the backend locally and connects to Jira via a Forge proxy. Any changes to resolvers are reflected without a new `forge deploy`.

```bash
npm run tunnel
```

This runs in parallel:
- `tsc --watch` — compiles backend TypeScript in watch mode
- `forge tunnel` — creates the tunnel between Jira and the local backend

> For the tunnel to work, the app must already be installed on the site (`forge install` already executed).

### Option B — Full Dev (local frontend + tunnel)

```bash
npm run dev
```

This runs in parallel:
- `tsc --watch` — compiles backend
- `forge tunnel` — tunnel to Jira
- `npm --prefix src/frontend run dev` — Vite server at `http://localhost:3000`

The frontend at `localhost:3000` uses the `@forge/bridge` mock (`src/frontend/src/mock/bridge.ts`), which simulates backend calls with in-memory data. Useful for developing the UI without depending on Jira.

---

## Deploy

### Normal Deploy (only code changed)

```bash
# 1. Build frontend
npm run build:frontend

# 2. Deploy
forge deploy
```

### When `manifest.yml` is changed

Changes to `manifest.yml` that change **permission scopes** (`permissions.scopes`) or **modules** require re-installation with an upgrade:

```bash
forge deploy
forge install --upgrade
```

The `--upgrade` flag is necessary when:
- A new scope was added to `permissions.scopes` (e.g., `read:jira-user`)
- A new module was added (e.g., a new `jira:issuePanel` or `jira:globalPage`)
- The `app.runtime` was changed

If only titles, icons, or internal module configurations changed, `forge deploy` alone is sufficient.

### Check installation status

```bash
forge install list
```

---

## Check logs in production

```bash
# Logs from the last 5 minutes
forge logs --since 5m

# Logs from the last 30 minutes
forge logs --since 30m
```

Logs show errors and outputs from resolvers (backend). The frontend (Custom UI) does not generate logs in Forge — use the browser console in Jira to debug the frontend.

---

## Tests

The project uses [Vitest](https://vitest.dev/) in two separate environments.

### Running tests

```bash
# All tests (backend + frontend)
npm run test:all

# Backend only
npm test

# Frontend only
npm --prefix src/frontend test
```

### Backend tests (`src/resolvers/index.test.ts`)

Environment: Node. The Forge modules (`@forge/resolver`, `@forge/kvs`, `@forge/api`) are replaced with `vi.mock()` stubs so the tests run without the Forge runtime.

| Test | What it verifies |
|---|---|
| `getSession` — empty KVS | Returns `{ votes: {}, revealed: false }` |
| `getSession` — vote masking | Other users' vote values are `null` before reveal |
| `getSession` — after reveal | All vote values are visible |
| `submitVote` | Calls `kvs.set` with the correct vote payload |
| `submitVote` — post-reveal | Throws `"Cannot change vote"` |
| `revealVotes` | Returns session with `revealed: true` |
| `resetSession` | Returns `{ votes: {}, revealed: false }` |

### Frontend tests (`src/frontend/src/**/*.test.{ts,tsx}`)

Environment: jsdom + `@testing-library/react`. The `@forge/bridge` module is aliased to the existing dev mock (`src/mock/bridge.ts`).

| File | Coverage |
|---|---|
| `i18n/translations.test.ts` | `getTranslations`: locale normalization, pt/en fallback, `{value}` placeholder |
| `i18n/index.test.ts` | `useTranslation`: `t()` interpolation, `plural()` in en and pt, `LocaleContext` |
| `components/VoteCard.test.tsx` | Render, translated `aria-label`, click, Enter/Space, disabled, `aria-pressed` |
| `components/ParticipantList.test.tsx` | Empty state, voted/waiting badges, `(you)` label, revealed value, pt-BR locale |
| `components/SessionControls.test.tsx` | avg/min/max stats, consensus banner, singular/plural waiting text, New Round/Reset buttons |

### Test structure

```
atlassian-planning-poker/
├── vitest.config.ts              # Backend config (env: node)
└── src/
    ├── resolvers/
    │   └── index.test.ts
    └── frontend/
        ├── vitest.config.ts      # Frontend config (env: jsdom)
        └── src/
            ├── test/
            │   └── setup.ts      # @testing-library/jest-dom
            ├── i18n/
            │   ├── translations.test.ts
            │   └── index.test.ts
            └── components/
                ├── VoteCard.test.tsx
                ├── ParticipantList.test.tsx
                └── SessionControls.test.tsx
```

---

## Reference Commands

| Command | What it does |
|---|---|
| `npm run build` | Compiles backend TypeScript |
| `npm run build:frontend` | Compiles frontend (Vite build) |
| `npm run build:all` | Compiles backend + frontend |
| `npm test` | Runs backend tests (Vitest) |
| `npm run test:all` | Runs backend + frontend tests |
| `npm run tunnel` | Watch TS + forge tunnel |
| `npm run dev` | Watch TS + forge tunnel + Vite dev server |
| `forge deploy` | Deploys the app to the development environment |
| `forge install --upgrade` | Reinstalls after manifest change |
| `forge install list` | Lists active installations |
| `forge logs --since 5m` | Displays resolver logs |

---

## Relevant Technical Decisions

### `base: './'` in `vite.config.ts`

Mandatory. Forge serves Custom UI assets with relative paths. Without this, assets return 403 within the Jira iframe.

### CSS Modules (no inline styles)

Forge applies a strict CSP (Content Security Policy) in the Custom UI iframe that blocks `style-src: unsafe-inline`. Therefore:
- All styles are in `.module.css` files or in `globals.css`
- Libraries effectively using CSS-in-JS (like Atlaskit with Emotion) **do not work** in this context

### `api.asUser()` in resolvers

To call Jira APIs in resolvers, always use `api.asUser().requestJira(...)`. The app context (direct `requestJira(...)`) has no user identity and returns 401.

### `module: "CommonJS"` in root `tsconfig.json`

The Forge Node.js runtime requires CommonJS. ESM is not supported in resolvers.

### `@forge/bridge` Mock

In development mode (`vite dev`), `@forge/bridge` is replaced by the mock in `src/frontend/src/mock/bridge.ts` via alias in `vite.config.ts`. This allows developing the frontend locally without the Jira iframe.

---

## Common Troubleshooting

### The panel does not appear in Jira after deploy

Run `forge install list` and check if the app is installed on the correct site. If `manifest.yml` changed, run `forge install --upgrade`.

### Authentication error in resolvers (`You are not authenticated`)

Use `api.asUser().requestJira(...)` instead of direct `requestJira(...)`. See `src/resolvers/index.ts` for reference.

### CSP error in Jira console (`style-src-elem`)

Do not use inline styles (`style={{ }}`), `<style>` tags in HTML, or CSS-in-JS libraries. Use CSS Modules or global classes in `globals.css`.

### `forge lint` failing on frontend files

Ensure that `src/frontend/dist/` and `src/frontend/node_modules/` are in `.gitignore`. `forge lint` excludes gitignored files when scanning `./src`.

### `forge deploy` with `handler cannot find associated file` error

The `handler` field in `manifest.yml` must be relative to the backend `src/` directory. Use `resolvers/index.handler`, not `src/resolvers/index.handler`.
