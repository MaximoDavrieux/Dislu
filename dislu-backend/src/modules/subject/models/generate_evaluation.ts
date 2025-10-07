import { CreateExamDTO } from "../../exam/models/exam.js";
import {
  CreateExamQuestionDTO,
  ExamQuestionPrompt,
} from "../../exam_question/models/exam_question.js";
import { LearningProgress } from "../../learning_progress/models/learning_progress.js";
import { PromptParams } from "../../shared/utils/prompt_params.js";
import { Id } from "../../shared/utils/types.js";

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
  target_learning_progress?: TargetLearningProgress;
}

export interface GeneratedEvaluation {
  number: number;
  score: number;
  justification: string;
}

export type TargetLearningProgress = Pick<
  LearningProgress,
  "completition_level" | "justification" | "need_to_reforce"
>;
