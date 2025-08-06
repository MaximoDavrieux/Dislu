import { sql, SQL } from "drizzle-orm";
import {
  integer,
  boolean,
  pgEnum,
  pgTable,
  primaryKey,
  timestamp,
  varchar,
} from "drizzle-orm/pg-core";

export const role_enum = pgEnum("role", ["STUDENT", "PROFESSOR"]);

export const users_table = pgTable("users", {
  id: integer().primaryKey().generatedAlwaysAsIdentity(),
  institution_id: integer()
    .references(() => institution_table.id)
    .notNull(),
  is_admin: boolean().default(false),
  name: varchar({ length: 100 }).notNull(),
  surname: varchar({ length: 100 }).notNull(),
  email: varchar({ length: 100 }).notNull(),
  password: varchar({ length: 100 }).notNull(),
  created_at: timestamp().notNull().defaultNow(),
  modified_at: timestamp().notNull().defaultNow(),
});

export const user_x_course_table = pgTable("user_x_course", {
  id: integer().primaryKey().generatedAlwaysAsIdentity(),
  user_id: integer("user_id").references(() => users_table.id),
  course_id: integer("course_id").references(() => courses_table.id),
  role: role_enum(),
  created_at: timestamp().notNull().defaultNow(),
  modified_at: timestamp().notNull().defaultNow(),
});

export const courses_table = pgTable("courses", {
  id: integer().primaryKey().generatedAlwaysAsIdentity(),
  name: varchar({ length: 100 }).notNull(),
  institution_id: integer()
    .references(() => institution_table.id)
    .notNull(),
  is_self_enrollment_allowed: boolean().notNull().default(false),
  matriculation_key: varchar({ length: 10 }),
  created_at: timestamp().notNull().defaultNow(),
  modified_at: timestamp().notNull().defaultNow(),
});

export const institution_table = pgTable("institution", {
  id: integer().primaryKey().generatedAlwaysAsIdentity(),
  name: varchar({ length: 100 }).notNull(),
  created_at: timestamp().notNull().defaultNow(),
  modified_at: timestamp().notNull().defaultNow(),
});
