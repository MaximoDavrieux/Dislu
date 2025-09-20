import { Router } from "express";
import InstitutionAllowedEmailController from "./institution_allowed_email_controller.js";

const router = Router();
const controller = new InstitutionAllowedEmailController();

export default router;
