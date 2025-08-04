import { HTTPError } from "../shared/error/http_error.js";
import { Id } from "../shared/utils/types.js";
import InstitutionRepository from "./institution_repository.js";
import CreateInstitutionDTO from "./models/create_institution_dto.js";
import Institution from "./models/institution.js";

class InstitutionController {
  repository: InstitutionRepository;

  constructor() {
    this.repository = new InstitutionRepository();
  }

  public async create(
    create_institution_dto: CreateInstitutionDTO
  ): Promise<Id> {
    const new_institution_id = await this.repository.create(
      create_institution_dto
    );

    if (!new_institution_id) {
      throw new HTTPError(500, "Internal Server Error");
    }

    return new_institution_id;
  }

  public async read_by_id(id: Id): Promise<Institution> {
    const institution = await this.repository.read_by_id(id);
    if (!institution) {
      throw new HTTPError(404, "Institution not found");
    }

    return institution;
  }
}

export default InstitutionController;
