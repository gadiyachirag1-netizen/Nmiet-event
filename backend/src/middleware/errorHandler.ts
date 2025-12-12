import { Request, Response, NextFunction } from 'express';

interface ApiError extends Error {
  status?: number;
}

export const errorHandler = (
  error: ApiError,
  req: Request,
  res: Response,
  next: NextFunction
) => {
  console.error(error);

  const status = error.status || 500;
  const message = error.message || 'Internal server error';

  res.status(status).json({
    error: {
      message,
      status,
    },
  });
};
