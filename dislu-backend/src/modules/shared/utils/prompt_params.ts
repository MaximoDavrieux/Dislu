export interface PromptParams {
  professor_guidelines?: string | undefined | null;
}

export interface GenerateExamParams extends PromptParams {
  subject_name: string;
  subject_description: string;
  completition_level?: number;
  need_to_reforce?: string;
  is_first_exam?: boolean;
}
