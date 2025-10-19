import { Id } from "../shared/utils/types.js";
import { CreateExamQuestionDTO, ExamQuestion } from "./models/exam_question.js";
import { HTTPError } from "../shared/error/http_error.js";
import { StatusCodes } from "http-status-codes";
import ExamQuestionRepository from "./exam_question_repository.js";
import { GeneratedEvaluation, StudentAnswer } from "../subject/models/generate_evaluation.js";

class ExamQuestionController {
  repository: ExamQuestionRepository;

  constructor() {
    this.repository = new ExamQuestionRepository();
  }

  public async create(
    create_exam_question_dto: CreateExamQuestionDTO
  ): Promise<Id> {
    const exam_question = await this.repository.create(
      create_exam_question_dto
    );

    if (!exam_question) {
      throw new HTTPError(
        StatusCodes.CONFLICT,
        "Error while creating new exam_question"
      );
    }

    return exam_question;
  }

  public async read_by_id(id: Id): Promise<ExamQuestion> {
    const exam_question = await this.repository.read_by_id(id);
    if (!exam_question) {
      throw new HTTPError(StatusCodes.NOT_FOUND, "Invalid exam id");
    }

    return exam_question;
  }

  public async list_by_exam_id(exam_id: Id): Promise<Array<ExamQuestion>> {
    const exam_questions = await this.repository.list_by_exam_id(exam_id);
    if (!exam_questions) {
      throw new HTTPError(StatusCodes.NOT_FOUND, "Not found exam questions");
    }
    return exam_questions;
  }

  public async list_questions_by_exam_id(exam_id: Id) {
    const exam_questions = await this.repository.list_questions_by_exam_id(
      exam_id
    );
    if (!exam_questions) {
      throw new HTTPError(StatusCodes.NOT_FOUND, "Not found exam questions");
    }
    return exam_questions;
  }

  public async update_by_generated_evaluation(
    exam_id: Id,
    generated_evaluation: GeneratedEvaluation,
    //student_anwer: number | string
  ) {
    const exam_question = await this.read_by_exam_id_and_number(
      exam_id,
      generated_evaluation.number
    );
    console.log("Justificaciones pregunta: " + generated_evaluation.number + " " + generated_evaluation.justification)
    exam_question.devolution = generated_evaluation.justification;
    exam_question.score = generated_evaluation.score;
    //exam_question.student_answer = student_anwer.toString();
    return await this.repository.update(exam_question);
  }

  public async read_by_exam_id_and_number(
    exam_id: Id,
    number: number
  ): Promise<ExamQuestion> {
    const exam_question = await this.repository.read_by_exam_id_and_number(
      exam_id,
      number
    );
    if (!exam_question) {
      throw new HTTPError(StatusCodes.NOT_FOUND, "Exam question not found");
    }

    return exam_question;
  }

  public async update_answer(
    exam_id: Id,
    number: number,
    student_answer: string
  ): Promise<ExamQuestion | undefined> {
    const exam_question = await this.read_by_exam_id_and_number(
      exam_id,
      number
    );
    exam_question.student_answer = student_answer;
    return await this.repository.update(exam_question);
  }
}

export default ExamQuestionController;
