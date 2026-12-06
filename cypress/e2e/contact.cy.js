/**
 * contact.cy.js
 * The visitor-facing contact form: validation, then a real save to MongoDB.
 * The message created by the test is deleted afterwards.
 */
describe('Contact form', () => {
  let createdId

  after(() => {
    if (createdId) cy.adminDelete(`/api/contacts/${createdId}`)
  })

  it('shows a message for every invalid field', () => {
    cy.page('/contact')
    cy.contains('button', 'Send Message').click()

    cy.contains('Please enter your first name.').should('be.visible')
    cy.contains('Please enter your last name.').should('be.visible')
    cy.contains('Please enter a valid email address.').should('be.visible')
    cy.contains('Your message should be at least 10 characters.').should('be.visible')
    cy.snap('03-contact-validation')
  })

  it('clears an error as soon as the field is fixed', () => {
    cy.page('/contact')
    cy.contains('button', 'Send Message').click()
    cy.get('#contact-firstName').type('Cypress')
    cy.contains('Please enter your first name.').should('not.exist')
  })

  it('saves a valid message and returns to Home', () => {
    cy.intercept('POST', '/api/contacts').as('sendMessage')
    cy.page('/contact')

    cy.get('#contact-firstName').type('Cypress')
    cy.get('#contact-lastName').type('Tester')
    cy.get('#contact-phoneNumber').type('416-555-0199')
    cy.get('#contact-emailAddress').type('cypress.tester@example.com')
    cy.get('#contact-message').type('Hello from the end-to-end test suite!')
    cy.contains('button', 'Send Message').click()

    cy.wait('@sendMessage').then(({ response }) => {
      expect(response.statusCode).to.eq(201)
      createdId = response.body.data._id
    })
    cy.get('[role="status"]').should('contain', 'Thank you, Cypress!')
    cy.snap('04-contact-success')
    cy.location('hash', { timeout: 10000 }).should('eq', '#/')
  })
})
