import request from 'supertest'

import { createApp } from '../src/app'

describe('smoke tests', () => {
  it('GET /api/health returns ok', async () => {
    const app = createApp()

    const res = await request(app).get('/api/health')

    expect(res.status).toBe(200)
    expect(res.body.ok).toBe(true)
    expect(typeof res.body.timestamp).toBe('string')
  })

  it('POST /api/echo validates body', async () => {
    const app = createApp()

    const bad = await request(app).post('/api/echo').send({})
    expect(bad.status).toBe(400)

    const good = await request(app).post('/api/echo').send({ message: 'hello' })
    expect(good.status).toBe(200)
    expect(good.body.message).toBe('hello')
  })
})
