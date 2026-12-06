/**
 * express.js - builds the Express application.
 *
 * Kept separate from server.js on purpose: this file creates the app and knows
 * nothing about ports or databases, so it can be imported and tested on its
 * own. server.js is the only place that opens a connection and listens.
 */
import express from 'express'
import cors from 'cors'
import cookieParser from 'cookie-parser'
import compression from 'compression'
import helmet from 'helmet'
import path from 'path'
import { fileURLToPath } from 'url'

import config from './config/config.js'
import contactRoutes from './routes/contact.routes.js'
import projectRoutes from './routes/project.routes.js'
import qualificationRoutes from './routes/qualification.routes.js'
import userRoutes from './routes/user.routes.js'
import authRoutes from './routes/auth.routes.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const app = express()

// Render (and most cloud hosts) put a proxy in front of the app; trusting it
// lets Express see the real protocol (https) and client IP.
app.set('trust proxy', 1)

/* ---------- middleware ---------- */
// Performance + security (Assignment 4): gzip every text response, and send
// the standard security headers (CSP, HSTS, no-sniff, ...). The app loads
// nothing from other domains, so Helmet's default CSP fits it, except for
// upgrade-insecure-requests: that would rewrite the lazily loaded page chunks
// to https:// when the production build runs locally over http. Render already
// serves HTTPS only, so the directive adds nothing there.
app.use(compression())
app.use(
  helmet({
    contentSecurityPolicy: { directives: { upgradeInsecureRequests: null } },
  })
)
app.use(express.json())
app.use(express.urlencoded({ extended: true }))
app.use(cookieParser())
app.use(
  cors({
    origin: config.clientOrigin, // the Vite dev server
    credentials: true,
  })
)

/* ---------- the message the assignment asks for ---------- */
// In development "/" answers with this JSON message, as Assignment 2 required.
// In production "/" must serve the React app instead, so the message is also
// available at /api in every environment.
const welcome = (req, res) => {
  res.status(200).send({ message: 'Welcome to MyPortfolio application.' })
}
app.get('/api', welcome)
if (config.env !== 'production') app.get('/', welcome)

/* ---------- health check (used by the cloud host to see the app is up) ---------- */
app.get('/api/health', (req, res) => {
  res.status(200).json({ status: 'ok', uptime: Math.round(process.uptime()) })
})

/* ---------- API routes ---------- */
app.use('/', contactRoutes)
app.use('/', projectRoutes)
app.use('/', qualificationRoutes)
app.use('/', userRoutes)
app.use('/', authRoutes)

/* ---------- production: serve the built React app ---------- */
if (config.env === 'production') {
  const clientDist = path.join(__dirname, '..', 'client', 'dist')

  // Vite puts a content hash in every file name under /assets, so those files
  // never change: browsers may cache them for a year without asking again.
  app.use(
    '/assets',
    express.static(path.join(clientDist, 'assets'), { immutable: true, maxAge: '1y' })
  )
  // Everything else (index.html, images, robots.txt) is revalidated on each
  // visit, so a new deployment shows up on the next page load.
  app.use(express.static(clientDist, { maxAge: 0, setHeaders: (res) => res.setHeader('Cache-Control', 'no-cache') }))

  // Page URLs fall back to the React app. A request for a missing *file*
  // (anything with an extension, e.g. /manifest.json) gets a real 404 instead
  // of the HTML page, which crawlers and Lighthouse would misread.
  app.get(/^(?!\/api|\/auth)[^.]*$/, (req, res) => {
    res.setHeader('Cache-Control', 'no-cache')
    res.sendFile(path.join(clientDist, 'index.html'))
  })
}

/* ---------- 404 for anything unmatched under /api ---------- */
app.use('/api', (req, res) => {
  res.status(404).json({ error: `Endpoint not found: ${req.method} ${req.originalUrl}` })
})

/* ---------- last-resort error handler ---------- */
app.use((err, req, res, next) => {
  console.error('[error]', err.message)
  res.status(err.status || 500).json({ error: err.message || 'Internal server error' })
})

export default app
