import { z } from 'zod'
import type { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify'
import { db as knex } from './../database.js'
import { verifyIdExists } from '../middlewares/verifyIdExists.js'
import { checkedToUser } from '../middlewares/checkedToUser.js'
import { randomUUID } from 'node:crypto'

interface Body {
  name?: string
  description?: string
  datetime?: string
  diet?: boolean
}

export async function mealsRoute(app: FastifyInstance) {
  app.post(
    '/',
    { preHandler: checkedToUser },
    async (req: FastifyRequest, res: FastifyReply) => {
      const user = req.cookies.sessionId
      const response = z.object({
        name: z.string(),
        description: z.string(),
        diet: z.boolean(),
      })

      const { name, description, diet } = response.parse(req.body)

      try {
        const meal = await knex('meals')
          .insert({
            id: randomUUID(),
            sessionId: user,
            name,
            description,
            diet,
          })
          .returning('id')
        return res.status(201).send(meal)
      } catch (error) {
        console.error(error)
        return res
          .status(500)
          .send({ message: 'Erro inésperado entre em contato com o suport' })
      }
    },
  )

  app.patch(
    '/:id',
    { preHandler: [verifyIdExists, checkedToUser] },
    async (
      req: FastifyRequest<{ Params: { id: string }; Body: { body: Body } }>,
      res: FastifyReply,
    ) => {
      const { id } = req.params
      const requestSchema = z
        .object({
          name: z.string(),
          description: z.string(),
          datetime: z.string(),
          diet: z.boolean(),
        })
        .partial()
      const cookie = req.cookies.sessionId

      const data = requestSchema.parse(req.body)

      try {
        const mealsResponse = await knex('meals')
          .where({ id, sessionId: cookie })
          .update(data)
          .returning('*')
        return res.status(200).send(mealsResponse)
      } catch (error) {
        console.error(error)
        return res
          .status(500)
          .send({ message: 'Erro inésperado entre em contato com o suporte!' })
      }
    },
  )
  app.get(
    '/',
    { preHandler: checkedToUser },
    async (req: FastifyRequest, res: FastifyReply) => {
      const user = req.cookies.sessionId
      try {
        const meals = await knex('meals')
          .select('*')
          .where('sessionId', user)
          .returning('*')
        return res.status(200).send({ meals })
      } catch (error) {
        console.error(error)
        return res
          .status(500)
          .send({ message: 'Erro inésperado entre em contato com o suport' })
      }
    },
  )

  app.get(
    '/:id',
    { preHandler: [checkedToUser, verifyIdExists] },
    async (
      req: FastifyRequest<{ Params: { id: string } }>,
      res: FastifyReply,
    ) => {
      const cookie = req.cookies.sessionId
      const { id } = req.params
      try {
        const mealRequest = await knex('meals')
          .select('*')
          .where({ id, sessionId: cookie })
          .first()
        return res.status(200).send(mealRequest)
      } catch (error) {
        console.error('Erro: ', error)
        return res
          .status(500)
          .send({ message: 'Erro inésperado entre em contado com suporte!' })
      }
    },
  )

  app.delete(
    '/:id',
    {
      preHandler: [checkedToUser, verifyIdExists],
    },
    async (
      req: FastifyRequest<{ Params: { id: string } }>,
      res: FastifyReply,
    ) => {
      const { id } = req.params
      const cookie = req.cookies.sessionId
      try {
        await knex('meals').where({ id, sessionId: cookie }).del()
        return res.status(200).send({})
      } catch (error) {
        console.error('Erro: ', error)
        return res
          .status(500)
          .send({ message: 'Error inésperado entre em contato com o suporte!' })
      }
    },
  )

  app.get(
    '/metricas',
    { preHandler: checkedToUser },
    async (req: FastifyRequest, res: FastifyReply) => {
      const cookie = req.cookies.sessionId
      const mealsResponse = await knex('meals')
        .select('*')
        .where('sessionId', cookie)
        .orderBy('datetime', 'asc')
      const sizeMeals = mealsResponse.length
      const sizeDietTotal = mealsResponse.filter((value) => {
        return value.diet === 1
      }).length
      const sizeNotDietTotal = mealsResponse.filter(
        (value) => value.diet === 0,
      ).length
      let currentSequece = 0
      let bestSequence = 0
      for (const meal of mealsResponse) {
        if (meal.diet === 1) {
          currentSequece += 1
        } else {
          currentSequece = 0
        }
        if (currentSequece > bestSequence) {
          bestSequence = currentSequece
        }
      }
      return res.status(200).send({
        sizeDiet: sizeDietTotal,
        sizeNotDiet: sizeNotDietTotal,
        bestSequence,
        sizeTotal: sizeMeals,
      })
    },
  )
}
