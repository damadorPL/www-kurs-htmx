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

  test('Ex 3: POST /tasks returns 422 on short title', async () => {
    const res = await fetch(`${base}/tasks`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: 'title=a',
    })
    assert.equal(res.status, 422)
  })

  test('Ex 8: GET /books sets Vary: HX-Request', async () => {
    const res = await fetch(`${base}/books`, { headers: { 'HX-Request': 'true' } })
    assert.equal(res.headers.get('vary'), 'HX-Request')
  })
})
