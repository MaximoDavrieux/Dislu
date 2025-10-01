import { eq, and } from "drizzle-orm";
import { exam_question_table } from "../../persistence/drizzle_orm/schema.js";
import Repository from "../shared/repository.js";
import { Id } from "../shared/utils/types.js";
import {
  CreateExamQuestionDTO,
  ExamQuestion,
  ExamQuestionPrompt,
} from "./models/exam_question.js";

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

  async list_questions_by_exam_id(
    exam_id: Id
  ): Promise<Array<ExamQuestionPrompt> | undefined> {
    const t = (await this.db
      .select({
        number: this.table.number,
        question: this.table.question,
        question_type: this.table.question_type,
        options: this.table.options,
        correct_answer: this.table.correct_answer,
      })
      .from(this.table)
      .where(eq(this.table.exam_id, exam_id))) as Array<ExamQuestionPrompt>;

    return t;
  }

  async read_by_exam_id_and_number(
    exam_id: Id,
    number: number
  ): Promise<ExamQuestion | undefined> {
    const [t] = (await this.db
      .select()
      .from(this.table)
      .where(
        and(eq(this.table.exam_id, exam_id), eq(this.table.number, number))
      )) as Array<ExamQuestion>;

    return t;
  }
}

export default ExamQuestionRepository;
