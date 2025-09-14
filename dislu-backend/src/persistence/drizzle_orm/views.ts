import { pgView } from "drizzle-orm/pg-core";
import { courses_table, institution_table, user_x_course_table } from "../drizzle_orm/schema.js"
import { eq } from "drizzle-orm";

//NOTE: Esto es para dejar en el buscador mas adelante
export const home_courses_view = pgView("home_courses_view")
  .as((qb) => qb.select().
    from(courses_table).fullJoin(institution_table, eq(courses_table.institution_id, institution_table.id)))


export const courses_user_x_course_view = pgView("courses_user_x_course_view")
  .as((qb) => qb.select().
    from(courses_table).fullJoin(user_x_course_table, eq(courses_table.id, user_x_course_table.id)));

