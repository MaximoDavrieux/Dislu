import { Id } from "../shared/utils/types.js";
import { CreateExamDTO, Exam } from "./models/exam.js";
import { HTTPError } from "../shared/error/http_error.js";
import { StatusCodes } from "http-status-codes";
import ExamRepository from "./exam_repository.js";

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
}

export default ExamController;
