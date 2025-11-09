import { Request, Response, NextFunction } from "express";
import {
  HTTPError,
  return_http_error,
} from "../modules/shared/error/http_error.js";
import { ReasonPhrases, StatusCodes } from "http-status-codes";

/**
 * Middleware para validar el DISLU_SECRET en peticiones del connector
 * Valida el header Authorization: Bearer <DISLU_SECRET>
 */
export const validate_connector_secret = function (
  req: Request,
  res: Response,
  next: NextFunction
): void {
  try {
    const expected_secret = process.env.CONNECTOR_SECRET;

    if (!expected_secret) {
      console.error(
        "[CONNECTOR_AUTH] DISLU_SECRET no configurado en variables de entorno"
      );
      throw new HTTPError(
        StatusCodes.INTERNAL_SERVER_ERROR,
        "Server configuration error"
      );
    }

    // Obtener el header Authorization
    const auth_header = req.headers.authorization;

    if (!auth_header) {
      console.log("[CONNECTOR_AUTH] Header Authorization no proporcionado");
      throw new HTTPError(
        StatusCodes.UNAUTHORIZED,
        "Authorization header required"
      );
    }

    // Extraer el secret (soporta "Bearer <secret>" o directamente el secret)
    let provided_secret = auth_header;
    if (auth_header.startsWith("Bearer ")) {
      provided_secret = auth_header.substring(7); // Remover "Bearer "
    }

    // Validar el secret
    if (provided_secret !== expected_secret) {
      console.log("[CONNECTOR_AUTH] Secret inválido proporcionado");
      throw new HTTPError(StatusCodes.FORBIDDEN, "Invalid secret");
    }

    console.log("[CONNECTOR_AUTH] Connector autenticado correctamente");
    return next();
  } catch (error: unknown) {
    return_http_error(res, error);
  }
};
