import { Id } from "../shared/utils/types.js";
import SubjectRepository from "./subject_repository.js";
import { CreateSubjectDTO } from "./models/subject.js";
import { HTTPError } from "../shared/error/http_error.js";
import { StatusCodes } from "http-status-codes";
import ObjectStorage from "../../persistence/object_storage/object_storage.js";
import SubjectDetected from "./models/subject_detected.js";
import ModelController from "../model/model_controller.js";
import GenerativeAI from "../../generative/generative_ai.js";
import {
  GenerateContentParams,
  SafetySetting,
} from "../../generative/models/generate_params.js";
import { concat_promts } from "../model/utils.js";
import { HarmBlockThreshold, HarmCategory } from "@google/genai";
import { parse_subjects } from "./utils.js";
import RoadmapRepository from "../roadmap/roadmap_repository.js";

class SubjectController {
  repository: SubjectRepository;
  object_storage: ObjectStorage;
  roadmap_repository: RoadmapRepository;
  model_controller: ModelController;
  generative_ai: GenerativeAI;

  constructor() {
    this.repository = new SubjectRepository();
    this.object_storage = new ObjectStorage();
    this.roadmap_repository = new RoadmapRepository();
    this.model_controller = new ModelController();
    this.generative_ai = new GenerativeAI();
  }

  public async create(create_subject_dto: CreateSubjectDTO): Promise<Id> {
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
    corpus: string,
    professor_prompt?: string | null | undefined
  ): Promise<Array<SubjectDetected>> {
    const model = await this.model_controller.read_by_name("generate_subjects");

    const req: GenerateContentParams = {
      corpus: corpus,
      model: model.model,
      user_prompt: "Generate subjects",
      system_prompt: model.system_prompt,
      safety_settings: [
        {
          category: HarmCategory.HARM_CATEGORY_HATE_SPEECH,
          threshold: HarmBlockThreshold.BLOCK_LOW_AND_ABOVE,
        },
        {
          category: HarmCategory.HARM_CATEGORY_DANGEROUS_CONTENT,
          threshold: HarmBlockThreshold.BLOCK_LOW_AND_ABOVE,
        },
        {
          category: HarmCategory.HARM_CATEGORY_SEXUALLY_EXPLICIT,
          threshold: HarmBlockThreshold.BLOCK_LOW_AND_ABOVE,
        },
        {
          category: HarmCategory.HARM_CATEGORY_HARASSMENT,
          threshold: HarmBlockThreshold.BLOCK_LOW_AND_ABOVE,
        },
      ],
    };

    if (professor_prompt && model.system_prompt_agg) {
      req.system_prompt = concat_promts([
        model.system_prompt,
        model.system_prompt_agg,
        professor_prompt,
      ]);
    }

    const generated_subjects = await this.generative_ai.send_message(req);
    if (!generated_subjects) {
      throw new HTTPError(
        StatusCodes.INTERNAL_SERVER_ERROR,
        "Error while generating subjects"
      );
    }

    return parse_subjects(generated_subjects);
  }

  public async generate_subjects(
    course_id: string,
    study_material_name: string,
    roadmap_id: string,
    professor_prompt?: string | null | undefined
  ): Promise<Array<Id> | undefined> {
    const exists_file = await this.object_storage.exists_file(
      course_id,
      study_material_name
    );
    if (!exists_file) {
      throw new HTTPError(StatusCodes.NOT_FOUND, "Study material not found");
    }

    const roadmap = await this.roadmap_repository.read_by_id(roadmap_id);
    if (!roadmap) {
      throw new HTTPError(StatusCodes.NOT_FOUND, "Roadmap not found");
    }
    if (roadmap.course_id != course_id) {
      throw new HTTPError(
        StatusCodes.FORBIDDEN,
        "Course ID does not correspond to Roadmap"
      );
    }

    const corpus = `${course_id}-${study_material_name}`;
    const subject_jsons = await this.detect_subjects(corpus, professor_prompt);
    if (!subject_jsons) {
      throw new HTTPError(
        StatusCodes.FORBIDDEN,
        `Error while generating the subjects for ${study_material_name}`
      );
    }

    await this.bulk_create(roadmap_id, subject_jsons);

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
        await this.repository.bulk_delete(subjects_created);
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
