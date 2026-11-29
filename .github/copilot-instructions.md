# Eco Market project guidance

- This is a Next.js App Router project using TypeScript, Tailwind CSS, shadcn/ui conventions, Drizzle ORM, and Turso/libSQL.
- Keep database access server-only. Read Turso credentials only from `TURSO_DATABASE_URL` and `TURSO_AUTH_TOKEN`; never expose secrets to client components.
- Validate server inputs and authorization before adding data-changing routes or actions.
- Keep the work phased: Phase 1 is project and database connectivity foundation; do not implement later commerce/auth features until requested.
- Use reusable, accessible, responsive UI and keep dependencies purposeful.
- Run `npm run lint` and `npm run build` after code changes when dependencies are available.
- Document required environment variables and operational steps in README.md.
