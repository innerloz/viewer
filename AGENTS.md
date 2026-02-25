# AGENTS.md

## Cursor Cloud specific instructions

This is a React + TypeScript + Three.js single-page application built with Vite. There is no backend, database, or external services.

### Services

| Service | Command | URL |
|---|---|---|
| Vite dev server | `npm run dev` | http://localhost:5173 |

### Key commands

See `package.json` scripts and the `README.md` for standard commands:

- **Dev server**: `npm run dev`
- **Type checking / lint**: `npx tsc --noEmit`
- **Build**: `npm run build` (runs tsc + vite build)

### Notes

- No ESLint or test framework is configured yet. TypeScript strict mode (`npx tsc --noEmit`) serves as the primary lint/type check.
- The Three.js scene requires a browser with WebGL support for visual testing. Use the `computerUse` subagent for GUI validation.
- The Vite dev server supports hot module replacement; code changes are reflected immediately without restart.
