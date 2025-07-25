//En realidad le pega a la DB pero lo mockee para que se entienda el flujo por ahora
export async function get_courses(organization_id:string) {
    //Acá pegarle a la base de datos 
    return { courses: ['course_1', 'course_2'] };
};
