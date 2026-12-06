/**
 * auth.cy.js
 * Sign up, sign out and sign in as an ordinary user, then sign in as the
 * admin and check the admin-only controls. The test user is deleted after.
 */
describe('Authentication and roles', () => {
  const user = {
    name: 'Cypress User',
    email: `cypress_${Date.now()}@example.com`,
    password: 'Cypress2026!',
  }

  after(() => {
    // the user may delete their own account (owner-or-admin rule)
    cy.request('POST', '/auth/signin', { email: user.email, password: user.password }).then(({ body }) =>
      cy.request({
        method: 'DELETE',
        url: `/api/users/${body.user._id}`,
        headers: { Authorization: `Bearer ${body.token}` },
      })
    )
  })

  it('rejects a sign-up whose passwords do not match', () => {
    cy.page('/signup')
    cy.get('#signup-name').type(user.name)
    cy.get('#signup-email').type(user.email)
    cy.get('#signup-password').type(user.password)
    cy.get('#signup-confirmPassword').type('different')
    cy.contains('button', 'Create Account').click()
    cy.contains('The two passwords do not match.').should('be.visible')
  })

  it('signs up a new user who is then signed in', () => {
    cy.page('/signup')
    cy.get('#signup-name').type(user.name)
    cy.get('#signup-email').type(user.email)
    cy.get('#signup-password').type(user.password)
    cy.get('#signup-confirmPassword').type(user.password)
    cy.contains('button', 'Create Account').click()

    cy.location('hash').should('eq', '#/')
    cy.get('.navbar-user').should('contain', 'Hi, Cypress')
    cy.snap('05-signed-up')
  })

  it('signs out and back in; an ordinary user has no admin controls', () => {
    cy.page('/signin')
    cy.get('#signin-email').type(user.email)
    cy.get('#signin-password').type(user.password)
    cy.contains('button', 'Sign In').click()
    cy.get('.navbar-user').should('contain', 'Hi, Cypress')

    cy.page('/projects')
    cy.get('.project-card').should('exist')
    cy.get('.admin-panel').should('not.exist')
    cy.get('#navbar-links').contains('a', 'Messages').should('not.exist')

    cy.contains('button', 'Sign Out').click()
    cy.get('#navbar-links').contains('a', 'Sign In').should('be.visible')
  })

  it('shows an error for a wrong password', () => {
    cy.page('/signin')
    cy.get('#signin-email').type(user.email)
    cy.get('#signin-password').type('wrong-password')
    cy.contains('button', 'Sign In').click()
    cy.get('[role="alert"]').should('contain', 'do not match')
  })

  it('gives the admin the Messages page and the admin panel', () => {
    cy.signinAsAdmin()
    cy.get('.navbar-role').should('contain', 'Admin')

    cy.page('/projects')
    cy.get('.admin-panel').should('be.visible')
    cy.contains('button', '+ Add project').should('be.visible')

    cy.get('#navbar-links').contains('a', 'Messages').click()
    cy.contains('h1', 'Messages').should('be.visible')
    cy.snap('06-admin-messages')
  })
})
