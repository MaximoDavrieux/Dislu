import {integer, pgEnum, pgTable, primaryKey, timestamp, varchar} from "drizzle-orm/pg-core";

export const role_enum = pgEnum('role', ['student', 'professor', 'organizer']);

export const users_table = pgTable("users", {
    user_id: integer().primaryKey().generatedAlwaysAsIdentity(),
    email: varchar({ length: 100 }).notNull(),
    pass: varchar({ length: 100 }).notNull(),
    created_at: timestamp().notNull().defaultNow(),
    role: role_enum(),
});

export const user_x_course_table = pgTable("user_x_course", {
    user_id: integer("user_id").references(() => users_table.user_id),
    course_id: integer("course_id").references(() => courses_table.course_id),
    role: role_enum(),
    creation_at: timestamp().notNull().defaultNow(),
}, (table) => [
    primaryKey({ columns: [table.user_id, table.course_id] }),
]);

export const courses_table = pgTable("courses", {
    course_id: integer().primaryKey().generatedAlwaysAsIdentity(),
    description: varchar({ length: 100 }).notNull(),
    institution_id: integer().references(() => institutions_table.institution_id),
    creation_at: timestamp().notNull().defaultNow(),
    matriculation_key: varchar({ length: 10 }).notNull(),
});

export const institutions_table = pgTable("institution", {
    institution_id: integer().primaryKey().generatedAlwaysAsIdentity(),
    name: varchar({ length: 100 }).notNull(),
    creation_at: timestamp().notNull().defaultNow(),
});


