import type { FastifyRequest, FastifyReply, FastifyInstance } from 'fastify'
import { db as knex } from '../database.js'
import { randomUUID } from 'node:crypto'
import { z } from 'zod'
export function UsersRoutes(app: FastifyInstance) {
  app.post('/', async (request: FastifyRequest, reply: FastifyReply) => {
    const data = z.object({
      name: z.string(),
      phone: z.string().nullish(),
      email: z.string().email(),
      password: z.string().min(3),
    })

    const validateData = data.parse(request.body)
    const id = randomUUID()
    try {
      await knex('users').insert({
        id,
        ...validateData,
      })

      return reply
        .cookie('sessionId', id, {
          maxAge: 60 * 60 * 24 * 7,
        })
        .status(201)
        .send({})
    } catch (error) {
      console.error(error)
      return reply
        .status(500)
        .send({ message: 'Erro no servidor tente novamento mais tarde!' })
    }
  })
}
