import {
  HTTPError,
  return_http_error,
} from "../modules/shared/error/http_error.js";
import jwt, { JwtPayload } from "jsonwebtoken";
import { parse } from "cookie";
import { refresh_cookie_session } from "./jwt-utils.js";
import { ReasonPhrases, StatusCodes } from "http-status-codes";

export const refresh_session = function (req: any, res: any, next: any): void {
  try {
    if (!req.headers.cookie) {
      next();
    }

    const cookies = parse(req.headers.cookie!);
    const token = cookies.token;
    if (!token) {
      next();
    }
    const payload = jwt.verify(token!, process.env.JWT!) as JwtPayload;

    refresh_cookie_session(res, payload);

    next();
  } catch (error: unknown) {
    return_http_error(res, error);
  }
};

export const validate_request = function (req: any, res: any, next: any): void {
  try {
    if (!req.headers.cookie) {
      next();
    }

    const cookies = parse(req.headers.cookie!);
    const token = cookies.token;

    if (!token) {
      if (req.url.includes("/users/login")) {
        next();
      }
      console.log("Unauthorized user");

      throw new HTTPError(StatusCodes.UNAUTHORIZED, ReasonPhrases.UNAUTHORIZED);
    }

    const payload = jwt.verify(token!, process.env.JWT!) as JwtPayload;
    console.log("Pasa por el middleware");
    req.jwt_payload = payload;

    next();
  } catch (error: unknown) {
    return_http_error(res, error);
  }
};
