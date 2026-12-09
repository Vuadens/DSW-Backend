import { NextFunction, Request, RequestHandler, Response } from 'express';

type HandlerAsync = (req: Request, res: Response, next: NextFunction) => Promise<unknown>;

export const asyncHandler = (handler: HandlerAsync): RequestHandler => (req, res, next) => {
  handler(req, res, next).catch(next);
};
