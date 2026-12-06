import { Router } from "express";
import { manufacturerController } from "./manufacture.controller";

const router = Router();
router.post("/create",manufacturerController.createManufacturer);

export const manufactureRoutes = router;
