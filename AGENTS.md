# Agent Guide: Atlassian Planning Poker

This document provides essential context for AI agents working on this repository.

## Project Overview
An Atlassian Forge "Custom UI" application that implements a Planning Poker panel for Jira issues.

- **Type:** Jira `issuePanel` (Custom UI)
- **Core Loop:** Users vote on story points using a Fibonacci scale; votes are stored in Forge KVS; revealed by the session owner.

## Technical Stack
- **Backend (Resolvers):** Node.js 20, `@forge/resolver`, `@forge/kvs`, `@forge/api`.
- **Frontend:** React 18, TypeScript, Vite.
- **Styling:** CSS Modules (Mandatory due to Forge CSP constraints).
- **Testing:** Vitest (separate configs for Node/Resolvers and jsdom/Frontend).
- **Language:** TypeScript throughout.

## Critical Constraints (MUST FOLLOW)
1. **No Inline Styles:** Forge Custom UI has a strict CSP that blocks `style-src: unsafe-inline`. Use CSS Modules (`.module.css`) for everything.
2. **CommonJS Backend:** The root `tsconfig.json` specifies `module: "CommonJS"` because the Forge runtime requires it for resolvers.
3. **Vite Base Path:** `vite.config.ts` must have `base: './'` for assets to load correctly within the Jira iframe.
4. **Jira API Auth:** Always use `api.asUser().requestJira(...)` for authenticated calls to Jira APIs.

## Project Structure
- `manifest.yml`: App capabilities, permissions, and module definitions.
- `src/resolvers/`: Backend functions (invoked via `@forge/bridge`).
- `src/frontend/`: React application.
  - `src/frontend/src/mock/bridge.ts`: A mock for `@forge/bridge` to enable local development outside of Jira.
- `vitest.config.ts`: Root config for backend tests.
- `src/frontend/vitest.config.ts`: Config for frontend tests.

## Development Patterns
- **Resolvers:** Defined in `src/resolvers/index.ts`. Use `resolver.define('functionName', ...)` to expose functions to the frontend.
- **Frontend Calls:** Use `invoke('functionName', payload)` from `@forge/bridge`.
- **i18n:** Custom implementation in `src/frontend/src/i18n/`. Supports English and Portuguese.
- **Testing:** 
  - Backend: Mock `@forge/*` modules using `vi.mock()`.
  - Frontend: Use `@testing-library/react` and the bridge mock.

## Key Commands
- `npm run dev`: Full local dev stack (Forge tunnel + Vite dev server with mock bridge).
- `npm run tunnel`: Forge tunnel for real-time backend updates on Jira.
- `npm run test:all`: Run both backend and frontend test suites.
- `npm run build:all`: Compile backend and build frontend dist.

## Troubleshooting for Agents
- If `forge deploy` fails with "handler not found", check `manifest.yml` paths relative to `src/`.
- If CSS isn't loading in Jira, check if `base: './'` is missing in `vite.config.ts`.
- If Jira APIs return 401, ensure `api.asUser()` is being used.
