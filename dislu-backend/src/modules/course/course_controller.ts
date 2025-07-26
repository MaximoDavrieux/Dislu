import * as CourseRepository from "./course_repository.js"

export function get_courses(organization_id: string) {
    // Acá la idea es poner lógica de negocio y ver a que servicio de la capa de repository tenemos que llamar
    return CourseRepository.get_courses(organization_id)
};
