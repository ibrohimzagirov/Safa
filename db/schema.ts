import { sqliteTable, text, integer, primaryKey } from 'drizzle-orm/sqlite-core';
export const workspaces = sqliteTable('workspaces', {
 owner: text('owner').notNull(), mode: text('mode').notNull(), revision: integer('revision').notNull().default(0), payload: text('payload').notNull(), updated: text('updated').notNull()
}, table => [primaryKey({columns:[table.owner,table.mode]})]);
