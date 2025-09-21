import { Hono } from 'hono'

const app = new Hono()

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET,POST,OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization'
}

// respond to preflight
app.options('/*', (c) => c.text('OK', 204, CORS_HEADERS))

// health
app.get('/', (c) => {
  return c.json({ message: 'Hono on Cloudflare Pages — ready' }, 200, CORS_HEADERS)
})

// list users (reads from Supabase REST)
app.get('/users', async (c) => {
  const SUPABASE_URL = c.env.SUPABASE_URL
  const SUPABASE_SERVICE_ROLE_KEY = c.env.SUPABASE_SERVICE_ROLE_KEY

  if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
    return c.json({ error: 'Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in environment' }, 500, CORS_HEADERS)
  }

  const res = await fetch(`${SUPABASE_URL}/rest/v1/users?select=*`, {
    headers: {
      apikey: SUPABASE_SERVICE_ROLE_KEY,
      Authorization: `Bearer ${SUPABASE_SERVICE_ROLE_KEY}`,
      Accept: 'application/json',
    },
  })

  const data = await res.json()
  return c.json(data, res.status, CORS_HEADERS)
})

// add user (insert)
app.post('/users', async (c) => {
  const SUPABASE_URL = c.env.SUPABASE_URL
  const SUPABASE_SERVICE_ROLE_KEY = c.env.SUPABASE_SERVICE_ROLE_KEY

  if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
    return c.json({ error: 'Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in environment' }, 500, CORS_HEADERS)
  }

  const body = await c.req.json()

  const res = await fetch(`${SUPABASE_URL}/rest/v1/users`, {
    method: 'POST',
    headers: {
      apikey: SUPABASE_SERVICE_ROLE_KEY,
      Authorization: `Bearer ${SUPABASE_SERVICE_ROLE_KEY}`,
      'Content-Type': 'application/json',
      Prefer: 'return=representation'
    },
    body: JSON.stringify(body)
  })

  const data = await res.json()
  return c.json(data, res.status, CORS_HEADERS)
})

export default app
