import { Router, Response } from "express";
import { TypedRequestBody } from "../shared/models/typed_request.js";
import { return_http_error } from "../shared/error/http_error.js";
import InstitutionController from "./institution_controller.js";
import { Id } from "../shared/utils/types.js";
import { CreateInstitutionDTO } from "./models/institution.js";
import { StatusCodes } from "http-status-codes";
import UserController from "../user/user_controller.js";
import { and, eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/node-postgres";
import {
  student_profesor_view,
  courses_table,
} from "../../persistence/drizzle_orm/schema.js";
import MetricsController from "../metrics/metrics_controller.js";

const router = Router();
const institution_controller = new InstitutionController();
const metrics_controller = new MetricsController();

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

/**
 * GET /api/institution/metrics
 * Retorna las métricas generales de la institución para el dashboard de administración
 * Requiere: Usuario autenticado y administrador de la institución
 */
router.get("/metrics", async (req: TypedRequestBody<any>, res: Response) => {
  try {
    const user_id: Id = req.jwt_payload!.userId;
    if (!user_id) {
      return res.status(StatusCodes.UNAUTHORIZED).json({
        error: "Usuario no autenticado",
      });
    }

    // Verificar que el usuario sea administrador y obtener la institución
    const institution = await institution_controller.checkInstitutionAdmin(
      user_id
    );

    // Obtener las métricas de la institución
    const metrics = await metrics_controller.get_institution_metrics(
      institution.id
    );

    res.status(StatusCodes.OK).json(metrics);
  } catch (error: unknown) {
    return_http_error(res, error);
  }
});

router.get(
  "/metrics/overview",
  async (req: TypedRequestBody<any>, res: Response) => {
    try {
      const user_id: Id = req.jwt_payload!.userId;
      if (!user_id) {
        return res.status(StatusCodes.UNAUTHORIZED).json({
          error: "Usuario no autenticado",
        });
      }

      const institution = await institution_controller.checkInstitutionAdmin(
        user_id
      );

      const metrics = await metrics_controller.get_overview_metrics(
        institution.id
      );

      res.status(StatusCodes.OK).json(metrics);
    } catch (error: unknown) {
      return_http_error(res, error);
    }
  }
);

router.get(
  "/metrics/students",
  async (req: TypedRequestBody<any>, res: Response) => {
    try {
      const user_id: Id = req.jwt_payload!.userId;
      if (!user_id) {
        return res.status(StatusCodes.UNAUTHORIZED).json({
          error: "Usuario no autenticado",
        });
      }

      const institution = await institution_controller.checkInstitutionAdmin(
        user_id
      );

      const metrics = await metrics_controller.get_students_metrics(
        institution.id
      );

      res.status(StatusCodes.OK).json(metrics);
    } catch (error: unknown) {
      return_http_error(res, error);
    }
  }
);

router.get(
  "/metrics/professors",
  async (req: TypedRequestBody<any>, res: Response) => {
    try {
      const user_id: Id = req.jwt_payload!.userId;
      if (!user_id) {
        return res.status(StatusCodes.UNAUTHORIZED).json({
          error: "Usuario no autenticado",
        });
      }

      const institution = await institution_controller.checkInstitutionAdmin(
        user_id
      );

      const metrics = await metrics_controller.get_professors_metrics(
        institution.id
      );

      res.status(StatusCodes.OK).json(metrics);
    } catch (error: unknown) {
      return_http_error(res, error);
    }
  }
);

router.get(
  "/metrics/courses",
  async (req: TypedRequestBody<any>, res: Response) => {
    try {
      const user_id: Id = req.jwt_payload!.userId;
      if (!user_id) {
        return res.status(StatusCodes.UNAUTHORIZED).json({
          error: "Usuario no autenticado",
        });
      }

      const institution = await institution_controller.checkInstitutionAdmin(
        user_id
      );

      const metrics = await metrics_controller.get_courses_metrics(
        institution.id
      );

      res.status(StatusCodes.OK).json(metrics);
    } catch (error: unknown) {
      return_http_error(res, error);
    }
  }
);

router.get(
  "/metrics/activity",
  async (req: TypedRequestBody<any>, res: Response) => {
    try {
      const user_id: Id = req.jwt_payload!.userId;
      if (!user_id) {
        return res.status(StatusCodes.UNAUTHORIZED).json({
          error: "Usuario no autenticado",
        });
      }

      const institution = await institution_controller.checkInstitutionAdmin(
        user_id
      );

      const metrics = await metrics_controller.get_activity_metrics(
        institution.id
      );

      res.status(StatusCodes.OK).json(metrics);
    } catch (error: unknown) {
      return_http_error(res, error);
    }
  }
);

router.get(
  "/metrics/charts/activity-trend",
  async (req: TypedRequestBody<any>, res: Response) => {
    try {
      const user_id: Id = req.jwt_payload!.userId;
      if (!user_id) {
        return res.status(StatusCodes.UNAUTHORIZED).json({
          error: "Usuario no autenticado",
        });
      }

      const institution = await institution_controller.checkInstitutionAdmin(
        user_id
      );

      const metrics = await metrics_controller.get_activity_trend(
        institution.id
      );

      res.status(StatusCodes.OK).json(metrics);
    } catch (error: unknown) {
      return_http_error(res, error);
    }
  }
);

router.get(
  "/metrics/charts/learning-progress-trend",
  async (req: TypedRequestBody<any>, res: Response) => {
    try {
      const user_id: Id = req.jwt_payload!.userId;
      if (!user_id) {
        return res.status(StatusCodes.UNAUTHORIZED).json({
          error: "Usuario no autenticado",
        });
      }

      const institution = await institution_controller.checkInstitutionAdmin(
        user_id
      );

      const metrics = await metrics_controller.get_learning_progress_trend(
        institution.id
      );

      res.status(StatusCodes.OK).json(metrics);
    } catch (error: unknown) {
      return_http_error(res, error);
    }
  }
);

router.get(
  "/metrics/charts/top-courses",
  async (req: TypedRequestBody<any>, res: Response) => {
    try {
      const user_id: Id = req.jwt_payload!.userId;
      if (!user_id) {
        return res.status(StatusCodes.UNAUTHORIZED).json({
          error: "Usuario no autenticado",
        });
      }

      const institution = await institution_controller.checkInstitutionAdmin(
        user_id
      );

      const metrics = await metrics_controller.get_top_courses(institution.id);

      res.status(StatusCodes.OK).json(metrics);
    } catch (error: unknown) {
      return_http_error(res, error);
    }
  }
);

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
    const institution_data = await institution_controller.checkInstitutionAdmin(
      user_id
    );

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

export default router;
