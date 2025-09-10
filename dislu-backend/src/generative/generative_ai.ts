import {
  GenerateContentConfig,
  GenerateContentParameters,
  GoogleGenAI,
  Tool,
} from "@google/genai";
import {
  GenerateChatParams,
  GenerateContentParams,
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
      apiKey: process.env.GOOGLE_CLOUD_API_KEY!,
    });
    this.project = process.env.GOOGLE_CLOUD_PROJECT!;
    this.location = process.env.GOOGLE_CLOUD_LOCATION!;
  }

  private get_config(config: GenerateContentParams): GenerateContentConfig {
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

      const config_request: GenerateContentConfig = {
        maxOutputTokens: config.maxOutputTokens,
        temperature: config.temperature,
        topP: config.topP,
        systemInstruction: config.system_prompt,
        safetySettings: config.safety_settings,
        tools: [tool_request],
      };

      return config_request;
    } catch (error: unknown) {
      throw new HTTPError(
        StatusCodes.INTERNAL_SERVER_ERROR,
        "Error while parsing generative config."
      );
    }
  }

  public async send_chat(config: GenerateChatParams) {
    const config_request = this.get_config(config);

    if (config.conversation_id) {
      //Crear tabla y parsear la converstion
    }

    try {
      const chat = this.service.chats.create({
        model: config.model,
        config: config_request,
      });

      const response = await chat.sendMessage({
        message: config.user_prompt,
      });
      //Guardar info en la base de datos

      return response.text;
    } catch (error: unknown) {
      throw new HTTPError(
        StatusCodes.INTERNAL_SERVER_ERROR,
        "Error while generating message"
      );
    }
  }

  public async send_message(config: GenerateContentParams) {
    const config_request = this.get_config(config);

    const req: GenerateContentParameters = {
      model: config.model,
      contents: config.user_prompt,
      config: config_request,
    };

    try {
      const response = await this.service.models.generateContent(req);
      return response.text;
    } catch (error: unknown) {
      throw new HTTPError(
        StatusCodes.INTERNAL_SERVER_ERROR,
        "Error while generating message"
      );
    }
  }
}

export default GenerativeAI;
