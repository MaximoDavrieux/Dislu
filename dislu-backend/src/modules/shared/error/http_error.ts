import { Response } from "express";
import { StatusCodes, ReasonPhrases } from "http-status-codes";

export class HTTPError extends Error {
  status_code: number;
  constructor(statusCode: number, message?: string) {
    super(message);
    this.status_code = statusCode;
  }
}

export function return_http_error(res: Response, error: unknown) {
  if (error instanceof HTTPError) {
    res.status(error.status_code).send(error.message);
  } else {
    console.log(error);
    res
      .status(StatusCodes.INTERNAL_SERVER_ERROR)
      .send(ReasonPhrases.INTERNAL_SERVER_ERROR);
  }
}
