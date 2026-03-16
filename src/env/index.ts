import { config } from 'dotenv'
import { z } from 'zod'
if (process.env.NODE_ENV === 'test') {
  config({ path: '.env.test' })
} else {
  config()
}

const schemaEnv = z.object({
  NODE_END: z.enum(['development', 'test', 'production']),
  PORT: z.coerce.number().default(3333),
  URL_DB: z.string(),
})

const _env = schemaEnv.safeParse(process.env)
if (_env.error) {
  console.error(_env.error.message)
  throw new Error('Preencha as variaveis de ambiente corretamente!')
}
export const env = _env.data
