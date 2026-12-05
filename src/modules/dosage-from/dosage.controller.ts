import { NextFunction, Request, Response } from "express";
import { catchAsync } from "../../utils/catchAsync";
import {
  createDosageFormSchema,
  updateDosageFormZodSchema,
} from "./dosage.validation";
import { dosageService } from "./dosage.service";
import { sendResponse } from "../../utils/sendResponse";
import httpStatus from "http-status";
import { error } from "node:console";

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

const getAllDosages = catchAsync(
  async (req: Request, res: Response, next: NextFunction) => {
    const result = await dosageService.getAllDosagesIntoDB();

    sendResponse(res, {
      success: true,
      statusCode: httpStatus.OK,
      message: "Retrieved dosage form successfully",
      data: result,
    });
  },
);

const getSingleDosage = catchAsync(
  async (req: Request, res: Response, next: NextFunction) => {
    const dosageId = req.params.id;
    const result = await dosageService.getSingleDosageIntoDB(
      dosageId as string,
    );

    sendResponse(res, {
      success: true,
      statusCode: httpStatus.OK,
      message: "Retrieved single dosage form successfully",
      data: result,
    });
  },
);

const updateDosageForm = catchAsync(
  async (req: Request, res: Response, next: NextFunction) => {
    const id = req.params.id;
    const payload = updateDosageFormZodSchema.safeParse(req.body);
    if (!payload.success) {
      const errorMessage =
        payload.error.issues[0]?.message || "Invalid request payload";
      throw new Error(errorMessage);
    }
    const result = await dosageService.updateDosageFormIntoDB(
      id as string,
      payload.data,
    );
    sendResponse(res, {
      success: true,
      statusCode: httpStatus.OK,
      message: "Updated dosage form successfully",
      data: result,
    });
  },
);

const deleteDosageForm = catchAsync(
  async (req: Request, res: Response, next: NextFunction) => {
    const { id } = req.params;

    const result = await dosageService.deleteDosageFormIntoDB(id as string);

    sendResponse(res, {
      success: true,
      statusCode: httpStatus.OK,
      message: "Dosage form deleted successfully",
      data: result,
    });
  },
);

export const dosageController = {
  createDosageForm,
  getAllDosages,
  getSingleDosage,
  updateDosageForm,
  deleteDosageForm,
};
