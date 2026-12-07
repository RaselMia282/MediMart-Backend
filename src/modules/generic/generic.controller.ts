import { NextFunction, Request, Response } from "express";
import { catchAsync } from "../../utils/catchAsync";
import { sendResponse } from "../../utils/sendResponse";
import { genericService } from "./generic.service";
import { createGenericZodSchema } from "./generic.validation";
import httpStatus from "http-status";
import { IGenericQuery } from "./generic.interface";
import { prisma } from "../../lib/prisma";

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

const getAllGenerics = catchAsync(
  async (req: Request, res: Response, _next: NextFunction) => {
    const { search, isActive, includeDeleted } = req.query;

    const result = await genericService.getAllGenericsIntoDB({
      search: typeof search === "string" ? search : undefined,
      isActive:
        isActive === "true" ? true : isActive === "false" ? false : undefined,
      includeDeleted: includeDeleted === "true",
    });

    sendResponse(res, {
      success: true,
      statusCode: httpStatus.OK,
      message: "Generics retrieved successfully",
      data: result,
    });
  },
);

export const genericController = {
  createGeneric,
  getAllGenerics,
};
