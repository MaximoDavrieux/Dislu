import { sql, SQL, eq } from "drizzle-orm";
import {
  integer,
  boolean,
  pgEnum,
  pgTable,
  primaryKey,
  timestamp,
  varchar,
  text,
  uuid,
  numeric,
  PgTableWithColumns,
  json,
  pgView,
  doublePrecision,
  real,
} from "drizzle-orm/pg-core";
//TODO: Separar este archivo en un directorio the schema para no tener las views y las tablas juntas
export const role_enum = pgEnum("role", ["STUDENT", "PROFESSOR"]);

export const users_table = pgTable("users", {
  id: uuid().primaryKey().defaultRandom(),
  institution_id: uuid()
    .references(() => institution_table.id)
    .notNull(),
  is_admin: boolean().default(false),
  name: varchar({ length: 100 }).notNull(),
  surname: varchar({ length: 100 }).notNull(),
  email: varchar({ length: 100 }).unique().notNull(),
  password: varchar({ length: 100 }),
  banned: boolean().default(false),
  external_reference: text(),
  created_at: timestamp().notNull().defaultNow(),
  modified_at: timestamp().notNull().defaultNow(),
  profile_picture: varchar({ length: 200 }),
});

export const user_x_course_table = pgTable("user_x_course", {
  //FIX: Id esta de mas. Con user_id y course_id ya estaria la PK
  //Asi te deja meterte mas de una vez a un curso
  id: uuid().primaryKey().defaultRandom(),
  user_id: uuid("user_id").references(() => users_table.id),
  course_id: uuid("course_id").references(() => courses_table.id),
  role: role_enum(),
  banned: boolean().default(false),
  created_at: timestamp().notNull().defaultNow(),
  modified_at: timestamp().notNull().defaultNow(),
});
//TODO: Agregar campo descripcion
export const courses_table = pgTable("courses", {
  id: uuid().primaryKey().defaultRandom(),
  name: varchar({ length: 100 }).notNull(),
  description: varchar({ length: 255 }),
  institution_id: uuid()
    .references(() => institution_table.id)
    .notNull(),
  is_self_enrollment_allowed: boolean().notNull().default(false),
  matriculation_key: varchar({ length: 10 }),
  external_reference: text(),
  created_at: timestamp().notNull().defaultNow(),
  modified_at: timestamp().notNull().defaultNow(),
  image_link: varchar({ length: 200 }),
});

export const institution_table = pgTable("institution", {
  id: uuid().primaryKey().defaultRandom(),
  name: varchar({ length: 100 }).notNull(),
  domain: varchar({ length: 100 }),
  external_reference: text(),
  created_at: timestamp().notNull().defaultNow(),
  modified_at: timestamp().notNull().defaultNow(),
});

export const roadmap_table = pgTable("roadmap", {
  id: uuid().primaryKey().defaultRandom(),
  course_id: uuid()
    .references(() => courses_table.id)
    .notNull(),
  name: varchar({ length: 100 }).notNull(),
  description: text().notNull(),
  professor_prompt: text(),
  generated: boolean().default(false),
  enabled: boolean().default(true),
  corpus_name: varchar({ length: 100 }),
  external_reference: text(),
  created_at: timestamp().notNull().defaultNow(),
  modified_at: timestamp().notNull().defaultNow(),
});

export const study_material_table = pgTable("study_material", {
  id: uuid().primaryKey().defaultRandom(),
  roadmap_id: uuid()
    .references(() => roadmap_table.id)
    .notNull(),
  name: varchar({ length: 100 }).notNull(),
  link: varchar({ length: 200 }),
  created_at: timestamp().notNull().defaultNow(),
  modified_at: timestamp().notNull().defaultNow(),
});

//NOTE: Agregar un numero para ordenar los temas
export const subject_table = pgTable("subject", {
  id: uuid().primaryKey().defaultRandom(),
  roadmap_id: uuid()
    .references(() => roadmap_table.id)
    .notNull(),
  name: varchar({ length: 100 }).notNull(),
  exam_professor_prompt: text(),
  evaluator_professor_prompt: text(),
  description: text().notNull(),
  created_at: timestamp().notNull().defaultNow(),
  modified_at: timestamp().notNull().defaultNow(),
});

export const student_x_subject_table = pgTable("student_x_subject", {
  id: uuid().primaryKey().defaultRandom(),
  student_id: uuid()
    .references(() => user_x_course_table.id)
    .notNull(),
  subject_id: uuid()
    .references(() => subject_table.id)
    .notNull(),
  actual_learning_progress: uuid(), //.references(() => learning_progress_table.id) <- Lo dejo comentado para no generar una dependencia circular
  created_at: timestamp().notNull().defaultNow(),
  modified_at: timestamp().notNull().defaultNow(),
});

export const learning_progress_table = pgTable("learning_progress", {
  id: uuid().primaryKey().defaultRandom(),
  student_x_subject_id: uuid()
    .references(() => student_x_subject_table.id)
    .notNull(),
  completition_level: integer().notNull(),
  justification: text().notNull(),
  need_to_reforce: text().notNull(),
  created_at: timestamp().notNull().defaultNow(),
  modified_at: timestamp().notNull().defaultNow(),
});

export const exam_table = pgTable("exam", {
  id: uuid().primaryKey().defaultRandom(),
  student_x_subject_id: uuid()
    .references(() => student_x_subject_table.id)
    .notNull(),
  target_learning_progress: uuid().references(() => learning_progress_table.id),
  result_learning_progress: uuid().references(() => learning_progress_table.id),
  description: text(),
  created_at: timestamp().notNull().defaultNow(),
  modified_at: timestamp().notNull().defaultNow(),
});

export const question_type_enum = pgEnum("question_type", [
  "MULTIPLE_CHOICE",
  "WRITTEN",
  "TRUE_OR_FALSE",
]);

export const exam_question_table = pgTable("exam_question", {
  id: uuid().primaryKey().defaultRandom(),
  exam_id: uuid()
    .references(() => exam_table.id)
    .notNull(),
  number: integer(),
  question: text().notNull(),
  question_type: question_type_enum().notNull(),
  options: json().$type<string[]>(),
  correct_answer: integer(),
  student_answer: text(),
  devolution: text(),
  score: real(),
  created_at: timestamp().notNull().defaultNow(),
  modified_at: timestamp().notNull().defaultNow(),
});

export const conversation_table = pgTable("conversation", {
  id: uuid().primaryKey().defaultRandom(),
  user_id: uuid()
    .references(() => user_x_course_table.id)
    .notNull(),
  roadmap_id: uuid()
    .references(() => roadmap_table.id)
    .notNull(),
  title: text(),
  created_at: timestamp().notNull().defaultNow(),
  modified_at: timestamp().notNull().defaultNow(),
});

export const conversation_actor_enum = pgEnum("conversation_actor", [
  "model",
  "user",
]);

export const message_table = pgTable("message", {
  id: uuid().primaryKey().defaultRandom(),
  conversation_id: uuid()
    .references(() => conversation_table.id)
    .notNull(),
  conversation_actor: conversation_actor_enum().notNull(),
  message: text().notNull(),
  created_at: timestamp().notNull().defaultNow(),
  modified_at: timestamp().notNull().defaultNow(),
});

export const model_table = pgTable("model", {
  id: uuid().primaryKey().defaultRandom(),
  name: varchar({ length: 100 }).notNull(),
  description: text().notNull(),
  model: varchar({ length: 100 }).notNull(),
  system_prompt: text().notNull(),
  system_prompt_agg: text(),
  prompt_variables: json(),
  maxOutputTokens: integer(),
  temperature: numeric<"number">({ precision: 3, scale: 1 }),
  topP: numeric<"number">({ precision: 3, scale: 2 }),
  stopSequences: text(),
  thinkingBudget: integer(),
  enabled: boolean().default(true),
  created_at: timestamp().notNull().defaultNow(),
  modified_at: timestamp().notNull().defaultNow(),
});

export const institution_allowed_email_table: PgTableWithColumns<any> = pgTable(
  "institution_allowed_email",
  {
    id: uuid().primaryKey().defaultRandom(),
    institution_id: uuid()
      .references(() => institution_table.id)
      .notNull(),
    allowed_email: varchar({ length: 100 }).notNull(),
    created_at: timestamp().notNull().defaultNow(),
    modified_at: timestamp().notNull().defaultNow(),
  }
);

export const institution_courses = pgView("institution_courses").as((qb) =>
  qb
    .select({
      course_id: courses_table.id,
      course_name: courses_table.name,
      institution_name: sql`${institution_table.name}`.as("institution_name"),
    })
    .from(courses_table)
    .fullJoin(
      institution_table,
      eq(courses_table.institution_id, institution_table.id)
    )
);

export const courses_user_x_course_view = pgView(
  "courses_user_x_course_view"
).as((qb) =>
  qb
    .select({
      user_id: user_x_course_table.user_id,
      course_id: courses_table.id,
      course_name: courses_table.name,
      course_description: sql`${courses_table.description}`.as(
        "course_description"
      ),
      //instituion: courses_table.institution_id,
      banned: sql`${user_x_course_table.banned}`.as("banned"),
      role: sql`${user_x_course_table.role}`.as("role"),
      registration_data: user_x_course_table.created_at,
      image_link: sql`${courses_table.image_link}`.as("image_link"),
    })
    .from(courses_table)
    .fullJoin(
      user_x_course_table,
      eq(courses_table.id, user_x_course_table.course_id)
    )
);

export const user_x_subject_view = pgView("user_x_subject_view").as((qb) =>
  qb
    .select({
      user_id: sql`${user_x_course_table.user_id}`.as("student_id"),
      subject_id: sql`${subject_table.id}`.as("id"),
      roadmap_id: sql`${subject_table.roadmap_id}`.as("roadmap_id"),
      subject_name: subject_table.name,
      description: subject_table.description,
      //instituion: courses_table.institution_id,
      progress: sql`${learning_progress_table.completition_level}`.as(
        "learning_progress"
      ),
      justification: sql`${learning_progress_table.justification}`.as(
        "justifcation"
      ),
      need_to_reforce: sql`${learning_progress_table.need_to_reforce}`.as(
        "need_to_reforce"
      ),
      student_x_subject_id: sql`${student_x_subject_table.id}`.as(
        "student_x_subject_id"
      ),
    })
    .from(subject_table)
    .leftJoin(
      student_x_subject_table,
      eq(subject_table.id, student_x_subject_table.subject_id)
    )
    .leftJoin(
      user_x_course_table,
      eq(user_x_course_table.id, student_x_subject_table.student_id)
    )
    .leftJoin(
      learning_progress_table,
      eq(
        learning_progress_table.id,
        student_x_subject_table.actual_learning_progress
      )
    )
);

export const student_profesor_view = pgView("student_profesor_view").as((qb) =>
  qb
    .select({
      user_id: sql`${users_table.id}`.as("user_id"),
      course_id: sql`${courses_table.id}`.as("course_id"),
      user_x_course_id: sql`${user_x_course_table.id}`.as("student_id"),
      name: sql`${users_table.name}`.as("name"),
      surname: sql`${users_table.surname}`.as("surname"),
      email: sql`${users_table.email} `.as("email"),
      course_name: sql`${courses_table.name} `.as("course_name"),
      role: sql`${user_x_course_table.role} `.as("role"),
      banned: sql`${user_x_course_table.banned} `.as("banned"),
      profile_picture: sql`${users_table.profile_picture} `.as(
        "profile_picture"
      ),
    })
    .from(users_table)
    .fullJoin(
      user_x_course_table,
      eq(users_table.id, user_x_course_table.user_id)
    )
    .fullJoin(
      courses_table,
      eq(user_x_course_table.course_id, courses_table.id)
    )
);

export const user_data_view = pgView("user_data_view").as((qb) =>
  qb
    .select({
      user_id: sql`${users_table.id}`.as("user_id"),
      institution_id: sql`${users_table.institution_id}`.as("institution_id"),
      name: sql`${users_table.name}`.as("name"),
      surname: sql`${users_table.surname}`.as("surname"),
      email: sql`${users_table.email}`.as("email"),
      profile_picture: sql`${users_table.profile_picture}`.as(
        "profile_picture"
      ),
      signup_date: sql`${users_table.created_at}`.as("signup_date"),
      institution_name: sql`${institution_table.name}`.as("institution_name"),
      is_admin: sql`${users_table.is_admin}`.as("is_admin"),

    })
    .from(users_table)
    .fullJoin(
      institution_table,
      eq(users_table.institution_id, institution_table.id)
    )
);
