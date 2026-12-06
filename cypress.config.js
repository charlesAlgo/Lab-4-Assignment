/**
 * cypress.config.js - end-to-end tests (Assignment 4, Part I).
 *
 *   npm run e2e        build, start the app in production mode, run every spec
 *   npm run cy:open    interactive Cypress app (start the server yourself first)
 *   npm run cy:ai      interactive, including the AI cy.prompt() spec
 *
 * Target another deployment with CYPRESS_BASE_URL, e.g. the live Render URL:
 *   npx cross-env CYPRESS_BASE_URL=https://<app>.onrender.com cypress run
 *
 * Admin credentials come from .env through the server's own config module,
 * so no password is ever written into the tests or committed.
 */
import { defineConfig } from 'cypress'
import config from './server/config/config.js'

const runAiSpec = process.env.CYPRESS_AI === '1'

export default defineConfig({
  video: true,
  screenshotOnRunFailure: true,
  viewportWidth: 1280,
  viewportHeight: 800,
  defaultCommandTimeout: 10000,
  env: {
    adminEmail: config.admin.email,
    adminPassword: config.admin.password,
  },
  e2e: {
    baseUrl: process.env.CYPRESS_BASE_URL || 'http://localhost:3000',
    specPattern: 'cypress/e2e/**/*.cy.js',
    // cy.prompt() needs a Cypress Cloud login, so it only runs when asked for
    excludeSpecPattern: runAiSpec ? [] : ['cypress/e2e/ai/**'],
    experimentalPromptCommand: true,
  },
})
