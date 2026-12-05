import { NextFunction, Request, Response } from "express";
import { catchAsync } from "../../utils/catchAsync";
import {
  createTherapeuticCategoryZodSchema,
  updateTherapeuticCategoryZodSchema,
} from "./therapeutic.validation";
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

const getAllTherapeuticCategory = catchAsync(
  async (req: Request, res: Response, next: NextFunction) => {
    const result =
      await therapeuticCategoryService.getAllTherapeuticCategoryIntoDB();
    sendResponse(res, {
      success: true,
      statusCode: httpStatus.OK,
      message: "Retrieved therapeutic category successfully",
      data: result,
    });
  },
);
const getSingleTherapeuticCategory = catchAsync(
  async (req: Request, res: Response, next: NextFunction) => {
    const { id } = req.params;

    const result =
      await therapeuticCategoryService.getSingleTherapeuticCategoryIntoDB(
        id as string,
      );

    sendResponse(res, {
      success: true,
      statusCode: httpStatus.OK,
      message: "Therapeutic category retrieved successfully",
      data: result,
    });
  },
);

const updateTherapeuticCategory = catchAsync(
  async (req: Request, res: Response, _next: NextFunction) => {
    const { id } = req.params;
    const parsed = updateTherapeuticCategoryZodSchema.safeParse(req.body);

    if (!parsed.success) {
      const message = parsed.error.issues[0]?.message || "Invalid input";
      throw new Error(message);
    }

    const result =
      await therapeuticCategoryService.updateTherapeuticCategoryIntoDB(
        id as string,
        parsed.data,
      );

    sendResponse(res, {
      success: true,
      statusCode: httpStatus.OK,
      message: "Therapeutic category updated successfully",
      data: result,
    });
  },
);

const deleteTherapeuticCategory = catchAsync(
  async (req: Request, res: Response, _next: NextFunction) => {
    const { id } = req.params;

    const result =
      await therapeuticCategoryService.deleteTherapeuticCategoryIntoDB(
        id as string,
      );

    sendResponse(res, {
      success: true,
      statusCode: httpStatus.OK,
      message: "Therapeutic category deleted successfully",
      data: result,
    });
  },
);

export const therapeuticCategoryController = {
  createTherapeuticCategory,
  getAllTherapeuticCategory,
  getSingleTherapeuticCategory,
  updateTherapeuticCategory,
  deleteTherapeuticCategory,
};
