import crypto from 'node:crypto'
import express from 'express'

export function escapeHtml(value = '') {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;')
}

export function headerJson(data) {
  return JSON.stringify(data).replace(/[^\x20-\x7E]/g, (ch) =>
    `\\u${ch.charCodeAt(0).toString(16).padStart(4, '0')}`,
  )
}

export function parseTargetId(headerValue = '') {
  const idx = headerValue.indexOf('#')
  return idx >= 0 ? headerValue.slice(idx + 1) : headerValue
}

export function safeNextPath(raw = '/', expectedOrigin = 'http://localhost') {
  if (!raw || typeof raw !== 'string') return '/'
  try {
    const parsed = new URL(raw, expectedOrigin)
    if (parsed.origin !== expectedOrigin) return '/'
    const candidate = `${parsed.pathname}${parsed.search}`
    if (!candidate.startsWith('/') || candidate.startsWith('//')) return '/'
    return candidate
  } catch {
    return '/'
  }
}

export function tokensMatch(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string' || a.length === 0 || b.length === 0) {
    return false
  }
  const bufA = Buffer.from(a)
  const bufB = Buffer.from(b)
  if (bufA.length !== bufB.length) return false
  return crypto.timingSafeEqual(bufA, bufB)
}

export function wrapLayout(title, content) {
  return `<!doctype html>
<html lang="pl">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>${escapeHtml(title)}</title>
    <script src="https://cdn.jsdelivr.net/npm/htmx.org@4.0.2/dist/htmx.min.js" defer></script>
  </head>
  <body>
    <main id="app-main">${content}</main>
    <div id="global-error" role="alert"></div>
  </body>
</html>`
}

export function createPatternsApp() {
  const app = express()
  app.use(express.urlencoded({ extended: true }))

  const books = [
    { id: 1, title: 'htmx 4 w praktyce', category: 'frontend' },
    { id: 2, title: 'Express 5 dla API i HTML', category: 'backend' },
    { id: 3, title: 'SQLite od podstaw', category: 'db' },
  ]
  const jobs = new Map([
    ['42', { progress: 45, done: false }],
    ['99', { progress: 100, done: true }],
  ])

  app.use((req, res, next) => {
    const isHtmx = req.get('HX-Request') === 'true'
    const isBoosted = req.get('HX-Boosted') === 'true'
    const isRestore = req.get('HX-History-Restore-Request') === 'true'
    res.locals.htmx = {
      isHtmx,
      wantsPartial: isHtmx && !isBoosted && !isRestore,
      target: req.get('HX-Target') || '',
      targetId: parseTargetId(req.get('HX-Target') || ''),
      source: req.get('HX-Source') || '',
      requestType: req.get('HX-Request-Type') || '',
    }
    res.vary('HX-Request')
    next()
  })

  app.get('/books', (req, res) => {
    const category = String(req.query.category || '').trim()
    const filtered = category
      ? books.filter((b) => b.category === category)
      : books
    const listHtml = `<ul id="book-list">${filtered
      .map((b) => `<li>${escapeHtml(b.title)}</li>`)
      .join('')}</ul>`
    if (res.locals.htmx.wantsPartial) {
      return res.type('html').send(listHtml)
    }
    return res.type('html').send(wrapLayout('Książki', listHtml))
  })

  app.post('/items', (req, res) => {
    const title = String(req.body?.title || '').trim()
    if (title.length < 2) {
      res.set('HX-Retarget', '#form-errors')
      res.set('HX-Reswap', 'innerHTML')
      return res.status(422).type('html').send('Wpisz co najmniej 2 znaki.')
    }
    res.set('HX-Trigger', headerJson({ showtoast: `Dodano "${title}"` }))
    return res.type('html').send(
      `<li>${escapeHtml(title)}</li>\n<hx-partial hx-target="#form-errors" hx-swap="innerHTML"></hx-partial>`,
    )
  })

  app.get('/exports/:id/status', (req, res) => {
    const job = jobs.get(req.params.id)
    if (!job || job.done) {
      return res
        .status(200)
        .type('html')
        .send(
          `<div id="export-status"><p>Eksport zakończony.</p></div>\n<hx-partial hx-target="#export-badge" hx-swap="outerHTML"><span id="export-badge">Gotowe</span></hx-partial>`,
        )
    }
    return res
      .status(200)
      .type('html')
      .send(
        `<div id="export-status" hx-get="/exports/${escapeHtml(req.params.id)}/status" hx-trigger="every 2s [document.visibilityState === 'visible']" hx-swap="outerHTML"><p>Postęp: ${job.progress}%</p></div>`,
      )
  })

  app.get('/account', (req, res) => {
    if (!req.get('X-Demo-Session')) {
      const reqOrigin = `${req.protocol}://${req.get('host')}`
      const next = encodeURIComponent(safeNextPath(req.get('HX-Current-URL') || req.originalUrl, reqOrigin))
      if (res.locals.htmx.isHtmx) {
        res.set('HX-Redirect', `/login?next=${next}`)
        return res.status(401).type('html').send('Sesja wygasła.')
      }
      return res.redirect(302, `/login?next=${next}`)
    }
    return res.type('html').send('<p>Panel konta</p>')
  })

  app.get('/events', (req, res) => {
    res.writeHead(200, {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      Connection: 'keep-alive',
    })
    const sendTick = () => {
      res.write(`data: <p>Aktualizacja o ${new Date().toISOString()}</p>\n\n`)
    }
    sendTick()
    const timer = setInterval(sendTick, 5000)
    res.on('close', () => clearInterval(timer))
  })

  app.get('/boom', async () => {
    throw new Error('Synthetic failure')
  })

  app.use((err, req, res, _next) => {
    console.error(err)
    const status = err.status || 500
    if (res.locals.htmx?.isHtmx) {
      res.set('HX-Retarget', '#global-error')
      res.set('HX-Reswap', 'innerHTML')
      return res.status(status).type('html').send('<p class="error">Wystąpił błąd serwera.</p>')
    }
    return res.status(status).type('html').send(wrapLayout('Błąd', '<p>Wystąpił błąd serwera.</p>'))
  })

  return app
}
