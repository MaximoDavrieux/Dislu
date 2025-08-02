import { Router } from "express";
import CoursesController from "./courses_controller.js";

const router = Router();

router.get("/:organization_id", (req, res) => {
  //Acá podemos hacer alguna que otra validación y ver a que lógica de negocio va a llamar el endpoint
  res.send(new CoursesController().create(req.params.organization_id));
});

export default router;
