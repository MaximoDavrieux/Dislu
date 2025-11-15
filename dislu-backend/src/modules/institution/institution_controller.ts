import { StatusCodes, ReasonPhrases } from "http-status-codes";
import { HTTPError } from "../shared/error/http_error.js";
import { Id } from "../shared/utils/types.js";
import InstitutionRepository from "./institution_repository.js";
import {
  CreateInstitutionDTO,
  Institution,
  UpdateInstitutionDTO,
} from "./models/institution.js";
import UserController from "../user/user_controller.js";
import CourseController from "../course/course_controller.js";
import { Course } from "../course/models/course.js";
import { User } from "../user/models/user.js";
import { and, eq } from "drizzle-orm";
import { Roadmap } from "../roadmap/models/roadmap.js";
import RoadmapRepository from "../roadmap/roadmap_repository.js";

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

  public async update(
    update_institution_dto: UpdateInstitutionDTO
  ): Promise<Institution> {
    // Verificar que la institución existe
    const existing_institution = await this.repository.read_by_id(
      update_institution_dto.id
    );

    if (!existing_institution) {
      throw new HTTPError(StatusCodes.NOT_FOUND, "Institution not found");
    }

    // Crear el objeto actualizado solo con los campos proporcionados
    const updated_data: Institution = { ...existing_institution };

    if (update_institution_dto.name !== undefined) {
      updated_data.name = update_institution_dto.name;
    }

    if (update_institution_dto.domain !== undefined) {
      updated_data.domain = update_institution_dto.domain;
    }

    if (update_institution_dto.external_reference !== undefined) {
      updated_data.external_reference =
        update_institution_dto.external_reference;
    }

    const updated_institution = await this.repository.update(updated_data);

    if (!updated_institution) {
      throw new HTTPError(
        StatusCodes.INTERNAL_SERVER_ERROR,
        "Failed to update institution"
      );
    }

    return updated_institution;
  }

  public async list_professors(id: Id): Promise<any[]> {
    return await this.repository.list_professors(id);
  }

  public async list_students(id: Id): Promise<any[]> {
    return await this.repository.list_students(id);
  }

  public async list_roadmaps(id: Id): Promise<any[]> {
    return await this.repository.list_roadmaps(id);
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

  public async read_by_domain(
    domain_name: string
  ): Promise<Institution | undefined> {
    const institution = await this.repository.read_by_one(
      eq(this.repository.table.domain, domain_name)
    );
    //if (!institution) throw new HTTPError(StatusCodes.INTERNAL_SERVER_ERROR, "There is not an institution associated with the domain of the user");
    return institution;
  }

  public async get_external(id: Id): Promise<Institution> {
    const institution = await this.repository.read_by_one(
      eq(this.repository.table.external_reference, id),
      undefined
    );
    if (!institution) {
      throw new HTTPError(StatusCodes.NOT_FOUND, "The institution wasnt found");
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
  /*
  public async institution_admin_data(user_id: Id) {
      const institution_id = await this.checkInstitutionCourseAdmin(user_id); 
      const institution_data = await this.read_by_id(institution_id);
      return institution_data;
  
    }*/

  public async checkInstitutionAdmin(user_id: Id): Promise<Institution> {
    console.log("Checking admin rights");
    const user_controller = new UserController();
    const user_data = await user_controller.read_by_id(user_id);
    if (!user_data.is_admin)
      throw new HTTPError(StatusCodes.FORBIDDEN, ReasonPhrases.FORBIDDEN);
    const institution_data = await this.read_by_id(user_data.institution_id);
    return institution_data;
  }

  public async getInstitutionCourses(id: Id): Promise<Course[]> {
    const course_controller = new CourseController();
    const institution_courses = await course_controller.get_institution_courses(
      id
    );

    return institution_courses;
  }

  public async getInstitutionUsers(id: Id): Promise<User[]> {
    const user_controller = new UserController();
    const institution_users = await user_controller.getInstitutionUsers(id);

    return institution_users;
  }
}

export default InstitutionController;
