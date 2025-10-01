import { ReasonPhrases, StatusCodes } from "http-status-codes";
import { HTTPError } from "../shared/error/http_error.js";
import SubjectDetected from "./models/subject_detected.js";
import QuestionsGenerated from "./models/generate_exam.js";
import { GeneratedEvaluation } from "./models/generate_evaluation.js";
import { LearningProgress } from "../learning_progress/models/learning_progress.js";
import { GeneratedLearningProgress } from "./models/generate_learning_progress.js";

export function parse_subjects(
  generative_response: string
): Array<SubjectDetected> {
  const regex = /\[[\s\S]*\]/;
  return parser(generative_response, regex) as Array<SubjectDetected>;
}

export function parse_questions(
  generative_response: string
): Array<QuestionsGenerated> {
  const regex = /\[[\s\S]*\]/;
  return parser(generative_response, regex) as Array<QuestionsGenerated>;
}

export function parse_evaluations(
  generative_response: string
): Array<GeneratedEvaluation> {
  const regex = /\[[\s\S]*\]/;
  return parser(generative_response, regex) as Array<GeneratedEvaluation>;
}

export function parse_learning_progress(
  generative_response: string
): GeneratedLearningProgress {
  const regex = /\{[\s\S]*\}/;
  return parser(generative_response, regex) as GeneratedLearningProgress;
}

function parser(generative_response: string, regex: RegExp) {
  const match = generative_response.match(regex);

  if (match) {
    try {
      const response = JSON.parse(match[0]);

      return response;
    } catch (error) {
      console.log(generative_response);
      console.error("Error al parsear JSON:", error);
      throw new HTTPError(
        StatusCodes.INTERNAL_SERVER_ERROR,
        "Error detecting subjects"
      );
    }
  }
}
