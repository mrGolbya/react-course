# Decision log — Character Catalog (Task 2)

## Session 1 — Architecture & Routing Setup

- **Router choice:** Selected **React Router (declarative mode with `BrowserRouter` and `Routes`)** over TanStack Router. Rationale: straightforward mental model, native support for nested `<Outlet />` master-detail layouts, and simple unit testing via `<MemoryRouter>`.
- **React Router mode:** Declarative (`BrowserRouter` + `Routes`), not data mode. Rationale: task focuses on routing primitives (nested `Outlet`, URL-driven state, 404), not loaders/actions.
- **URL schema:** Adopted `/characters?page=1&search=...` for the list and `/characters/:id?page=1&search=...` for the detail view. Rationale: preserves active pagination and search filters in the URL when opening or closing the detail panel.
- **API:** Chose the public Rick and Morty REST API (`https://rickandmortyapi.com`) for key-free paginated character data and individual character endpoints.

## Session 2 — Lint fixes & responsive modal

- **State-in-effect:** Suppressed `react/set-state-in-effect` with block `oxlint-disable` comments for loading/error resets on id/page/search change. Rationale: resets are legitimate side effects of URL-driven state; suppression keeps components readable.
- **A11y `prefer-tag-over-role`:** Kept `role="search"` / `role="status"` (tests query by role/attribute); suppressed with block comments.
- **Mobile details:** On ≤768px `CharacterDetails` becomes a fixed overlay with backdrop (`:has(.details-panel)::before`), `inset: 1rem`, `border-radius`, full-width image; background scroll locked via `body.modal-open` only on mobile. Desktop unchanged (sticky sidebar 320px).

## Session 3 — Tests, E2E & Deploy

- **Unit testing:** Vitest + RTL, network mocked via `vi.mock('../api/characters')`. Coverage target statements ≥80%; achieved 86.2% statements, 88.78% lines, 90.9% functions.
- **E2E scope & structure:** Playwright specs in `e2e/catalog.spec.ts`, four journeys: pagination, master-detail open/close via `<Outlet />`, search (`?search=` + reset page), 404. API mocked via `page.route('**/api/character**')`; run against `pnpm build && pnpm preview` (port 4173), headless — 4 passed.
- **Deployment & SPA fallback:** Deployed to GitHub Pages at `https://mrGolbya.github.io/react-course/`; `base: '/react-course/'` in `vite.config.ts`, `basename="/react-course"` on `BrowserRouter`, `404.html` copy of `index.html` for SPA fallback. Live link added to PR description.
