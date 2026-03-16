import type { Knex } from 'knex'

export async function up(knex: Knex): Promise<void> {
  return knex.schema.createTable('meals', async (table) => {
    table.uuid('id').primary()
    table.uuid('sessionId').index()
    table.string('name').notNullable()
    table.text('description').notNullable()
    table.timestamp('datetime').defaultTo(knex.fn.now())
    table.boolean('diet').notNullable()
  })
}

export async function down(knex: Knex): Promise<void> {
  return knex.schema.dropTable('meals')
}
