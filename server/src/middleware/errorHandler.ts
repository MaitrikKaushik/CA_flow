import { Request, Response, NextFunction } from 'express';
import { ApiError } from '../utils/errors';
import { sendError } from '../utils/apiResponse';

export function errorHandler(
  err: any,
  _req: Request,
  res: Response,
  _next: NextFunction
) {
  if (err instanceof ApiError) {
    return sendError(res, err.statusCode, err.message, err.details);
  }

  // Handle Mongoose validation errors
  if (err.name === 'ValidationError') {
    const details = Object.keys(err.errors).map((k) => ({
      field: k,
      message: err.errors[k].message,
    }));
    return sendError(res, 400, 'Database Validation Error', details);
  }

  // Handle Mongoose Duplicate Key Error
  if (err.code === 11000) {
    return sendError(res, 409, 'Duplicate record conflict', err.keyValue);
  }

  console.error('[Unhandled Server Error]:', err);
  return sendError(res, 500, 'Internal Server Error');
}
