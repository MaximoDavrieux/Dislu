import { eq } from "drizzle-orm";
import { exam_question_table } from "../../persistence/drizzle_orm/schema.js";
import Repository from "../shared/repository.js";
import { Id } from "../shared/utils/types.js";
import { ExamQuestion } from "./models/exam_question.js";

class ExamQuestionRepository extends Repository<typeof exam_question_table> {
  table = exam_question_table; //Acá lo obligo a poner el table asignandolo como un atributo abstracto en Repository
  //Esto ya toma el CRUD del repository
  async list_by_exam_id(exam_id: Id): Promise<Array<ExamQuestion> | undefined> {
    const t = (await this.db
      .select()
      .from(this.table)
      .where(eq(this.table.exam_id, exam_id))) as Array<ExamQuestion>;

    return t;
  }
}

export default ExamQuestionRepository;
