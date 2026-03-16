import type { Knex } from "knex";


export async function up(knex: Knex): Promise<void> {
  return knex.schema.createTable('users', (table) => {
    table.uuid('id').primary().notNullable()
    table.string('name').notNullable()
    table.string('phone').unique()
    table.string('email').notNullable().unique()
    table.string('password').notNullable()
    table.dateTime('created_at').defaultTo(knex.fn.now())
  })
}

export async function down(knex: Knex): Promise<void> {
  return knex.schema.dropTable('users')
}
