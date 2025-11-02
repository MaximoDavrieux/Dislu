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
    // Skip refresh for login and create routes
    if (
      req.url.includes("/users/login") ||
      req.url.includes("/users/create") ||
      req.url.includes("/auth/google")
    ) {
      return next();
    }

    if (!req.headers.cookie) {
      return next();
    }

    const cookies = parse(req.headers.cookie!);
    const token = cookies.token;
    if (!token) {
      return next();
    }

    const payload = jwt.verify(token!, process.env.JWT!) as JwtPayload;
    refresh_cookie_session(res, payload);

    return next();
  } catch (error: unknown) {
    // Don't throw error for refresh session - just continue
    // The validate_request middleware will handle authentication
    return next();
  }
};

export const validate_request = function (req: any, res: any, next: any): void {
  try {
    // Allow login and create routes without authentication
    if (
      req.url.includes("/users/login") ||
      req.url.includes("/users/create") ||
      req.url.includes("/institution/data") ||
      req.url.includes("/auth/google")
    ) {
      return next();
    }

    if (!req.headers.cookie) {
      console.log("No cookies found - unauthorized user");
      throw new HTTPError(StatusCodes.UNAUTHORIZED, ReasonPhrases.UNAUTHORIZED);
    }

    const cookies = parse(req.headers.cookie!);
    const token = cookies.token;

    if (!token) {
      console.log("No token found - unauthorized user");
      throw new HTTPError(StatusCodes.UNAUTHORIZED, ReasonPhrases.UNAUTHORIZED);
    }

    const payload = jwt.verify(token!, process.env.JWT!) as JwtPayload;
    console.log("Pasa por el middleware");
    req.jwt_payload = payload;

    return next();
  } catch (error: unknown) {
    return_http_error(res, error);
  }
};
