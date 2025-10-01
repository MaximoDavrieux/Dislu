import { courses_table } from "../../persistence/drizzle_orm/schema.js";
import Repository from "../shared/repository.js";
import { home_courses_view, courses_user_x_course_view } from "../../persistence/drizzle_orm/views.js";

class CourseRepository extends Repository<typeof courses_table> {
  table = courses_table; //Acá lo obligo a poner el table asignandolo como un atributo abstracto en Repository
  views = { home: home_courses_view, user_x_course: courses_user_x_course_view }
  //Esto ya toma el CRUD del repository
  //Repositry recibe como parametro Course (parametro de tipo)


  //  SELECT * FROM COURSES JOIN USER_X_COURSES ON ID = ID WHERE ID_USER = ID USER
}



export default CourseRepository;
