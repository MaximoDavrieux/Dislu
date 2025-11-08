import "dotenv/config";
import { CreateUserDTO, User } from "../modules/user/models/user.js";
import { CreateInstitutionDTO } from "../modules/institution/models/institution.js";
import { create_institution } from "./institution/crear_instituciones.js";
import { create_user } from "./user/crear_usuario.js";
import { CreateCourseDTO } from "../modules/course/models/course.js";
import CourseController from "../modules/course/course_controller.js";
import UserController from "../modules/user/user_controller.js";
import AssignProfessorDTO from "../modules/user/models/assign_professor_dto.js";
import UserXCourseController from "../modules/user_x_course/user_x_course_controller.js";
import RoadmapController from "../modules/roadmap/roadmap_controller.js";
import { CreateRoadmapDTO } from "../modules/roadmap/models/roadmap.js";
import * as fs from "fs";
import * as path from "path";
import SubjectController from "../modules/subject/subject_controller.js";
import ExamController from "../modules/exam/exam_controller.js";
import InstitutionController from "../modules/institution/institution_controller.js";
import { CreateModelDTO } from "../modules/model/models/model.js";
import ModelController from "../modules/model/model_controller.js";

interface MulterFile {
  fieldname: string;
  originalname: string;
  encoding: string;
  mimetype: string;
  size: number;
  buffer: Buffer;
}

const student: User = {
  name: "Maximo",
  surname: "Davrieux",
  email: "mdavrieux@frba.utn.edu.ar",
  institution_id: "",
  password: "qwerty",
  id: "",
  created_at: new Date(),
  modified_at: new Date(),
  is_admin: false,
  banned: false,
  profile_picture: "",
  external_reference: "",
};

const professor: User = {
  name: "Gabriela",
  surname: "Salem",
  email: "gsalem@frba.utn.edu.ar",
  institution_id: "",
  password: "qwerty",
  id: "",
  created_at: new Date(),
  modified_at: new Date(),
  is_admin: true,
  banned: false,
  profile_picture: "",
  external_reference: "",
};

const course_controller = new CourseController();
const user_controller = new UserController();
const user_x_course_controller = new UserXCourseController();
const roadmap_controller = new RoadmapController();
const subject_controller = new SubjectController();
const exam_controller = new ExamController();
const institution_controller = new InstitutionController();
const model_controller = new ModelController();

async function main() {
  //Crear Institucion
  const create_institution_custom_domain_dto: CreateInstitutionDTO = {
    name: "Universidad Tecnologica Nacional",
    domain: "frba.utn.edu.ar",
  };
  const institution_id = await institution_controller.create(
    create_institution_custom_domain_dto
  );
  const institution = await institution_controller.read_by_id(institution_id);
  student.institution_id = institution.id;
  professor.institution_id = institution.id;
  console.log("\n\nSe crea la institucion: \n");
  console.log(institution);

  //Crear Curso
  const create_course_dto: CreateCourseDTO = {
    name: "Matematica Superior",
    institution_id: institution.id,
    matriculation_key: "0123456789",
  };

  const course_id = await course_controller.create(create_course_dto);
  const course = await course_controller.read_by_id(course_id);
  console.log("\n\nSe crea el curso: \n");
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
  console.log("\n\nSe crea el usuario alumno: \n");
  console.log(await user_controller.read_by_id(student.id));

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
  console.log("\n\nSe crea el usuario profesor: \n");
  console.log(await user_controller.read_by_id(professor.id));

  //Asigar profesor al Curso
  const assign_professor_dto: AssignProfessorDTO = {
    user_id: professor.id,
    course_id: course.id,
  };
  const professor_x_course_id = await user_controller.assign_professor(
    assign_professor_dto
  );
  const professor_x_course = await user_x_course_controller.read_by_id(
    professor_x_course_id
  );
  console.log("\n\nSe asigna el profesor al curso: \n");
  console.log(professor_x_course);

  //Crear Roadmap
  const create_roadmap_dto: CreateRoadmapDTO = {
    course_id: course.id,
    name: "Roadmap prueba",
    description: "Roadmap de prueba",
    professor_prompt: "",
    corpus_name: "Prueba",
  };
  const roadmap_id = await roadmap_controller.create(create_roadmap_dto);
  const roadmap = await roadmap_controller.read_by_id(roadmap_id);
  console.log("\n\nSe crea el roadmap: \n");
  console.log(roadmap);

  //Cargar material en el roadmap
  const pdfPath = "./src/test/object_storage/unidad2.pdf";
  const pdfBuffer = fs.readFileSync(pdfPath);

  // Simulate a Multer file object
  const multerFile: MulterFile = {
    fieldname: "file", // The field name in the form
    originalname: "unidad2.pdf", // Original filename
    encoding: "7bit", // File encoding
    mimetype: "application/pdf", // MIME type
    size: pdfBuffer.length, // File size in bytes
    buffer: pdfBuffer, // The file buffer
  };

  const upload_SM_res = await roadmap_controller.upload_study_material(
    roadmap.id,
    multerFile
  );
  console.log("\n\nSe carga el material y obtenemos la respuesta: \n");
  console.log(upload_SM_res);

  //Creando models

  const create_subject_dto: CreateModelDTO = {
    name: "generate_subjects", //Las otras opciones son: "generate_questions", "generate_evaluation", "tutor"
    model: "gemini-2.5-flash-lite",
    description: "description",
    system_prompt:
      "Devolveme un JSON formado con el nombre y la descripción de los distintos temas que encontraste en el prompt. Va a tener el formate [{name, description}}",
    system_prompt_agg:
      "Vas a seguir las siguientes instrucciones del profesor: ",
  };
  const subjects_model = await model_controller.create(create_subject_dto);
  console.log("Subject model created");
  console.log(subjects_model);

  const create_questions_dto: CreateModelDTO = {
    name: "generate_questions", //Las otras opciones son: "generate_questions", "generate_evaluation", "tutor"
    model: "gemini-2.5-flash-lite",
    description: "description",
    system_prompt: `Actúa como un generador de preguntas de evaluación para estudiantes, usando únicamente el contenido del corpus proporcionado. Tu objetivo es crear 10 preguntas para que los alumnos puedan autoevaluarse en base al contenido de estudio.
El tema a evaluar es: "{{TEMA}}", "{{DESCRIPCION}}"
Si el tema es "integrador", genera preguntas variadas sobre todo el contenido disponible.

Instrucciones:
- Usa exclusivamente el contenido del corpus proporcionado para formular las preguntas.
- Las preguntas deben ser claras y estar redactadas en español neutro.
- Varía los tipos de preguntas: opción múltiple.
- Asegúrate de que sean preguntas que permitan medir la comprensión del tema.
- No incluyas respuestas, solo las preguntas.
- Devuelve la respuesta en formato JSON válido, siguiendo la siguiente estructura:

[
    {
      "number": 1,
      "question_type": "MULTIPLE_CHOICE",
      "question": "¿Cuál es la principal función del sistema circulatorio?",
      "options": [
        "Transportar oxígeno y nutrientes",
        "Regular la temperatura corporal",
        "Producir hormonas",
        "Digestionar los alimentos"
      ],
     "correct_answer": 2
    },    // ...hasta llegar a 10 preguntas
]


IMPORTANTE: Devuelve exclusivamente el objeto JSON. No incluyas explicaciones, texto adicional ni comentarios fuera del JSON.`,
  };
  const questions = await model_controller.create(create_questions_dto);
  console.log("Questions model created");
  console.log(questions);

  const create_evaluations_dto: CreateModelDTO = {
    name: "generate_evaluations", //Las otras opciones son: "generate_questions", "generate_evaluation", "tutor"
    model: "gemini-2.5-flash-lite",
    description: "description",
    system_prompt: `Actúa como un corrector automático de respuestas estudiantiles. Recibirás:

1. Un conjunto de preguntas de evaluación (en formato JSON), generadas previamente.
2. Las respuestas dadas por el estudiante, cada una identificada por el mismo ID de la pregunta.
3. El corpus de estudio, ya cargado previamente (NO debes utilizar fuentes externas).

Tu tarea es corregir las respuestas del estudiante exclusivamente en base al contenido del corpus. Para cada pregunta, realiza lo siguiente:

- Evalúa si la respuesta es correcta, parcialmente correcta o incorrecta.
- Justifica brevemente por qué.
- Asigna una calificación entre 0 y 1 (donde 1 es completamente correcta, 0 parcialmente o incorrecta según justificación).
- No inventes contenido que no esté presente en el corpus.
- Usa español neutro.

Devuelve la información en formato JSON con esta estructura:

[
    {
      "id": 1,
      "respuesta_estudiante": "Transportar oxígeno y nutrientes",
      "evaluacion": "correcta",
      "justificacion": "La respuesta coincide con la función principal del sistema circulatorio, según el corpus.",
      "puntaje": 1
    },
    {
      "id": 2,
      "respuesta_estudiante": "Verdadero",
      "evaluacion": "incorrecta",
      "justificacion": "El ADN también puede encontrarse en las mitocondrias, según el corpus.",
      "puntaje": 0
    },
    {
      "id": 3,
      "respuesta_estudiante": "Son células que tienen núcleo",
      "evaluacion": "parcialmente correcta",
      "justificacion": "Es una definición válida pero incompleta según el contenido del corpus.",
      "puntaje": 0.5
    }
    // ...para todas las respuestas entregadas
]



IMPORTANTE:
- Devuelve exclusivamente el objeto JSON.
- No incluyas explicaciones, texto adicional ni comentarios fuera del JSON.`,
  };
  const evaluations_model = await model_controller.create(
    create_evaluations_dto
  );
  console.log("evaluations model created");
  console.log(evaluations_model);

  //Generar Roadmap (Las "Subjects" ya se generan aca dentro)
  const roadmap_generado_id = await roadmap_controller.generate_roadmap(
    roadmap.id
  );
  console.log("\n\nSe genera el Roadmap en base al material cargado: \n");
  console.log(await roadmap_controller.read_by_id(roadmap_generado_id));

  //Tomar el ID de uno de los "Subjects" generados y usarlo para Generar un examen
  const subject_id = (
    await subject_controller.get_subjects_in_roadmap(roadmap.id)
  )[0].id;
  const exam_id = await subject_controller.generate_exam(
    professor.id,
    subject_id
  );
  const exam = await exam_controller.read_by_id(exam_id);
  console.log("\n\nSe genera el examen: \n");
  console.log(exam);
}
main();
