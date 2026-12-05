import { Router } from "express";
import { therapeuticCategoryController } from "./therapeutic.controller";

const router = Router();
router.post("/create", therapeuticCategoryController.createTherapeuticCategory);
router.get("/", therapeuticCategoryController.getAllTherapeuticCategory);
router.get("/:id", therapeuticCategoryController.getSingleTherapeuticCategory);
router.patch("/:id", therapeuticCategoryController.updateTherapeuticCategory);
router.delete("/:id", therapeuticCategoryController.deleteTherapeuticCategory);

export const therapeuticCategoryRouter = router;
