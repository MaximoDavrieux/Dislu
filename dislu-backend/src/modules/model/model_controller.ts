import { StatusCodes, ReasonPhrases } from "http-status-codes";
import { HTTPError } from "../shared/error/http_error.js";
import { Id } from "../shared/utils/types.js";
import ModelRepository from "./model_repository.js";
import { CreateModelDTO, Model, UpdateModelDTO } from "./models/model.js";

class ModelController {
  repository: ModelRepository;

  constructor() {
    this.repository = new ModelRepository();
  }

  public async create(create_model_dto: CreateModelDTO): Promise<Id> {
    this.validate_attributes(create_model_dto);

    await this.repository.disable_models_by_name(create_model_dto.name);

    const new_model_id = await this.repository.create(create_model_dto);

    if (!new_model_id) {
      throw new HTTPError(StatusCodes.CONFLICT, ReasonPhrases.CONFLICT);
    }

    return new_model_id;
  }

  public async read_by_id(id: Id): Promise<Model> {
    const model = await this.repository.read_by_id(id);
    if (!model) {
      throw new HTTPError(StatusCodes.BAD_REQUEST, "Invalid model id.");
    }

    return model;
  }

  public async read_by_name(name: string): Promise<Model> {
    const model = await this.repository.read_by_name(name);
    if (!model) {
      throw new HTTPError(StatusCodes.BAD_REQUEST, "Invalid model name.");
    }
    return model;
  }

  public async update_by_name(
    name: string,
    update_model_dto: UpdateModelDTO
  ): Promise<Model | undefined> {
    this.validate_attributes(update_model_dto);

    const model = await this.read_by_name(name);

    model.name = update_model_dto.name ?? model.name;
    model.system_prompt = update_model_dto.system_prompt ?? model.system_prompt;
    model.system_prompt_agg =
      update_model_dto.system_prompt_agg ?? model.system_prompt_agg;
    model.maxOutputTokens =
      update_model_dto.maxOutputTokens ?? model.maxOutputTokens;
    model.temperature = update_model_dto.temperature ?? model.temperature;
    model.topP = update_model_dto.topP ?? model.topP;
    model.enabled = update_model_dto.enabled ?? model.enabled;

    if (update_model_dto.enabled) {
      await this.repository.disable_models_by_name_and_not_id(
        model.id,
        model.name
      );
    }

    const new_model = await this.repository.update(model);

    return new_model;
  }

  private validate_attributes(obj: CreateModelDTO | UpdateModelDTO) {
    if (obj.temperature! < 0 || obj.temperature! > 2) {
      throw new HTTPError(StatusCodes.FORBIDDEN, "Invalid temperature value.");
    }

    if (obj.maxOutputTokens! < 1 || obj.maxOutputTokens! > 65535) {
      throw new HTTPError(
        StatusCodes.FORBIDDEN,
        "Invalid max output tokens value."
      );
    }

    if (obj.topP! < 0 || obj.topP! > 1) {
      throw new HTTPError(StatusCodes.FORBIDDEN, "Invalid top p value.");
    }
  }
}

export default ModelController;
