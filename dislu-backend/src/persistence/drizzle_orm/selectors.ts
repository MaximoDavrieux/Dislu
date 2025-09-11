import { users_table, courses_table, } from "../../persistence/drizzle_orm/schema.js";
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
