import express from 'express'

export function createExercisesApp() {
  const app = express()
  app.use(express.urlencoded({ extended: true }))

  app.post('/posts/:id/like', (_req, _res) => {
    throw new Error('TODO: implement Exercise 1 (POST /posts/:id/like)')
  })

  app.get('/search', (_req, _res) => {
    throw new Error('TODO: implement Exercise 2 (GET /search)')
  })

  app.post('/tasks', (_req, _res) => {
    throw new Error('TODO: implement Exercise 3 (POST /tasks with 422 validation)')
  })

  app.delete('/books/:id', (_req, _res) => {
    throw new Error('TODO: implement Exercise 4 (DELETE /books/:id)')
  })

  app.post('/cart/add', (_req, _res) => {
    throw new Error('TODO: implement Exercise 5 (POST /cart/add with HX-Trigger and hx-partial)')
  })

  app.get('/jobs/:id/status', (_req, _res) => {
    throw new Error('TODO: implement Exercise 6 (GET /jobs/:id/status polling without HTTP 286)')
  })

  app.post('/tasks/bulk-archive', (_req, _res) => {
    throw new Error('TODO: implement Exercise 7 (POST /tasks/bulk-archive)')
  })

  app.get('/books', (_req, _res) => {
    throw new Error('TODO: implement Exercise 8 (GET /books dual route with Vary: HX-Request)')
  })

  app.get('/settings', (_req, _res) => {
    throw new Error('TODO: implement Exercise 9 (GET /settings auth guard)')
  })

  return app
}
