import Repository from "../shared/repository.js";
import { institution_table } from "../../persistence/schema.js";
import Institution from "./models/institution.js";

class InstitutionRepository extends Repository<Institution> {
  table = institution_table; //Acá lo obligo a poner el table asignandolo como un atributo abstracto en Repository
  //Esto ya toma el CRUD del repository
  //Repositry recibe como parametro Course (parametro de tipo)
}

export default InstitutionRepository;
