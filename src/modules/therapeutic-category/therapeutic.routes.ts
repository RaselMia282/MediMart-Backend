import { Router } from "express";
import { therapeuticCategoryController } from "./therapeutic.controller";

const router = Router();
router.post("/create", therapeuticCategoryController.createTherapeuticCategory);

export const therapeuticCategoryRouter = router;
