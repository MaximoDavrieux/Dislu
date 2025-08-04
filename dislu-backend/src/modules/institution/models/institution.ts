import Params from "../../shared/models/params.js";
import InstitutionParamas from "./institution_params.js";

class Institution {
  id?: number;
  name: string;
  created_at?: Date;
  modified_at?: Date;

  constructor({ id, name, created_at, modified_at }: Params<Institution>) {
    this.id = id;
    this.name = name;
    this.created_at = created_at;
    this.modified_at = modified_at;
  }
}

export default Institution;
