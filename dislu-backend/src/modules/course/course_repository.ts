import { courses_table, student_profesor_view } from "../../persistence/drizzle_orm/schema.js";
import Repository from "../shared/repository.js";
import { and, eq } from "drizzle-orm";
import { CourseUser } from "./models/course.js";
import { Id } from "../shared/utils/types.js";
//import { home_courses_view, courses_user_x_course_view } from "../../persistence/drizzle_orm/views.js";

class CourseRepository extends Repository<typeof courses_table> {
  table = courses_table; //Acá lo obligo a poner el table asignandolo como un atributo abstracto en Repository
  //NOTE: No se porque hice dos views parecidas  
  views = {
    //home: home_courses_view,
    //user_x_course: courses_user_x_course_view,
    "students_professors": student_profesor_view
  }

  public async getCourseUsers(course_id: string): Promise<CourseUser[] | undefined> {
    try {
      const users = (await this.db
        .select()
        .from(this.views.students_professors)
        .where(
          and(
            eq(this.views.students_professors.course_id, course_id),
            eq(this.views.students_professors.banned, false)
          )

        )
      )

      return users;

    }
    catch (error: unknown) {
      console.error("Failed to get users from course" + course_id);
      return undefined;
    }

  }
}
//Esto ya toma el CRUD del repository
//Repositry recibe como parametro Course (parametro de tipo)


//  SELECT * FROM COURSES JOIN USER_X_COURSES ON ID = ID WHERE ID_USER = ID USER




export default CourseRepository;
