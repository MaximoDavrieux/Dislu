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
    // Skip refresh for login, create, and connector routes
    if (
      req.url.includes("/users/login") ||
      req.url.includes("/users/create") ||
      req.url.includes("/auth/google") ||
      req.url.includes("/get_external_id/:id") ||
      req.url.includes("/get_external/:id") ||
      req.url.includes("/connector")
    ) {
      return next();
    }

    // Allow connector secret authentication
    if (req.method === "GET") {
      const auth_header = req.headers.authorization;
      if (auth_header) {
        // Extraer el secret (soporta "Bearer <secret>" o directamente el secret)
        let provided_secret = auth_header;
        if (auth_header.startsWith("Bearer ")) {
          provided_secret = auth_header.substring(7); // Remover "Bearer "
        }

        if (provided_secret === process.env.CONNECTOR_SECRET) {
          return next();
        }
      }
    }

    if (!req.headers.cookie) {
      return next();
    }

    const cookies = parse(req.headers.cookie!);
    const token = cookies.access_token;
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
    // Allow login, create, and connector routes without JWT authentication
    // Connector routes use their own authentication middleware (validate_connector_secret)
    if (
      req.url.includes("/users/login") ||
      req.url.includes("/users/create") ||
      req.url.includes("/institution/data") ||
      req.url.includes("/auth/google") ||
      req.url.includes("/get_external_id/") ||
      req.url.includes("/get_external/") ||
      req.url.includes("/connector")
    ) {
      return next();
    }

    // Allow connector secret authentication for GET requests
    if (req.method === "GET") {
      const auth_header = req.headers.authorization;

      if (auth_header) {
        // Extraer el secret (soporta "Bearer <secret>" o directamente el secret)
        let provided_secret = auth_header;
        if (auth_header.startsWith("Bearer ")) {
          provided_secret = auth_header.substring(7); // Remover "Bearer "
        }

        if (provided_secret === process.env.CONNECTOR_SECRET) {
          return next();
        }
      }
    }

    if (!req.headers.cookie) {
      throw new HTTPError(StatusCodes.UNAUTHORIZED, ReasonPhrases.UNAUTHORIZED);
    }

    const cookies = parse(req.headers.cookie!);
    const token = cookies.access_token;

    if (!token) {
      throw new HTTPError(StatusCodes.UNAUTHORIZED, ReasonPhrases.UNAUTHORIZED);
    }

    const payload = jwt.verify(token!, process.env.JWT!) as JwtPayload;
    req.jwt_payload = payload;

    return next();
  } catch (error: unknown) {
    return_http_error(res, error);
  }
};

export const logger = function (req: any, res: any, next: any): void {
  if (req && req.method && req.originalUrl) {
    if (req.body && Object.keys(req.body).length > 0) {
      console.log(
        `[LOG] Endpoint: ${req.method} ${req.originalUrl} | Payload:`,
        req.body
      );
    } else {
      console.log(`[LOG] Endpoint: ${req.method} ${req.originalUrl}`);
    }
  }
  next();
};
