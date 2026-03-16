import instanceKnex, { type Knex } from 'knex'
import { env } from './../src/env/index.js'
export const knex: Knex.Config = {
  client: 'sqlite3',
  connection: {
    filename: env.URL_DB,
  },
  useNullAsDefault: true,
  migrations: {
    extension: 'ts',
    directory: './db/migrations',
  },
}
export const db = instanceKnex(knex)
