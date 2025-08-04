import { Request, Response, Router } from "express";
import { users_table } from "../../persistence/schema.js";
import { and, eq } from "drizzle-orm";

class User {
  id: number;
  name: string;
  surname: string;

  constructor(name: string, surname: string) {
    this.name = name;
    this.surname = surname;
  }

  enroll_course() {}
}

export default User;
