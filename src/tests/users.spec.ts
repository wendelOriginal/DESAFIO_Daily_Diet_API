import supertest from 'supertest'
import { describe, test, beforeAll, beforeEach, afterAll, expect } from 'vitest'
import { app } from '../app.js'
import { execSync } from 'child_process'

describe('User Routes', () => {
  beforeAll(async () => {
    await app.ready()
  })

  beforeEach(() => {
    execSync('npm run knex -- migrate:rollback --all')
    execSync('npm run knex -- migrate:latest')
  })

  afterAll(async () => {
    await app.close()
  })

  test('should be able to create a new user', async () => {
    const response = await supertest(app.server)
      .post('/usuarios')
      .send({
        name: 'Wendel',
        phone: '11949655667',
        email: 'wendel@gmail.com',
        password: '61423358',
      })
      .expect(201)

    expect(response.get('Set-Cookie')).toEqual([
      expect.stringContaining('sessionId'),
    ])
  })
})
