import { CreateExamDTO } from "../../exam/models/exam";
import {
  CreateExamQuestionDTO,
  ExamQuestionPrompt,
} from "../../exam_question/models/exam_question";
import { PromptParams } from "../../shared/utils/prompt_params";
import { Id } from "../../shared/utils/types";

interface StudentAnswer {
  number: number;
  student_answer: string | number;
}

export interface GenerateEvaluationDTO {
  request_user_id: Id;
  exam_id: Id;
  answers: Array<StudentAnswer>;
}

export type GenerateEvaluationRequest = Omit<
  GenerateEvaluationDTO,
  "request_user_id"
>;

export interface GenerateEvaluationParams extends PromptParams {
  exam_questions: Array<ExamQuestionPrompt>;
  student_answers: Array<StudentAnswer>;
}

export interface GeneratedEvaluation {
  number: number;
  score: number;
  justification: string;
}
