import { Request, Response, Router } from "express";
import { users_table } from "../../persistence/schema";
import { and, eq } from "drizzle-orm";

class User {
    id: number;
    name: string;
    surname: string;

    constructor(name: string, surname: string) {
        this.name = name
        this.surname = surname
    }

    enroll_course() {

        //recibe matriculation_key (cuando uno ingresa la MK directamente desde el curso)
        //valida matriculation_key
        //se agrega una nueva student_x_course
        //se le informa de la exitosa matriculacion

        //se recibe la matriculation_key
        //se verifica a que curso corresponde
        //se agrega una nueva student_x_course
        //se le informa de la exitosa matriculacion
    }
}

export default User;
