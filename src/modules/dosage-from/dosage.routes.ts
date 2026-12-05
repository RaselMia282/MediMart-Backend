import { Router } from "express";
import { dosageController } from "./dosage.controller";

const router = Router();
router.post("/create", dosageController.createDosageForm);
router.get("/get-all-dosages", dosageController.getAllDosages);
router.get("/:id", dosageController.getSingleDosage);
router.patch("/:id", dosageController.updateDosageForm);
router.delete("/:id", dosageController.deleteDosageForm);

export const dosageRouter = router;
