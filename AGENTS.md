# Teach ICAN Prototype

## Architecture

- Keep question content, topic taxonomy, and pure readiness/planning logic in separate `src/lib/teach` modules so later content and storage integrations do not require rewriting the screens.
- Keep prototype progress behind `DemoProvider`, hydrate browser storage after mounting, and persist it under a versioned key so SSR is safe and a future account store can replace the local boundary.
- Give each candidate flow screen its own TanStack content route and page metadata; keep the shared navigation and disclaimer in the root shell so direct links and refreshes remain usable.
- Readiness measures answer evidence only; pace measures plan completion separately so missing study time never changes an academic result by itself.
