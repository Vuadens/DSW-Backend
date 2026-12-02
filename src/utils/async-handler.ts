import { NextFunction, Request, RequestHandler, Response } from 'express';

type HandlerAsync = (req: Request, res: Response, next: NextFunction) => Promise<unknown>;

// Express 4 no captura los errores de las funciones async: se los pasamos a next para que los maneje errorHandler.
export const asyncHandler = (handler: HandlerAsync): RequestHandler => (req, res, next) => {
  handler(req, res, next).catch(next);
};
