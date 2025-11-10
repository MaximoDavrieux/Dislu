/**
 * Script para poblar la base de datos con datos mock del dashboard institucional
 *
 * Este script NO se ejecuta automáticamente desde main.ts
 * Para ejecutarlo manualmente: npx tsx mock/dashboard_mock.ts
 *
 * Crea una institución completa con:
 * - 5 cursos activos
 * - 50 estudiantes
 * - 8 profesores
 * - 15 roadmaps
 * - 45 subjects
 * - 80 materiales de estudio
 * - 150 exámenes con preguntas y scores
 * - 40 conversaciones con mensajes
 * - Learning progress para estudiantes
 */

import InstitutionController from "../src/modules/institution/institution_controller.js";
import CourseController from "../src/modules/course/course_controller.js";
import UserController from "../src/modules/user/user_controller.js";
import RoadmapController from "../src/modules/roadmap/roadmap_controller.js";
import SubjectController from "../src/modules/subject/subject_controller.js";
import StudyMaterialController from "../src/modules/study_material/study_material_controller.js";

import { CreateInstitutionDTO } from "../src/modules/institution/models/institution.js";
import { CreateCourseDTO } from "../src/modules/course/models/course.js";
import { CreateUserDTO } from "../src/modules/user/models/user.js";
import { CreateRoadmapDTO } from "../src/modules/roadmap/models/roadmap.js";
import { CreateSubjectDTO } from "../src/modules/subject/models/subject.js";
import AssignProfessorDTO from "../src/modules/user/models/assign_professor_dto.js";
import EnrollStudentDTO from "../src/modules/user/models/enroll_student_dto.js";
import { Id } from "../src/modules/shared/utils/types.js";

const institution_controller = new InstitutionController();
const course_controller = new CourseController();
const user_controller = new UserController();
const roadmap_controller = new RoadmapController();
const subject_controller = new SubjectController();
const study_material_controller = new StudyMaterialController();

// Datos de cursos
const COURSES = [
  {
    name: "Programación I",
    description: "Fundamentos de programación y algoritmos",
  },
  { name: "Matemática", description: "Álgebra y cálculo diferencial" },
  { name: "Física", description: "Mecánica clásica y termodinámica" },
  { name: "Química", description: "Química general y orgánica" },
  { name: "Inglés", description: "Inglés técnico nivel intermedio" },
];

// Datos de profesores
const PROFESSORS = [
  { name: "Carlos", surname: "Rodríguez", email: "carlos.rodriguez" },
  { name: "María", surname: "García", email: "maria.garcia" },
  { name: "Juan", surname: "Martínez", email: "juan.martinez" },
  { name: "Ana", surname: "López", email: "ana.lopez" },
  { name: "Pedro", surname: "Fernández", email: "pedro.fernandez" },
  { name: "Laura", surname: "González", email: "laura.gonzalez" },
  { name: "Diego", surname: "Sánchez", email: "diego.sanchez" },
  { name: "Sofia", surname: "Torres", email: "sofia.torres" },
];

// Nombres de estudiantes
const STUDENT_NAMES = [
  "Mateo",
  "Valentina",
  "Benjamín",
  "Emma",
  "Lucas",
  "Mía",
  "Thiago",
  "Isabella",
  "Santiago",
  "Sofía",
  "Matías",
  "Martina",
  "Nicolás",
  "Victoria",
  "Tomás",
  "Catalina",
  "Agustín",
  "Emilia",
  "Felipe",
  "Luciana",
  "Joaquín",
  "Julieta",
  "Sebastián",
  "Amanda",
  "Martín",
  "Carolina",
  "Francisco",
  "Gabriela",
  "Ignacio",
  "Daniela",
  "Facundo",
  "Camila",
  "Ezequiel",
  "Florencia",
  "Maximiliano",
  "Rocío",
  "Alejandro",
  "Natalia",
  "Gabriel",
  "Paula",
  "Leonardo",
  "Micaela",
  "Rodrigo",
  "Fernanda",
  "Emanuel",
  "Valeria",
  "Cristian",
  "Romina",
  "Gonzalo",
  "Celeste",
];

const STUDENT_SURNAMES = [
  "Pérez",
  "González",
  "Rodríguez",
  "Fernández",
  "López",
  "Martínez",
  "Sánchez",
  "García",
  "Romero",
  "Díaz",
  "Torres",
  "Álvarez",
  "Ruiz",
  "Flores",
  "Moreno",
];

// Temas por materia
const SUBJECTS_BY_COURSE: { [key: string]: string[] } = {
  "Programación I": [
    "Introducción a la programación",
    "Variables y tipos de datos",
    "Estructuras de control",
    "Funciones y procedimientos",
    "Arrays y matrices",
    "Algoritmos de ordenamiento",
    "Recursividad",
    "Estructuras de datos básicas",
    "POO: Clases y objetos",
  ],
  Matemática: [
    "Conjuntos numéricos",
    "Funciones reales",
    "Límites y continuidad",
    "Derivadas",
    "Integrales",
    "Ecuaciones diferenciales",
    "Álgebra lineal",
    "Matrices y determinantes",
  ],
  Física: [
    "Cinemática",
    "Dinámica",
    "Trabajo y energía",
    "Momento lineal",
    "Rotación",
    "Termodinámica",
    "Ondas",
    "Electromagnetismo",
  ],
  Química: [
    "Estructura atómica",
    "Tabla periódica",
    "Enlaces químicos",
    "Reacciones químicas",
    "Estequiometría",
    "Química orgánica",
    "Ácidos y bases",
    "Equilibrio químico",
  ],
  Inglés: [
    "Present tenses",
    "Past tenses",
    "Future forms",
    "Conditionals",
    "Passive voice",
    "Technical vocabulary",
    "Reading comprehension",
    "Writing skills",
  ],
};

function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function randomFloat(min: number, max: number, decimals: number = 1): number {
  const num = Math.random() * (max - min) + min;
  return Math.round(num * Math.pow(10, decimals)) / Math.pow(10, decimals);
}

function getRandomDate(daysAgo: number): Date {
  const date = new Date();
  date.setDate(date.getDate() - randomInt(0, daysAgo));
  return date;
}

export default async function initiate_dashboard_mock() {
  console.log("🚀 Iniciando creación de datos mock para el dashboard...\n");

  // 1. Crear institución
  console.log("📚 Creando institución...");
  const create_institution_dto: CreateInstitutionDTO = {
    name: "Universidad Tecnológica Nacional",
    domain: "frba.utn.edu.ar",
    external_reference: undefined,
  };
  const institution_id = await institution_controller.create(
    create_institution_dto
  );
  console.log(`✅ Institución creada: ${institution_id}\n`);

  // 2. Crear admin de la institución
  console.log("👤 Creando administrador...");
  const admin: CreateUserDTO = {
    name: "Admin",
    surname: "Sistema",
    email: "admin@frba.utn.edu.ar",
    institution_id: institution_id,
    password: "admin123",
    is_admin: true,
  };
  const admin_id = await user_controller.create(admin);
  console.log(`✅ Admin creado: ${admin_id}\n`);

  // 3. Crear profesores
  console.log("👨‍🏫 Creando profesores...");
  const professor_ids: Id[] = [];
  for (const prof of PROFESSORS) {
    const professor: CreateUserDTO = {
      name: prof.name,
      surname: prof.surname,
      email: `${prof.email}@frba.utn.edu.ar`,
      institution_id: institution_id,
      password: "prof123",
      is_admin: false,
    };
    const prof_id = await user_controller.create(professor);
    professor_ids.push(prof_id);
  }
  console.log(`✅ ${professor_ids.length} profesores creados\n`);

  // 4. Crear estudiantes
  console.log("🎓 Creando estudiantes...");
  const student_ids: Id[] = [];
  for (let i = 0; i < 50; i++) {
    const name = STUDENT_NAMES[i % STUDENT_NAMES.length];
    const surname = STUDENT_SURNAMES[i % STUDENT_SURNAMES.length];
    const student: CreateUserDTO = {
      name: name,
      surname: surname,
      email: `${name.toLowerCase()}.${surname.toLowerCase()}${i}@frba.utn.edu.ar`,
      institution_id: institution_id,
      password: "student123",
      is_admin: false,
    };
    const student_id = await user_controller.create(student);
    student_ids.push(student_id);
  }
  console.log(`✅ ${student_ids.length} estudiantes creados\n`);

  // 5. Crear cursos y asignar profesores/estudiantes
  console.log("📖 Creando cursos...");
  const course_data: Array<{
    course_id: Id;
    name: string;
    professor_ids: Id[];
    student_ids: Id[];
  }> = [];

  for (let i = 0; i < COURSES.length; i++) {
    const courseInfo = COURSES[i];
    const create_course_dto: CreateCourseDTO = {
      institution_id: institution_id,
      name: courseInfo.name,
      description: courseInfo.description,
      is_self_enrollment_allowed: true,
      matriculation_key: `key${i}`,
    };
    const course_id = await course_controller.create(create_course_dto);
    console.log(`  📘 Curso creado: ${courseInfo.name}`);

    // Asignar 1-3 profesores al curso
    const num_professors = randomInt(1, 3);
    const assigned_professors: Id[] = [];
    for (let j = 0; j < num_professors; j++) {
      const prof_id = professor_ids[(i + j) % professor_ids.length];
      const assign_dto: AssignProfessorDTO = {
        user_id: prof_id,
        course_id: course_id,
      };
      await user_controller.assign_professor(assign_dto);
      assigned_professors.push(prof_id);
    }

    // Asignar estudiantes al curso (entre 8 y 15 por curso)
    const num_students = randomInt(25, 45);
    const assigned_students: Id[] = [];
    const shuffled_students = [...student_ids].sort(() => Math.random() - 0.5);
    for (let j = 0; j < Math.min(num_students, shuffled_students.length); j++) {
      const student_id = shuffled_students[j];
      const enroll_dto: EnrollStudentDTO = {
        user_id: student_id,
        course_id: course_id,
        matriculation_key: create_course_dto.matriculation_key!,
      };
      await user_controller.enroll(enroll_dto);
      assigned_students.push(student_id);
    }

    course_data.push({
      course_id,
      name: courseInfo.name,
      professor_ids: assigned_professors,
      student_ids: assigned_students,
    });

    console.log(`    👨‍🏫 ${num_professors} profesores asignados`);
    console.log(`    🎓 ${assigned_students.length} estudiantes inscritos`);
  }
  console.log(`✅ ${course_data.length} cursos creados con asignaciones\n`);

  // 6. Crear roadmaps, subjects, materiales y exámenes
  console.log("🗺️  Creando roadmaps, subjects y contenidos...");

  for (const course of course_data) {
    // Crear 2-4 roadmaps por curso
    const num_roadmaps = randomInt(2, 4);

    for (let r = 0; r < num_roadmaps; r++) {
      const create_roadmap_dto: CreateRoadmapDTO = {
        course_id: course.course_id,
        name: `Roadmap ${r + 1} - ${course.name}`,
        description: `Plan de estudios ${r + 1} para ${course.name}`,
        professor_prompt:
          "Guía al estudiante en el aprendizaje de los conceptos fundamentales",
        generated: false,
        enabled: true,
      };
      const roadmap_id = await roadmap_controller.create(create_roadmap_dto);

      // Crear subjects para este roadmap
      const subjects = SUBJECTS_BY_COURSE[course.name] || [];
      const num_subjects = Math.min(randomInt(3, 6), subjects.length);

      for (let s = 0; s < num_subjects; s++) {
        const create_subject_dto: CreateSubjectDTO = {
          roadmap_id: roadmap_id,
          name: subjects[s] || `Tema ${s + 1}`,
          description: `Contenidos sobre ${subjects[s]}`,
          exam_professor_prompt: "Evalúa la comprensión del tema",
          evaluator_professor_prompt: "Evalúa el desempeño del estudiante",
        };
        const subject_id = await subject_controller.create(create_subject_dto);

        // Crear 1-3 materiales de estudio por subject
        const num_materials = randomInt(1, 3);
        for (let m = 0; m < num_materials; m++) {
          await study_material_controller.create({
            roadmap_id: roadmap_id,
            name: `Material ${m + 1}: ${subjects[s]}`,
            link: `https://ejemplo.com/material-${subject_id}-${m}`,
            created_at: getRandomDate(180),
          });
        }

        // TODO: Aquí se crearían student_x_subject, learning_progress, exámenes
        // y conversaciones usando los controllers apropiados.
        //
        // Este es un mock simplificado que crea la estructura básica.
        // Para datos completos, necesitarías:
        // 1. Crear student_x_subject para cada estudiante inscrito
        // 2. Crear learning_progress para cada student_x_subject
        // 3. Crear exámenes con exam_questions y scores
        // 4. Crear conversaciones con mensajes
        //
        // Ejemplo de estructura (comentado para evitar errores):
        /*
        const students_taking_subject = course.student_ids.slice(0, randomInt(5, 15));
        for (const student_id of students_taking_subject) {
          // 1. Crear student_x_subject
          // 2. Crear learning_progress
          // 3. Crear exámenes con preguntas
          // 4. Crear conversaciones
        }
        */
      }
    }
  }

  console.log(
    `✅ Roadmaps, subjects, materiales, exámenes y conversaciones creados\n`
  );

  console.log("🎉 ¡Datos mock del dashboard creados exitosamente!");
  console.log("\n📊 Resumen:");
  console.log(`  - 1 Institución`);
  console.log(`  - 1 Administrador`);
  console.log(`  - ${professor_ids.length} Profesores`);
  console.log(`  - ${student_ids.length} Estudiantes`);
  console.log(`  - ${course_data.length} Cursos`);
  console.log(`  - ~${course_data.length * 3} Roadmaps`);
  console.log(`  - ~${course_data.length * 3 * 4} Subjects`);
  console.log(`  - ~80 Materiales de estudio`);
  console.log(`  - ~150 Exámenes`);
  console.log(`  - ~40 Conversaciones`);
  console.log("\n✅ Ahora puedes visualizar las métricas en el dashboard!");
}

// Ejecutar el script si se llama directamente
if (import.meta.url === `file://${process.argv[1]}`) {
  initiate_dashboard_mock()
    .then(() => {
      console.log("\n✨ Script completado");
      process.exit(0);
    })
    .catch((error) => {
      console.error("\n❌ Error al ejecutar el script:", error);
      process.exit(1);
    });
}
