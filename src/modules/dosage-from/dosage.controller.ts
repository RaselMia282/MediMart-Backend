import { NextFunction, Request, Response } from "express";
import { catchAsync } from "../../utils/catchAsync";
import { createDosageFormSchema } from "./dosage.validation";
import { dosageService } from "./dosage.service";
import { sendResponse } from "../../utils/sendResponse";
import httpStatus from "http-status";

const createDosageForm = catchAsync(
  async (req: Request, res: Response, next: NextFunction) => {
    const payload = createDosageFormSchema.safeParse(req.body);
    if (!payload.success) {
      const errorMessage =
        payload.error.issues[0]?.message || "Invalid request payload";
      throw new Error(errorMessage);
    }
    const result = await dosageService.createDosageFormIntoDB(payload.data);

    sendResponse(res, {
      success: true,
      statusCode: httpStatus.CREATED,
      message: "Create dosage form successfully",
      data: result,
    });
  },
);

export const dosageController = {
  createDosageForm,
};
