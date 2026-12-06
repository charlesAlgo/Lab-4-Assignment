/**
 * Shared commands for the end-to-end specs.
 *
 * The app uses HashRouter, so every page lives at "/#/<path>".
 */

/** Visit a page of the portfolio by its route, e.g. cy.page('/about'). */
Cypress.Commands.add('page', (route = '/') => cy.visit(`/#${route}`))

/** Sign in through the API and return the token (fast setup and cleanup). */
Cypress.Commands.add('apiSignin', (email, password) =>
  cy.request('POST', '/auth/signin', { email, password }).its('body.token')
)

/**
 * The admin credentials (from .env, see cypress.config.js). Cypress 16 reads
 * secrets with the cy.env() command, which keeps them out of the browser.
 */
const adminCredentials = () => cy.env(['adminEmail', 'adminPassword'], { log: false })

/** Sign in as the admin through the real Sign In form. */
Cypress.Commands.add('signinAsAdmin', () => {
  adminCredentials().then(({ adminEmail, adminPassword }) => {
    cy.page('/signin')
    cy.get('#signin-email').type(adminEmail)
    cy.get('#signin-password').type(adminPassword, { log: false })
    cy.contains('button', 'Sign In').click()
  })
})

/** Delete a document as the admin (used to clean up what a test created). */
Cypress.Commands.add('adminDelete', (path) =>
  adminCredentials().then(({ adminEmail, adminPassword }) =>
    cy.apiSignin(adminEmail, adminPassword).then((token) =>
      cy.request({ method: 'DELETE', url: path, headers: { Authorization: `Bearer ${token}` } })
    )
  )
)

/**
 * Full-page screenshot for the report. The navbar is sticky, which Cypress
 * would paint again partway down a stitched full-page image, so it is made
 * static just for the capture.
 */
Cypress.Commands.add('snap', (name) => {
  cy.get('.navbar').invoke('css', 'position', 'static')
  cy.screenshot(name, { capture: 'fullPage', overwrite: true })
  cy.get('.navbar').invoke('css', 'position', '')
})
