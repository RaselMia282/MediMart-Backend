import { NextFunction, Request, Response } from "express";
import httpStatus from "http-status";
import { catchAsync } from "../../utils/catchAsync";
import {
  createManufacturerValidationSchema,
  updateManufacturerValidationSchema,
} from "./manufacture.validation";
import { sendResponse } from "../../utils/sendResponse";
import { manufacturerService } from "./manufacture.service";

const createManufacturer = catchAsync(
  async (req: Request, res: Response, _next: NextFunction) => {
    const parsed = createManufacturerValidationSchema.safeParse(req.body);

    if (!parsed.success) {
      const message = parsed.error.issues[0]?.message || "Invalid input";
      throw new Error(message);
    }

    const result = await manufacturerService.createManufacturerIntoDB(
      parsed.data,
    );

    sendResponse(res, {
      success: true,
      statusCode: httpStatus.CREATED,
      message: "Manufacturer created successfully",
      data: result,
    });
  },
);

const getAllManufacturers = catchAsync(
  async (req: Request, res: Response, _next: NextFunction) => {
    const { search, country, isActive, includeDeleted } = req.query;

    const result = await manufacturerService.getAllManufacturersIntoDB({
      search: typeof search === "string" ? search : undefined,
      country: typeof country === "string" ? country : undefined,
      isActive:
        isActive === "true" ? true : isActive === "false" ? false : undefined,
      includeDeleted: includeDeleted === "true",
    });

    sendResponse(res, {
      success: true,
      statusCode: httpStatus.OK,
      message: "Manufacturers retrieved successfully",
      data: result,
    });
  },
);

const getSingleManufacturer = catchAsync(
  async (req: Request, res: Response, _next: NextFunction) => {
    const { id } = req.params;

    const result = await manufacturerService.getSingleManufacturerIntoDB(
      id as string,
    );

    sendResponse(res, {
      success: true,
      statusCode: httpStatus.OK,
      message: "Manufacturer retrieved successfully",
      data: result,
    });
  },
);

const updateManufacturer = catchAsync(
  async (req: Request, res: Response, _next: NextFunction) => {
    const { id } = req.params;
    const parsed = updateManufacturerValidationSchema.safeParse(req.body);

    if (!parsed.success) {
      const message = parsed.error.issues[0]?.message || "Invalid input";
      throw new Error(message);
    }

    const result = await manufacturerService.updateManufacturerIntoDB(
      id as string,
      parsed.data,
    );

    sendResponse(res, {
      success: true,
      statusCode: httpStatus.OK,
      message: "Manufacturer updated successfully",
      data: result,
    });
  },
);

const deleteManufacturer = catchAsync(
  async (req: Request, res: Response, _next: NextFunction) => {
    const { id } = req.params;

    const result = await manufacturerService.deleteManufacturerIntoDB(
      id as string,
    );

    sendResponse(res, {
      success: true,
      statusCode: httpStatus.OK,
      message: "Manufacturer deleted successfully",
      data: result,
    });
  },
);

export const manufacturerController = {
  createManufacturer,
  getAllManufacturers,
  getSingleManufacturer,
  updateManufacturer,
  deleteManufacturer,
};
