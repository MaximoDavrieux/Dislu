import { Router, Response } from "express";
import { TypedRequestBody } from "../shared/models/typed_request.js";
import { return_http_error } from "../shared/error/http_error.js";
import InstitutionController from "./institution_controller.js";
import { Id } from "../shared/utils/types.js";
import { CreateInstitutionDTO } from "./models/institution.js";
import { StatusCodes } from "http-status-codes";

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
/*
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
*/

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

export default router;
