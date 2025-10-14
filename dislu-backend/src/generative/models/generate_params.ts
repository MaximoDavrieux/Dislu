import { Content, HarmBlockThreshold, HarmCategory } from "@google/genai";
import { Id } from "../../modules/shared/utils/types.js";

export interface GenerateChatParams extends GenerateContentParams {
  conversation_id: Id;
  contents: Array<Content>;
}

export interface GenerateContentParams {
  model: string;
  corpus: string;
  user_prompt?: string;
  system_prompt?: string;
  safety_settings?: Array<SafetySetting>;
  maxOutputTokens?: number;
  temperature?: number;
  topP?: number;
  thinking_budget?: number | null;
}

export interface SafetySetting {
  category: HarmCategory;
  threshold: HarmBlockThreshold;
}

export interface MessageToFormat {
  message: string;
  conversation_actor: "model" | "user";
}
