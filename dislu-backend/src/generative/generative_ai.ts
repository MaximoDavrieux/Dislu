import {
  Content,
  GenerateContentConfig,
  GenerateContentParameters,
  GoogleGenAI,
  ThinkingConfig,
  Tool,
} from "@google/genai";
import {
  GenerateChatParams,
  GenerateContentParams,
  MessageToFormat,
} from "./models/generate_params.js";
import { HTTPError } from "../modules/shared/error/http_error.js";
import { StatusCodes } from "http-status-codes";

class GenerativeAI {
  service: GoogleGenAI;
  project: string;
  location: string;
  constructor() {
    this.service = new GoogleGenAI({
      vertexai: true,
      project: process.env.GOOGLE_CLOUD_PROJECT!,
      location: process.env.GOOGLE_CLOUD_LOCATION!,
    });
    this.project = process.env.GOOGLE_CLOUD_PROJECT!;
    this.location = process.env.GOOGLE_CLOUD_LOCATION!;
  }

  private get_config(
    config: GenerateContentParams | GenerateChatParams
  ): GenerateContentConfig {
    try {
      const tool_request: Tool = {
        retrieval: {
          vertexRagStore: {
            ragResources: [
              {
                ragCorpus: `projects/${this.project}/locations/${this.location}/ragCorpora/${config.corpus}`,
              },
            ],
            similarityTopK: 20,
          },
        },
      };

      const thinking_config = config.thinking_budget
        ? { thinkingBudget: config.thinking_budget }
        : undefined;

      const config_request: GenerateContentConfig = {
        maxOutputTokens: config.maxOutputTokens,
        temperature: config.temperature,
        topP: config.topP,
        systemInstruction: config.system_prompt,
        safetySettings: config.safety_settings,
        tools: [tool_request],
        thinkingConfig: thinking_config,
      };

      return config_request;
    } catch (error: unknown) {
      throw new HTTPError(
        StatusCodes.INTERNAL_SERVER_ERROR,
        "Error while parsing generative config."
      );
    }
  }

  public async send_chat(
    message: string,
    config: GenerateChatParams
  ): Promise<string> {
    const config_request = this.get_config(config);

    try {
      const chat = this.service.chats.create({
        model: config.model,
        config: config_request,
        history: config.contents,
      });

      const response = await chat.sendMessage({
        message: message,
      });

      return response.text!;
    } catch (error: unknown) {
      throw new HTTPError(
        StatusCodes.INTERNAL_SERVER_ERROR,
        "Error while generating message"
      );
    }
  }

  public async send_message(
    config: GenerateContentParams
  ): Promise<string | undefined> {
    const config_request = this.get_config(config);

    const req: GenerateContentParameters = {
      model: config.model,
      contents: config.user_prompt!,
      config: config_request,
    };

    try {
      const response = await this.service.models.generateContent(req);
      return response.text;
    } catch (error: unknown) {
      console.log(error);
      throw new HTTPError(
        StatusCodes.INTERNAL_SERVER_ERROR,
        "Error while generating message"
      );
    }
  }

  public format_messages(messages: Array<MessageToFormat>): Array<Content> {
    const contents: Array<Content> = messages.map((message) => ({
      role: message.conversation_actor,
      parts: [{ text: message.message }],
    }));

    return contents;
  }
}

export default GenerativeAI;
