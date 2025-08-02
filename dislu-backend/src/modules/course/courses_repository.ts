import { courses_table } from "../../persistence/schema";
import Repository from "../shared/repository";
import Course from "./models/course";

class CoursesRepository extends Repository<Course> {
  table = courses_table; //Acá lo obligo a poner el table asignandolo como un atributo abstracto en Repository
  //Esto ya toma el CRUD del repository
  //Repositry recibe como parametro Course (parametro de tipo)
}

export default CoursesRepository;
