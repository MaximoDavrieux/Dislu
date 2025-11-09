import { Id } from "../utils/types.js";

interface JwtPayload {
  userId: Id;
  id: Id;
}

export interface TypedRequestBody<T> extends Express.Request {
  body: T;
  jwt_payload?: JwtPayload;
  params?: any;
}


