/**
 * smoke-test.mjs - exercises every endpoint, and the user/admin roles, against
 * a RUNNING server.
 *
 *   1. start MongoDB
 *   2. npm run seed:admin          (once - creates the admin from .env)
 *   3. node server.js              (in one terminal)
 *   4. node tools/smoke-test.mjs   (in another)
 *
 * It uses only built-in fetch. The admin credentials are read from .env via
 * the same config module the server uses. It cleans up after itself: every
 * document it creates, it deletes.
 */
import config from '../server/config/config.js'

const BASE = process.env.BASE_URL || 'http://localhost:3000'
const EMAIL = `smoketest_${Date.now()}@example.com`
const PASSWORD = 'Portfolio2026'

let pass = 0
let fail = 0
const check = (label, ok, detail = '') => {
  if (ok) {
    pass++
    console.log(`  PASS  ${label}`)
  } else {
    fail++
    console.log(`  FAIL  ${label}  ${detail}`)
  }
}

const call = async (method, path, { body, token } = {}) => {
  const headers = { 'Content-Type': 'application/json' }
  if (token) headers.Authorization = `Bearer ${token}`
  const res = await fetch(BASE + path, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  })
  let data = null
  try {
    data = await res.json()
  } catch {
    data = null
  }
  return { status: res.status, data }
}

const run = async () => {
  console.log(`\nSmoke test against ${BASE}\n`)

  // ---- welcome message -------------------------------------------------
  let r = await call('GET', '/api')
  check('GET /api  welcome message', r.status === 200 && /Welcome to MyPortfolio/.test(r.data?.message || ''), JSON.stringify(r.data))

  // ---- sign up + sign in as a regular user -----------------------------
  console.log('\n  --- user account ---')
  r = await call('POST', '/api/users', { body: { name: 'Smoke Test', email: EMAIL, password: PASSWORD, role: 'admin' } })
  check('POST /api/users  register', r.status === 201, JSON.stringify(r.data))
  const userId = r.data?.data?._id
  check('password hash not returned', !!r.data?.data && !('hashed_password' in r.data.data))
  check('sign-up cannot choose role "admin"', r.data?.data?.role === 'user', JSON.stringify(r.data?.data))

  r = await call('POST', '/auth/signin', { body: { email: EMAIL, password: 'wrong-password' } })
  check('POST /auth/signin  wrong password -> 401', r.status === 401)

  r = await call('POST', '/auth/signin', { body: { email: EMAIL, password: PASSWORD } })
  check('POST /auth/signin  returns JWT', r.status === 200 && (r.data?.token || '').split('.').length === 3)
  check('signin reports role "user"', r.data?.user?.role === 'user')
  const userToken = r.data?.token

  r = await call('GET', '/auth/me', { token: userToken })
  check('GET /auth/me  returns the signed-in user', r.status === 200 && r.data?.user?.email === EMAIL)
  r = await call('GET', '/auth/me')
  check('GET /auth/me  no token -> 401', r.status === 401)

  r = await call('GET', '/api/protected')
  check('GET /api/protected  no token -> 401', r.status === 401)
  r = await call('GET', '/api/protected', { token: userToken })
  check('GET /api/protected  with token -> 200', r.status === 200, JSON.stringify(r.data))

  r = await call('PUT', `/api/users/${userId}`, { body: { role: 'admin' }, token: userToken })
  check('user cannot promote themselves', r.status === 200 && r.data?.data?.role === 'user', JSON.stringify(r.data))

  // ---- sign in as the admin ---------------------------------------------
  console.log('\n  --- admin account ---')
  r = await call('POST', '/auth/signin', { body: { email: config.admin.email, password: config.admin.password } })
  check(`POST /auth/signin  admin (${config.admin.email})`, r.status === 200 && r.data?.user?.role === 'admin',
    'run "npm run seed:admin" first. ' + JSON.stringify(r.data))
  const adminToken = r.data?.token

  // ---- the three content resources -------------------------------------
  const payloads = {
    contacts: { firstname: 'Ada', lastname: 'Lovelace', email: 'ada@example.com', message: 'Hello from the smoke test' },
    projects: { title: 'Smoke test project', firstname: 'Charles', lastname: 'Shalua', email: EMAIL, completion: '2026-10-11', description: 'Created by the smoke test', technologies: ['Node.js'] },
    qualifications: { title: 'Smoke test qualification', firstname: 'Charles', lastname: 'Shalua', email: EMAIL, completion: '2028-04-30', description: 'Created by the smoke test', institution: 'Centennial College' },
  }

  for (const [resource, payload] of Object.entries(payloads)) {
    console.log(`\n  --- /api/${resource} ---`)
    const isContact = resource === 'contacts'

    if (isContact) {
      r = await call('POST', `/api/${resource}`, { body: payload })
      check(`POST /api/${resource}  public (no token) -> 201`, r.status === 201, JSON.stringify(r.data))
    } else {
      r = await call('POST', `/api/${resource}`, { body: payload })
      check(`POST /api/${resource}  without token -> 401`, r.status === 401, JSON.stringify(r.data))
      r = await call('POST', `/api/${resource}`, { body: payload, token: userToken })
      check(`POST /api/${resource}  as user -> 403`, r.status === 403, JSON.stringify(r.data))
      r = await call('POST', `/api/${resource}`, { body: payload, token: adminToken })
      check(`POST /api/${resource}  as admin -> 201`, r.status === 201, JSON.stringify(r.data))
    }
    const id = r.data?.data?._id

    if (isContact) {
      r = await call('GET', `/api/${resource}`, { token: userToken })
      check(`GET /api/${resource}  as user -> 403 (messages are private)`, r.status === 403)
    }
    const readToken = isContact ? adminToken : undefined
    r = await call('GET', `/api/${resource}`, { token: readToken })
    check(`GET /api/${resource}  list (${Array.isArray(r.data) ? r.data.length : '?'} rows)`, r.status === 200 && Array.isArray(r.data))

    r = await call('GET', `/api/${resource}/${id}`, { token: readToken })
    check(`GET /api/${resource}/:id  read one`, r.status === 200 && r.data?._id === id)

    const change = { description: 'updated by smoke test', message: 'updated by smoke test' }
    r = await call('PUT', `/api/${resource}/${id}`, { body: change, token: userToken })
    check(`PUT /api/${resource}/:id  as user -> 403`, r.status === 403, JSON.stringify(r.data))
    r = await call('PUT', `/api/${resource}/${id}`, { body: change, token: adminToken })
    check(`PUT /api/${resource}/:id  as admin -> 200`, r.status === 200, JSON.stringify(r.data))

    r = await call('GET', `/api/${resource}/000000000000000000000000`, { token: readToken })
    check(`GET /api/${resource}/<missing>  -> 404`, r.status === 404)

    r = await call('GET', `/api/${resource}/not-a-valid-id`, { token: readToken })
    check(`GET /api/${resource}/<malformed>  -> 400`, r.status === 400)

    r = await call('DELETE', `/api/${resource}`, { token: userToken })
    check(`DELETE /api/${resource}  (all) as user -> 403`, r.status === 403)
    r = await call('DELETE', `/api/${resource}/${id}`, { token: userToken })
    check(`DELETE /api/${resource}/:id  as user -> 403`, r.status === 403)
    r = await call('DELETE', `/api/${resource}/${id}`, { token: adminToken })
    check(`DELETE /api/${resource}/:id  as admin -> 200`, r.status === 200, JSON.stringify(r.data))
  }

  // ---- ownership guard --------------------------------------------------
  console.log('\n  --- user records ---')
  const otherEmail = `other_${Date.now()}@example.com`
  r = await call('POST', '/api/users', { body: { name: 'Other', email: otherEmail, password: PASSWORD } })
  const otherId = r.data?.data?._id
  r = await call('PUT', `/api/users/${otherId}`, { body: { name: 'hacked' }, token: userToken })
  check('PUT another user as user -> 403', r.status === 403, JSON.stringify(r.data))
  r = await call('PUT', `/api/users/${userId}`, { body: { name: 'Smoke Test (updated)' }, token: userToken })
  check('PUT own record -> 200', r.status === 200, JSON.stringify(r.data))
  r = await call('DELETE', '/api/users', { token: userToken })
  check('DELETE /api/users (all) as user -> 403', r.status === 403)

  // ---- clean up ---------------------------------------------------------
  console.log('\n  --- cleanup ---')
  r = await call('DELETE', `/api/users/${otherId}`, { token: adminToken })
  check('admin deletes another user -> 200', r.status === 200)
  r = await call('DELETE', `/api/users/${userId}`, { token: userToken })
  check('user deletes own account -> 200', r.status === 200)
  r = await call('GET', '/auth/signout')
  check('GET /auth/signout', r.status === 200)

  console.log(`\n${pass} passed, ${fail} failed\n`)
  process.exit(fail ? 1 : 0)
}

run().catch((err) => {
  console.error('\nCould not reach the server. Is it running on ' + BASE + ' ?')
  console.error(err.message)
  process.exit(1)
})
