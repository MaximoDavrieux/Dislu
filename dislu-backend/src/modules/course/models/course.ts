import Params from "../../shared/models/params.js";
import CourseParamas from "./course_params.js";

class Course {
  id?: number;
  name: string;
  institution_id: number;
  is_self_enrollment_allowed?: boolean;
  matriculation_key?: string;
  created_at?: Date;
  modified_at?: Date;

  constructor({
    id,
    name,
    institution_id,
    is_self_enrollment_allowed = false,
    matriculation_key = undefined,
    created_at,
    modified_at,
  }: Params<Course>) {
    this.id = id;
    this.name = name;
    this.institution_id = institution_id;
    this.is_self_enrollment_allowed = is_self_enrollment_allowed;
    this.matriculation_key = matriculation_key;
    this.created_at = created_at;
    this.modified_at = modified_at;
  }

  public validate_matriculation_key(matriculation_key: string | undefined) {
    return this.matriculation_key === matriculation_key;
  }
}

export default Course;
