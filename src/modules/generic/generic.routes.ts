import { Router } from "express";
import { genericController } from "./generic.controller";

const router = Router();
router.post("/create", genericController.createGeneric);
router.get("/", genericController.getAllGenerics);
export const genericRoutes = router;
router.get("/:id", genericController.getSingleGeneric);
