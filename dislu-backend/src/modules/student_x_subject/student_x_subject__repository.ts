import { eq, and, or, isNull } from "drizzle-orm";
import {
  student_x_subject_table,
  user_x_subject_view,
} from "../../persistence/drizzle_orm/schema.js";
import Repository from "../shared/repository.js";
import {
  StudentXSubject,
  SubjectDataXUser,
} from "./models/student_x_subject.js";
import { Id } from "../shared/utils/types.js";

class StudentXSubjectRepository extends Repository<
  typeof student_x_subject_table
> {
  table = student_x_subject_table; //Acá lo obligo a poner el table asignandolo como un atributo abstracto en Repository

  views = { subjectData_x_user: user_x_subject_view };

  //Esto ya toma el CRUD del repository
  //Repositry recibe como parametro Course (parametro de tipo)
  //
  async read_by_student_and_subject(
    student_id: Id,
    subject_id: Id
  ): Promise<StudentXSubject | undefined> {
    const [t] = (await this.db
      .select()
      .from(this.table)
      .where(
        and(
          eq(this.table.student_id, student_id),
          eq(this.table.subject_id, subject_id)
        )
      )
      .limit(1)) as [StudentXSubject];

    return t;
  }

  async read_student_roadmap_subjects(
    user_id: Id,
    roadmap_id: Id
  ): Promise<SubjectDataXUser[]> {
    const subjects = await this.db
      .select()
      .from(this.views.subjectData_x_user)
      .where(
        and(
          or(
            eq(this.views.subjectData_x_user.user_id, user_id),
            isNull(this.views.subjectData_x_user.user_id)
          ),
          eq(this.views.subjectData_x_user.roadmap_id, roadmap_id)
        )
      );
    return subjects;
  }
}

export default StudentXSubjectRepository;
