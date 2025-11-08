import { Id } from "../shared/utils/types.js";
import SubjectRepository from "./subject_repository.js";
import { CreateSubjectDTO, Subject } from "./models/subject.js";
import { HTTPError } from "../shared/error/http_error.js";
import { StatusCodes } from "http-status-codes";
import ObjectStorage from "../../persistence/object_storage/object_storage.js";
import SubjectDetected from "./models/subject_detected.js";
import ModelController from "../model/model_controller.js";
import GenerativeAI from "../../generative/generative_ai.js";
import { GenerateContentParams } from "../../generative/models/generate_params.js";
import { HarmBlockThreshold, HarmCategory } from "@google/genai";
import {
  parse_evaluations,
  parse_learning_progress,
  parse_questions,
  parse_subjects,
} from "./utils.js";
import RoadmapRepository from "../roadmap/roadmap_repository.js";
import UserXCourseController from "../user_x_course/user_x_course_controller.js";
import GeneratedQuestion from "./models/generate_exam.js";
import {
  GenerateExamParams,
  PromptParams,
} from "../shared/utils/prompt_params.js";
import StudentXSubjectController from "../student_x_subject/student_x_subject__controller.js";
import { CreateStudentXSubjectDTO } from "../student_x_subject/models/student_x_subject.js";
import LearningProgressController from "../learning_progress/learning_progress_controller.js";

import { Model } from "../model/models/model.js";
import ExamQuestionController from "../exam_question/exam_question_controller.js";
import ExamController from "../exam/exam_controller.js";
import {
  GeneratedEvaluation,
  GenerateEvaluationDTO,
  GenerateEvaluationParams,
  TargetLearningProgress,
} from "./models/generate_evaluation.js";
import { LearningProgress } from "../learning_progress/models/learning_progress.js";
import UserController from "../user/user_controller.js";
import {
  GeneratedLearningProgress,
  GenerateLearningProgressParams,
  LearningProgressExamQuestionPrompt,
} from "./models/generate_learning_progress.js";
import { ExamQuestionPrompt } from "../exam_question/models/exam_question.js";
import { StudentAnswer } from "./models/generate_evaluation.js";

class SubjectController {
  repository: SubjectRepository;
  object_storage: ObjectStorage;
  roadmap_repository: RoadmapRepository;
  model_controller: ModelController;
  generative_ai: GenerativeAI;
  exam_question_controller: ExamQuestionController;
  exam_controller: ExamController;
  student_x_subject_controller: StudentXSubjectController;

  constructor() {
    this.repository = new SubjectRepository();
    this.object_storage = new ObjectStorage();
    this.roadmap_repository = new RoadmapRepository();
    this.model_controller = new ModelController();
    this.generative_ai = new GenerativeAI();
    this.exam_question_controller = new ExamQuestionController();
    this.exam_controller = new ExamController();
    this.student_x_subject_controller = new StudentXSubjectController();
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
  public async generate(
    corpus_id: string,
    model_name: string,
    base_user_prompt: string,
    params?: PromptParams
  ): Promise<string> {
    const model = await this.model_controller.read_by_name(model_name);

    const user_prompt = this.replace_params(base_user_prompt, model, params);

    console.log(user_prompt);

    const req: GenerateContentParams = {
      corpus: corpus_id,
      model: model.model,
      user_prompt: user_prompt,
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

    const generated_subjects = await this.generative_ai.send_message(req);
    console.log("Contenido generado: " + generated_subjects);
    if (!generated_subjects) {
      throw new HTTPError(
        StatusCodes.INTERNAL_SERVER_ERROR,
        "Error while generating content"
      );
    }

    return generated_subjects;
  }
  /*
    public replace_params(
      prompt: string,
      model: Model,
      params?: PromptParams
    ): string {
      let res_prompt: string = prompt;
      const model_prompt_variables = model.prompt_variables as Record<
        string,
        string
      >;
      const model_params_keys = Object.keys(model_prompt_variables || {});
  
      if (!params) {
        // Si no recibe ningun parametro, los borra todas
        for (const aux_key of model_params_keys) {
          res_prompt = res_prompt.replace(`{{${aux_key}}}`, "");
        }
        return res_prompt;
      }
  
      let string_replacement: string;
  
      let param_value: string | undefined;
      for (const key of model_params_keys) {
        param_value = params[key as keyof PromptParams] as string | undefined;
  
        if (!param_value) {
          //Si no recibe ese parametro, lo borra
          res_prompt = res_prompt.replace(`{{${key}}}`, "");
          continue;
        }
  
        string_replacement = model_prompt_variables[key].replace(
          "{$}",
          param_value
        );
        res_prompt = res_prompt.replace(`{{${key}}}`, string_replacement);
      }
      return res_prompt;
    }*/

  public replace_params(
    prompt: string,
    model: Model,
    params?: PromptParams
  ): string {
    let res_prompt: string = prompt;
    const model_name = model.name;
    switch (model_name) {
      case `generate_questions`: {
        const genParams = params as GenerateExamParams;
        res_prompt = res_prompt.replace(
          "{{tema}}",
          genParams.subject_name)
        res_prompt = res_prompt.replace(
          "{{descripcion}}",
          genParams.subject_description)
        break;
      }
      case 'generate_evaluation': {
        const genParams = params as GenerateEvaluationParams;

        res_prompt = res_prompt.replace(
          "{{preguntas}}",
          this.questionsToJSONString(genParams.exam_questions)
        )
        res_prompt = res_prompt.replace(
          "{{respuestas}}",
          this.answersToJSONString(genParams.student_answers)
        )
        break;
      }
      case 'generate_learning_progress': {
        const genParams = params as GenerateLearningProgressParams;

        res_prompt = res_prompt.replace(
          "{{tema}}",
          genParams.subject
        )
        res_prompt = res_prompt.replace(
          "{{last_learning_progress}}",
          JSON.stringify(genParams.last_learnign_progress, null, 2)
        )
        res_prompt = res_prompt.replace(
          "{{exam_questions}}",
          JSON.stringify(genParams.exam_questions, null, 2)
        )
        break;
      }
      default: {
        break;
      }
    }
    return res_prompt;
  }


  public questionsToJSONString(questions: Array<ExamQuestionPrompt>): string {
    const transformed = {
      evaluation: questions.map(q => ({
        number: q.number,
        type: q.question_type,
        question: q.question,
        options: q.options
      }))
    };

    return JSON.stringify(transformed, null, 2);
  }

  public answersToJSONString(answers: Array<StudentAnswer>): string {
    const transformed = {
      answers: answers.map(a => ({
        number: a.number,
        response: a.student_answer
      }))
    };

    return JSON.stringify(transformed, null, 2);
  }

  public async detect_subjects(
    corpus_id: string,
    professor_prompt?: string | null | undefined
  ): Promise<Array<SubjectDetected>> {
    const resp = await this.generate(
      corpus_id,
      "generate_subjects",
      "Analiza los temas dentro de este RAG.",
      { professor_guidelines: professor_prompt }
    );
    console.log("Respuesta de los temas detectados" + resp)

    return parse_subjects(resp);
  }

  public async generate_subjects(
    corpus_id: string,
    roadmap_id: string,
    professor_prompt?: string | null | undefined
  ): Promise<Array<Id> | undefined> {
    const subject_jsons = await this.detect_subjects(
      corpus_id,
      professor_prompt
    );
    console.log(subject_jsons);
    if (!subject_jsons) {
      throw new HTTPError(
        StatusCodes.INTERNAL_SERVER_ERROR,
        `Error while generating the subjects for roadmap ${roadmap_id}`
      );
    }

    const subjects_created = await this.bulk_create(roadmap_id, subject_jsons);

    return subjects_created;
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
  public async read_by_id(id: Id): Promise<Subject> {
    const subject = await this.repository.read_by_id(id);
    if (!subject) {
      throw new HTTPError(StatusCodes.NOT_FOUND, "Invalid subject id");
    }

    return subject;
  }

  public async generate_exam(user_id: Id, subject_id: Id): Promise<Id> {
    const subject = await this.read_by_id(subject_id);

    const roadmap = await this.roadmap_repository.read_by_id(
      subject.roadmap_id
    );
    if (!roadmap) {
      throw new HTTPError(StatusCodes.CONFLICT, "Invalid roadmap for subject");
    }

    const user_x_course_controller = new UserXCourseController();
    const user_x_course =
      await user_x_course_controller.read_by_user_and_course(
        user_id,
        roadmap.course_id
      );

    if (user_x_course.course_id !== roadmap.course_id) {
      throw new HTTPError(StatusCodes.CONFLICT, "conflict with course id");
    }

    const corpus_id = roadmap.corpus_name!.split("/").pop();
    if (!corpus_id) {
      throw new HTTPError(StatusCodes.CONFLICT, "Corpus id does not exists");
    }

    const student_x_subject_controller = new StudentXSubjectController();
    const learning_progress_controller = new LearningProgressController();

    let student_x_subject =
      await student_x_subject_controller.repository.read_by_student_and_subject(
        user_x_course.id,
        subject.id
      );

    const generate_exam_request: GenerateExamParams = {
      professor_guidelines: subject.exam_professor_prompt,
      subject_name: subject.name,
      subject_description: subject.description,
    };

    if (!student_x_subject) {
      const student_x_subject_id = await student_x_subject_controller.create({
        student_id: user_x_course.id,
        subject_id: subject.id,
      } as CreateStudentXSubjectDTO);

      student_x_subject = await student_x_subject_controller.read_by_id(
        student_x_subject_id
      );
      generate_exam_request.is_first_exam = true;
    }

    let learning_progress: LearningProgress | undefined;
    if (student_x_subject.actual_learning_progress) {
      learning_progress =
        await learning_progress_controller.repository.read_by_id(
          student_x_subject.actual_learning_progress
        );
      generate_exam_request.completition_level =
        learning_progress?.completition_level;
      generate_exam_request.need_to_reforce =
        learning_progress?.need_to_reforce;
    }

    const questions = await this.generate_questions(
      corpus_id,
      generate_exam_request
    );
    if (!questions) {
      throw new HTTPError(
        StatusCodes.INTERNAL_SERVER_ERROR,
        "Error while generating questions"
      );
    }

    const exam_id = await this.exam_controller.create({
      student_x_subject_id: student_x_subject.id,
      target_learning_progress: learning_progress?.id,
    });

    for (const question of questions) {
      await this.exam_question_controller.create({
        exam_id: exam_id,
        ...question,
      });
    }

    return exam_id;
  }

  public async evaluate_exam(req: GenerateEvaluationDTO) {
    const exam = await this.exam_controller.read_by_id(req.exam_id);
    if (exam.result_learning_progress) {
      throw new HTTPError(StatusCodes.CONFLICT, "Exam already evaluated");
    }

    for (const question_answer of req.answers) {
      await this.exam_question_controller.update_answer(
        req.exam_id,
        question_answer.number,
        question_answer.student_answer
      );
    }

    const student_x_subject =
      await this.student_x_subject_controller.read_by_id(
        exam.student_x_subject_id
      );
    const user_x_course_controller = new UserXCourseController();

    const user_x_course = await user_x_course_controller.read_by_id(
      student_x_subject.student_id
    );
    if (user_x_course.user_id !== req.request_user_id) {
      throw new HTTPError(StatusCodes.FORBIDDEN, "Invalid user");
    }

    const exam_questions =
      await this.exam_question_controller.list_questions_by_exam_id(
        req.exam_id
      );

    const subject = await this.read_by_id(student_x_subject.subject_id);


    const learning_progress_controller = new LearningProgressController();

    let target_learning_progress: TargetLearningProgress | undefined =
      undefined;
    if (exam.target_learning_progress) {
      const aux = await learning_progress_controller.read_by_id(
        exam.target_learning_progress
      );

      target_learning_progress = {
        completition_level: aux.completition_level,
        justification: aux.justification,
        need_to_reforce: aux.need_to_reforce,
      };
    }

    const generate_evaluation_params: GenerateEvaluationParams = {
      exam_questions: exam_questions,
      student_answers: req.answers,
      professor_guidelines: subject.evaluator_professor_prompt,
      target_learning_progress: target_learning_progress,
    };

    const roadmap = await this.roadmap_repository.read_by_id(
      subject.roadmap_id
    );
    if (!roadmap) {
      throw new HTTPError(StatusCodes.NOT_FOUND, "Roadmap not found");
    }

    const corpus_id = roadmap.corpus_name!.split("/").pop();
    if (!corpus_id) {
      throw new HTTPError(StatusCodes.CONFLICT, "Corpus id does not exists");
    }

    const evaluations = await this.generate_evaluation(
      corpus_id,
      generate_evaluation_params
    );

    /*<<<<<<< HEAD
        console.log("Respuestas " + req.answers[0].student_answer);
    
        for (const evaluation of evaluations) {
          await this.exam_question_controller.update_by_generated_evaluation(
            exam.id,
            evaluation,
            req.answers[evaluation.number - 1].student_answer
          );
    =======*/
    //
    let exam_question_learning_progress: Array<LearningProgressExamQuestionPrompt> =
      [];
    for (const evaluation of evaluations) {
      const updated_question =
        await this.exam_question_controller.update_by_generated_evaluation(
          exam.id,
          evaluation
        );
      const { id, number, created_at, modified_at, exam_id, ...rest } =
        updated_question!;
      exam_question_learning_progress.push(rest);
      //>>>>>>> dev
    }

    if (!evaluations) {
      throw new HTTPError(
        StatusCodes.INTERNAL_SERVER_ERROR,
        "Error while evaluation exam"
      );
    }

    const generate_learning_progress_params: GenerateLearningProgressParams = {
      subject: subject.name,
      exam_questions: exam_question_learning_progress,
      last_learnign_progress: target_learning_progress,
    };
    const result_learning_progress = await this.generate_learning_progress(
      corpus_id,
      generate_learning_progress_params
    );

    const new_learning_progress_id = await learning_progress_controller.create({
      student_x_subject_id: student_x_subject.id,
      ...result_learning_progress,
    });

    await this.exam_controller.update(exam.id, {
      result_learning_progress: new_learning_progress_id,
    });

    await this.student_x_subject_controller.update_learning_progress(
      student_x_subject.id,
      new_learning_progress_id
    );
  }

  public async generate_learning_progress(
    corpus_id: string,
    params?: GenerateLearningProgressParams
  ): Promise<GeneratedLearningProgress> {

    const base_user_prompt = `Datos del último examen del estudiante:

Tema: {{tema}}

learning_progress previo:
{{last_learning_progress}}

Preguntas y respuestas del examen:
{{exam_questions}}

Por favor, analiza el desempeño y actualiza el learning progress del estudiante en base a su rendimiento.`;

    const resp = await this.generate(
      corpus_id,
      "generate_learning_progress",
      base_user_prompt,
      params
    );

    return parse_learning_progress(resp);
  }

  public async generate_evaluation(
    corpus_id: string,
    params?: GenerateEvaluationParams
  ): Promise<Array<GeneratedEvaluation>> {

    const base_user_prompt = `Corrige las siguientes respuestas del estudiante basándote en las preguntas de evaluación.

Preguntas:
{{preguntas}}

Respuestas del estudiante:
{{respuestas}}
`;

    const resp = await this.generate(
      corpus_id,
      "generate_evaluation",
      base_user_prompt,
      params
    );
    console.log(resp);
    return parse_evaluations(resp);
  }


  public async generate_questions(
    corpus_id: string,
    params?: GenerateExamParams
  ): Promise<Array<GeneratedQuestion>> {

    const base_user_prompt = "Genera un set de 10 preguntas tipo parcial basadas en el siguiente tema y descripción:\nTema:{{tema}}\nDescripción:{{descripcion}}"

    const resp = await this.generate(
      corpus_id,
      "generate_questions",
      base_user_prompt,
      params
    );

    return parse_questions(resp);
  }

  public async get_subjects_in_roadmap(roadmap_id: Id) {
    return await this.repository.get_subjects_in_roadmap(roadmap_id);
  }
}

export default SubjectController;
