import { Router, Response, Request } from "express";
import CourseController from "./course_controller.js";
import { TypedRequestBody } from "../shared/models/typed_request.js";
import { Id } from "../shared/utils/types.js";
import {
  AddUserDTO,
  CreateCourseDTO,
  CreateCourseDTOAux,
  RemoveUserDTO,
  UpdateCourseDTO,
  UpdateCourseUsersDTO,
} from "./models/course.js";
import { HTTPError, return_http_error } from "../shared/error/http_error.js";
import { ReasonPhrases, StatusCodes } from "http-status-codes";
import UserController from "../user/user_controller.js";
import multer from "multer";
import { verifyJWT } from "../../utils/jwt-utils.js";
import InstitutionController from "../institution/institution_controller.js";
import { connector_sync } from "../connector/connector_sync.js";
import UserXCourseController from "../user_x_course/user_x_course_controller.js";
import RoadmapController from "../roadmap/roadmap_controller.js";
import SubjectController from "../subject/subject_controller.js";
import { Roadmap } from "../roadmap/models/roadmap.js";
import { Subject } from "../subject/models/subject.js";
import EnrollStudentDTO from "../user/models/enroll_student_dto.js";
import AssignProfessorDTO from "../user/models/assign_professor_dto.js";

const router = Router();
const course_controller = new CourseController();
const upload = multer({ storage: multer.memoryStorage() });
// Crear curso
router.post(
  "/create",
  upload.single("image"),
  async (req: TypedRequestBody<CreateCourseDTOAux>, res: Response) => {
    try {
      const course_controller = new CourseController();
      const user_controller = new UserController();
      const professor_id = req.body.professor_id;
      const create_course_dto: CreateCourseDTO = req.body;
      console.log("Curso DTO", create_course_dto);
      console.log("Profesor", professor_id);
      const user_id: Id = req.jwt_payload!.userId;
      const user = await user_controller.read_by_id(user_id);
      create_course_dto.institution_id = user.institution_id;

      if (!(await user_controller.is_admin(user_id))) {
        throw new HTTPError(StatusCodes.UNAUTHORIZED, "User unauthorized");
      }
      let course_id: Id;
      if (!req.file) {
        const randomId = Math.floor(Math.random() * 220) + 1;
        create_course_dto.image_link = `https://picsum.photos/id/${randomId}/900/600`;
        course_id = await course_controller.create(create_course_dto, req.file);
      } else
        course_id = await course_controller.create(create_course_dto, req.file);

      const enroll_data: AssignProfessorDTO = {
        user_id: professor_id,
        course_id: course_id,
      };
      user_controller.assign_professor(enroll_data);

      console.log("Id creado" + course_id);
      if (create_course_dto.institution_id) {
        connector_sync(
          create_course_dto.institution_id,
          "course",
          course_id,
          "create"
        );
      }
      res.status(StatusCodes.CREATED).json({ id: course_id });
    } catch (error: unknown) {
      return_http_error(res, error);
    }
  }
);

router.post(
  "/update",
  async (req: TypedRequestBody<UpdateCourseDTO>, res: Response) => {
    try {
      const user_controller = new UserController();
      const user_course_controller = new UserXCourseController();

      const update_dto = req.body;
      const user_req_id: Id = req.jwt_payload!.userId;
      const user_req = await user_controller.read_by_id(user_req_id);

      const user_role = await user_course_controller.read_by_user_and_course(
        user_req.id,
        update_dto.id!
      );

      if (
        (!user_role.role || user_role.role != "PROFESSOR") &&
        !user_req.is_admin
      ) {
        throw new HTTPError(StatusCodes.FORBIDDEN, ReasonPhrases.FORBIDDEN);
      }

      await course_controller.update(update_dto);

      // Obtener el institution_id del curso
      const updated_course = await course_controller.read_by_id(update_dto.id!);
      if (updated_course.institution_id) {
        connector_sync(
          updated_course.institution_id,
          "course",
          update_dto.id!,
          "update"
        );
      }

      res.status(StatusCodes.ACCEPTED).send("User modified succesfully");
    } catch (error: unknown) {
      return_http_error(res, error);
    }
  }
);

router.post(
  "/remove_user",
  async (req: TypedRequestBody<RemoveUserDTO>, res: Response) => {
    try {
      const user_controller = new UserController();
      const user_course_controller = new UserXCourseController();
      const removeUserDTO = req.body;
      const user_req_id: Id = req.jwt_payload!.userId;
      const user_req = await user_controller.read_by_id(user_req_id);
      console.log(
        "Expulsando usuario" +
          removeUserDTO.user_id +
          " del curso " +
          removeUserDTO.course_id
      );

      const user_role = await user_course_controller.read_by_user_and_course(
        user_req.id,
        removeUserDTO.course_id!.toString()
      );

      if (
        (!user_role.role || user_role.role != "PROFESSOR") &&
        !user_req.is_admin
      ) {
        throw new HTTPError(
          StatusCodes.FORBIDDEN,
          "You are not allowed to remove a student from this course"
        );
      }

      const removed_student = await course_controller.removeUser(
        removeUserDTO,
        user_req
      );

      // Sync: Remover estudiante/profesor de un curso
      const course = await course_controller.read_by_id(
        removeUserDTO.course_id
      );
      if (course.institution_id) {
        const user_role = await user_course_controller.read_by_user_and_course(
          removeUserDTO.user_id,
          removeUserDTO.course_id.toString()
        );
        const entity = user_role.role === "STUDENT" ? "student" : "professor";
        connector_sync(
          course.institution_id,
          entity,
          removeUserDTO.user_id + "/" + removeUserDTO.course_id,
          "delete"
        );
      }

      res.status(StatusCodes.OK).json({
        message: "Usuario expulsado exitosamente",
        user: removed_student,
      });
    } catch (error: unknown) {
      return_http_error(res, error);
    }
  }
);

router.post(
  "/add_user",
  async (req: TypedRequestBody<AddUserDTO>, res: Response) => {
    try {
      const user_controller = new UserController();
      const user_course_controller = new UserXCourseController();

      const addUserDTO = req.body;
      const user_req_id: Id = req.jwt_payload!.userId;
      const user_req = await user_controller.read_by_id(user_req_id);
      console.log(
        "Agregando usuario" +
          addUserDTO.user_id +
          " del curso " +
          addUserDTO.course_id +
          " con rol " +
          addUserDTO.role
      );

      const user_role = await user_course_controller.read_by_user_and_course(
        user_req.id,
        addUserDTO.course_id!.toString()
      );
      console.log("-----------------------------------");

      if (
        (!user_role.role || user_role.role != "PROFESSOR") &&
        !user_req.is_admin
      ) {
        throw new HTTPError(
          StatusCodes.FORBIDDEN,
          "You are not allowed to remove a student from this course"
        );
      }

      console.log("-----------------------------------");
      const added_user = await course_controller.addUser(addUserDTO);
      res.status(StatusCodes.OK).json({
        message: "Usuario  exitosamente",
        user: added_user,
      });
    } catch (error: unknown) {
      return_http_error(res, error);
    }
  }
);
router.get("/get_external/:id", async (req, res: Response) => {
  try {
    const course_id: Id = req.params.id;
    const course_data = await course_controller.get_external(course_id);
    res.status(StatusCodes.OK).json(course_data);
  } catch (error: unknown) {
    return_http_error(res, error);
  }
});

// Buscar cursos por query param ?q=texto
router.get("/fetch", async (req: Request, res: Response) => {
  try {
    //const query = (req.query.q as string)?.toLowerCase() ?? "";
    const courses_data = await course_controller.getCourses();
    res.status(StatusCodes.OK).json(courses_data);
  } catch (error: unknown) {
    return_http_error(res, error);
  }
});

router.get("/fetch/:id", async (req: TypedRequestBody<any>, res: Response) => {
  try {
    //const query = (req.query.q as string)?.toLowerCase() ?? "";
    const course_id: Id = req.params.id;
    const user_id: Id = req.jwt_payload!.userId;

    const course_data = await course_controller.getAllCourseData(
      course_id,
      user_id
    );
    console.log(course_data);
    res.status(StatusCodes.OK).json(course_data);
  } catch (error: unknown) {
    return_http_error(res, error);
  }
});

router.get("/:id/users", async (req: TypedRequestBody<any>, res: Response) => {
  try {
    const course_id: Id = req.params.id;
    const user_id: Id = req.jwt_payload!.userId;
    const course_data = await course_controller.getCourseUsers(course_id);
    console.log(course_data);
    res.status(StatusCodes.OK).json(course_data);
  } catch (error: unknown) {
    return_http_error(res, error);
  }
});

router.post(
  "/:id/update_users",
  async (req: TypedRequestBody<UpdateCourseUsersDTO>, res: Response) => {
    try {
      const course_id: Id = req.params.id;
      const users: UpdateCourseUsersDTO = req.body;
      const user_id: Id = req.jwt_payload!.userId;
      //TODO: Agregar validacion que el usuario sea administrador de la institucion del curso
      //
      //
      console.log("Users to update:");
      console.log(users);
      const user_controller = new UserController();
      if (!(await user_controller.is_admin(user_id))) {
        throw new HTTPError(StatusCodes.UNAUTHORIZED, "User unauthorized");
      }
      const result = await course_controller.updateUsers(course_id, users);
      res.status(StatusCodes.OK).json(result);
    } catch (error: unknown) {
      return_http_error(res, error);
    }
  }
);

//--------------------------------------------------------------

router.get("/:id/metrics/total_students", async (req, res: Response) => {
  try {
    // Funciona Ok
    const course_id: Id = req.params.id;
    const course_data = await course_controller.repository.get_total_students(
      course_id
    );

    if (!course_data) {
      res.status(StatusCodes.NO_CONTENT).send("not found metric");
    } else {
      res.status(StatusCodes.OK).json(course_data);
    }
  } catch (error: unknown) {
    return_http_error(res, error);
  }
});

router.get("/:id/metrics/generated_exams", async (req, res: Response) => {
  try {
    // Funciona Ok
    const course_id: Id = req.params.id;
    const course_data =
      await course_controller.repository.count_generated_exams(course_id);

    if (!course_data) {
      res.status(StatusCodes.NO_CONTENT).send("not found metric");
    } else {
      res.status(StatusCodes.OK).json(course_data);
    }
  } catch (error: unknown) {
    return_http_error(res, error);
  }
});

router.get("/:id/metrics/generated_subjects", async (req, res: Response) => {
  try {
    // Funciona Ok
    const course_id: Id = req.params.id;
    const course_data =
      await course_controller.repository.count_generated_subjects(course_id);

    if (!course_data) {
      res.status(StatusCodes.NO_CONTENT).send("not found metric");
    } else {
      res.status(StatusCodes.OK).json(course_data);
    }
  } catch (error: unknown) {
    return_http_error(res, error);
  }
});

router.get("/:id/metrics/data", async (req, res: Response) => {
  try {
    // Helper function to normalize metric values to safe numbers
    const normalizeMetric = (
      value: any,
      metricName: string,
      entityId: string
    ): number => {
      if (value === null || value === undefined) {
        console.log(
          `[METRICS WARNING] ${metricName} is null/undefined for ${entityId}, defaulting to 0`
        );
        return 0;
      }
      if (typeof value === "number" && isNaN(value)) {
        console.log(
          `[METRICS WARNING] ${metricName} is NaN for ${entityId}, defaulting to 0`
        );
        return 0;
      }
      const parsed = Number(value);
      if (isNaN(parsed)) {
        console.log(
          `[METRICS WARNING] ${metricName} cannot be converted to number for ${entityId}, defaulting to 0`
        );
        return 0;
      }
      return parsed;
    };

    const response = [];
    const course_id: Id = req.params.id;
    const roadmap_controller = new RoadmapController();
    const subject_controller = new SubjectController();

    let roadmaps: Roadmap[] = [];
    try {
      roadmaps = await roadmap_controller.getCourseRoadmaps(course_id);
    } catch (error) {
      console.error(
        `[METRICS ERROR] Failed to fetch roadmaps for course ${course_id}:`,
        error
      );
      roadmaps = [];
    }

    for (const roadmap of roadmaps) {
      const subject_list = [];

      // Fetch subjects for this roadmap
      let subjects: Subject[] = [];
      try {
        subjects = await subject_controller.repository.list_subjects_in_roadmap(
          roadmap.id
        );
      } catch (error) {
        console.error(
          `[METRICS ERROR] Failed to fetch subjects for roadmap ${roadmap.id}:`,
          error
        );
        subjects = [];
      }

      // Process each subject
      for (const subject of subjects) {
        let subject_completition_average = 0;
        let subject_total_exams = 0;
        let subject_avg_exam_scores = 0;
        let subject_active_students = 0;
        // Fetch completion average
        try {
          const result =
            await subject_controller.repository.get_completition_average(
              subject.id
            );
          subject_completition_average = normalizeMetric(
            result?.data,
            "completion_average",
            `subject:${subject.id}`
          );
        } catch (error) {
          console.error(
            `[METRICS ERROR] Failed to fetch completion_average for subject ${subject.id}:`,
            error
          );
          subject_completition_average = 0;
        }

        // Fetch total exams
        try {
          const result = await subject_controller.repository.get_total_exam(
            subject.id
          );
          subject_total_exams = normalizeMetric(
            result?.data,
            "total_exams",
            `subject:${subject.id}`
          );
        } catch (error) {
          console.error(
            `[METRICS ERROR] Failed to fetch total_exams for subject ${subject.id}:`,
            error
          );
          subject_total_exams = 0;
        }

        // Fetch average exam scores
        try {
          const result = await subject_controller.repository.avg_exam_scores(
            subject.id
          );
          subject_avg_exam_scores = normalizeMetric(
            result?.data,
            "avg_exam_scores",
            `subject:${subject.id}`
          );
        } catch (error) {
          console.error(
            `[METRICS ERROR] Failed to fetch avg_exam_scores for subject ${subject.id}:`,
            error
          );
          subject_avg_exam_scores = 0;
        }

        // Fetch active students
        try {
          const result =
            await subject_controller.repository.count_active_students(
              subject.id
            );
          subject_active_students = normalizeMetric(
            result?.data,
            "active_students",
            `subject:${subject.id}`
          );
        } catch (error) {
          console.error(
            `[METRICS ERROR] Failed to fetch active_students for subject ${subject.id}:`,
            error
          );
          subject_active_students = 0;
        }

        // Always add the subject to the list, even if some metrics failed
        subject_list.push({
          subject_id: subject.id,
          subject_name: subject.name,
          avg_completion_percentage: subject_completition_average,
          total_exams_generated: subject_total_exams,
          avg_score: subject_avg_exam_scores,
          active_students: subject_active_students,
        });
      }

      // Calculate aggregated metrics for the roadmap
      const total_exams_sum = subject_list.reduce(
        (sum, subject) =>
          sum +
          normalizeMetric(
            subject.total_exams_generated,
            "total_exams_generated",
            `roadmap:${roadmap.id}`
          ),
        0
      );

      const avg_completion =
        subject_list.length > 0
          ? subject_list.reduce(
              (sum, subject) =>
                sum +
                normalizeMetric(
                  subject.avg_completion_percentage,
                  "avg_completion_percentage",
                  `roadmap:${roadmap.id}`
                ),
              0
            ) / subject_list.length
          : 0;

      // Averages only for subjects with one or more exams generated
      const subjectsWithExams = subject_list.filter(
        (subject) =>
          normalizeMetric(
            subject.total_exams_generated,
            "total_exams_generated",
            `roadmap:${roadmap.id}`
          ) > 0
      );
      const avg_score =
        subjectsWithExams.length > 0
          ? subjectsWithExams.reduce(
              (sum, subject) =>
                sum +
                normalizeMetric(
                  subject.avg_score,
                  "avg_score",
                  `roadmap:${roadmap.id}`
                ),
              0
            ) / subjectsWithExams.length
          : 0;

      // Fetch active students for roadmap
      let roadmap_active_students = 0;
      try {
        const result = (
          await roadmap_controller.repository.count_active_students(roadmap.id)
        ).data;
        roadmap_active_students = normalizeMetric(
          result,
          "active_students",
          `roadmap:${roadmap.id}`
        );
      } catch (error) {
        console.error(
          `[METRICS ERROR] Failed to fetch active_students for roadmap ${roadmap.id}:`,
          error
        );
        roadmap_active_students = 0;
      }

      // Always add the roadmap to the response, even if some metrics failed
      response.push({
        roadmap_id: roadmap.id,
        roadmap_name: roadmap.name,
        avg_completion_percentage: normalizeMetric(
          avg_completion,
          "avg_completion",
          `roadmap:${roadmap.id}`
        ),
        total_exams_generated: normalizeMetric(
          total_exams_sum,
          "total_exams",
          `roadmap:${roadmap.id}`
        ),
        avg_score: normalizeMetric(
          avg_score,
          "avg_score",
          `roadmap:${roadmap.id}`
        ),
        active_students: roadmap_active_students,
        subjects: subject_list,
      });
    }
    // Always return a response, even if empty
    res.status(StatusCodes.OK).json(response);
  } catch (error: unknown) {
    console.error(
      "[METRICS ERROR] Unexpected error in metrics endpoint:",
      error
    );
    return_http_error(res, error);
  }
});

/*DEPRECATED
router.get("/:id/metrics/activity_trend", async (req, res: Response) => {
  try {
    const course_id: Id = req.params.id;
    const course_data = await course_controller.repository.get_activity_trend(
      course_id
    );

    if (!course_data) {
      res.status(StatusCodes.NO_CONTENT).send("not found metric");
    } else {
      res.status(StatusCodes.OK).json({ data: course_data });
    }
  } catch (error: unknown) {
    return_http_error(res, error);
  }
});
*/
router.get(
  "/:id/metrics/learning_progress_trend",
  async (req, res: Response) => {
    try {
      const course_id: Id = req.params.id;
      const course_data =
        await course_controller.repository.get_learning_progress_trend(
          course_id
        );

      if (!course_data) {
        res.status(StatusCodes.NO_CONTENT).send("not found metric");
      } else {
        res.status(StatusCodes.OK).json({ data: course_data });
      }
    } catch (error: unknown) {
      return_http_error(res, error);
    }
  }
);

router.get("/:id/metrics/score_distribution", async (req, res: Response) => {
  try {
    const course_id: Id = req.params.id;
    const course_data =
      await course_controller.repository.get_score_distribution(course_id);

    if (!course_data) {
      res.status(StatusCodes.NO_CONTENT).send("not found metric");
    } else {
      res.status(StatusCodes.OK).json({ data: course_data });
    }
  } catch (error: unknown) {
    return_http_error(res, error);
  }
});

//--------------------------------------------------------------

router.get("/:id", async (req, res: Response) => {
  try {
    const course_id: Id = req.params.id;
    const course_data = await course_controller.read_by_id(course_id);
    res.status(StatusCodes.OK).json(course_data);
  } catch (error: unknown) {
    return_http_error(res, error);
  }
});
export default router;
