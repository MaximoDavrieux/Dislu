import { Router } from "express";
import * as CourseController from "./course_controller.js";

const router = Router();

router.get('/:organization_id', (req, res) => {
    //Acá podemos hacer alguna que otra validación y ver a que lógica de negocio va a llamar el endpoint
    res.send(CourseController.get_courses(req.params.organization_id))
})

export default router;
