import "dotenv/config";
import { drizzle } from "drizzle-orm/node-postgres";
import InstitutionController from "./modules/institution/institution_controller.js";
import CourseController from "./modules/course/course_controller.js";
import {
  courses_table,
  users_table,
} from "./persistence/drizzle_orm/schema.js";
import { Course, CreateCourseDTO } from "./modules/course/models/course.js";
import {
  Institution,
  CreateInstitutionDTO,
} from "./modules/institution/models/institution.js";
import { CreateUserDTO } from "./modules/user/models/user.js";
import UserController from "./modules/user/user_controller.js";
import EnrollStudentDTO from "./modules/user/models/enroll_student_dto.js";
import ObjectStorage from "./persistence/object_storage/object_storage.js";
import { User } from "./modules/user/models/user.js";
import AssignProfessorDTO from "./modules/user/models/assign_professor_dto.js";
import UserXCourseController from "./modules/user_x_course/user_x_course_controller.js";
import { CreateModelDTO } from "./modules/model/models/model.js";
import ModelController from "./modules/model/model_controller.js";

const institution_controller = new InstitutionController();
const course_controller = new CourseController();
const user_controller = new UserController();

const db = drizzle(process.env.DB_URL!);
async function main() {
  const object_storage = new ObjectStorage();
  const create_institution_dto: CreateInstitutionDTO = {
    name: "UTN",
    domain: "frba.utn.edu.ar",
  };
  const institution_id = await institution_controller.create(
    create_institution_dto
  );
  console.log("Institution created %s", institution_id);

  const institution = await institution_controller.read_by_id(institution_id);
  console.log(institution);

  const create_course_dto: CreateCourseDTO = {
    institution_id: institution.id!,
    name: "curso",
    is_self_enrollment_allowed: true,
    matriculation_key: "a",
  };
  const course_id = await course_controller.create(create_course_dto);
  console.log("Course created %s", course_id);

  const course = await course_controller.read_by_id(course_id);
  console.log(course);

  /*
  
    const create_user_dto: CreateUserDTO = {
      name: "nico",
      surname: "garcia",
      institution_id: institution_id,
      email: "pepito2@gmail.com",
      password: "1234",
    };
    const user_id = await user_controller.create(create_user_dto);
    console.log("User created %s", user_id);
  
    await user_controller.login(create_user_dto.email, create_user_dto.password);
  
    const enroll_student_dto: EnrollStudentDTO = {
      user_id: user_id,
      course_id: course_id,
      matriculation_key: "a",
    };
  
    const student_enrollment = await user_controller.enroll(enroll_student_dto);
    console.log(student_enrollment);
  
  */
  const professor: User = {
    name: "Gabriela",
    surname: "Salem",
    email: "gsalem@frba.utn.edu.ar",
    institution_id: institution_id,
    password: "qwerty",
    id: "",
    created_at: new Date(),
    modified_at: new Date(),
    is_admin: true,
    banned: false,
    profile_picture: "",
    external_reference: null,
  };

  const create_course_dto2: CreateCourseDTO = {
    name: "Matematica Superior",
    institution_id: institution.id,
    matriculation_key: "0123456789",
  };
  const course_id2 = await course_controller.create(create_course_dto);

  const create_professor_dto: CreateUserDTO = {
    name: professor.name,
    surname: professor.surname,
    email: professor.email,
    institution_id: professor.institution_id,
    password: professor.password,
    is_admin: professor.is_admin,
  };
  professor.id = await user_controller.create(create_professor_dto);
  console.log("\n\nSe crea el usuario profesor: \n");
  console.log(await user_controller.read_by_id(professor.id));

  const assign_professor_dto: AssignProfessorDTO = {
    user_id: professor.id,
    course_id: course.id,
  };

  const assign_professor_dto2: AssignProfessorDTO = {
    user_id: professor.id,
    course_id: course_id2,
  };
  const professor_x_course_id = await user_controller.assign_professor(
    assign_professor_dto
  );

  const user_x_course_controller = new UserXCourseController();
  const professor_x_course = await user_x_course_controller.read_by_id(
    professor_x_course_id
  );
  console.log("\n\nSe asigna el profesor al curso: \n");
  console.log(professor_x_course);
  const model_controller = new ModelController();
  const create_model_dto: CreateModelDTO = {
    name: "generate_subjects", //Las otras opciones son: "generate_questions", "generate_evaluation", "tutor"
    model: "gemini-2.5-flash-lite",
    description: "description",
    system_prompt:
      'Tu tarea es identificar los temas principales tratados en el corpus.\n\nPara cada tema:\n\nProporciona un nombre claro y representativo.\n\nRedacta una descripción breve y concisa basada exclusivamente en el contenido del corpus, explicando el tema, su relevancia o aplicación en el contexto del curso.\n\nDevuelve únicamente un JSON con el siguiente formato:\n\n[\n  {\n    "name": "Nombre del tema 1",\n    "description": "Descripción clara y concisa del tema 1."\n  },\n  {\n    "name": "Nombre del tema 2",\n    "description": "Descripción clara y concisa del tema 2."\n  }\n  // etc.\n]\n\nNo incluyas ningún texto adicional antes o después del JSON.\nUsa únicamente información del corpus. No inventes ni incluyas contenido que no esté presente en el material proporcionado.\nSi un tema está presente en múltiples secciones del corpus, agrúpalo bajo un solo nombre y haz una descripción general.',
    system_prompt_agg:
      "Vas a seguir las siguientes instrucciones del profesor: ",
  };
  const response = await model_controller.create(create_model_dto);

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
}

//main();
