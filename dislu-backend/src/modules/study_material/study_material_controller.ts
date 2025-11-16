import { StatusCodes, ReasonPhrases } from "http-status-codes";
import { HTTPError } from "../shared/error/http_error.js";
import { Id } from "../shared/utils/types.js";

import StudyMaterialRepository from "./study_material_repository.js";
import {
  CreateStudyMaterialDTO,
  StudyMaterial,
} from "./models/study_material.js";
import RoadmapController from "../roadmap/roadmap_controller.js";
import ObjectStorage from "../../persistence/object_storage/object_storage.js";

class StudyMaterialController {
    repository: StudyMaterialRepository;
    roadmap_controller: RoadmapController;
    object_storage: ObjectStorage;

    constructor() {
        this.repository = new StudyMaterialRepository();
        this.roadmap_controller = new RoadmapController();
        this.object_storage = new ObjectStorage();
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

  public async read_by_id(id: Id): Promise<StudyMaterial | undefined> {
    const sm = await this.repository.read_by_id(id);
    if (!sm) {
      throw new HTTPError(StatusCodes.NOT_FOUND, ReasonPhrases.NOT_FOUND);
    }
    return sm;
  }

  public async getRoadmapMaterial(roadmap_id: Id): Promise<StudyMaterial[]> {
    await this.roadmap_controller.read_by_id(roadmap_id);

    console.log("Roadmap id \n" + roadmap_id);
    const study_materials = await this.repository.list_by_roadmap(roadmap_id);
    return study_materials;
  }

    /**
     * Elimina un StudyMaterial por su ID.
     * Lanza HTTPError si el material no existe o si el roadmap ya fue generado.
     */
    public async delete(id: Id): Promise<void> {
        // 1️⃣ Obtener el material de estudio
        const sm = await this.repository.read_by_id(id);
        if (!sm) {
            throw new HTTPError(StatusCodes.NOT_FOUND, "Study material not found");
        }

        // 2️⃣ Obtener el roadmap asociado
        const roadmap = await this.roadmap_controller.read_by_id(sm.roadmap_id);
        if (!roadmap) {
            throw new HTTPError(StatusCodes.NOT_FOUND, "Associated roadmap not found");
        }

        // 3️⃣ Construir la ruta en ObjectStorage y eliminar el archivo
        const objectStorage = new ObjectStorage();
        const path = `${roadmap.course_id}/${sm.roadmap_id}`;
        await objectStorage.delete_file(path, sm.name);

        // 4️⃣ Eliminar el registro en la base de datos
        await this.repository.delete(id);

    }

}

export default StudyMaterialController;
