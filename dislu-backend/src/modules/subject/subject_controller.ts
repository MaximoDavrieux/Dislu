import { Id } from "../shared/utils/types.js";
import SubjectRepository from "./subject_repository.js";
import { CreateSubjectDTO } from "./models/subject.js";
import RoadmapController from "../roadmap/roadmap_controller.js";
import { HTTPError } from "../shared/error/http_error.js";
import { StatusCodes } from "http-status-codes";
import ObjectStorage from "../../persistence/object_storage/object_storage.js";

class SubjectController {
  repository: SubjectRepository;
  object_storage: ObjectStorage;
  roadmap_controller: RoadmapController;

  constructor() {
    this.repository = new SubjectRepository();
    this.object_storage = new ObjectStorage();
    this.roadmap_controller = new RoadmapController();
  }

  public async create(create_subject_dto: CreateSubjectDTO): Promise<Id> {
    //Create Logic

    const subject = await this.repository.create(create_subject_dto);

    if (!subject) {
      throw new HTTPError(
        StatusCodes.CONFLICT,
        "Error while creating new subject"
      );
    }

    return subject;
  }

  public async detect_subjects(
    course_id: string,
    study_material_name: string,
    user_prompt?: string
  ): Promise<Array<SubjectDetected> | undefined> {
    return;
  }

  public async generate_subjects(
    course_id: string,
    study_material_name: string,
    roadmap_id: string,
    user_prompt?: string
  ): Promise<Array<Id> | undefined> {
    const exists_file = await this.object_storage.exists_file(
      course_id,
      study_material_name
    );
    if (!exists_file) {
      throw new HTTPError(StatusCodes.NOT_FOUND, "Study material not found");
    }

    const roadmap = await this.roadmap_controller.read_by_id(roadmap_id);
    if (roadmap.course_id != course_id) {
      throw new HTTPError(
        StatusCodes.FORBIDDEN,
        "Course ID does not correspond to Roadmap"
      );
    }

    const subject_jsons = await this.detect_subjects(
      course_id,
      study_material_name,
      user_prompt
    );
    if (!subject_jsons) {
      throw new HTTPError(
        StatusCodes.FORBIDDEN,
        `Error while generating the subjects for ${study_material_name}`
      );
    }

    for (const subject of subject_jsons) {
      try {
        this.create({
          name: subject.name,
          description: subject.description,
          roadmap_id: roadmap_id,
        });
      } catch (error: unknown) {
        console.log(error);
      }
    }
    return;
  }

  public async bulk_create(
    roadmap_id: Id,
    subject_json: Array<SubjectDetected>
  ): Promise<Array<Id>> {
    const subjects_created: Array<Id> = [];

    try {
      for (const subject of subject_json) {
        const new_subject = await this.create({
          name: subject.name,
          description: subject.description,
          roadmap_id: roadmap_id,
        });

        subjects_created.push(new_subject);
      }
    } catch (error: unknown) {
      if (subjects_created.length > 0) {
        this.repository.bulk_delete(subjects_created);
      }

      throw new HTTPError(
        StatusCodes.INTERNAL_SERVER_ERROR,
        "Error while creating subjects"
      );
    }

    return subjects_created;
  }
}

export default SubjectController;
