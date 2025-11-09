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
    res.status(error.status_code).json({ error: error.message });
  } else {
    // Log only the error message to avoid printing circular references
    console.error(
      "Internal error:",
      error instanceof Error ? error.message : String(error)
    );
    if (error instanceof Error && error.stack) {
      console.error("Stack trace:", error.stack);
    }
    res
      .status(StatusCodes.INTERNAL_SERVER_ERROR)
      .json({ error: ReasonPhrases.INTERNAL_SERVER_ERROR });
  }
}
