import { Router, Request, Response, CookieOptions } from "express";
import jwt, { JwtPayload } from "jsonwebtoken";
import { parse } from "cookie";
import { PgBinaryVectorBuilder } from "drizzle-orm/pg-core";

export function verifyJWT(req: Request, res: Response) {
  const cookies = req.headers.cookie ? parse(req.headers.cookie) : {};
  const token = cookies.access_token;
  console.log("Token " + token);



  if (!token) return null;
  try {
    const payload = jwt.verify(token, process.env.JWT!);
    const jwt_payload: JwtPayload = payload as JwtPayload;
    console.log("AdaptarIA id " + jwt_payload.id)
    console.log("Dislu id " + jwt_payload.userId)
    return (payload as JwtPayload).userId;
  } catch (err) {
    return null;
  }
}

export function refresh_cookie_session(
  res: Response,
  payload: JwtPayload
): void {
  const thirty_minutes = 30 * 60;
  const now = Date.now() / 1000;
  const remaining_time = payload.exp! - now;

  const two_hours: number = 60 * 60 * 1000 * 2;

  if (remaining_time > thirty_minutes) {
    return;
  }

  const { exp, iat, iss, sub, aud, nbf, jti, ...new_payload } = payload;
  const private_key = process.env.JWT!;
  const jwt_options = {
    expiresIn: two_hours,
  };
  const token = jwt.sign(new_payload, private_key, jwt_options);

  const cookie_options: CookieOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: two_hours,
    ...(process.env.NODE_ENV === "production" && {
      domain: process.env.DOMAIN_NAME,
    }),

  };
  res.cookie("access_token", token, cookie_options);
  console.log("Cookie refreshed");
}
