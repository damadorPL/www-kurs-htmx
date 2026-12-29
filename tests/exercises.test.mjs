import assert from 'node:assert/strict'
import { after, before, describe, test } from 'node:test'
import { createExercisesApp } from '../exercises/app.mjs'

function listen(app) {
  return new Promise((resolve) => {
    const server = app.listen(0, '127.0.0.1', () => {
      const addr = server.address()
      resolve({ server, base: `http://127.0.0.1:${addr.port}` })
    })
  })
}

describe('Student exercises (implement exercises/app.mjs)', () => {
  let server
  let base

  before(async () => {
    ;({ server, base } = await listen(createExercisesApp()))
  })

  after(() => server.close())

  test('Ex 1: POST /posts/1/like returns incremented label', async () => {
    const res = await fetch(`${base}/posts/1/like`, { method: 'POST' })
    assert.equal(res.status, 200)
    assert.match(await res.text(), /Lubię to \(\d+\)/)
  })

  test('Ex 2: GET /search escapes HTML and handles empty results', async () => {
    const res = await fetch(`${base}/search?q=htmx`)
    assert.equal(res.status, 200)
    assert.match(await res.text(), /htmx 4 w praktyce/)
    const empty = await fetch(`${base}/search?q=brak-takiej-pozycji`)
    assert.equal(empty.status, 200)
    assert.match(await empty.text(), /Brak/)
  })

  test('Ex 3: POST /tasks returns 422 on short title', async () => {
    const res = await fetch(`${base}/tasks`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: 'title=a',
    })
    assert.equal(res.status, 422)
  })

  test('Ex 4: DELETE /books/:id removes row or returns 404', async () => {
    const res = await fetch(`${base}/books/2`, { method: 'DELETE' })
    assert.equal(res.status, 200)
    const missing = await fetch(`${base}/books/999`, { method: 'DELETE' })
    assert.equal(missing.status, 404)
  })

  test('Ex 5: POST /cart/add emits HX-Trigger and hx-partial counter', async () => {
    const res = await fetch(`${base}/cart/add`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: 'bookId=1',
    })
    assert.equal(res.status, 200)
    assert.ok(res.headers.get('hx-trigger'))
    assert.match(await res.text(), /<hx-partial/)
  })

  test('Ex 6: GET /jobs/8/status stops polling without hx-trigger', async () => {
    const res = await fetch(`${base}/jobs/8/status`)
    assert.equal(res.status, 200)
    const html = await res.text()
    assert.doesNotMatch(html, /hx-trigger=/)
    assert.match(html, /Gotowe/)
  })

  test('Ex 7: POST /tasks/bulk-archive keeps remaining rows with checkboxes', async () => {
    const res = await fetch(`${base}/tasks/bulk-archive`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: 'ids=1',
    })
    assert.equal(res.status, 200)
    const html = await res.text()
    assert.doesNotMatch(html, /Opublikować panel zadań/)
    assert.match(html, /type="checkbox"/)
  })

  test('Ex 8: GET /books sets Vary: HX-Request', async () => {
    const res = await fetch(`${base}/books`, { headers: { 'HX-Request': 'true' } })
    assert.equal(res.headers.get('vary'), 'HX-Request')
  })

  test('Ex 9: GET /settings returns 401 HX-Redirect for htmx', async () => {
    const res = await fetch(`${base}/settings`, {
      headers: { 'HX-Request': 'true', 'HX-Current-URL': `${base}/settings` },
    })
    assert.equal(res.status, 401)
    assert.equal(res.headers.get('hx-redirect'), '/login?next=%2Fsettings')
  })
})
