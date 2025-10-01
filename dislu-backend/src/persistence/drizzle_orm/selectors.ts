import { users_table, courses_table, user_x_course_table, courses_user_x_course_view } from "../../persistence/drizzle_orm/schema.js";
export const user_data_selector = {
  id: users_table.id,
  institution_id: users_table.institution_id,
  name: users_table.name,
  surname: users_table.surname,
  email: users_table.email,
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
  //instituion: courses_table.institution_id, 
  banned: courses_user_x_course_view.banned,
  role: courses_user_x_course_view.role,
  registration_data: courses_user_x_course_view.registration_data
}
