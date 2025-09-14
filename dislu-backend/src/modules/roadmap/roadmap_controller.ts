import { StatusCodes, ReasonPhrases } from "http-status-codes";
import { HTTPError } from "../shared/error/http_error.js";
import { Id } from "../shared/utils/types.js";
import CourseController from "../course/course_controller.js";
import RoadmapRepository from "./roadmap_repository.js";
import { CreateRoadmapDTO, Roadmap } from "./models/roadmap.js";
import ObjectStorage from "../../persistence/object_storage/object_storage.js";
import { UploadStudyMaterialResponse } from "./models/upload_study_material.js";
import SubjectController from "../subject/subject_controller.js";
import RagClient from "../../generative/rag.js";

class RoadmapController {
  repository: RoadmapRepository;
  object_storage: ObjectStorage;
  subject_controller: SubjectController;
  rag_client: RagClient;

  constructor() {
    this.repository = new RoadmapRepository();
    this.object_storage = new ObjectStorage();
    this.subject_controller = new SubjectController();
    this.rag_client = new RagClient();
  }
  public async create(create_roadmap_dto: CreateRoadmapDTO): Promise<Id> {
    const course_controller = new CourseController();
    await course_controller.read_by_id(create_roadmap_dto.course_id);

    const existing_roadmap = await this.repository.read_by_study_material(
      create_roadmap_dto.course_id,
      create_roadmap_dto.study_material_name
    );

    if (existing_roadmap) {
      console.log("deleting roadmap");
      await this.delete_existing_roadmap(existing_roadmap);
    }

    const new_roadmap_id = await this.repository.create(create_roadmap_dto);
    if (!new_roadmap_id) {
      throw new HTTPError(
        StatusCodes.CONFLICT,
        "Could not create roadmap succesfully"
      );
    }

    await this.rag_client.create_corpus({
      bucket_name: create_roadmap_dto.course_id,
      file_name: create_roadmap_dto.study_material_name,
    });

    await this.subject_controller.generate_subjects(
      create_roadmap_dto.course_id,
      create_roadmap_dto.study_material_name,
      new_roadmap_id,
      create_roadmap_dto.professor_prompt
    );

    return "new_roadmap_id";
  }

  public async read_by_id(id: Id): Promise<Roadmap> {
    const roadmap = await this.repository.read_by_id(id);
    if (!roadmap) {
      throw new HTTPError(StatusCodes.NOT_FOUND, "Invalid roadmap id");
    }

    return roadmap;
  }

  public async delete_existing_roadmap(
    existing_roadmap: Roadmap
  ): Promise<boolean> {
    return true;
  }

  public async upload_study_material(
    course_id: Id,
    file: any
  ): Promise<UploadStudyMaterialResponse> {
    // IF STUDY_MATERIAL IS VALID, We can validate it using a prompt idk
    const upload_file_response = await this.object_storage.upload_file(
      course_id,
      file.originalname,
      file.buffer
    );

    const response: UploadStudyMaterialResponse = {
      study_material_name: upload_file_response.file_name,
      course_id: upload_file_response.path,
    };
    return response;
  }
}

export default RoadmapController;
