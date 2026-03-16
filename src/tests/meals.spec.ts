import supertest from 'supertest'
import { describe, afterAll, beforeAll, beforeEach, it, expect } from 'vitest'
import { execSync } from 'child_process'
import { app } from './../app.js'

describe('Meals routes tests', () => {
  const cookieHelper = async (cookie: string | undefined) => {
    if (!cookie) {
      throw new Error('Error: you are not authorized to perform this action')
    }
    return cookie
  }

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

  it('should be able to create a meal', async () => {
    const createUserResponse = await supertest(app.server)
      .post('/usuarios')
      .send({
        name: 'wendel',
        phone: '11949633267',
        email: 'wendel@gmail.com',
        password: '61427858',
      })
      .expect(201)

    const cookie = await cookieHelper(createUserResponse.header['set-cookie'])

    await supertest(app.server)
      .post('/refeicao')
      .set('Cookie', cookie)
      .send({
        name: 'macarrão',
        description: 'Massa com molho de tomate',
        diet: false,
      })
      .expect(201)
  })

  it('should edit a meal by the creator user', async () => {
    const createUserResponse = await supertest(app.server)
      .post('/usuarios')
      .send({
        name: 'wendel',
        phone: '11949633267',
        email: 'wendel@gmail.com',
        password: '1234',
      })
      .expect(201)

    const cookie = await cookieHelper(createUserResponse.header['set-cookie'])

    const mealResponse = await supertest(app.server)
      .post('/refeicao')
      .set('Cookie', cookie)
      .send({
        name: 'macarrão',
        description: 'Massa com molho de tomate',
        diet: false,
      })
      .expect(201)

    const mealId = mealResponse.body[0].id

    const mealUpdateResponse = await supertest(app.server)
      .patch(`/refeicao/${mealId}`)
      .set('Cookie', cookie)
      .send({
        name: 'legumes',
      })
      .expect(200)

    expect(mealUpdateResponse.body[0].name).toEqual('legumes')
  })

  it('should be able to get all meals from a user', async () => {
    const createUserResponse = await supertest(app.server)
      .post('/usuarios')
      .send({
        name: 'wendel',
        phone: '11949633267',
        email: 'wendel@gmail.com',
        password: '1234',
      })
      .expect(201)

    const cookie = await cookieHelper(createUserResponse.header['set-cookie'])

    await supertest(app.server)
      .post('/refeicao')
      .set('Cookie', cookie)
      .send({
        name: 'macarrão',
        description: 'Massa com molho de tomate',
        diet: false,
      })
      .expect(201)

    const meals = await supertest(app.server)
      .get('/refeicao')
      .set('Cookie', cookie)
      .expect(200)

    expect(meals.body).toEqual(expect.any(Object))
  })

  it('should get a meal by id created by the requesting user', async () => {
    const createUserResponse = await supertest(app.server)
      .post('/usuarios')
      .send({
        name: 'wendel',
        phone: '11949633267',
        email: 'wendel@gmail.com',
        password: '1234',
      })
      .expect(201)

    const cookie = await cookieHelper(createUserResponse.header['set-cookie'])

    const mealRequest = await supertest(app.server)
      .post('/refeicao')
      .set('Cookie', cookie)
      .send({
        name: 'macarrão',
        description: 'Massa com molho de tomate',
        diet: false,
      })
      .expect(201)

    const [{ id }] = mealRequest.body

    const requestMeal = await supertest(app.server)
      .get(`/refeicao/${id}`)
      .set('Cookie', cookie)
      .expect(200)

    expect(requestMeal.body.id).toBe(id)
  })

  it('should be able to delete a meal belonging to the requesting user', async () => {
    const createUserResponse = await supertest(app.server)
      .post('/usuarios')
      .send({
        name: 'wendel',
        phone: '11949633267',
        email: 'wendel@gmail.com',
        password: '1234',
      })
      .expect(201)

    const cookie = await cookieHelper(createUserResponse.header['set-cookie'])

    const mealRequest = await supertest(app.server)
      .post('/refeicao')
      .set('Cookie', cookie)
      .send({
        name: 'macarrão',
        description: 'Massa com molho de tomate',
        diet: false,
      })
      .expect(201)

    const [{ id }] = mealRequest.body

    const mealRequestDelete = await supertest(app.server)
      .delete(`/refeicao/${id}`)
      .set('Cookie', cookie)
      .expect(200)

    expect(mealRequestDelete.status).toBe(200)
  })

  it('should fetch all meal metrics', async () => {
    const createUserResponse = await supertest(app.server)
      .post('/usuarios')
      .send({
        name: 'wendel',
        phone: '11949633267',
        email: 'wendel@gmail.com',
        password: '1234',
      })
      .expect(201)

    const cookie = await cookieHelper(createUserResponse.header['set-cookie'])

    await supertest(app.server)
      .post('/refeicao')
      .set('Cookie', cookie)
      .send({
        name: 'file de peixe',
        description: 'Massa com molho de tomate',
        diet: true,
      })
      .expect(201)

    await supertest(app.server)
      .post('/refeicao')
      .set('Cookie', cookie)
      .send({
        name: 'macarrão',
        description: 'Massa com molho de tomate',
        diet: false,
      })
      .expect(201)

    await supertest(app.server)
      .post('/refeicao')
      .set('Cookie', cookie)
      .send({
        name: 'hamburguer',
        description: 'Massa com molho de tomate',
        diet: false,
      })
      .expect(201)

    await supertest(app.server)
      .post('/refeicao')
      .set('Cookie', cookie)
      .send({
        name: 'file de merluza',
        description: 'Massa com molho de tomate',
        diet: true,
      })
      .expect(201)

    const metricsRequest = await supertest(app.server)
      .get('/refeicao/metricas')
      .set('Cookie', cookie)
      .expect(200)

    expect(metricsRequest.body).toEqual(
      expect.objectContaining({
        sizeTotal: 4,
        sizeDiet: 2,
        sizeNotDiet: 2,
        bestSequence: 1,
      }),
    )
  })
})
