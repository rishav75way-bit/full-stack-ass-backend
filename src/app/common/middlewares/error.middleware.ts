import { Request, Response, NextFunction } from 'express';
import { ZodError } from 'zod';
import { AppError } from '../helpers/AppError';

export const globalErrorHandler = (
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction
): void => {
  if (err instanceof ZodError) {
    const { fieldErrors, formErrors } = err.flatten();

    res.status(400).json({
      message: 'Validation failed',
      errors: {
        fieldErrors,
        formErrors,
      },
    });
    return;
  }

  if (err instanceof AppError) {
    res.status(err.statusCode).json({
      message: err.message,
    });
    return;
  }

  console.error('Unexpected error:', err);

  res.status(500).json({
    message: 'Internal server error',
  });
};
