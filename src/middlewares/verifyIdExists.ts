import type { FastifyReply, FastifyRequest } from 'fastify'

export async function verifyIdExists(
  req: FastifyRequest<{ Params: { id: string } }>,
  res: FastifyReply,
) {
  const { id } = req.params
  if (!id) {
    return res.status(404).send({ message: 'ID não encontrado!' })
  }
}
