import { Router } from "express";
import { manufacturerController } from "./manufacture.controller";

const router = Router();
router.post("/create", manufacturerController.createManufacturer);
router.get("/", manufacturerController.getAllManufacturers);
router.get("/:id", manufacturerController.getSingleManufacturer);
router.patch("/:id", manufacturerController.updateManufacturer);
router.delete("/:id", manufacturerController.deleteManufacturer);

export const manufactureRoutes = router;
