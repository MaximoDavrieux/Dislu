import { StatusCodes, ReasonPhrases } from "http-status-codes";
import { HTTPError } from "../shared/error/http_error.js";
import { Id } from "../shared/utils/types.js";
import InstitutionAllowedEmailRepository from "./institution_allowed_email_repository.js";
import {InstitutionAllowedEmail, InstitutionAllowedEmailDTO} from "./models/institution_allowed_email.js";
import {CreateInstitutionDTO} from "../institution/models/institution";

class InstitutionAllowedEmailController {
    repository: InstitutionAllowedEmailRepository;

    constructor() {
        this.repository = new InstitutionAllowedEmailRepository();
    }

    public async create(
        institution_allowed_email_dto: InstitutionAllowedEmailDTO
    ): Promise<Id> {
        const new_institution_allowed_email_id = await this.repository.create(
            institution_allowed_email_dto
        );

        if (!new_institution_allowed_email_id) {
            throw new HTTPError(StatusCodes.CONFLICT, ReasonPhrases.CONFLICT);
        }

        return new_institution_allowed_email_id;
    }

    public async read_by_id(id: Id): Promise<InstitutionAllowedEmail> {
        const institution = await this.repository.read_by_id(id);
        if (!institution) {
            throw new HTTPError(StatusCodes.NOT_FOUND, ReasonPhrases.NOT_FOUND);
        }

        return institution;
    }
    public async read_by_email(email: string): Promise<InstitutionAllowedEmail> {
        const institution_allowed_email = await this.repository.read_by_email(email);
        if (!institution_allowed_email) {
            throw new HTTPError(StatusCodes.NOT_FOUND, ReasonPhrases.NOT_FOUND);
        }

        return institution_allowed_email;
    }

}

export default InstitutionAllowedEmailController;
