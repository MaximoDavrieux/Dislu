import { return_http_error } from "../modules/shared/error/http_error";
import jwt, { JwtPayload } from "jsonwebtoken";
import { parse } from "cookie";
import { refresh_cookie_session } from "./jwt-utils";

export const refresh_session = function(req, res, next) {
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

export const validate_request = function(req, res, next) {
  try {
    if (!req.headers.cookie) {
      next();
    }

    const cookies = parse(req.headers.cookie!);
    const token = cookies.token;

    if (!token) {
      //Ver como hacer para que detecte que es login
      //req.path
      //PATOVA ACÁ
      //patova(req, next)
      next();
    }

    const payload = jwt.verify(token!, process.env.JWT!) as JwtPayload;
    console.log("Pasa por el middleware");
    req.jwt_payload = payload;

    next();
  } catch (error: unknown) {
    return_http_error(res, error);
  }
};
