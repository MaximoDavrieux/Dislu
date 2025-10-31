import { ExamQuestion } from "../../exam_question/models/exam_question.js";
import {
  CreateLearningProgressDTO,
  LearningProgress,
} from "../../learning_progress/models/learning_progress.js";
import { PromptParams } from "../../shared/utils/prompt_params.js";

export type LearningProgressExamQuestionPrompt = Omit<
  ExamQuestion,
  "id" | "number" | "created_at" | "modified_at" | "exam_id"
>;

type LastLearnignProgress = Pick<
  LearningProgress,
  "completition_level" | "justification" | "need_to_reforce"
>;

export type GeneratedLearningProgress = Omit<
  CreateLearningProgressDTO,
  "id" | "number" | "created_at" | "modified_at" | "student_x_subject_id"
>;

export interface GenerateLearningProgressParams extends PromptParams {
  subject: string;
  exam_questions: Array<LearningProgressExamQuestionPrompt>;
  last_learnign_progress?: LastLearnignProgress;
}
