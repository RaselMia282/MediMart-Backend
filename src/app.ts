import express, { Application, Request, Response } from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import { authRouter } from "./modules/auth/auth.routes";
import { dosageRouter } from "./modules/dosage-from/dosage.routes";
import { therapeuticCategoryRouter } from "./modules/therapeutic-category/therapeutic.routes";
import { manufactureRoutes } from "./modules/manufacture/manufacture.routes";
import { genericRoutes } from "./modules/generic/generic.routes";
const app: Application = express();
app.use(
  cors({
    // origin: allowedOrigins,
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  }),
);

app.use(express.json());
app.use(cookieParser());

app.get("/", (req: Request, res: Response) => {
  res.send("Your Health is Our First Priority");
});

app.use("/api/v1/auth", authRouter);
app.use("/api/v1/dosage-form", dosageRouter);
app.use("/api/v1/therapeutic-category", therapeuticCategoryRouter);
app.use("/api/v1/manufacture", manufactureRoutes);
app.use("/api/v1/generic", genericRoutes);

export default app;
