# Performance Optimization (Assignment 4, Part II)

Measured with Lighthouse 13 on the production build (`npm run build && npm run start:prod`), home page.

## Results

| Lighthouse (mobile)  | Before | After  |
|----------------------|:------:|:------:|
| Performance          | 90     | **100** |
| Accessibility        | 100    | 100    |
| Best Practices       | 100    | 100    |
| SEO                  | 91     | **100** |
| Agentic Browsing     | 2/4    | **4/4** |
| First Contentful Paint | 1.7 s | **0.8 s** |
| Largest Contentful Paint | 3.5 s | **0.8 s** |
| Total page weight    | 366 KiB | **175 KiB** |

Desktop: Performance stayed at 100; FCP 0.5 s → 0.2 s, LCP 0.8 s → 0.5 s.

## What was found and what was changed

| Problem (from the "before" report) | Fix | Where |
|---|---|---|
| Google Fonts loaded through a CSS `@import` chain (CSS → fonts.googleapis.com → fonts.gstatic.com) blocked the first paint for ~1.1 s | Self-hosted Inter and Poppins (latin subset, `font-display: swap`) with `@fontsource`, bundled with the app | `client/src/main.jsx`, `client/src/index.css` |
| One 297 KB JavaScript bundle, 58% of it unused on the home page | Route-level code splitting with `React.lazy` + `Suspense`: each page is its own small chunk loaded on first visit | `client/src/App.jsx` |
| No compression on responses | `compression` middleware (gzip) | `server/express.js` |
| Every file revalidated on every visit (`max-age=0`) | Hashed files in `/assets` cached for a year (`immutable`); `index.html` is `no-cache`, so new deployments appear immediately | `server/express.js` |
| `/robots.txt` and other missing files returned the HTML page (SEO error) | Real `robots.txt` and `llms.txt`; unknown paths with a file extension now return 404 instead of `index.html` | `client/public/`, `server/express.js` |
| 57 KB PNG profile photo | Converted to WebP: 3.4 KB | `client/public/images/profile.webp` |
| List endpoints built full Mongoose documents just to serialise them | `.lean()` on read-only list queries | `server/controllers/crud.factory.js` |
| No security headers | `helmet` (Content-Security-Policy, HSTS, X-Content-Type-Options, ...) | `server/express.js` |

All tests still pass after the changes: unit 32/32, Cypress E2E 18/18, API smoke test 54/54.
