import { LoaderFunctionArgs, json } from "@remix-run/node";
import { Outlet, useLoaderData, useRouteError, useMatches, Link } from "@remix-run/react";
import { fetchCourseData } from "~/utils/course.server";
// import { CardTitle } from "~/components/ui/card"; // Eliminada
import { ErrorScreen } from "~/components/error-screen";
import { ChevronRight } from "lucide-react";

// 1. Exporta el tipo Handle: Las rutas hijas lo usarán para definir su título en el Breadcrumb.
export type Handle = {
    // Puede ser un string estático o una función que obtiene el título de los datos del match.
    breadcrumb: string | ((match: { data: any }) => string);
};

export default function Course() {
    const { courseData } = useLoaderData<typeof loader>();

    // Obtenemos todas las rutas anidadas que coinciden con la URL actual.
    const matches = useMatches();

    // Ruta base del curso
    const coursePath = `/home/courses/${courseData.id}`;

    // Construcción del Breadcrumb dinámico a partir de las rutas anidadas
    const breadcrumbItems = matches
        // Filtramos para incluir solo las rutas que definieron un 'handle.breadcrumb'
        // Empezamos desde el índice 2 para saltar la ruta raíz (root) y la ruta home
        .filter((match, index) => index > 2 && match.handle && (match.handle as Handle).breadcrumb)
        .map((match, index, array) => {
            const handle = match.handle as Handle;

            // Si es una función, la ejecutamos para obtener el título dinámico
            const breadcrumbTitle = typeof handle.breadcrumb === 'function'
                ? handle.breadcrumb(match as any)
                : handle.breadcrumb;

            // La última ruta es el elemento actual y no debe ser un enlace
            const isLast = index === array.length - 1;

            return (
                <div key={match.id} className="flex items-center">
                    <span className="mx-2 text-[hsl(var(--muted-foreground))]">
                        <ChevronRight className="w-5 h-5" />
                    </span>
                    {isLast ? (
                        // Elemento final (activo): Grande y Extrabold
                        <span className="text-3xl font-extrabold text-[hsl(var(--foreground))]">
                            {breadcrumbTitle}
                        </span>
                    ) : (
                        // Elemento intermedio (enlace navegable): Efecto de elevación y color más notorio
                        <Link
                            to={match.pathname}
                            // CLASES DE HOVER MEJORADAS: Fondo primario + Sombra + Animación
                            className="
                                text-2xl font-semibold text-[hsl(var(--muted-foreground))]
                                transition-all duration-200 ease-in-out
                                hover:text-[hsl(var(--primary))]
                                hover:bg-[hsl(var(--primary))]/10
                                hover:shadow-md
                                p-2 rounded-lg
                            "
                        >
                            {breadcrumbTitle}
                        </Link>
                    )}
                </div>
            );
        });

    // CORRECCIÓN: Si no hay items dinámicos, el nombre del curso es el elemento activo.
    const isOnCourseIndex = breadcrumbItems.length === 0;

    return (

        // Reduje un poco los márgenes para no exagerar tanto
        <div className="@container/main flex flex-1 flex-col gap-2 mx-6 mt-6 mb-8">

            {/* --------------------------- */}
            {/* --- LAYOUT GLOBAL: BREADCRUMB --- */}
            {/* --------------------------- */}
            <nav className="flex items-center text-4xl font-bold border-b pb-4 mb-4 border-[hsl(var(--border))]" aria-label="Breadcrumb">

                {/* Primer Elemento: Nombre del Curso (Fijo/Activo) */}
                {isOnCourseIndex ? (
                    // Si estamos en el índice del curso, es el elemento activo (no-clicable)
                    <span className="text-3xl font-extrabold text-[hsl(var(--foreground))] flex items-center gap-1">
                        {courseData.name}
                    </span>
                ) : (
                    // Si estamos en una sub-ruta (ej. /materials), es un enlace clicable con hover mejorado
                    <Link
                        to={coursePath}
                        // CLASES DE HOVER MEJORADAS: Fondo primario + Sombra + Animación
                        className="
                            text-2xl font-semibold text-[hsl(var(--muted-foreground))]
                            transition-all duration-200 ease-in-out flex items-center gap-1
                            hover:text-[hsl(var(--primary))]
                            hover:bg-[hsl(var(--primary))]/10
                            hover:shadow-md
                            p-2 rounded-lg
                        "
                    >
                        {courseData.name}
                    </Link>
                )}

                {/* Elementos Dinámicos generados por useMatches() */}
                {breadcrumbItems}
            </nav>
            {/* --------------------------- */}

            <Outlet />
        </div>
    )
}


export async function loader({ request, params }: LoaderFunctionArgs) {
    const res = await fetchCourseData(request, params.courseId);
    const response_data: CourseData = await res.json();
    if (!res.ok) throw { response_data, status: res.status };
    const courseData = response_data;
    // Es crucial usar json() aquí
    return json({ courseData });
}

export function ErrorBoundary() {
    const caught = useRouteError();
    return <ErrorScreen caught={caught} />;
}

// TIPOS DE DATOS (Mantenidos)
export type CourseData = {
    id: string,
    name: string,
    description: string,
    institution_name: string,
    roadmaps: RoadmapData[]
    student: Student
}

export type Student = {
    id: string
    role: string
}

export type RoadmapData = {
    id: string
    name: string,
    description: string,
    generated: boolean
    materials: MaterialData[]
    subjects: SubjectData[]
}

export type RoadmapTableData = {
    id: string;
    course_id: string;
    name: string;
    description: string;
    professor_prompt: string | null;
    generated: boolean | null;
    enabled: boolean | null;
    corpus_name: string | null;
    created_at: Date;
    modified_at: Date;
}

export type MaterialData = {
    id: string,
    name: string
}

export type SubjectData = {
    subject_id: string,
    subject_name: string,
    description: string,
    progress: number
    justification: string,
    need_to_reforce: string,
    exams: ExamData[],
    image_url: string
}

export type ExamData = {
    id: string,
    target_learning_progress: number,
    result_learning_progress: number,
    description: string
}