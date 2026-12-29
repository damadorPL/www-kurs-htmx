import express from 'express'
import { escapeHtml, headerJson, safeNextPath, wrapLayout } from '../ch23-express-patterns/app.mjs'

export function createExercisesApp() {
  const app = express()
  app.use(express.urlencoded({ extended: true }))

  const likes = new Map([['1', 12]])
  const books = [
    { id: 1, title: 'htmx 4 w praktyce', tag: 'frontend' },
    { id: 2, title: 'Bazy danych SQLite', tag: 'db' },
    { id: 3, title: 'Node.js 26 LTS', tag: 'backend' },
  ]
  const tasks = [
    { id: 1, title: 'Opublikować panel zadań', archived: false },
    { id: 2, title: 'Nagrać demo terminala', archived: false },
    { id: 3, title: 'Poradnik SQLite', archived: false },
  ]
  const jobs = new Map([
    ['7', { progress: 40, done: false, url: '/downloads/report-7.csv' }],
    ['8', { progress: 100, done: true, url: '/downloads/report-8.csv' }],
  ])
  const cart = []
  let nextTaskId = 4

  // Exercise 1: Like button counter
  app.post('/posts/:id/like', (req, res) => {
    const id = req.params.id
    const count = (likes.get(id) || 0) + 1
    likes.set(id, count)
    return res.type('html').send(`Lubię to (${count})`)
  })

  // Exercise 2: Live search with escaping
  app.get('/search', (req, res) => {
    const q = String(req.query.q || '').trim().toLowerCase()
    const matches = books.filter((b) => b.title.toLowerCase().includes(q))
    if (matches.length === 0) {
      return res.type('html').send('<p>Brak wyników.</p>')
    }
    const items = matches.map((b) => `<li>${escapeHtml(b.title)}</li>`).join('')
    return res.type('html').send(`<ul>${items}</ul>`)
  })

  // Exercise 3: Form validation with HTTP 422 (swapped by default in htmx 4)
  app.post('/tasks', (req, res) => {
    const title = String(req.body?.title || '').trim()
    if (title.length < 2) {
      res.set('HX-Retarget', '#form-errors')
      res.set('HX-Reswap', 'innerHTML')
      return res.status(422).type('html').send('Wpisz co najmniej 2 znaki.')
    }
    const task = { id: nextTaskId++, title, archived: false }
    tasks.push(task)
    return res
      .type('html')
      .send(
        `<li id="task-${task.id}">${escapeHtml(task.title)}</li>\n<hx-partial hx-target="#form-errors" hx-swap="innerHTML"></hx-partial>`,
      )
  })

  // Exercise 4: Delete book row
  app.delete('/books/:id', (req, res) => {
    const id = Number(req.params.id)
    const idx = books.findIndex((b) => b.id === id)
    if (idx === -1) return res.status(404).type('html').send('Nie znaleziono książki.')
    books.splice(idx, 1)
    return res.status(200).type('html').send('')
  })

  // Exercise 5: Add to cart with Polish HX-Trigger + hx-partial counter
  app.post('/cart/add', (req, res) => {
    const bookId = Number(req.body?.bookId)
    cart.push(bookId)
    res.set('HX-Trigger', headerJson({ showtoast: { value: 'Dodano pozycję do koszyka', target: 'body' } }))
    return res.type('html').send(
      `<button type="button" disabled>Dodano do koszyka</button>\n<hx-partial hx-target="#cart-count" hx-swap="outerHTML"><span id="cart-count">${cart.length}</span></hx-partial>`,
    )
  })

  // Exercise 6: Polling stopped in htmx 4 by omitting hx-get/hx-trigger
  app.get('/jobs/:id/status', (req, res) => {
    const safeId = escapeHtml(req.params.id)
    const job = jobs.get(req.params.id)
    if (!job) {
      return res.status(200).type('html').send(`<div id="job-${safeId}">Nie znaleziono zadania.</div>`)
    }
    if (job.done) {
      return res
        .status(200)
        .type('html')
        .send(`<div id="job-${safeId}">Gotowe! <a href="${escapeHtml(job.url)}" hx-boost="false">Pobierz</a></div>`)
    }
    return res
      .status(200)
      .type('html')
      .send(
        `<div id="job-${safeId}" hx-get="/jobs/${safeId}/status" hx-trigger="every 2s [document.visibilityState === 'visible']" hx-swap="outerHTML">Postęp: ${job.progress}%</div>`,
      )
  })

  // Exercise 7: Bulk archive checkboxes
  app.post('/tasks/bulk-archive', (req, res) => {
    const rawIds = req.body?.ids
    const ids = Array.isArray(rawIds) ? rawIds.map(Number) : rawIds ? [Number(rawIds)] : []
    for (const task of tasks) {
      if (ids.includes(task.id)) task.archived = true
    }
    const active = tasks.filter((t) => !t.archived)
    const rows = active
      .map(
        (t) =>
          `<tr><td><input type="checkbox" name="ids" value="${t.id}" /></td><td>${escapeHtml(t.title)}</td></tr>`,
      )
      .join('')
    return res.type('html').send(rows)
  })

  // Exercise 8: Dual route with Vary: HX-Request
  app.get('/books', (req, res) => {
    const isHtmx = req.get('HX-Request') === 'true'
    const isBoosted = req.get('HX-Boosted') === 'true'
    const isRestore = req.get('HX-History-Restore-Request') === 'true'
    const tag = String(req.query.tag || '').trim()
    const filtered = tag ? books.filter((b) => b.tag === tag) : books
    const html = `<ul id="book-list">${filtered.map((b) => `<li>${escapeHtml(b.title)}</li>`).join('')}</ul>`
    res.vary('HX-Request')
    if (isHtmx && !isBoosted && !isRestore) {
      return res.type('html').send(html)
    }
    return res.type('html').send(wrapLayout('Książki', html))
  })

  // Exercise 9: Session guard with 401 HX-Redirect vs 302
  app.get('/settings', (req, res) => {
    if (!req.get('X-Demo-Session')) {
      const reqOrigin = `${req.protocol}://${req.get('host')}`
      const next = encodeURIComponent(safeNextPath(req.get('HX-Current-URL') || req.originalUrl, reqOrigin))
      if (req.get('HX-Request') === 'true') {
        res.set('HX-Redirect', `/login?next=${next}`)
        return res.status(401).type('html').send('Sesja wygasła.')
      }
      return res.redirect(302, `/login?next=${next}`)
    }
    return res.type('html').send('<p>Ustawienia</p>')
  })

  return app
}
