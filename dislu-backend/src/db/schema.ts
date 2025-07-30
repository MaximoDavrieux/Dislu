import {integer, pgTable, timestamp, varchar} from "drizzle-orm/pg-core";
export const usersTable = pgTable("users", {
    userid: integer().primaryKey().generatedAlwaysAsIdentity(),
    email: varchar({ length: 100 }).notNull(),
    pass: varchar({ length: 100 }).notNull(),
    created_at: timestamp().notNull().defaultNow(),
});