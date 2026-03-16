import type { FastifyReply, FastifyRequest } from 'fastify'

export async function checkedToUser(req: FastifyRequest, res: FastifyReply) {
  const user = req.cookies.sessionId

  if (!user) {
    return res
      .status(401)
      .send({ message: 'Você não esta autorizado a fazer essa ação!' })
  }
}
