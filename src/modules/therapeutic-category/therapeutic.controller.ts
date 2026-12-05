import { NextFunction, Request, Response } from "express";
import { catchAsync } from "../../utils/catchAsync";
import { createTherapeuticCategoryZodSchema } from "./therapeutic.validation";
import { therapeuticCategoryService } from "./therapeutic.service";
import { sendResponse } from "../../utils/sendResponse";
import httpStatus from "http-status";
const createTherapeuticCategory = catchAsync(
  async (req: Request, res: Response, next: NextFunction) => {
    const payload = createTherapeuticCategoryZodSchema.safeParse(req.body);
    if (!payload.success) {
      const errorMessage =
        payload.error.issues[0]?.message || "Invalid request payload";
      throw new Error(errorMessage);
    }
    const result =
      await therapeuticCategoryService.createTherapeuticCategoryIntoDB(
        payload.data,
      );

    sendResponse(res, {
      success: true,
      statusCode: httpStatus.CREATED,
      message: "Create therapeutic category form successfully",
      data: result,
    });
  },
);

export const therapeuticCategoryController = {
  createTherapeuticCategory,
};
