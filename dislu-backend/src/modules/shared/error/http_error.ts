import { Response } from "express";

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
    res.status(500).send("Internal Server Error");
  }
}
