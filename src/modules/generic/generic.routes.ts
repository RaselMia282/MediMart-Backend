import { Router } from "express";
import { genericController } from "./generic.controller";

const router = Router();
router.post("/create", genericController.createGeneric);

export const genericRoutes = router;
