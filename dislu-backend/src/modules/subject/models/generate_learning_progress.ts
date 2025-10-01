import { ExamQuestion } from "../../exam_question/models/exam_question";
import { LearningProgress } from "../../learning_progress/models/learning_progress";
import { PromptParams } from "../../shared/utils/prompt_params";

export type LearningPlanExamQuestion = Pick<
  ExamQuestion,
  | "number"
  | "question"
  | "question_type"
  | "options"
  | "correct_answer"
  | "student_answer"
  | "devolution"
  | "score"
>;

export interface GenerateLearningPlanParams extends PromptParams {
  exam_questions: Array<LearningPlanExamQuestion>;
}

export type GeneratedLearningProgress = Pick<
  LearningProgress,
  "need_to_reforce" | "completition_level" | "justification"
>;
