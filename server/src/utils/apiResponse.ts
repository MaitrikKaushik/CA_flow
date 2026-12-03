import { Response } from 'express';

export interface ApiResponseOptions<T = any> {
  res: Response;
  statusCode?: number;
  data?: T;
  message?: string;
  meta?: Record<string, any>;
}

export function sendSuccess<T>({
  res,
  statusCode = 200,
  data,
  message,
  meta,
}: ApiResponseOptions<T>) {
  return res.status(statusCode).json({
    success: true,
    message: message ?? null,
    data: data ?? null,
    error: null,
    meta: {
      timestamp: new Date().toISOString(),
      ...meta,
    },
  });
}

export function sendError(
  res: Response,
  statusCode = 500,
  message = 'Internal Server Error',
  details?: any
) {
  return res.status(statusCode).json({
    success: false,
    message,
    data: null,
    error: {
      code: statusCode,
      message,
      details: details ?? null,
    },
    meta: {
      timestamp: new Date().toISOString(),
    },
  });
}
