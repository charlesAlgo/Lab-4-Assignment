# MyPortfolio — Full-Stack Portfolio (COMP 229 Assignment 4)

**Live site: <https://cshalua-portfolio.onrender.com>**

A React front end connected to Node.js + Express REST APIs over MongoDB Atlas,
with sign up, sign in, JWT authentication and **user / admin roles**.
Assignment 4 adds unit and end-to-end tests, performance optimization, cloud
deployment on Render and a CI/CD pipeline. Built on top of Assignments 1–3.

**Charles Shalua** · Centennial College · Fall 2026

---

## 1. What it does

| Who | Can do |
|---|---|
| Visitor (not signed in) | View every page, send a message through the Contact form, sign up, sign in |
| **User** (signed up through the site) | Everything a visitor can do. Read-only: no create, edit or delete |
| **Admin** (hardcoded into MongoDB by `npm run seed:admin`) | Full CRUD on **Projects**, **Education (qualifications)** and **Contact messages** directly from the site |

All entries made from the front end are saved in MongoDB. The UI hides the
admin controls from non-admins, but the real enforcement is on the server:
every write checks the JWT **and** the role, so a user calling the API directly
still gets `403`.

## 2. Project layout

```
MyPortfolio/
├── server.js                  connect to MongoDB, then listen on 3000
├── server/
│   ├── express.js             middleware + routes
│   ├── config/config.js       every .env value (incl. ADMIN_*) in one place
│   ├── models/                contact, project, qualification, user (+ role)
│   ├── controllers/
│   │   ├── crud.factory.js    the six CRUD handlers, written once
│   │   ├── auth.controller.js signin / signout / me + guards:
│   │   │                      requireSignin, isAdmin, isOwnerOrAdmin
│   │   └── user.controller.js never lets "role" be set through the API
│   ├── routes/                one file per resource
│   ├── seed.js                creates the admin (+ optional sample content)
│   └── seed-data.js           sample projects / qualifications / contact
├── client/                    React 19 + Vite front end
│   └── src/
│       ├── api/               fetch wrapper + one object per resource
│       ├── context/           AuthProvider (useReducer) + useAuth()
│       ├── hooks/             useForm (controlled forms), useCollection (CRUD state)
│       ├── components/        FormField, ProtectedRoute, AdminPanel, ConfirmButton,
│       │                      ProjectForm, QualificationForm, ContactForm, ...
│       └── pages/             Signin, Signup, Projects, Education, Contact, Messages, ...
├── tools/smoke-test.mjs       54 automated API checks incl. role rules
└── postman/                   Postman collection
```

## 3. Setup

```bash
npm install                    # backend
cd client && npm install       # front end
cd ..
copy .env.example .env         # Windows (cp on macOS/Linux), then edit it
```

`.env` keys:

| Key | Purpose |
|---|---|
| `MONGODB_URI` | local `mongodb://127.0.0.1:27017/Portfolio` or your Atlas `mongodb+srv://...` string |
| `JWT_SECRET` | any long random string |
| `ADMIN_NAME`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` | the admin account written into MongoDB |
| `PORT`, `CLIENT_ORIGIN`, `NODE_ENV` | defaults: 3000, http://localhost:5173, development |

**Create the admin** (the "hardcoded admin credentials in MongoDB"):

```bash
npm run seed:admin     # creates/resets ONLY the admin account
npm run seed           # admin + REPLACES projects, qualifications, contacts with sample data
```

> On MongoDB Atlas, your current IP must be on the cluster's *Network Access*
> list or every connection fails with "Could not connect to any servers".

## 4. Running it

```bash
cd client
npm run dev            # Vite on http://localhost:5173 + Express on :3000 (nodemon)
```

Open <http://localhost:5173>. Vite proxies `/api` and `/auth` to Express, so
the front end uses relative URLs.

## 5. The REST API

| Method | URL | Who |
|---|---|---|
| GET | `/api/projects`, `/api/projects/:id` | anyone |
| POST, PUT, DELETE | `/api/projects`, `/api/projects/:id` | **admin** |
| GET | `/api/qualifications`, `/api/qualifications/:id` | anyone |
| POST, PUT, DELETE | `/api/qualifications`, `/api/qualifications/:id` | **admin** |
| POST | `/api/contacts` | anyone (the Contact form) |
| GET, PUT, DELETE | `/api/contacts`, `/api/contacts/:id` | **admin** (messages hold personal data) |
| POST | `/api/users` | anyone (sign up; always role `user`) |
| GET | `/api/users`, `/api/users/:id` | anyone (no passwords returned) |
| PUT, DELETE | `/api/users/:id` | that user, or admin |
| DELETE | `/api/users` | **admin** |
| POST | `/auth/signin` | returns `{ token, user: { name, email, role } }` |
| GET | `/auth/signout` | clears the token cookie |
| GET | `/auth/me` | the signed-in user (used to restore a session on refresh) |
| GET | `/api/protected` | any signed-in user (demo) |

Send the token as `Authorization: Bearer <token>`. Errors are `{ "error": "..." }`
with 400 (validation), 401 (no/bad token), 403 (wrong role / not owner), 404.

## 6. Testing

| Suite | Command | Count |
|---|---|---|
| Unit (Vitest + React Testing Library) | `cd client && npm test` | 32 tests |
| End-to-end (Cypress) | `npm run e2e` (builds, starts the app, runs every spec) | 18 tests |
| AI end-to-end (Cypress `cy.prompt()`) | `npm run cy:ai` (needs a Cypress Cloud login) | 2 tests |
| API smoke test | `node tools/smoke-test.mjs` (server running) | 54 checks |

Run the E2E suite or the smoke test against the live site:

```bash
npx cross-env CYPRESS_BASE_URL=https://cshalua-portfolio.onrender.com cypress run
BASE_URL=https://cshalua-portfolio.onrender.com node tools/smoke-test.mjs
```

It signs up a user, signs in as the admin from `.env`, and checks every
endpoint for visitor, user and admin, including that a sign-up sending
`role: "admin"` is still a `user`. Everything it creates is deleted.

Lint and build the front end:

```bash
cd client
npm run lint
npm run build
```

## 7. Deployment and CI/CD

The app runs on **Render** as a single web service; the database is **MongoDB Atlas**.

| Render setting | Value |
|---|---|
| Build command | `npm install && npm run build` (builds the React app into `client/dist`) |
| Start command | `npm start` (Express serves the API and the built React app) |
| Health check | `/api/health` |
| Environment | `NODE_ENV=production`, `MONGODB_URI`, `JWT_SECRET`, `ADMIN_NAME`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` |
| Auto-deploy | on every commit to `main` |

Pipeline: feature branch → pull request → **GitHub Actions CI** (lint, unit
tests, build, server health check; `.github/workflows/ci.yml`) → merge into
`main` → **Render deploys automatically**.

Atlas *Network Access* must allow `0.0.0.0/0`, because Render's outbound IPs change.

Performance results (Lighthouse mobile 90 → 100) are in
[`docs/PERFORMANCE.md`](docs/PERFORMANCE.md).

## 8. Design notes

- **Roles live in the token and the database.** `role` is in the JWT payload
  so guards need no DB call; `/auth/me` re-reads it from MongoDB on page load,
  so a stale browser session can't keep admin rights.
- **Role can never be set through the API.** `user.controller` strips `role`
  from every create/update body; only `seed.js` creates the admin.
- **State management.** Auth state is a `useReducer` behind React Context
  (`AuthProvider`). Each list page uses `useCollection`, which updates local
  state only after the server confirms, so the screen always matches MongoDB.
  Every form is a controlled form built on `useForm` (values, errors,
  submitting, server error).
- **One CRUD factory** on the server, mirrored by one `resource()` helper on
  the client.
- **Password storage.** PBKDF2 (SHA-512, 10,000 iterations, per-user salt);
  the hash and salt are never returned.
