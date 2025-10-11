import { pgView } from "drizzle-orm/pg-core";
import { courses_table, institution_courses, courses_user_x_course_view as co, institution_table, user_x_course_table } from "../drizzle_orm/schema.js"
import { eq } from "drizzle-orm";

//FIX: Por algun motivo si saco esto me crashea si esta referenciando en algun lugar que no se 
//export const home_courses_view = institution_courses;
//export const courses_user_x_course_view = co;
