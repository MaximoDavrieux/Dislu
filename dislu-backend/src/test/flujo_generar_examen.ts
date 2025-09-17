import "dotenv/config";
import {CreateUserDTO, User} from "../modules/user/models/user.js";
import {CreateInstitutionDTO} from "../modules/institution/models/institution.js";
import {create_institution} from "./institution/crear_instituciones.js";
import {create_user} from "./user/crear_usuario.js";
import {CreateCourseDTO} from "../modules/course/models/course.js";
import CourseController from "../modules/course/course_controller.js";
import UserController from "../modules/user/user_controller.js";
import AssignProfessorDTO from "../modules/user/models/assign_professor_dto.js";
import UserXCourseController from "../modules/user_x_course/user_x_course_controller.js";
import RoadmapController from "../modules/roadmap/roadmap_controller.js";
import {CreateRoadmapDTO} from "../modules/roadmap/models/roadmap.js";
import * as fs from 'fs';
import * as path from 'path';
import SubjectController from "../modules/subject/subject_controller.js";
import ExamController from "../modules/exam/exam_controller.js";
import InstitutionController from "../modules/institution/institution_controller.js";


const student: User = {
    name: "Maximo",
    surname: "Davrieux",
    email: "mdavrieux@frba.utn.edu.ar",
    institution_id: "",
    password: "qwerty",
    id: "",
    created_at: undefined,
    modified_at: undefined,
    is_admin: false,
    banned: false
};

const professor: User = {
    name: "Gabriela",
    surname: "Salem",
    email: "gsalem@frba.utn.edu.ar",
    institution_id: "",
    password: "qwerty",
    id: "",
    created_at: undefined,
    modified_at: undefined,
    is_admin: true,
    banned: false
};

const course_controller = new CourseController();
const user_controller = new UserController();
const user_x_course_controller = new UserXCourseController();
const roadmap_controller = new RoadmapController();
const subject_controller = new SubjectController();
const exam_controller = new ExamController();
const institution_controller = new InstitutionController();

async function main() {
//Crear Institucion
    const create_institution_custom_domain_dto: CreateInstitutionDTO = {
        name: "Universidad Tecnologica Nacional",
        domain: "frba.utn.edu.ar",
    };
    const institution_id = await institution_controller.create(create_institution_custom_domain_dto);
    const institution = await institution_controller.read_by_id(institution_id);
    student.institution_id = institution.id;
    professor.institution_id = institution.id;
    console.log("\n\nSe crea la institucion: \n")
    console.log(institution);

//Crear Curso
    const create_course_dto : CreateCourseDTO = {
        name: "Matematica Superior",
        institution_id: institution.id,
        matriculation_key: "0123456789",
    };

    const course_id = await course_controller.create(create_course_dto);
    const course = await course_controller.read_by_id(course_id);
    console.log("\n\nSe crea el curso: \n")
    console.log(course);

//Crear Usuario Estudiante
    const create_student_dto: CreateUserDTO = {
        name: student.name,
        surname: student.surname,
        email: student.email,
        institution_id: student.institution_id,
        password: student.password,
        is_admin: student.is_admin,
    };
    student.id = await create_user(create_student_dto);
    console.log("\n\nSe crea el usuario alumno: \n")
    console.log(user_controller.read_by_id(student.id));

//Crear usuario Profesor
    const create_professor_dto: CreateUserDTO = {
        name: professor.name,
        surname: professor.surname,
        email: professor.email,
        institution_id: professor.institution_id,
        password: professor.password,
        is_admin: professor.is_admin,
    };
    professor.id = await create_user(create_professor_dto);
    console.log("\n\nSe crea el usuario profesor: \n")
    console.log(user_controller.read_by_id(professor.id));

//Asigar profesor al Curso
    const assign_professor_dto : AssignProfessorDTO = {
        user_id: professor.id,
        course_id: course.id
    }
    const professor_x_course_id = await user_controller.assign_professor(assign_professor_dto);
    const professor_x_course = await  user_x_course_controller.read_by_id(professor_x_course_id);
    console.log("\n\nSe asigna el profesor al curso: \n")
    console.log(professor_x_course);

//Crear Roadmap
    const create_roadmap_dto : CreateRoadmapDTO = {
            course_id: course.id,
            name: "Roadmap prueba",
            description: "Roadmap de prueba",
            professor_prompt: "",
            corpus_name: "Prueba",
    };
    const roadmap_id = await roadmap_controller.create(create_roadmap_dto)
    const roadmap = await roadmap_controller.read_by_id(roadmap_id);
    console.log("\n\nSe crea el roadmap: \n")
    console.log(roadmap);

//Cargar material en el roadmap
    const filePath = 'C:/Users/maxid/Downloads/i-polis.pdf';
    const fileBuffer = fs.readFileSync(filePath);
    const file = {
        originalname: path.basename(filePath), // 'archivo.pdf'
        size: fileBuffer.length,
        buffer: fileBuffer
    };

    const upload_SM_res = await roadmap_controller.upload_study_material(roadmap.id, file);
    console.log("\n\nSe carga el material y obtenemos la respuesta: \n")
    console.log(upload_SM_res);


//Generar Roadmap (Las "Subjects" ya se generan aca dentro)
    const roadmap_generado_id = await roadmap_controller.generate_roadmap(roadmap.id);
    console.log("\n\nSe genera el Roadmap en base al material cargado: \n")
    console.log(roadmap_controller.read_by_id(roadmap_generado_id));

//Tomar el ID de uno de los "Subjects" generados y usarlo para Generar un examen
    const subject_id = (await subject_controller.get_subjects_in_roadmap(roadmap.id))[0].id;
    const exam_id = await subject_controller.generate_exam(professor.id, subject_id);
    const exam = await exam_controller.read_by_id(exam_id);
    console.log("\n\nSe genera el examen: \n")
    console.log(exam);
}
main();