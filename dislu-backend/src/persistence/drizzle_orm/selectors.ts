import { users_table, courses_table, user_x_course_table, courses_user_x_course_view } from "../../persistence/drizzle_orm/schema.js";
import { sql } from "drizzle-orm";
export const user_data_selector = {
  id: users_table.id,
  institution_id: users_table.institution_id,
  name: users_table.name,
  surname: users_table.surname,
  email: users_table.email,
  profile_picture: users_table.profile_picture,
  signup_date: users_table.created_at,
  banned: users_table.banned
};


export const courses_selector = {
  id: courses_table.id,
  name: courses_table.name,
  institution_id: courses_table.institution_id
}

export const userCoursesView_selector = {
  user_id: courses_user_x_course_view.user_id,
  course_id: courses_user_x_course_view.course_id,
  course_name: courses_user_x_course_view.course_name,
  course_description: courses_user_x_course_view.course_description,
  //instituion: courses_table.institution_id,
  banned: courses_user_x_course_view.banned,
  role: courses_user_x_course_view.role,
  registration_data: courses_user_x_course_view.registration_data,
  image_link: courses_user_x_course_view.image_link,
}


export const user_institution_alt_selector = {

  id: sql`${users_table.id}`.as("user_id"),
  name: sql`${users_table.name} ${users_table.surname}`.as("name"),
  email: sql`${users_table.email} `.as("email"),
}
