import { Id } from "../../shared/utils/types.js";

interface EnrollStudentDTO {
  user_id: Id;
  course_id: Id;
  matriculation_key?: string;
}

export default EnrollStudentDTO;
