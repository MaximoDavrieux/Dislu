import CoursesRepository from "./courses_repository.js";
import Course from "./models/course.js";

class CourseController {
  public async create(organization_id: string) {
    // Acá la idea es poner lógica de negocio y ver a que servicio de la capa de repository tenemos que llamar
    const course = new Course("a", "a", "a");
    const repository = new CoursesRepository();
    const res = await repository.create(course);
    return res;
  }
}

export default CourseController;
