/**
 * navigation.cy.js
 * A visitor can reach every page from the navbar, the data-driven pages load
 * their content from MongoDB, and unknown URLs show the 404 page.
 */
const pages = [
  { label: 'About Me', route: '/about', heading: 'About Me' },
  { label: 'Projects', route: '/projects', heading: 'Projects' },
  { label: 'Education', route: '/education', heading: 'Education' },
  { label: 'Services', route: '/services', heading: 'Services' },
  { label: 'Contact', route: '/contact', heading: 'Contact Me' },
]

describe('Navigation', () => {
  it('shows the home page with the welcome hero', () => {
    cy.page('/')
    cy.get('.hero-title').should('be.visible')
    cy.contains('h2', 'My Mission').should('be.visible')
    cy.snap('01-home')
  })

  pages.forEach(({ label, route, heading }) => {
    it(`opens "${label}" from the navbar`, () => {
      cy.page('/')
      cy.get('#navbar-links').contains('a', label).click()
      cy.location('hash').should('eq', `#${route}`)
      cy.contains('h1', heading).should('be.visible')
    })
  })

  it('loads projects from the database', () => {
    cy.page('/projects')
    cy.get('.project-card').should('have.length.greaterThan', 0)
    cy.get('.project-card').first().find('.project-title').should('not.be.empty')
    cy.snap('02-projects')
  })

  it('loads qualifications from the database', () => {
    cy.page('/education')
    cy.contains('Loading').should('not.exist')
    cy.get('[role="alert"]').should('not.exist')
  })

  it('shows the 404 page for an unknown route', () => {
    cy.page('/this-page-does-not-exist')
    cy.contains('h1', 'Page not found').should('be.visible')
    cy.contains('a', /home/i).click()
    cy.get('.hero-title').should('be.visible')
  })

  it('sends a visitor who opens /messages to the sign-in page', () => {
    cy.page('/messages')
    cy.location('hash').should('eq', '#/signin')
  })
})
