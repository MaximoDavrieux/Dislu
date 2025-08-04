//import Professor from "../../professor/models/professor";
//import Student from "../../student/models/student";

class Course {
  name: string;
  assigned_professors: any; // Professor[];
  enrolled_students: any; // Student[];
  is_self_enrollment_allowed: boolean;
  matriculation_key: string;

  constructor(
    name: string,
    assigned_professors: any, // Professor[] = [],
    enrolled_students: any, //Student[] = [],
    is_self_enrollment_allowed: boolean = false,
    matriculation_key?: string
  ) {
    this.name = name;
    this.assigned_professors = assigned_professors;
    this.enrolled_students = enrolled_students;
    this.is_self_enrollment_allowed = is_self_enrollment_allowed;

    if (matriculation_key !== undefined) {
      this.matriculation_key = matriculation_key;
    }
  }

  validate_matriculation_key(matriculation_key: string | undefined) {
    return this.matriculation_key === matriculation_key;
  }
}

export default Course;
