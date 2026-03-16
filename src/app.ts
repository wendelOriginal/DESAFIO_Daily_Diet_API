import { fastify } from 'fastify'
import { UsersRoutes } from './routes/users.js'
import Cookie from '@fastify/cookie'
import { mealsRoute } from './routes/meals.js'
export const app = fastify()

app.register(Cookie)
app.register(mealsRoute, {
  prefix: 'refeicao',
})
app.register(UsersRoutes, {
  prefix: '/usuarios',
})
