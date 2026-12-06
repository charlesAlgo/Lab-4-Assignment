/**
 * App.jsx
 * Root layout: navbar at the top, the current page in the middle and the
 * footer at the bottom. React Router chooses which page to render.
 */
import { lazy, Suspense } from 'react'
import { Routes, Route } from 'react-router-dom'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import ScrollToTop from './components/ScrollToTop'
import Home from './pages/Home'
import ProtectedRoute from './components/ProtectedRoute'

// Performance (Assignment 4): only Home is in the first download. Every other
// page is split into its own chunk and fetched the first time it is visited.
const About = lazy(() => import('./pages/About'))
const Projects = lazy(() => import('./pages/Projects'))
const Education = lazy(() => import('./pages/Education'))
const Services = lazy(() => import('./pages/Services'))
const Contact = lazy(() => import('./pages/Contact'))
const NotFound = lazy(() => import('./pages/NotFound'))
const Signin = lazy(() => import('./pages/Signin'))
const Signup = lazy(() => import('./pages/Signup'))
const Messages = lazy(() => import('./pages/Messages'))

// Shown for the moment a page's chunk is loading
const PageLoading = () => (
  <section className="page container">
    <p className="status-message">Loading…</p>
  </section>
)

function App() {
  return (
    <div className="app">
      <ScrollToTop />
      <Navbar />
      <main className="main-content">
        <Suspense fallback={<PageLoading />}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/about" element={<About />} />
            <Route path="/projects" element={<Projects />} />
            <Route path="/education" element={<Education />} />
            <Route path="/services" element={<Services />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/signin" element={<Signin />} />
            <Route path="/signup" element={<Signup />} />
            {/* Admin only: contact-form messages contain visitors' personal details */}
            <Route
              path="/messages"
              element={
                <ProtectedRoute requireRole="admin">
                  <Messages />
                </ProtectedRoute>
              }
            />
            {/* Any unknown URL falls through to the 404 page */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </main>
      <Footer />
    </div>
  )
}

export default App
