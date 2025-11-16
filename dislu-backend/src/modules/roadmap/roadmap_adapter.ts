import { Router, Response, Request } from "express";
import { TypedRequestBody } from "../shared/models/typed_request.js";
import { HTTPError, return_http_error } from "../shared/error/http_error.js";
import RoadmapController from "./roadmap_controller.js";
import { Id } from "../shared/utils/types.js";
import {
  CreateRoadmapDTO,
  GenerateRoadmapDTO,
  Roadmap,
  UpdateRoadmapDTO,
} from "./models/roadmap.js";
import { StatusCodes } from "http-status-codes";
import multer from "multer";
import ObjectStorage from "../../persistence/object_storage/object_storage.js";
import { UploadStudyMaterial } from "./models/upload_study_material.js";
import UserXCourseController from "../user_x_course/user_x_course_controller.js";
import Role from "../user_x_course/models/role.js";
import { StudyMaterial } from "../study_material/models/study_material.js";
import { connector_sync } from "../connector/connector_sync.js";
import CourseController from "../course/course_controller.js";

const router = Router();
const roadmap_controller = new RoadmapController();
const user_x_course_controller = new UserXCourseController();
const upload = multer({ storage: multer.memoryStorage() });
const storage = new ObjectStorage();

router.post(
  "/create",
  async (req: TypedRequestBody<CreateRoadmapDTO>, res: Response) => {
    try {
      const create_roadmap_dto = req.body;

      const user_id: Id = req.jwt_payload!.userId;

      //const user_id: Id = verifyJWT(req as Request, res);
      await user_x_course_controller.does_the_user_have_permissions(
        user_id,
        create_roadmap_dto.course_id,
        Role.PROFESSOR
      );
      const roadmap_id = await roadmap_controller.create(create_roadmap_dto);

      // Obtener el institution_id a través del curso
      const course_controller = new CourseController();
      const course = await course_controller.read_by_id(
        create_roadmap_dto.course_id
      );
      if (course.institution_id) {
        connector_sync(course.institution_id, "roadmap", roadmap_id, "create");
      }

      res.status(StatusCodes.CREATED).json({ id: roadmap_id });
    } catch (error: unknown) {
      return_http_error(res, error);
    }
  }
);

router.post(
  "/update",
  async (req: TypedRequestBody<UpdateRoadmapDTO>, res: Response) => {
    try {
      const update_dto = req.body;
      const user_id: Id = req.jwt_payload!.userId;

      const old_version = await roadmap_controller.read_by_id(update_dto.id!);
      //const user_id: Id = verifyJWT(req as Request, res);
      await user_x_course_controller.does_the_user_have_permissions(
        user_id,
        old_version.course_id!,
        Role.PROFESSOR
      );

      await roadmap_controller.update(update_dto);

      // Obtener el institution_id a través del curso
      const updated_roadmap = await roadmap_controller.read_by_id(
        update_dto.id!
      );
      const course_controller = new CourseController();
      const course = await course_controller.read_by_id(
        updated_roadmap.course_id!
      );
      if (course.institution_id) {
        connector_sync(
          course.institution_id,
          "roadmap",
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
    "/upload_study_material",
    upload.array("file", 5),   // 1 a 5 archivos
    async (req: TypedRequestBody<UploadStudyMaterial>, res: Response) => {
        try {
            const { roadmap_id } = req.body;

            if (!roadmap_id) {
                throw new HTTPError(StatusCodes.BAD_REQUEST, "Missing roadmap_id");
            }

            const roadmap = await roadmap_controller.read_by_id(roadmap_id);

            const user_id: Id = req.jwt_payload!.userId;

            await user_x_course_controller.does_the_user_have_permissions(
                user_id,
                roadmap.course_id,
                Role.PROFESSOR
            );

            if (!req.files || (req.files as Express.Multer.File[]).length === 0) {
                throw new HTTPError(StatusCodes.BAD_REQUEST, "No files received");
            }

            const files = req.files as Express.Multer.File[];
            const uploaded = [];

            for (const file of files) {
                const response = await roadmap_controller.upload_study_material(
                    roadmap_id,
                    file
                );

                uploaded.push(response);

                // sincronizar cada archivo
                const course_controller = new CourseController();
                const course = await course_controller.read_by_id(roadmap.course_id);
                if (course.institution_id) {
                    connector_sync(course.institution_id, "study_material", response.id, "create");
                }
            }

            res.status(StatusCodes.OK).json(uploaded);
        } catch (error: unknown) {
            return_http_error(res, error);
        }
    }
);

router.post(
  "/generate",
  async (req: TypedRequestBody<UploadStudyMaterial>, res: Response) => {
    try {
        const { roadmap_id } = req.body;

        if (!roadmap_id) {
            throw new HTTPError(StatusCodes.BAD_REQUEST, "Missing roadmap_id");
        }

        const roadmap = await roadmap_controller.read_by_id(roadmap_id);

        const user_id: Id = req.jwt_payload!.userId;

        await user_x_course_controller.does_the_user_have_permissions(
            user_id,
            roadmap.course_id,
            Role.PROFESSOR
        );
      console.log("Generando roadmap " + roadmap_id);
      const gen_roadmap_id = await roadmap_controller.generate_roadmap(
        roadmap_id
      );

      res.status(StatusCodes.CREATED).json({ id: gen_roadmap_id });
    } catch (error: unknown) {
      return_http_error(res, error);
    }
  }
);

router.get(
  "/:id/materials",
  async (req: TypedRequestBody<any>, res: Response) => {
    try {
      const roadmap_id: Id = req.params.id;
      const materials: StudyMaterial[] = await roadmap_controller.getMaterials(
        roadmap_id
      );
      console.log(materials);
      res.status(StatusCodes.CREATED).json(materials);
    } catch (error: unknown) {
      return_http_error(res, error);
    }
  }
);

router.get("/get_external/:id", async (req, res: Response) => {
  try {
    const id: Id = req.params.id;
    const data = await roadmap_controller.get_external(id);
    res.status(StatusCodes.OK).json(data);
  } catch (error: unknown) {
    return_http_error(res, error);
  }
});

router.get("/:id", async (req, res: Response) => {
  try {
    const id: Id = req.params.id;
    const data = await roadmap_controller.read_by_id(id);
    res.status(StatusCodes.OK).json(data);
  } catch (error: unknown) {
    return_http_error(res, error);
  }
});


router.get(

  "/:id/data",
  async (req: TypedRequestBody<any>, res: Response) => {

    try {
      const user_id: Id = req.jwt_payload!.userId;
      const roadmap_id: Id = req.params.id;
      const roadmap_data: Roadmap = await roadmap_controller.read_by_id(roadmap_id);
      res.status(StatusCodes.CREATED).json(roadmap_data);
    } catch (error: unknown) {
      return_http_error(res, error);
    }

  }
)

router.post("/delete", async (req: TypedRequestBody<{ roadmap_id: Id }>, res: Response) => {
    try {
        const { roadmap_id } = req.body;
        const roadmap = await roadmap_controller.read_by_id(roadmap_id);
        const user_id: Id = req.jwt_payload!.userId;

        await user_x_course_controller.does_the_user_have_permissions(
            user_id,
            roadmap.course_id,
            Role.PROFESSOR
        );

        await roadmap_controller.delete_existing_roadmap(roadmap);

        // Opcional: sincronizar
        if (roadmap.course_id) {
            connector_sync(roadmap.course_id, "roadmap", roadmap_id, "delete");
        }

        res.status(StatusCodes.OK).json({ success: true, roadmap_id });
    } catch (error: unknown) {
        return_http_error(res, error);
    }
});

router.post(
    "/disable",
    async (req: TypedRequestBody<{ roadmap_id: Id }>, res: Response) => {
        try {
            const { roadmap_id } = req.body;

            const roadmap = await roadmap_controller.read_by_id(roadmap_id);
            const user_id: Id = req.jwt_payload!.userId;

            await user_x_course_controller.does_the_user_have_permissions(
                user_id,
                roadmap.course_id,
                Role.PROFESSOR
            );

            const updated = await roadmap_controller.disable_roadmap(roadmap_id);

            res.status(StatusCodes.OK).json({
                success: true,
                roadmap_id,
                updated
            });
        } catch (error: unknown) {
            return_http_error(res, error);
        }
    }
);

export default router;
