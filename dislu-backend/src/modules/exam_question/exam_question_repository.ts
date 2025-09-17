import { exam_question_table } from "../../persistence/drizzle_orm/schema.js";
import Repository from "../shared/repository.js";

class ExamQuestionRepository extends Repository<typeof exam_question_table> {
  table = exam_question_table; //Acá lo obligo a poner el table asignandolo como un atributo abstracto en Repository
  //Esto ya toma el CRUD del repository
  //Repositry recibe como parametro Course (parametro de tipo)
}

export default ExamQuestionRepository;
