import { Id } from "../shared/utils/types.js";
import {
  CreateStudentXSubjectDTO,
  StudentXSubject,
} from "./models/student_x_subject.js";
import { HTTPError } from "../shared/error/http_error.js";
import { StatusCodes } from "http-status-codes";
import StudentXSubjectRepository from "./student_x_subject__repository.js";
import { SubjectDataXUser } from "./models/student_x_subject.js";
import ExamController from "../exam/exam_controller.js";

class StudentXSubjectController {
  repository: StudentXSubjectRepository;

  constructor() {
    this.repository = new StudentXSubjectRepository();
  }

  public async create(
    create_student_x_subject_dto: CreateStudentXSubjectDTO
  ): Promise<Id> {
    const student_x_subject = await this.repository.create(
      create_student_x_subject_dto
    );

    if (!student_x_subject) {
      throw new HTTPError(
        StatusCodes.CONFLICT,
        "Error while creating new student_x_subject"
      );
    }

    return student_x_subject;
  }

  public async read_by_id(id: Id): Promise<StudentXSubject> {
    const student_x_subject = await this.repository.read_by_id(id);
    if (!student_x_subject) {
      throw new HTTPError(
        StatusCodes.NOT_FOUND,
        "Invalid student_x_subject id"
      );
    }

    return student_x_subject;
  }

  public async read_by_student_and_subject(
    student_id: Id,
    subject_id: Id
  ): Promise<StudentXSubject> {
    const student_x_subject = await this.repository.read_by_student_and_subject(
      student_id,
      subject_id
    );
    if (!student_x_subject) {
      throw new HTTPError(StatusCodes.NOT_FOUND, "Invalid student_x_subject");
    }

    return student_x_subject;
  }

  public async getStudentRoadmapSubjects(
    user_id: Id,
    roadmap_id: Id
  ): Promise<SubjectDataXUser[]> {
    const userRoadmapSubjects =
      await this.repository.read_student_roadmap_subjects(user_id, roadmap_id);
    if (!userRoadmapSubjects) {
      throw new HTTPError(
        StatusCodes.NOT_FOUND,
        "No hay datos del usuario para el roadmap"
      );
    }
    console.log("Cantidad de temas" + userRoadmapSubjects.length);
    const filtered = this.filterStudentRoadmapData(userRoadmapSubjects);
    const exam_controller = new ExamController();
    const withExams = await Promise.all(
      filtered.map(async (item) => ({
        ...item,
        exams: await exam_controller.read_student_subject_exams(
          item.student_x_subject_id as Id
        ),
      }))
    );

    console.log(withExams);
    return withExams;
  }

  public async update_learning_progress(
    id: Id,
    learning_progress: Id
  ): Promise<StudentXSubject | undefined> {
    const sxs = await this.read_by_id(id);
    sxs.actual_learning_progress = learning_progress;
    return await this.repository.update(sxs);
  }
  private filterStudentRoadmapData(
    data: SubjectDataXUser[]
  ): SubjectDataXUser[] {
    console.log(data);
    const subjectWithUserData: string[] = data
      .filter((d) => d.user_id !== null)
      .map((d) => d.subject_id as string);

    console.log("Subjects id" + subjectWithUserData);

    return data.filter(
      (d) =>
        !subjectWithUserData.includes(d.subject_id as string) ||
        d.user_id !== null
    );
  }
}

export default StudentXSubjectController;
