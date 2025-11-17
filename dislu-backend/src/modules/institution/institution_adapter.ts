import { Router, Response } from "express";
import { TypedRequestBody } from "../shared/models/typed_request.js";
import { HTTPError, return_http_error } from "../shared/error/http_error.js";
import InstitutionController from "./institution_controller.js";
import { Id } from "../shared/utils/types.js";
import { CreateInstitutionDTO } from "./models/institution.js";
import { ReasonPhrases, StatusCodes } from "http-status-codes";
import UserController from "../user/user_controller.js";
import { and, eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/node-postgres";
import {
  student_profesor_view,
  courses_table,
} from "../../persistence/drizzle_orm/schema.js";
import { connector_sync } from "../connector/connector_sync.js";

const router = Router();
const institution_controller = new InstitutionController();

router.post(
  "/create",
  async (req: TypedRequestBody<CreateInstitutionDTO>, res: Response) => {
    try {
      const create_institution_dto = req.body;
      const institution_id: Id = await institution_controller.create(
        create_institution_dto
      );

      res.status(StatusCodes.CREATED).json({ id: institution_id });
    } catch (error: unknown) {
      return_http_error(res, error);
    }
  }
);

router.get("/get_external/:id", async (req, res: Response) => {
  try {
    const institution_id: Id = req.params.id;
    const institution_data = await institution_controller.get_external(
      institution_id
    );
    res.status(StatusCodes.OK).json(institution_data);
  } catch (error: unknown) {
    return_http_error(res, error);
  }
});

router.get("/data", async (req, res: Response) => {
  try {
    const institution_data = await institution_controller.data();

    res.status(StatusCodes.OK).json(institution_data);
  } catch (error: unknown) {
    return_http_error(res, error);
  }
});
router.get("/admin", async (req: TypedRequestBody<any>, res: Response) => {
  try {
    const user_id: Id = req.jwt_payload!.userId;
    const institution_data = await institution_controller.checkInstitutionAdmin(
      user_id
    );
    res.status(StatusCodes.OK).json(institution_data);
  } catch (error: unknown) {
    return_http_error(res, error);
  }
});

//NOTE: Aca no agregue la validacion de admin porque es data que no pasa nada
//si acceden usuarios no administradores
//Las validaciones quedan solo del lado de modificar datos
router.get("/info", async (req: TypedRequestBody<any>, res: Response) => {
  try {
    const institution_id = req.params.id;

    const user_id: Id = req.jwt_payload!.userId;
    const institution_data = await institution_controller.read_by_id(
      institution_id
    );

    res.status(StatusCodes.OK).json(institution_data);
  } catch (error: unknown) {
    return_http_error(res, error);
  }
});

router.get("/users", async (req: TypedRequestBody<any>, res: Response) => {
  try {
    const user_id: Id = req.jwt_payload!.userId;
    //const institution_data = await institution_controller.checkInstitutionAdmin(
    // user_id
    //);
    const user_controller = new UserController()
    const user_data = await user_controller.read_by_id(user_id);
    const institution_data = await institution_controller.read_by_id(user_data.institution_id);

    const institution_users = await institution_controller.getInstitutionUsers(
      institution_data.id
    );
    res.status(StatusCodes.OK).json(institution_users);
  } catch (error: unknown) {
    return_http_error(res, error);
  }
});

router.get("/courses", async (req: TypedRequestBody<any>, res: Response) => {
  try {
    const user_id: Id = req.jwt_payload!.userId;
    const institution_data = await institution_controller.checkInstitutionAdmin(
      user_id
    );

    const institution_courses =
      await institution_controller.getInstitutionCourses(institution_data.id);

    res.status(StatusCodes.OK).json(institution_courses);
  } catch (error: unknown) {
    return_http_error(res, error);
  }
});

router.post(
  "/users/:userId/ban",
  async (req: TypedRequestBody<any>, res: Response) => {
    try {
      const admin_id: Id = req.jwt_payload!.userId;
      const user_id: Id = req.params.userId;

      // Check if requester is admin
      await institution_controller.checkInstitutionAdmin(admin_id);

      // Ban the user
      const user_controller = new UserController();
      const banned_user = await user_controller.banUser(user_id);

      res.status(StatusCodes.OK).json({
        message: "Usuario expulsado exitosamente",
        user: banned_user,
      });
    } catch (error: unknown) {
      return_http_error(res, error);
    }
  }
);

router.post(
  "/users/:userId/unban",
  async (req: TypedRequestBody<any>, res: Response) => {
    try {
      const admin_id: Id = req.jwt_payload!.userId;
      const user_id: Id = req.params.userId;

      // Check if requester is admin
      await institution_controller.checkInstitutionAdmin(admin_id);

      // Ban the user
      const user_controller = new UserController();
      const unbanned_user = await user_controller.unBanUser(user_id);

      res.status(StatusCodes.OK).json({
        message: "Usuario debloqueado exitosamente",
        user: unbanned_user,
      });
    } catch (error: unknown) {
      return_http_error(res, error);
    }
  }
);

router.get("/:id/admins", async (req, res: Response) => {
  try {
    const institution_id: Id = req.params.id;
    const user_controller = new UserController();

    const users = await user_controller.repository.read_all(
      undefined,
      and(
        eq(user_controller.repository.table.institution_id, institution_id),
        eq(user_controller.repository.table.is_admin, true)
      )
    );

    res.status(StatusCodes.OK).json(users);
  } catch (error: unknown) {
    return_http_error(res, error);
  }
});

router.get("/:id/users", async (req, res: Response) => {
  try {
    const institution_id: Id = req.params.id;
    const user_controller = new UserController();

    const users = await user_controller.repository.read_all(
      undefined,
      and(
        eq(user_controller.repository.table.institution_id, institution_id),
        eq(user_controller.repository.table.is_admin, false)
      )
    );

    res.status(StatusCodes.OK).json(users);
  } catch (error: unknown) {
    return_http_error(res, error);
  }
});

router.get("/:id/professors", async (req, res: Response) => {
  try {
    const institution_id: Id = req.params.id;
    const professors = await institution_controller.list_professors(
      institution_id
    );

    res.status(StatusCodes.OK).json(professors);
  } catch (error: unknown) {
    return_http_error(res, error);
  }
});

router.get("/:id/students", async (req, res: Response) => {
  try {
    const institution_id: Id = req.params.id;
    const professors = await institution_controller.list_students(
      institution_id
    );

    res.status(StatusCodes.OK).json(professors);
  } catch (error: unknown) {
    return_http_error(res, error);
  }
});

router.get("/:id/roadmaps", async (req, res: Response) => {
  try {
    const institution_id: Id = req.params.id;
    const professors = await institution_controller.list_roadmaps(
      institution_id
    );

    res.status(StatusCodes.OK).json(professors);
  } catch (error: unknown) {
    return_http_error(res, error);
  }
});

/*
  --------------METRICS--------------------------------------------------------------------------------
*/
//------------------------------------------------------------------

router.get("/:id/metrics/total_users", async (req, res: Response) => {
  try {
    // Funciona Ok
    const institution_id: Id = req.params.id;
    const institution_data =
      await institution_controller.repository.get_total_users(institution_id);

    if (!institution_data) {
      res.status(StatusCodes.NO_CONTENT).send("not found metric");
    } else {
      res.status(StatusCodes.OK).json(institution_data);
    }
  } catch (error: unknown) {
    return_http_error(res, error);
  }
});

router.get("/:id/metrics/total_courses", async (req, res: Response) => {
  try {
    // Funciona Ok
    const institution_id: Id = req.params.id;
    const institution_data =
      await institution_controller.repository.get_total_courses(institution_id);

    if (!institution_data) {
      res.status(StatusCodes.NO_CONTENT).send("not found metric");
    } else {
      res.status(StatusCodes.OK).json(institution_data);
    }
  } catch (error: unknown) {
    return_http_error(res, error);
  }
});

router.get("/:id/metrics/total_roadmaps", async (req, res: Response) => {
  try {
    // Funciona Ok
    const institution_id: Id = req.params.id;
    const institution_data =
      await institution_controller.repository.get_total_roadmaps(
        institution_id
      );

    if (!institution_data) {
      res.status(StatusCodes.NO_CONTENT).send("not found metric");
    } else {
      res.status(StatusCodes.OK).json(institution_data);
    }
  } catch (error: unknown) {
    return_http_error(res, error);
  }
});

//------------------------------------------------------------------

router.get("/:id/metrics/total_students", async (req, res: Response) => {
  try {
    // Funciona Ok
    const institution_id: Id = req.params.id;
    const institution_data =
      await institution_controller.repository.get_total_students(
        institution_id
      );

    if (!institution_data) {
      res.status(StatusCodes.NO_CONTENT).send("not found metric");
    } else {
      res.status(StatusCodes.OK).json(institution_data);
    }
  } catch (error: unknown) {
    return_http_error(res, error);
  }
});

router.get("/:id/metrics/average_progress", async (req, res: Response) => {
  try {
    // Funciona Ok
    const institution_id: Id = req.params.id;
    const institution_data =
      await institution_controller.repository.get_average_progress(
        institution_id
      );

    if (!institution_data.data) {
      institution_data.data = 0;
    }

    if (!institution_data) {
      res.status(StatusCodes.NO_CONTENT).send("not found metric");
    } else {
      res.status(StatusCodes.OK).json(institution_data);
    }
  } catch (error: unknown) {
    return_http_error(res, error);
  }
});

//DIVIDIRLO POR CANTIDAD DE STUDENTS EN EL FRONT
router.get("/:id/metrics/total_exams", async (req, res: Response) => {
  try {
    // Funciona Ok
    const institution_id: Id = req.params.id;

    const institution_data =
      await institution_controller.repository.get_total_generated_exams(
        institution_id
      );

    if (!institution_data) {
      res.status(StatusCodes.NO_CONTENT).send("not found metric");
    } else {
      res.status(StatusCodes.OK).json(institution_data);
    }
  } catch (error: unknown) {
    return_http_error(res, error);
  }
});

//------------------------------------------------------------------

router.get("/:id/metrics/total_professors", async (req, res: Response) => {
  try {
    // Funciona Ok
    const institution_id: Id = req.params.id;
    const institution_data =
      await institution_controller.repository.get_total_professors(
        institution_id
      );

    if (!institution_data) {
      res.status(StatusCodes.NO_CONTENT).send("not found metric");
    } else {
      res.status(StatusCodes.OK).json(institution_data);
    }
  } catch (error: unknown) {
    return_http_error(res, error);
  }
});

// dividirlo por el total de cursos en el front!!
router.get(
  "/:id/metrics/total_professors_assignation",
  async (req, res: Response) => {
    try {
      // Funciona Ok
      const institution_id: Id = req.params.id;
      const institution_data =
        await institution_controller.repository.get_total_professors_assignation(
          institution_id
        );

      if (!institution_data) {
        res.status(StatusCodes.NO_CONTENT).send("not found metric");
      } else {
        res.status(StatusCodes.OK).json(institution_data);
      }
    } catch (error: unknown) {
      return_http_error(res, error);
    }
  }
);

router.get("/:id/metrics/total_subjects", async (req, res: Response) => {
  try {
    // Funciona Ok
    const institution_id: Id = req.params.id;
    const institution_data =
      await institution_controller.repository.get_total_subjects(
        institution_id
      );

    if (!institution_data) {
      res.status(StatusCodes.NO_CONTENT).send("not found metric");
    } else {
      res.status(StatusCodes.OK).json(institution_data);
    }
  } catch (error: unknown) {
    return_http_error(res, error);
  }
});

//------------------------------------------------------------------
/* HACERLAS DESDE EL FRONT
  1. GET TOTAL PROFESSOR / GET TOTAL CURSOS
  2. GET TOTAL STUDENT / GET TOTAL CURSOS
  3. GET TOTAL ROADMAP / GET TOTAL CURSOS
  */

//------------------------------------------------------------------

router.get("/:id/metrics/total_conversations", async (req, res: Response) => {
  try {
    // Funciona Ok
    const institution_id: Id = req.params.id;
    const institution_data =
      await institution_controller.repository.get_total_conversations(
        institution_id
      );

    if (!institution_data) {
      res.status(StatusCodes.NO_CONTENT).send("not found metric");
    } else {
      res.status(StatusCodes.OK).json(institution_data);
    }
  } catch (error: unknown) {
    return_http_error(res, error);
  }
});

// GET TOTAL EXAM

// Engagment: Dividir esto por cantidad de conversaciones
router.get("/:id/metrics/total_messages", async (req, res: Response) => {
  try {
    // Funciona Ok
    const institution_id: Id = req.params.id;
    const institution_data =
      await institution_controller.repository.get_total_messages(
        institution_id
      );

    if (!institution_data) {
      res.status(StatusCodes.NO_CONTENT).send("not found metric");
    } else {
      res.status(StatusCodes.OK).json(institution_data);
    }
  } catch (error: unknown) {
    return_http_error(res, error);
  }
});

//------------------------------------------------------------------

router.get("/:id/metrics/top_active_courses", async (req, res: Response) => {
  try {
    // Funciona Ok
    const institution_id: Id = req.params.id;
    const institution_data =
      await institution_controller.repository.top_active_courses(
        institution_id
      );

    if (!institution_data) {
      res.status(StatusCodes.NO_CONTENT).send("not found metric");
    } else {
      res.status(StatusCodes.OK).json(institution_data);
    }
  } catch (error: unknown) {
    return_http_error(res, error);
  }
});

router.get("/:id/metrics/activity_trend", async (req, res: Response) => {
  try {
    const institution_id: Id = req.params.id;
    const institution_data =
      await institution_controller.repository.get_activity_trend(
        institution_id
      );

    if (!institution_data) {
      res.status(StatusCodes.NO_CONTENT).send("not found metric");
    } else {
      res.status(StatusCodes.OK).json({ data: institution_data });
    }
  } catch (error: unknown) {
    return_http_error(res, error);
  }
});

router.get(
  "/:id/metrics/learning_progress_trend",
  async (req, res: Response) => {
    try {
      const institution_id: Id = req.params.id;
      const institution_data =
        await institution_controller.repository.get_learning_progress_trend(
          institution_id
        );

      if (!institution_data) {
        res.status(StatusCodes.NO_CONTENT).send("not found metric");
      } else {
        res.status(StatusCodes.OK).json({ data: institution_data });
      }
    } catch (error: unknown) {
      return_http_error(res, error);
    }
  }
);

/*
  ---------------------------------------------------------------------------------------------------
*/

/**
 * Sincronizar institución
 * POST /connector/sync
 */

interface ConnectorRequest {
  id: Id;
}
router.post(
  "/sync",
  async (req: TypedRequestBody<ConnectorRequest>, res: Response) => {
    try {
      const institution_id = req.body.id;

      if (!institution_id) {
        return res.status(404).json({ error: "Institution not found" });
      }

      await institution_controller.read_by_id(institution_id);

      console.log(
        `[CONNECTOR] Sincronizando institución ID: ${institution_id}`
      );

      const resp = await connector_sync(
        institution_id,
        "institution",
        institution_id,
        "sync"
      );

      if (!resp) {
        throw new HTTPError(
          StatusCodes.INTERNAL_SERVER_ERROR,
          ReasonPhrases.INTERNAL_SERVER_ERROR
        );
      }
      res
        .status(StatusCodes.OK)
        .json({ message: "Initial Sync completed successfully" });
    } catch (error: unknown) {
      return_http_error(res, error);
    }
  }
);

router.get("/:id", async (req, res: Response) => {
  try {
    const institution_id: Id = req.params.id;
    const institution_data = await institution_controller.read_by_id(
      institution_id
    );
    res.status(StatusCodes.OK).json(institution_data);
  } catch (error: unknown) {
    return_http_error(res, error);
  }
});


router.get("/:id/metrics", async (req, res: Response) => {
    try {
        const institution_id: Id = req.params.id;

        const repo = institution_controller.repository;

        const [
            total_users,
            total_courses,
            total_roadmaps,
            total_students,
            average_progress,
            total_exams,
            total_professors,
            total_professors_assignation,
            total_subjects,
            total_conversations,
            total_messages,
            top_active_courses,
            activity_trend,
            learning_progress_trend
        ] = await Promise.all([
            repo.get_total_users(institution_id),
            repo.get_total_courses(institution_id),
            repo.get_total_roadmaps(institution_id),
            repo.get_total_students(institution_id),
            repo.get_average_progress(institution_id),
            repo.get_total_generated_exams(institution_id),
            repo.get_total_professors(institution_id),
            repo.get_total_professors_assignation(institution_id),
            repo.get_total_subjects(institution_id),
            repo.get_total_conversations(institution_id),
            repo.get_total_messages(institution_id),
            repo.top_active_courses(institution_id),
            repo.get_activity_trend(institution_id),
            repo.get_learning_progress_trend(institution_id),
        ]);

        const safe = (a: number, b: number) => (b ? a / b : 0);

        const metrics = {
            total_users: total_users?.data || 0,
            total_courses: total_courses?.data || 0,
            total_roadmaps: total_roadmaps?.data || 0,

            students: {
                total_students: total_students?.data || 0,
                avg_learning_progress: average_progress?.data || 0,
                avg_exams_per_student: safe(total_exams?.data || 0, total_students?.data || 0),
            },

            professors: {
                total_professors: total_professors?.data || 0,
                avg_courses_per_professor: safe(
                    total_professors_assignation?.data || 0,
                    total_professors?.data || 0
                ),
                total_subjects_created: total_subjects?.data || 0,
            },

            courses: {
                avg_students_per_course: safe(total_students?.data || 0, total_courses?.data || 0),
                avg_professors_per_course: safe(total_professors?.data || 0, total_courses?.data || 0),
                avg_roadmaps_per_course: safe(total_roadmaps?.data || 0, total_courses?.data || 0),
            },

            activity: {
                total_conversations: total_conversations?.data || 0,
                total_exams_taken: total_exams?.data || 0,
                avg_messages_per_conversation: safe(
                    total_messages?.data || 0,
                    total_conversations?.data || 0
                ),
            },

            topCoursesData: top_active_courses || [],

            activityTrendData: activity_trend || [],
            learningProgressTrendData: learning_progress_trend || [],
        };

        res.status(StatusCodes.OK).json(metrics);
    } catch (error: unknown) {
        return_http_error(res, error);
    }
});

export default router;
