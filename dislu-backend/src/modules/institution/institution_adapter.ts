import { Router, Response } from "express";
import { TypedRequestBody } from "../shared/models/typed_request.js";
import { return_http_error } from "../shared/error/http_error.js";
import CreateInstitutionDTO from "./models/create_institution_dto.js";
import InstitutionController from "./institution_controller.js";
import { Id } from "../shared/utils/types.js";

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

      res.status(200).json({ id: institution_id });
    } catch (error: unknown) {
      return_http_error(res, error);
    }
  }
);

export default router;
