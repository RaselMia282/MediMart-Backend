import { NextFunction, Request, Response } from "express";
import { catchAsync } from "../../utils/catchAsync";
import { sendResponse } from "../../utils/sendResponse";
import { genericService } from "./generic.service";
import { createGenericZodSchema } from "./generic.validation";
import httpStatus from "http-status";
const createGeneric = catchAsync(
  async (req: Request, res: Response, next: NextFunction) => {
    const parsed = createGenericZodSchema.safeParse(req.body);

    if (!parsed.success) {
      const message = parsed.error.issues[0]?.message || "Invalid input";
      throw new Error(message);
    }

    const result = await genericService.createGenericIntoDB(parsed.data);

    sendResponse(res, {
      success: true,
      statusCode: httpStatus.CREATED,
      message: "Generic created successfully",
      data: result,
    });
  },
);

export const genericController = {
  createGeneric,
};
