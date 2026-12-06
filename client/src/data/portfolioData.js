/**
 * portfolioData.js
 * Single source of truth for all personal content shown on the site.
 * Edit the values below to update the content everywhere – no other file
 * needs to change.
 *
 * Image paths are relative to the /public folder (e.g. "images/profile.svg").
 */

export const personalInfo = {
  legalName: 'Charles Shalua',
  initials: 'CS',
  jobTitle: 'AI Engineer',
  profileImage: 'images/profile.webp',
  resumeFile: 'resume.pdf',
  welcomeMessage:
    "Hi, I'm Charles, an AI engineer in Toronto. I build AI systems that read real documents, like electrical drawings, and draft the work for a person to check and approve.",
  missionStatement:
    'My mission is to build AI that people can trust: tested against real results, honest about its limits, and always leaving the final decision to a person.',
  // "What's New" note shown on the Home page under the mission statement
  whatsNew:
    'This portfolio is now covered by automated tests (Vitest unit tests and Cypress end-to-end tests) and deploys automatically to the cloud every time a change is merged into main.',
  // Short paragraphs shown on the About page
  aboutParagraphs: [
    "I'm an AI engineer based in Toronto and the founder of Data-Life Tech, where I build AI systems for electrical contractors. My systems read drawings, count devices and draft estimates and contracts, and the estimator checks and approves everything before it goes out.",
    "In the summer of 2026 I was one of six engineers who built ElectricBid Pro for Alton Electric. I built the part that reads the drawings, and I tested it against a count I did by hand so we knew how accurate it really was. I'm also studying Software Engineering and AI at Centennial College.",
    "Away from the keyboard you'll find me playing or watching football, or deep in a video game. Both keep me competitive, and both have taught me that good teamwork wins more than any single play.",
  ],
}

// Exact, approved wording from Densley Thomas's LinkedIn recommendation
export const testimonial = {
  quote:
    "He didn't pick the fancy-sounding answer; he picked the one that was actually right, and he proved it.",
  author: 'Densley Thomas',
  authorRole: 'President, Alton Electric',
}

export const contactInfo = {
  email: 'charlesshalua01@gmail.com',
  phone: '+1 (613) 363-8543',
  location: 'Toronto, Canada',
  githubUrl: 'https://github.com/charlesAlgo',
  linkedinUrl: 'https://www.linkedin.com/in/charles-shalua/',
  websiteUrl: 'https://data-life.tech',
}

// Projects and education used to be hard-coded here. Since Assignment 3 they
// live in MongoDB (seeded from server/seed-data.js) and are managed by the
// admin from the Projects and Education pages.

// Services offered through Data-Life Tech
export const services = [
  {
    id: 'ai-takeoff',
    title: 'AI Drawing Takeoff',
    image: 'images/service-takeoff.svg',
    description:
      'A system that reads your plan sheets and counts every outlet, light and switch, so your estimator checks a count instead of making one.',
  },
  {
    id: 'estimate-drafting',
    title: 'Estimate Drafting',
    image: 'images/service-estimate.svg',
    description:
      'I connect the counts to your own price list and supplier quotes, and the system drafts the estimate for you to review.',
  },
  {
    id: 'contract-drafting',
    title: 'Contract Drafting',
    image: 'images/service-contract.svg',
    description:
      'From your sample contracts, the system learns your scope wording, exclusions and terms, then drafts each new contract in your words. You approve every word.',
  },
  {
    id: 'accuracy-check',
    title: 'Accuracy Check',
    image: 'images/service-accuracy.svg',
    description:
      'One hand-counted drawing is a small test. I run the same check on your drawings before you rely on a single number.',
  },
]
