import { StatusCodes, ReasonPhrases } from "http-status-codes";
import { HTTPError } from "../shared/error/http_error.js";
import { Id } from "../shared/utils/types.js";

import StudyMaterialRepository from "./study_material_repository.js";
import { CreateStudyMaterialDTO } from "./models/study_material.js";
import RoadmapController from "../roadmap/roadmap_controller.js";

class StudyMaterialController {
  repository: StudyMaterialRepository;

  constructor() {
    this.repository = new StudyMaterialRepository();
  }

  public async create(
    create_study_material_dto: CreateStudyMaterialDTO
  ): Promise<Id> {
    await new RoadmapController().read_by_id(
      create_study_material_dto.roadmap_id
    );

    const study_material_id = await this.repository.create(
      create_study_material_dto
    );

    if (!study_material_id) {
      throw new HTTPError(StatusCodes.CONFLICT, ReasonPhrases.CONFLICT);
    }

    return study_material_id;
  }
}

export default StudyMaterialController;
