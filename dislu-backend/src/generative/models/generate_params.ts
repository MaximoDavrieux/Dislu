import { HarmBlockThreshold, HarmCategory } from "@google/genai";
import { Id } from "../../modules/shared/utils/types";

export interface GenerateChatParams extends GenerateContentParams {
  conversation_id?: Id;
}

export interface GenerateContentParams {
  model: string;
  corpus_id: string;
  user_prompt: string;
  system_prompt?: string;
  safety_settings?: Array<SafetySetting>;
  maxOutputTokens?: number;
  temperature?: number;
  topP?: number;
}

export interface SafetySetting {
  category: HarmCategory;
  threshold: HarmBlockThreshold;
}
