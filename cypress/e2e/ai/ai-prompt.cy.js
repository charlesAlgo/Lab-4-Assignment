/**
 * ai-prompt.cy.js - AI-driven end-to-end test with cy.prompt().
 *
 * Instead of CSS selectors, each step is written in plain English and Cypress
 * AI works out which elements to use. The same journeys are covered with
 * selectors in navigation.cy.js and contact.cy.js.
 *
 * Requirements: Cypress 15.4+, `experimentalPromptCommand: true` (set in
 * cypress.config.js) and being signed in to Cypress Cloud in the Cypress app.
 * Run it with:  npm run cy:ai   (then choose ai/ai-prompt.cy.js)
 */
describe('AI-driven tests (cy.prompt)', () => {
  it('browses the portfolio like a visitor', () => {
    cy.page('/')
    cy.prompt([
      'verify the page shows the heading "My Mission"',
      'click the "About Me" link in the navigation bar',
      'verify the page heading is "About Me"',
      'click the "Projects" link in the navigation bar',
      'verify at least one project card is visible',
      'click the "Services" link in the navigation bar',
      'verify the page heading is "Services"',
    ])
  })

  it('checks the contact form validation', () => {
    cy.page('/contact')
    cy.prompt([
      'click the "Send Message" button',
      'verify the text "Please enter your first name." is visible',
      'type "Ada" in the First Name field',
      'verify the text "Please enter your first name." is not visible',
    ])
  })
})
