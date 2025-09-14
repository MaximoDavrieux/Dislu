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
  course_controller: CourseController;

  constructor() {
    this.repository = new RoadmapRepository();
    this.object_storage = new ObjectStorage();
    this.subject_controller = new SubjectController();
    this.rag_client = new RagClient();
    this.course_controller = new CourseController();
  }
  public async create(create_roadmap_dto: CreateRoadmapDTO): Promise<Id> {
    await this.course_controller.read_by_id(create_roadmap_dto.course_id);

    const existing_roadmap_list = await this.repository.list_by_course(
      create_roadmap_dto.course_id
    );

    const max_roadmap_per_course = 5;
    if (existing_roadmap_list.length >= max_roadmap_per_course) {
      throw new HTTPError(
        StatusCodes.FORBIDDEN,
        "Max roadmaps amount reached."
      );
    }

    const new_roadmap_id = await this.repository.create(create_roadmap_dto);
    if (!new_roadmap_id) {
      throw new HTTPError(
        StatusCodes.CONFLICT,
        "Could not create roadmap succesfully"
      );
    }

    return new_roadmap_id;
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
    roadmap_id: Id,
    file: any
  ): Promise<UploadStudyMaterialResponse> {
    // IF STUDY_MATERIAL IS VALID, We can validate it using a prompt idk

    const roadmap = await this.read_by_id(roadmap_id);
    await this.course_controller.read_by_id(roadmap.course_id);

    const path = roadmap.course_id + "/" + roadmap;
    const upload_file_response = await this.object_storage.upload_file(
      path,
      file.originalname,
      file.buffer
    );

    const response: UploadStudyMaterialResponse = {
      course_id: roadmap.course_id,
      roadmap_id: roadmap_id,
      study_material_name: upload_file_response.file_name,
    };
    return response;
  }

  public async generate_roadmap(roadmap_id: Id): Promise<Id> {
    const roadmap = await this.read_by_id(roadmap_id);
    await this.course_controller.read_by_id(roadmap.course_id);

    await this.rag_client.create_corpus({
      bucket_name: roadmap.course_id,
      corpus_name: roadmap.id,
    });

    await this.subject_controller.generate_subjects(
      roadmap.course_id,
      roadmap.name,
      roadmap.id,
      roadmap.professor_prompt
    );
    return roadmap_id;
  }
}

export default RoadmapController;
