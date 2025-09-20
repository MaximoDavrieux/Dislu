import { Id } from "../shared/utils/types.js";
import {
  CreateLearningProgressDTO,
  LearningProgress,
} from "./models/learning_progress.js";
import { HTTPError } from "../shared/error/http_error.js";
import { StatusCodes } from "http-status-codes";
import LearningProgressRepository from "./learning_progress_repository.js";

class LearningProgressController {
  repository: LearningProgressRepository;

  constructor() {
    this.repository = new LearningProgressRepository();
  }

  public async create(
    create_learning_progress_dto: CreateLearningProgressDTO
  ): Promise<Id> {
    const learning_progress = await this.repository.create(
      create_learning_progress_dto
    );

    if (!learning_progress) {
      throw new HTTPError(
        StatusCodes.CONFLICT,
        "Error while creating new learning_progress"
      );
    }

    return learning_progress;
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
