import { StatusCodes, ReasonPhrases } from "http-status-codes";
import { HTTPError } from "../shared/error/http_error.js";
import { Id } from "../shared/utils/types.js";
import InstitutionRepository from "./institution_repository.js";
import { CreateInstitutionDTO, Institution } from "./models/institution.js";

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
      throw new HTTPError(StatusCodes.CONFLICT, ReasonPhrases.CONFLICT);
    }

    return new_institution_id;
  }

  public async read_by_id(id: Id): Promise<Institution> {
    const institution = await this.repository.read_by_id(id);
    if (!institution) {
      throw new HTTPError(StatusCodes.NOT_FOUND, "The institution wasnt found");
    }

    return institution;
  }

  public async read_by_name(name: string): Promise<Institution> {
    const institution: Institution = await this.repository.read_by_name(name);

    if (!institution) {
      throw new HTTPError(StatusCodes.NOT_FOUND, ReasonPhrases.NOT_FOUND);
    }

    return institution;
  }

  public async data() {
    const institutions = await this.repository.read_all();
    console.log(institutions);
    if (!institutions) {

      throw new HTTPError(StatusCodes.NOT_FOUND, "There isnt any institution");
    }
    return institutions;
  }

}

export default InstitutionController;
