# Orkivo

Orkivo is a planning workspace for personal goals and small teams. Create plans, break them into tasks, assign work, and track deadlines and progress.

## Features

- Email-and-password sign-up, sign-in, and sign-out.
- A dashboard with plan and team totals, upcoming deadlines, and recently updated plans.
- Personal plans with descriptions, deadlines, tasks, and progress.
- Team workspaces with member roles, shared plans, and team-level statistics.
- Task descriptions, optional deadlines, member assignment, completion tracking, search, status filtering, and deadline sorting.
- Profile name editing and light, dark, or system appearance preferences.

See [Current capabilities and limitations](#current-capabilities-and-limitations) for details on role permissions and unfinished controls.

## Requirements

- Node.js and npm.
- PostgreSQL.

## Local development

1. Install dependencies:

   ```bash
   npm install
   ```

2. Create a `.env` file in the project root and set:

   ```dotenv
   DATABASE_URL="postgresql://USER:PASSWORD@localhost:5432/orkivo?schema=public"
   BETTER_AUTH_SECRET="replace-with-a-long-random-secret"
   BETTER_AUTH_URL="http://localhost:3000"
   ```

   Generate a secret with Node.js:

   ```bash
   node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
   ```

   Keep `.env` private; environment files are ignored by Git.

3. Generate the Prisma client and apply local migrations:

   ```bash
   npx prisma generate
   npx prisma migrate dev
   ```

4. Start the development server:

   ```bash
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000), create an account, and start a personal plan or team.

## Commands

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the Next.js development server. |
| `npm run lint` | Run ESLint. |
| `npm run build` | Create a production build. |
| `npm run start` | Serve a previously created production build. |
| `npx prisma generate` | Generate the Prisma client. |
| `npx prisma migrate dev` | Apply/create migrations for local development. |
| `npx prisma migrate deploy` | Apply committed migrations in a deployment environment. |

There is currently no test script or seed-data command.

## Current capabilities and limitations

### Plans and tasks

- Personal plans can be created, edited, and deleted by their owner.
- Team plans can be created by team admins and contributors. Admins and contributors can edit plans and manage their tasks; viewers have read-only access.
- Tasks can be created, edited, deleted, assigned to an eligible member, and given an optional deadline and description.
- Task completion currently has two states: **Not started** and **Done**. Tasks do not have an in-progress state or dependencies.
- Plan status can be changed when editing a plan: **Not started**, **In progress**, or **Completed**. Team dashboard plan statuses and active-plan counts reflect the selected status.
- Plan pages show task progress and overdue counts. Task search, status filtering, and deadline sorting are available.

### Teams and accounts

- The person who creates a team becomes its admin.
- Admins can add existing Orkivo accounts by email and choose a role. There is no invitation flow for people who have not registered.
- Roles are **Admin**, **Contributor**, and **Viewer**. Admins can add members; contributors can create and edit team plans; viewers can view team plans and members.
- Team settings, team deletion, changing a member's role, and removing a member are not available yet; their current interface controls are disabled.
- Profile settings allow changing your name and choosing a theme. Email changes and password recovery are not available in the profile UI.
- The profile displays the account's email-verification state, but this project does not configure a verification-email flow.

### Production deployment notes

- Set `DATABASE_URL`, `BETTER_AUTH_SECRET`, and `BETTER_AUTH_URL` in the hosting environment. Use a unique production secret and the deployed site's canonical HTTPS URL.
- Apply committed migrations with `npx prisma migrate deploy` before serving the new application version. Do not use `migrate dev` in production.
- Run `npm run lint` and `npm run build` before deployment.
- Configure database backups, monitoring, and an operational recovery process with your hosting and database providers. This repository does not include deployment automation or a test suite.

## Project structure

- `app/` - Next.js routes, pages, API handlers, and server actions.
- `components/` - Authentication and dashboard UI.
- `lib/` - Authentication, Prisma setup, data access, validation, and shared types.
- `prisma/` - Database schema and committed migrations.
