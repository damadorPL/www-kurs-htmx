import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { after, before, describe, test } from 'node:test'
import { fileURLToPath } from 'node:url'
import path from 'node:path'
import {
  createPatternsApp,
  escapeHtml,
  headerJson,
  parseTargetId,
  tokensMatch,
} from '../solutions/ch23-express-patterns/app.mjs'
import { createExercisesApp } from '../solutions/exercises/app.mjs'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

function listen(app) {
  return new Promise((resolve) => {
    const server = app.listen(0, '127.0.0.1', () => {
      const addr = server.address()
      resolve({ server, base: `http://127.0.0.1:${addr.port}` })
    })
  })
}

describe('Ch 23-24 helpers & Express 5.3 + htmx 4.0.2 patterns', () => {
  let server
  let base

  before(async () => {
    ;({ server, base } = await listen(createPatternsApp()))
  })

  after(() => server.close())

  test('escapeHtml encodes all 5 dangerous HTML characters', () => {
    assert.equal(escapeHtml('<script>"x"&\'y\'</script>'), '&lt;script&gt;&quot;x&quot;&amp;&#39;y&#39;&lt;/script&gt;')
  })

  test('headerJson escapes Polish diacritics for HTTP headers', () => {
    const raw = headerJson({ showtoast: 'Dodano pozycję ąćęłńóśźż' })
    assert.match(raw, /^[\x20-\x7E]+$/)
    assert.deepEqual(JSON.parse(raw), { showtoast: 'Dodano pozycję ąćęłńóśźż' })
  })

  test('parseTargetId extracts id from htmx 4 tag#id header', () => {
    assert.equal(parseTargetId('ul#book-list'), 'book-list')
    assert.equal(parseTargetId('plain-id'), 'plain-id')
  })

  test('tokensMatch rejects empty, missing, non-string, and mismatched tokens', () => {
    assert.equal(tokensMatch('secret', 'secret'), true)
    assert.equal(tokensMatch('secret', 'other!'), false)
    assert.equal(tokensMatch('', ''), false)
    assert.equal(tokensMatch(undefined, undefined), false)
    assert.equal(tokensMatch(['secret'], 'secret'), false)
  })

  test('GET /books handles direct, partial, boosted, and history restore with Vary: HX-Request', async () => {
    const direct = await fetch(`${base}/books`)
    assert.equal(direct.headers.get('vary'), 'HX-Request')
    assert.match(await direct.text(), /<!doctype html>/i)

    const partial = await fetch(`${base}/books`, {
      headers: { 'HX-Request': 'true', 'HX-Target': 'ul#book-list' },
    })
    assert.equal(partial.headers.get('vary'), 'HX-Request')
    const pBody = await partial.text()
    assert.doesNotMatch(pBody, /<!doctype html>/i)
    assert.match(pBody, /<ul id="book-list">/)

    const restore = await fetch(`${base}/books`, {
      headers: { 'HX-Request': 'true', 'HX-History-Restore-Request': 'true' },
    })
    assert.match(await restore.text(), /<!doctype html>/i)
  })

  test('POST /items returns 422 on invalid input and escapes Polish HX-Trigger on success', async () => {
    const invalid = await fetch(`${base}/items`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: 'title=a',
    })
    assert.equal(invalid.status, 422)
    assert.equal(invalid.headers.get('hx-retarget'), '#form-errors')

    const ok = await fetch(`${base}/items`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ title: 'Napisać testy ąćęłńóśźż' }),
    })
    assert.equal(ok.status, 200)
    const trigger = JSON.parse(ok.headers.get('hx-trigger'))
    assert.equal(trigger.showtoast, 'Dodano "Napisać testy ąćęłńóśźż"')
    assert.match(await ok.text(), /<hx-partial hx-target="#form-errors"/)
  })

  test('GET /exports/:id/status stops polling in htmx 4 by omitting hx-get and hx-trigger', async () => {
    const active = await fetch(`${base}/exports/42/status`)
    assert.equal(active.status, 200)
    assert.match(await active.text(), /hx-trigger="every 2s/)

    const done = await fetch(`${base}/exports/99/status`)
    assert.equal(done.status, 200)
    const doneHtml = await done.text()
    assert.doesNotMatch(doneHtml, /hx-trigger=/)
    assert.doesNotMatch(doneHtml, /hx-get=/)
    assert.match(doneHtml, /<hx-partial hx-target="#export-badge"/)
  })

  test('GET /account returns 401 HX-Redirect for htmx and guards open redirects', async () => {
    const res = await fetch(`${base}/account`, {
      headers: {
        'HX-Request': 'true',
        'HX-Current-URL': 'https://evil.example//evil.com',
      },
    })
    assert.equal(res.status, 401)
    assert.equal(res.headers.get('hx-redirect'), '/login?next=%2F')
  })

  test('GET /events streams SSE data chunks compatible with htmx 4 hx-sse.js', async () => {
    const ac = new AbortController()
    const res = await fetch(`${base}/events`, { signal: ac.signal })
    assert.equal(res.status, 200)
    assert.equal(res.headers.get('content-type'), 'text/event-stream')
    const reader = res.body.getReader()
    const { value } = await reader.read()
    const chunk = new TextDecoder().decode(value)
    assert.match(chunk, /^data: <p>Aktualizacja o /m)
    ac.abort()
    await reader.cancel().catch(() => {})
  })
})

describe('Ch 27 Exercises 1-9 solutions (Ex 10 is node:test)', () => {
  let server
  let base

  before(async () => {
    ;({ server, base } = await listen(createExercisesApp()))
  })

  after(() => server.close())

  test('Ex 1: POST /posts/:id/like increments counter', async () => {
    const r1 = await fetch(`${base}/posts/1/like`, { method: 'POST' })
    assert.equal(await r1.text(), 'Lubię to (13)')
    const r2 = await fetch(`${base}/posts/1/like`, { method: 'POST' })
    assert.equal(await r2.text(), 'Lubię to (14)')
  })

  test('Ex 2: GET /search filters and escapes output', async () => {
    const r = await fetch(`${base}/search?q=htmx`)
    assert.match(await r.text(), /htmx 4 w praktyce/)
    const empty = await fetch(`${base}/search?q=<script>`)
    assert.match(await empty.text(), /Brak wyników/)
  })

  test('Ex 3: POST /tasks validates with 422 and clears errors via hx-partial', async () => {
    const bad = await fetch(`${base}/tasks`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: 'title=a',
    })
    assert.equal(bad.status, 422)

    const good = await fetch(`${base}/tasks`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ title: 'Test zadania' }),
    })
    assert.equal(good.status, 200)
    assert.match(await good.text(), /<hx-partial hx-target="#form-errors"/)
  })

  test('Ex 4: DELETE /books/:id removes item', async () => {
    const del = await fetch(`${base}/books/3`, { method: 'DELETE' })
    assert.equal(del.status, 200)
    assert.equal(await del.text(), '')
    const missing = await fetch(`${base}/books/3`, { method: 'DELETE' })
    assert.equal(missing.status, 404)
  })

  test('Ex 5: POST /cart/add emits escaped Polish HX-Trigger and hx-partial counter', async () => {
    const res = await fetch(`${base}/cart/add`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: 'bookId=1',
    })
    assert.equal(res.status, 200)
    const trigger = JSON.parse(res.headers.get('hx-trigger'))
    assert.deepEqual(trigger.showtoast, {
      value: 'Dodano pozycję do koszyka',
      target: 'body',
    })
    assert.match(await res.text(), /<hx-partial hx-target="#cart-count"/)
  })

  test('Ex 6: GET /jobs/:id/status stops polling by omitting hx-trigger', async () => {
    const running = await fetch(`${base}/jobs/7/status`)
    assert.match(await running.text(), /hx-trigger="every 2s/)
    const finished = await fetch(`${base}/jobs/8/status`)
    const html = await finished.text()
    assert.doesNotMatch(html, /hx-trigger=/)
    assert.match(html, /Gotowe/)
  })

  test('Ex 7: POST /tasks/bulk-archive handles single and multiple ids', async () => {
    const r = await fetch(`${base}/tasks/bulk-archive`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: 'ids=1&ids=2',
    })
    const html = await r.text()
    assert.doesNotMatch(html, /Opublikować panel zadań/)
    assert.match(html, /Poradnik SQLite/)
  })

  test('Ex 8: GET /books dual route sets Vary: HX-Request', async () => {
    const r = await fetch(`${base}/books?tag=db`, { headers: { 'HX-Request': 'true' } })
    assert.equal(r.headers.get('vary'), 'HX-Request')
    const html = await r.text()
    assert.doesNotMatch(html, /<!doctype html>/i)
    assert.match(html, /Bazy danych SQLite/)
  })

  test('Ex 9: GET /settings returns 401 HX-Redirect for htmx', async () => {
    const r = await fetch(`${base}/settings`, {
      headers: { 'HX-Request': 'true', 'HX-Current-URL': `${base}/settings` },
    })
    assert.equal(r.status, 401)
    assert.equal(r.headers.get('hx-redirect'), '/login?next=%2Fsettings')
    const rel = await fetch(`${base}/settings`, {
      headers: { 'HX-Request': 'true', 'HX-Current-URL': '/settings' },
    })
    assert.equal(rel.headers.get('hx-redirect'), '/login?next=%2Fsettings')
    const evil = await fetch(`${base}/settings`, {
      headers: { 'HX-Request': 'true', 'HX-Current-URL': 'https://evil.example/settings' },
    })
    assert.equal(evil.headers.get('hx-redirect'), '/login?next=%2F')
  })
})

describe('Ch 25 tasks-app.mjs (Node.js 26 LTS + htmx 4.0.2)', () => {
  let proc
  let base

  before(async () => {
    const script = path.join(__dirname, '..', 'solutions', 'tasks-app', 'tasks-app.mjs')
    proc = spawn(process.execPath, [script], {
      env: { ...process.env, PORT: '0' },
      stdio: ['ignore', 'pipe', 'pipe'],
    })
    base = await new Promise((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error('tasks-app startup timeout')), 5000)
      proc.stdout.on('data', (chunk) => {
        const match = String(chunk).match(/http:\/\/localhost:(\d+)/)
        if (match) {
          clearTimeout(timer)
          resolve(`http://127.0.0.1:${match[1]}`)
        }
      })
      proc.stderr.on('data', (chunk) => {
        clearTimeout(timer)
        reject(new Error(`tasks-app stderr: ${chunk}`))
      })
    })
  })

  after(() => proc?.kill())

  test('Full CRUD lifecycle including Polish HX-Trigger and hx-partial DELETE', async () => {
    const home = await fetch(`${base}/`)
    assert.equal(home.status, 200)
    assert.equal(home.headers.get('vary'), 'HX-Request')
    assert.match(await home.text(), /htmx\.org@4\.0\.2/)

    const bad = await fetch(`${base}/tasks`, {
      method: 'POST',
      headers: { 'HX-Request': 'true', 'Content-Type': 'application/x-www-form-urlencoded' },
      body: 'title=a',
    })
    assert.equal(bad.status, 422)

    const create = await fetch(`${base}/tasks`, {
      method: 'POST',
      headers: { 'HX-Request': 'true', 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ title: 'Napisać testy ąćęłńóśźż' }),
    })
    assert.equal(create.status, 200)
    assert.deepEqual(JSON.parse(create.headers.get('hx-trigger')), {
      showtoast: 'Dodano "Napisać testy ąćęłńóśźż"',
    })

    const upd = await fetch(`${base}/tasks/3`, {
      method: 'PUT',
      headers: { 'HX-Request': 'true', 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ title: 'Poprawione zadanie' }),
    })
    assert.equal(upd.status, 200)
    assert.deepEqual(JSON.parse(upd.headers.get('hx-trigger')), {
      showtoast: { value: 'Zaktualizowano zadanie', target: 'body' },
    })

    const del = await fetch(`${base}/tasks/3`, {
      method: 'DELETE',
      headers: { 'HX-Request': 'true' },
    })
    assert.equal(del.status, 200)
    assert.deepEqual(JSON.parse(del.headers.get('hx-trigger')), {
      showtoast: { value: 'Usunięto zadanie', target: 'body' },
    })
    const delBody = await del.text()
    assert.match(delBody, /<hx-partial hx-target="#task-3" hx-swap="delete/)
    assert.match(delBody, /<hx-partial hx-target="#open-count"/)
  })
})
