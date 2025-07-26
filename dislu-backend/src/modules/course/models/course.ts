//import Professor from "../../professor/models/professor";
//import Student from "../../student/models/student";

class Course {
    name: string;
    assigned_professors:any;// Professor[];
    enrolled_students:any;// Student[];
    is_self_enrollment_allowed: boolean;

    constructor(
        name: string,
        assigned_professors:any,// Professor[] = [],
        enrolled_students: any,//Student[] = [],
        is_self_enrollment_allowed: boolean = false
    ) {
        this.name = name;
        this.assigned_professors = assigned_professors;
        this.enrolled_students = enrolled_students;
        this.is_self_enrollment_allowed = is_self_enrollment_allowed;
    }
}

export default Course;
