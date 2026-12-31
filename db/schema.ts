import { integer, sqliteTable, text, index } from 'drizzle-orm/sqlite-core';

export const rooms = sqliteTable(
  'rooms',
  {
    code: text('code').primaryKey(),
    state: text('state').notNull(),
    version: integer('version').notNull(),
    expires: integer('expires').notNull(),
  },
  (t) => [index('room_expiry').on(t.expires)],
);

// A release key for each UTC opening date. No notes or player identities live in this table.
export const capsuleDays = sqliteTable('capsule_days', {
  day: text('day').primaryKey(),
  secret: text('secret').notNull(),
});

// Only a capability token and choices from the public list. No names or free text.
export const sharedLists = sqliteTable(
  'shared_lists',
  {
    id: text('id').primaryKey(),
    choices: text('choices').notNull(),
    version: integer('version').notNull(),
    expires: integer('expires').notNull(),
  },
  (t) => [index('shared_list_expiry').on(t.expires)],
);
