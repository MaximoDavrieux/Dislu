import { Router, Response, Request } from "express";
import { TypedRequestBody } from "../shared/models/typed_request.js";
import { Id } from "../shared/utils/types.js";
import { HTTPError, return_http_error } from "../shared/error/http_error.js";
import { StatusCodes, ReasonPhrases } from "http-status-codes";
import Role from "../user_x_course/models/role.js";
import UserController from "../user/user_controller.js";
import { verifyJWT } from "../../utils/jwt-utils.js";
import InstitutionController from "../institution/institution_controller.js";
import { CreateUserDTO, UpdateUserDTO } from "../user/models/user.js";
import CourseController from "../course/course_controller.js";
import { CreateCourseDTO, UpdateCourseDTO } from "../course/models/course.js";
import UserXCourseController from "../user_x_course/user_x_course_controller.js";
import EnrollStudentDTO from "../user/models/enroll_student_dto.js";
import AssignProfessorDTO from "../user/models/assign_professor_dto.js";
import {
  CreateRoadmapDTO,
  UpdateRoadmapDTO,
} from "../roadmap/models/roadmap.js";
import RoadmapController from "../roadmap/roadmap_controller.js";
import multer from "multer";
import { UploadStudyMaterial } from "../roadmap/models/upload_study_material.js";
import StudyMaterialController from "../study_material/study_material_controller.js";
import { validate_connector_secret } from "../../utils/connector-middleware.js";
import {
  CreateInstitutionDTO,
  UpdateInstitutionDTO,
} from "../institution/models/institution.js";
import { StudyMaterial } from "../study_material/models/study_material.js";
import { connector_sync } from "./connector_sync.js";
import { and, eq } from "drizzle-orm";

const router = Router();

const user_controller = new UserController();
const course_controller = new CourseController();
const institution_controller = new InstitutionController();
const user_x_course_controller = new UserXCourseController();
const roadmap_controller = new RoadmapController();

// Aplicar middleware de autenticación a TODAS las rutas del connector
router.use(validate_connector_secret);

router.get("/institution/:id/admins", async (req, res: Response) => {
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

router.get("/institution/:id/users", async (req, res: Response) => {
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

router.get("/institution/:id/professors", async (req, res: Response) => {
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

router.get("/institution/:id/students", async (req, res: Response) => {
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

router.get("/institution/:id/roadmaps", async (req, res: Response) => {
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

// ==========================================
// User Endpoints
// ==========================================

/**
 * Crear usuario desde connector
 * POST /connector/users/create
 * Autenticado con DISLU_SECRET
 */
router.post(
  "/users/create",
  async (req: TypedRequestBody<CreateUserDTO>, res: Response) => {
    try {
      console.log(`[CONNECTOR] Creando usuario: ${req.body.email}`);
      const create_user_dto = req.body;

      const user_id: Id = await user_controller.create(create_user_dto, true);

      res.status(StatusCodes.CREATED).json({ id: user_id });
    } catch (error: unknown) {
      return_http_error(res, error);
    }
  }
);

/**
 * Actualizar usuario desde connector
 * POST /connector/users/update
 * Autenticado con DISLU_SECRET
 */
router.post(
  "/users/update",
  async (req: TypedRequestBody<UpdateUserDTO>, res: Response) => {
    try {
      console.log(`[CONNECTOR] Actualizando usuario ID: ${req.body.id}`);
      const update_dto = req.body;

      await user_controller.modify_user(update_dto, true);

      res.status(StatusCodes.OK).json({ id: update_dto.id });
    } catch (error: unknown) {
      return_http_error(res, error);
    }
  }
);

/**
 * Obtener hash de contraseña (solo para connector)
 * GET /connector/users/get_hashed_password/:id
 * Autenticado con DISLU_SECRET
 */
router.get(
  "/users/get_hashed_password/:id",
  async (req: TypedRequestBody<any>, res: Response) => {
    try {
      console.log(
        `[CONNECTOR] Obteniendo hash de contraseña para usuario: ${req.params.id}`
      );
      const user_id: Id = req.params.id;
      const password = await user_controller.get_hashed_password(user_id);
      res.status(StatusCodes.OK).json({ password: password });
    } catch (error: unknown) {
      return_http_error(res, error);
    }
  }
);

/**
 * Matricular estudiante desde connector
 * POST /connector/users/enroll
 * Autenticado con DISLU_SECRET
 */
router.post(
  "/users/enroll",
  async (req: TypedRequestBody<EnrollStudentDTO>, res: Response) => {
    try {
      console.log(
        `[CONNECTOR] Matriculando estudiante: ${req.body.user_id} en curso ${req.body.course_id}`
      );
      const enroll_student_dto: EnrollStudentDTO = req.body;
      const enrollment_id: Id = await user_controller.enroll(
        enroll_student_dto,
        true
      );

      res.status(StatusCodes.CREATED).json({ id: enrollment_id });
    } catch (error: unknown) {
      return_http_error(res, error);
    }
  }
);

/**
 * Asignar profesor desde connector
 * POST /connector/users/assign_professor
 * Autenticado con DISLU_SECRET
 */
router.post(
  "/users/assign_professor",
  async (req: TypedRequestBody<AssignProfessorDTO>, res: Response) => {
    try {
      console.log(
        `[CONNECTOR] Asignando profesor: ${req.body.user_id} al curso ${req.body.course_id}`
      );
      const assign_professor_dto = req.body;
      const assignment_id: Id = await user_controller.assign_professor(
        assign_professor_dto
      );

      res.status(StatusCodes.CREATED).json({ id: assignment_id });
    } catch (error: unknown) {
      return_http_error(res, error);
    }
  }
);

/**
 * Modificar usuario desde connector
 * POST /connector/users/modify_user
 * Autenticado con DISLU_SECRET
 */
router.post(
  "/users/modify_user",
  async (req: TypedRequestBody<UpdateUserDTO>, res: Response) => {
    try {
      console.log(`[CONNECTOR] Modificando usuario ID: ${req.body.id}`);
      const modify_user_dto = req.body;

      await user_controller.modify_user(modify_user_dto, true);

      res.status(StatusCodes.OK).send("User modified successfully");
    } catch (error: unknown) {
      return_http_error(res, error);
    }
  }
);

// ==========================================
// Course Endpoints
// ==========================================

/**
 * Crear curso desde connector
 * POST /connector/courses/create
 * Autenticado con DISLU_SECRET
 */
router.post(
  "/courses/create",
  async (req: TypedRequestBody<CreateCourseDTO>, res: Response) => {
    try {
      console.log(`[CONNECTOR] Creando curso: ${req.body.name}`);
      const create_course_dto = req.body;
      const course_id: Id = await course_controller.create(create_course_dto);

      res.status(StatusCodes.CREATED).json({ id: course_id });
    } catch (error: unknown) {
      return_http_error(res, error);
    }
  }
);

/**
 * Actualizar curso desde connector
 * POST /connector/courses/update
 * Autenticado con DISLU_SECRET
 */
router.post(
  "/courses/update",
  async (req: TypedRequestBody<UpdateCourseDTO>, res: Response) => {
    try {
      console.log(`[CONNECTOR] Actualizando curso ID: ${req.body.id}`);
      const update_dto = req.body;
      await course_controller.update(update_dto);

      res.status(StatusCodes.OK).send("Course updated successfully");
    } catch (error: unknown) {
      return_http_error(res, error);
    }
  }
);

// ==========================================
// Institution Endpoints
// ==========================================

/**
 * Crear institución desde connector
 * POST /connector/institution/create
 * Autenticado con DISLU_SECRET
 */
router.post(
  "/institution/create",
  async (req: TypedRequestBody<CreateInstitutionDTO>, res: Response) => {
    try {
      console.log(`[CONNECTOR] Creando institución: ${req.body.name}`);
      const create_dto = req.body;
      const institution_id: Id = await institution_controller.create(
        create_dto
      );

      res.status(StatusCodes.CREATED).json({ id: institution_id });
    } catch (error: unknown) {
      return_http_error(res, error);
    }
  }
);

/**
 * Actualizar institución desde connector
 * POST /connector/institution/update
 * Autenticado con DISLU_SECRET
 *
 * Body puede contener: id (required), name, domain, external_reference
 */
router.post(
  "/institution/update",
  async (req: TypedRequestBody<UpdateInstitutionDTO>, res: Response) => {
    try {
      console.log(`[CONNECTOR] Actualizando institución ID: ${req.body.id}`);
      const update_dto = req.body;
      const updated_institution = await institution_controller.update(
        update_dto
      );

      res.status(StatusCodes.OK).json(updated_institution);
    } catch (error: unknown) {
      return_http_error(res, error);
    }
  }
);

// ==========================================
// Roadmap Endpoints
// ==========================================

/**
 * Crear roadmap desde connector
 * POST /connector/roadmaps/create
 * Autenticado con DISLU_SECRET
 */
router.post(
  "/roadmaps/create",
  async (req: TypedRequestBody<CreateRoadmapDTO>, res: Response) => {
    try {
      console.log(
        `[CONNECTOR] Creando roadmap para curso: ${req.body.course_id}`
      );
      const create_roadmap_dto = req.body;
      const roadmap_id = await roadmap_controller.create(
        create_roadmap_dto,
        true
      );

      res.status(StatusCodes.CREATED).json({ id: roadmap_id });
    } catch (error: unknown) {
      return_http_error(res, error);
    }
  }
);

/**
 * Actualizar roadmap desde connector
 * POST /connector/roadmaps/update
 * Autenticado con DISLU_SECRET
 */
router.post(
  "/roadmaps/update",
  async (req: TypedRequestBody<UpdateRoadmapDTO>, res: Response) => {
    try {
      console.log(`[CONNECTOR] Actualizando roadmap ID: ${req.body.id}`);
      const update_dto = req.body;
      await roadmap_controller.update(update_dto);

      res.status(StatusCodes.OK).send("Roadmap updated successfully");
    } catch (error: unknown) {
      return_http_error(res, error);
    }
  }
);

/**
 * Subir material de estudio desde connector
 * POST /connector/roadmaps/upload_study_material
 * Autenticado con DISLU_SECRET
 */
const upload = multer({ storage: multer.memoryStorage() });
router.post(
  "/roadmaps/upload_study_material",
  upload.single("file"),
  async (req: TypedRequestBody<UploadStudyMaterial>, res: Response) => {
    try {
      console.log(
        `[CONNECTOR] Subiendo material de estudio para roadmap: ${req.body.roadmap_id}`
      );
      if (!req.file) {
        throw new HTTPError(StatusCodes.BAD_REQUEST, "File not received");
      }

      const response = await roadmap_controller.upload_study_material(
        req.body.roadmap_id,
        req.file
      );

      res.status(StatusCodes.CREATED).json(response);
    } catch (error: unknown) {
      return_http_error(res, error);
    }
  }
);

// ==========================================
// Study Material Endpoints
// ==========================================

/**
 * Obtener material de estudio por ID
 * GET /connector/study_material/:id
 * Autenticado con DISLU_SECRET
 */
router.get("/study_material/:id", async (req, res: Response) => {
  try {
    console.log(
      `[CONNECTOR] Obteniendo material de estudio ID: ${req.params.id}`
    );
    const sm_controller = new StudyMaterialController();
    const id: Id = req.params.id;
    const data = await sm_controller.read_by_id(id);
    res.status(StatusCodes.OK).json(data);
  } catch (error: unknown) {
    return_http_error(res, error);
  }
});

export default router;
