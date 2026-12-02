import { Router } from "express";
import { dosageController } from "./dosage.controller";

const router = Router();
router.post("/create", dosageController.createDosageForm);

export const dosageRouter = router;
