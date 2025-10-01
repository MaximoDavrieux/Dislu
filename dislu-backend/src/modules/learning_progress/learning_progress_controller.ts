import { Id } from "../shared/utils/types.js";
import {
  CreateLearningProgressDTO,
  LearningProgress,
} from "./models/learning_progress.js";
import { HTTPError } from "../shared/error/http_error.js";
import { StatusCodes } from "http-status-codes";
import LearningProgressRepository from "./learning_progress_repository.js";
import StudentXSubjectController from "../student_x_subject/student_x_subject__controller.js";
import ExamController from "../exam/exam_controller.js";

class LearningProgressController {
  repository: LearningProgressRepository;

  constructor() {
    this.repository = new LearningProgressRepository();
  }

  public async create(
    exam_id: Id,
    create_learning_progress_dto: CreateLearningProgressDTO
  ): Promise<Id> {
    const learning_progress_id = await this.repository.create(
      create_learning_progress_dto
    );

    if (!learning_progress_id) {
      throw new HTTPError(
        StatusCodes.CONFLICT,
        "Error while creating new learning_progress"
      );
    }

    const student_x_subject_controller = new StudentXSubjectController();
    const student_x_subject = await student_x_subject_controller.read_by_id(
      create_learning_progress_dto.student_x_subject_id
    );
    student_x_subject.actual_learning_progress = learning_progress_id;
    await student_x_subject_controller.repository.update(student_x_subject);

    const exam_controller = new ExamController();
    const exam = await exam_controller.read_by_id(exam_id);
    exam.result_learning_progress = learning_progress_id;
    await exam_controller.repository.update(exam);

    return learning_progress_id;
  }

  public async read_by_id(id: Id): Promise<LearningProgress> {
    const learning_progress = await this.repository.read_by_id(id);
    if (!learning_progress) {
      throw new HTTPError(
        StatusCodes.NOT_FOUND,
        "Invalid learning_progress id"
      );
    }

    return learning_progress;
  }
}

export default LearningProgressController;
