# Decision log — Character Catalog (Task 2)

## Session 1 — Architecture & Routing Setup

- **Router choice:** Selected **React Router (declarative mode with `BrowserRouter` and `Routes`)** over TanStack Router. Rationale: straightforward mental model, native support for nested `<Outlet />` master-detail layouts, and simple unit testing via `<MemoryRouter>`.
- **URL schema:** Adopted `/characters?page=1&search=...` for the list and `/characters/:id?page=1&search=...` for the detail view. Rationale: preserves active pagination and search filters in the URL when opening or closing the detail panel.
- **API:** Chose the public Rick and Morty REST API (`https://rickandmortyapi.com`) for key-free paginated character data and individual character endpoints.
