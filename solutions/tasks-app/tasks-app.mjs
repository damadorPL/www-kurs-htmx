// tasks-app.mjs
import http from 'node:http'

let nextId = 3
let tasks = [
  { id: 1, title: 'Poznać hx-target i hx-swap', done: true },
  { id: 2, title: 'Zbudować aplikację CRUD w htmx 4', done: false },
]

function headerJson(data) {
  return JSON.stringify(data).replace(/[^\x20-\x7E]/g, (ch) =>
    `\\u${ch.charCodeAt(0).toString(16).padStart(4, '0')}`,
  )
}

function esc(value = '') {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;')
}

function readFormBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = []
    req.on('data', (chunk) => chunks.push(chunk))
    req.on('end', () => {
      resolve(new URLSearchParams(Buffer.concat(chunks).toString('utf8')))
    })
    req.on('error', reject)
  })
}

function renderCounter(oob = false) {
  const openCount = tasks.filter((t) => !t.done).length
  const oobAttr = oob ? ' hx-swap-oob="true"' : ''
  return `<span id="open-count"${oobAttr}>Otwarte: ${openCount} / Łącznie: ${tasks.length}</span>`
}

function renderTaskRow(task) {
  const checked = task.done ? 'checked' : ''
  const cls = task.done ? 'done' : ''
  return `<li id="task-${task.id}" class="task-row ${cls}">
    <input
      type="checkbox"
      ${checked}
      hx-patch="/tasks/${task.id}/toggle"
      hx-target="closest li"
      hx-swap="outerHTML"
      aria-label="Przełącz status: ${esc(task.title)}"
    />
    <span class="task-title">${esc(task.title)}</span>
    <div class="actions">
      <button
        type="button"
        hx-get="/tasks/${task.id}/edit"
        hx-target="closest li"
        hx-swap="outerHTML"
      >Edytuj</button>
      <button
        type="button"
        hx-delete="/tasks/${task.id}"
        hx-target="closest li"
        hx-swap="outerHTML swap:150ms"
        hx-confirm="Usunąć to zadanie?"
      >Usuń</button>
    </div>
  </li>`
}

function renderEditRow(task) {
  return `<li id="task-${task.id}" class="task-row editing">
    <form
      hx-put="/tasks/${task.id}"
      hx-target="closest li"
      hx-swap="outerHTML"
      style="display:flex; gap:0.5rem; width:100%;"
    >
      <input name="title" value="${esc(task.title)}" required style="flex:1;" autofocus />
      <button type="submit">Zapisz</button>
      <button
        type="button"
        hx-get="/tasks/${task.id}"
        hx-target="closest li"
        hx-swap="outerHTML"
      >Anuluj</button>
    </form>
  </li>`
}

function renderList(query = '') {
  const q = query.trim().toLowerCase()
  const filtered = q
    ? tasks.filter((t) => t.title.toLowerCase().includes(q))
    : tasks

  if (filtered.length === 0) {
    return '<li class="empty">Brak pasujących zadań.</li>'
  }
  return filtered.map(renderTaskRow).join('\n')
}

function renderPage(query = '', error = '') {
  return `<!doctype html>
<html lang="pl">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Menedżer zadań htmx</title>
  <script src="https://cdn.jsdelivr.net/npm/htmx.org@4.0.2/dist/htmx.min.js" defer></script>
  <style>
    body { font-family: system-ui, sans-serif; max-width: 38rem; margin: 2.5rem auto; padding: 0 1rem; color: #0f172a; }
    header { display: flex; justify-content: space-between; align-items: baseline; margin-bottom: 1.25rem; }
    input, button { font: inherit; padding: 0.5rem 0.7rem; border-radius: 0.4rem; border: 1px solid #cbd5e1; }
    button { background: #f8fafc; cursor: pointer; }
    button[type="submit"] { background: #2563eb; color: #fff; border-color: #2563eb; }
    .add-form { display: flex; gap: 0.5rem; margin-bottom: 0.5rem; }
    .add-form input { flex: 1; }
    .error { color: #b91c1c; min-height: 1.3em; margin: 0 0 1rem; font-size: 0.9rem; }
    .search { width: 100%; box-sizing: border-box; margin-bottom: 1rem; }
    ul { list-style: none; padding: 0; margin: 0; display: grid; gap: 0.5rem; }
    .task-row { display: flex; align-items: center; gap: 0.65rem; padding: 0.65rem 0.8rem; border: 1px solid #e2e8f0; border-radius: 0.5rem; transition: opacity 150ms ease-out; }
    .task-row.done .task-title { text-decoration: line-through; color: #64748b; }
    .task-row.htmx-swapping, .task-row.htmx-added { opacity: 0; }
    .task-title { flex: 1; }
    .actions { display: flex; gap: 0.4rem; }
    .empty { color: #64748b; padding: 1rem 0; }
    #toast { position: fixed; bottom: 1.25rem; right: 1.25rem; background: #0f172a; color: #fff; padding: 0.65rem 1rem; border-radius: 0.5rem; opacity: 0; transition: opacity 200ms; pointer-events: none; }
    #toast.visible { opacity: 1; }
  </style>
</head>
<body>
  <header>
    <h1>Zadania</h1>
    ${renderCounter(false)}
  </header>

  <form
    class="add-form"
    action="/tasks"
    method="POST"
    hx-post="/tasks"
    hx-target="#task-list"
    hx-swap="beforeend"
    hx-disable="find button[type='submit']"
    hx-on::after:request="if (event.detail.ctx.response?.status < 400) this.reset()"
  >
    <input name="title" placeholder="Dodaj nowe zadanie..." required />
    <button type="submit">Dodaj</button>
  </form>
  <p id="form-errors" class="error" role="alert">${esc(error)}</p>

  <input
    class="search"
    type="search"
    name="q"
    value="${esc(query)}"
    placeholder="Szukaj zadań..."
    hx-get="/tasks"
    hx-trigger="input changed delay:250ms, search"
    hx-target="#task-list"
    hx-replace-url="true"
    hx-sync="this:replace"
  />

  <ul id="task-list">
    ${renderList(query)}
  </ul>

  <div id="toast" role="status" aria-live="polite"></div>

  <script>
    let toastTimer = null
    document.body.addEventListener('showtoast', (event) => {
      const el = document.querySelector('#toast')
      el.textContent = typeof event.detail === 'string' ? event.detail : (event.detail?.value ?? '')
      el.classList.add('visible')
      clearTimeout(toastTimer)
      toastTimer = setTimeout(() => el.classList.remove('visible'), 2500)
    })
  </script>
</body>
</html>`
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost')
  const isHtmx = req.headers['hx-request'] === 'true'
  const isBoosted = req.headers['hx-boosted'] === 'true'
  const isRestore = req.headers['hx-history-restore-request'] === 'true'
  const wantsPartial = isHtmx && !isBoosted && !isRestore

  if (req.method === 'GET' && (url.pathname === '/' || url.pathname === '/tasks')) {
    const q = url.searchParams.get('q') || ''
    res.writeHead(200, {
      'Content-Type': 'text/html; charset=utf-8',
      Vary: 'HX-Request',
    })
    return res.end(wantsPartial ? renderList(q) : renderPage(q))
  }

  if (req.method === 'POST' && url.pathname === '/tasks') {
    const form = await readFormBody(req)
    const title = (form.get('title') || '').trim()

    if (title.length < 2) {
      if (!isHtmx) {
        res.writeHead(422, { 'Content-Type': 'text/html; charset=utf-8' })
        return res.end(renderPage('', 'Wpisz co najmniej 2 znaki w tytule zadania.'))
      }
      res.writeHead(422, {
        'Content-Type': 'text/html; charset=utf-8',
        'HX-Retarget': '#form-errors',
        'HX-Reswap': 'innerHTML',
      })
      return res.end('Wpisz co najmniej 2 znaki w tytule zadania.')
    }

    const task = { id: nextId++, title, done: false }
    tasks.push(task)

    if (!isHtmx) {
      res.writeHead(303, { Location: '/' })
      return res.end()
    }

    res.writeHead(200, {
      'Content-Type': 'text/html; charset=utf-8',
      'HX-Trigger': headerJson({ showtoast: `Dodano "${title}"` }),
    })
    return res.end(
      `${renderTaskRow(task)}\n${renderCounter(true)}\n<p id="form-errors" class="error" role="alert" hx-swap-oob="true"></p>\n<hx-partial hx-target="#task-list .empty" hx-swap="delete"></hx-partial>`,
    )
  }

  const match = url.pathname.match(/^\/tasks\/(\d+)(?:\/(edit|toggle))?$/)
  if (match) {
    const id = Number(match[1])
    const action = match[2]
    const task = tasks.find((t) => t.id === id)
    if (!task) return res.writeHead(404).end('Nie znaleziono zadania')

    if (req.method === 'GET' && action === 'edit') {
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' })
      return res.end(renderEditRow(task))
    }

    if (req.method === 'GET' && !action) {
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' })
      return res.end(renderTaskRow(task))
    }

    if (req.method === 'PUT' && !action) {
      const form = await readFormBody(req)
      const title = (form.get('title') || '').trim()
      if (title.length < 2) {
        res.writeHead(422, {
          'Content-Type': 'text/html; charset=utf-8',
          'HX-Retarget': '#form-errors',
          'HX-Reswap': 'innerHTML',
        })
        return res.end('Wpisz co najmniej 2 znaki w tytule zadania.')
      }
      task.title = title
      res.writeHead(200, {
        'Content-Type': 'text/html; charset=utf-8',
        'HX-Trigger': headerJson({ showtoast: { value: 'Zaktualizowano zadanie', target: 'body' } }),
      })
      return res.end(
        `${renderTaskRow(task)}\n<p id="form-errors" class="error" role="alert" hx-swap-oob="true"></p>`,
      )
    }

    if (req.method === 'PATCH' && action === 'toggle') {
      task.done = !task.done
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' })
      return res.end(`${renderTaskRow(task)}\n${renderCounter(true)}`)
    }

    if (req.method === 'DELETE' && !action) {
      tasks = tasks.filter((t) => t.id !== id)
      res.writeHead(200, {
        'Content-Type': 'text/html; charset=utf-8',
        'HX-Trigger': headerJson({ showtoast: { value: 'Usunięto zadanie', target: 'body' } }),
      })
      return res.end(
        `<hx-partial hx-target="#task-${id}" hx-swap="delete swap:150ms"></hx-partial>\n<hx-partial hx-target="#open-count" hx-swap="outerHTML">${renderCounter(false)}</hx-partial>`,
      )
    }
  }

  res.writeHead(404).end('Nie znaleziono strony')
})

const port = Number(process.env.PORT ?? 3000)
server.listen(port, () => {
  console.log(`Task Manager running at http://localhost:${server.address().port}`)
})
