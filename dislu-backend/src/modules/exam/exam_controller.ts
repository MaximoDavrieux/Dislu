import { Id } from "../shared/utils/types.js";
import { CreateExamDTO, Exam, UpdateExamDTO } from "./models/exam.js";
import { HTTPError } from "../shared/error/http_error.js";
import { StatusCodes } from "http-status-codes";
import ExamRepository from "./exam_repository.js";
import { eq } from "drizzle-orm";
import ExamQuestionController from "../exam_question/exam_question_controller.js";
import { ExamQuestion } from "../exam_question/models/exam_question.js";

class ExamController {
  repository: ExamRepository;

  constructor() {
    this.repository = new ExamRepository();
  }

  public async create(create_exam_dto: CreateExamDTO): Promise<Id> {
    const exam = await this.repository.create(create_exam_dto);

    if (!exam) {
      throw new HTTPError(
        StatusCodes.CONFLICT,
        "Error while creating new exam"
      );
    }

    return exam;
  }

  public async read_by_id(id: Id): Promise<Exam> {
    const exam = await this.repository.read_by_id(id);
    if (!exam) {
      throw new HTTPError(StatusCodes.NOT_FOUND, "Invalid exam id");
    }

    return exam;
  }

  public async read_student_subject_exams(
    student_x_subject_id: Id
  ): Promise<Array<Exam> | undefined> {
    const exams = await this.repository.read_all(
      undefined,
      eq(this.repository.table.student_x_subject_id, student_x_subject_id)
    );

    return exams;
  }

  public async get_exam_questions(exam_id: Id): Promise<Array<ExamQuestion>> {
    const questions_controller = new ExamQuestionController();
    const questions = await questions_controller.list_by_exam_id(exam_id);
    return questions;
  }

  public async update(
    id: Id,
    update_exam_dto: UpdateExamDTO
  ): Promise<Exam | undefined> {
    const exam = await this.read_by_id(id);
    return await this.repository.update({ ...exam, ...update_exam_dto });
  }
}

export default ExamController;
