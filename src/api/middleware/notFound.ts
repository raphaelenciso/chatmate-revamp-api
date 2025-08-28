import { Request, Response, NextFunction } from 'express';

/**
 * Not found middleware - handles 404 errors
 */
export const notFound = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  res.status(404).json({
    success: false,
    message: `Route ${req.originalUrl} not found`,
  });
};
