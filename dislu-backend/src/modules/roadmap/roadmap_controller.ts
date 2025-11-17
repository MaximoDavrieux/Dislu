import { StatusCodes, ReasonPhrases } from "http-status-codes";
import { HTTPError } from "../shared/error/http_error.js";
import { ContentType, Id, PublicFile } from "../shared/utils/types.js";
import CourseController from "../course/course_controller.js";
import RoadmapRepository from "./roadmap_repository.js";
import {
  CreateRoadmapDTO,
  Roadmap,
  UpdateRoadmapDTO,
} from "./models/roadmap.js";
import ObjectStorage from "../../persistence/object_storage/object_storage.js";
import { UploadStudyMaterialResponse } from "./models/upload_study_material.js";
import SubjectController from "../subject/subject_controller.js";
import RagClient from "../../generative/rag.js";
import { bytesToMb } from "./utils.js";
import StudyMaterialController from "../study_material/study_material_controller.js";
import {
  CreateStudyMaterialDTO,
  StudyMaterial,
} from "../study_material/models/study_material.js";
import { ImportCorpusRequest } from "../../generative/models/rag_request.js";
import { eq } from "drizzle-orm";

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

  public async update(
    update_model_dto: UpdateRoadmapDTO
  ): Promise<Roadmap | undefined> {
    const roadmap = await this.read_by_id(update_model_dto.id!);

    roadmap.name = update_model_dto.name ?? roadmap.name;
    roadmap.description = update_model_dto.description ?? roadmap.description;
    roadmap.external_reference =
      update_model_dto.external_reference ?? roadmap.external_reference;

    const new_model = await this.repository.update(roadmap);

    return new_model;
  }

  public async get_external(id: Id): Promise<Roadmap> {
    const course = await this.repository.read_by_one(
      eq(this.repository.table.external_reference, id)
    );
    if (!course) {
      throw new HTTPError(StatusCodes.NOT_FOUND, "The roadmap wasnt found");
    }

    return course;
  }

  public async getCourseRoadmaps(course_id: Id): Promise<Roadmap[]> {
    await this.course_controller.read_by_id(course_id);
    const course_roadmaps = await this.repository.list_by_course(course_id);
    //NOTE: Si lo meto en el constructor crashea ????
    const study_material_controller = new StudyMaterialController();
    const roadmap_x_material = await Promise.all(
      course_roadmaps.map(async (roadmap) => ({
        ...roadmap,
        materials: await study_material_controller.getRoadmapMaterial(
          roadmap.id
        ),
        subjects: await this.subject_controller.get_subjects_in_roadmap(
          roadmap.id
        ),
      }))
    );
    console.log(roadmap_x_material);
    return roadmap_x_material;
  }

  public async create(
    create_roadmap_dto: CreateRoadmapDTO,
    connector: Boolean = false
  ): Promise<Id> {
    await this.course_controller.read_by_id(create_roadmap_dto.course_id);

    const existing_roadmap_list = await this.repository.list_by_course(
      create_roadmap_dto.course_id
    );

    if (!connector) {
      const max_roadmap_per_course = 5;
      if (existing_roadmap_list.length >= max_roadmap_per_course) {
        throw new HTTPError(
          StatusCodes.FORBIDDEN,
          "Max roadmaps amount reached."
        );
      }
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
    if (!existing_roadmap) {
      throw new HTTPError(StatusCodes.NOT_FOUND, "Roadmap not found");
    }

    if (existing_roadmap.generated) {
      throw new HTTPError(
        StatusCodes.FORBIDDEN,
        "Cannot delete generated roadmap"
      );
    }

    const study_material_controller = new StudyMaterialController();
    const materials = await study_material_controller.getRoadmapMaterial(
      existing_roadmap.id
    );

    for (const m of materials) {
      await study_material_controller.delete(m.id);
    }

    await this.object_storage.delete_dir(
      `${existing_roadmap.course_id}/${existing_roadmap.id}`
    );

    console.log(`[ROADMAP] disable roadmap: ${existing_roadmap.id}`);

    await this.repository.update({
      id: existing_roadmap.id,
      enabled: false,
    });
    console.log(`[ROADMAP] Deleted: ${existing_roadmap.id}`);

    return true;
  }

  public async upload_study_material(
    roadmap_id: Id,
    file: Express.Multer.File
  ): Promise<UploadStudyMaterialResponse> {
    // IF STUDY_MATERIAL IS VALID, We can validate it using a prompt idk

    const roadmap = await this.read_by_id(roadmap_id);

    if (roadmap.generated) {
      throw new HTTPError(
        StatusCodes.FORBIDDEN,
        "Roadmap was already generated."
      );
    }

    await this.course_controller.read_by_id(roadmap.course_id);

    const path = roadmap.course_id + "/" + roadmap.id;

    const max_roadmap_size_mb = 100;
    const bucket_size = await this.object_storage.dir_size(path);
    const storage_used = bytesToMb(bucket_size + file.size);
    if (storage_used > max_roadmap_size_mb) {
      throw new HTTPError(
        StatusCodes.INSUFFICIENT_SPACE_ON_RESOURCE,
        "Exceded storage limit."
      );
    }

    const upload_file_response = await this.object_storage.upload_file(
      path,
      file.originalname,
      file.buffer,
      ContentType.PDF,
      PublicFile.YES
    );
    const link: string =
      "https://storage.googleapis.com/dislu-bucket/" +
      path +
      "/" +
      encodeURIComponent(file.originalname);

    const create_study_material_dto: CreateStudyMaterialDTO = {
      name: file.originalname,
      roadmap_id: roadmap_id,
      link,
    };
    const new_study_material_id = await new StudyMaterialController().create(
      create_study_material_dto
    );

    const response: UploadStudyMaterialResponse = {
      id: new_study_material_id,
      course_id: roadmap.course_id,
      roadmap_id: roadmap_id,
      study_material_name: upload_file_response.file_name,
    };
    return response;
  }

  public async generate_roadmap(roadmap_id: Id): Promise<Id> {
    const roadmap = await this.read_by_id(roadmap_id);
    await this.course_controller.read_by_id(roadmap.course_id);

    const path = roadmap.course_id + "/" + roadmap.id;
    const exists_file = await this.object_storage.exists_file(path);
    if (!exists_file) {
      throw new HTTPError(StatusCodes.NOT_FOUND, "Study material not found");
    }
    //AGREGAR EL UPDATE DE generated

    const corpus_full_id = await this.rag_client.create_corpus({
      bucket_path: roadmap.course_id,
      corpus_name: roadmap.id,
    });

    const import_corpus_req: ImportCorpusRequest = {
      bucket_path: roadmap.course_id,
      corpus_name: roadmap.id,
      corpus_id: corpus_full_id,
    };

    await this.rag_client.import_documents(import_corpus_req);

    const corpus_id = corpus_full_id.split("/").pop()!;
    await this.subject_controller.generate_subjects(
      corpus_id,
      roadmap.id,
      roadmap.professor_prompt
    );

    console.log("Se generaron los temas");
    roadmap.generated = true;
    roadmap.corpus_name = corpus_id;
    this.repository.update(roadmap);
    return roadmap_id;
  }

  public async getMaterials(roadmap_id: Id): Promise<StudyMaterial[]> {
    const study_material_controller = new StudyMaterialController();
    const materials: StudyMaterial[] =
      await study_material_controller.getRoadmapMaterial(roadmap_id);
    if (!materials)
      throw new HTTPError(
        StatusCodes.INTERNAL_SERVER_ERROR,
        "Couldn retrieve the study materials"
      );
    return materials;
  }

  public async disable_roadmap(id: Id): Promise<Roadmap> {
    return await this.repository.update({
      id,
      enabled: false,
      modified_at: new Date(),
    });
  }
}

export default RoadmapController;
