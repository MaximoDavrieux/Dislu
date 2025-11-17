import { LoaderFunctionArgs, json } from "@remix-run/node";
import { Outlet, useLoaderData, useRouteError, useMatches, Link } from "@remix-run/react";
import { fetchCourseData } from "~/utils/course.server";
import { ErrorScreen } from "~/components/error-screen";
import { ChevronRight } from "lucide-react";
import { useEffect, useRef, useState } from "react";

export type Handle = {
    breadcrumb: string | ((match: { data: any }) => string);
};

export default function Course() {
    const { courseData } = useLoaderData<typeof loader>();
    const matches = useMatches();

    const breadcrumbRef = useRef<HTMLDivElement>(null);
    const [breadcrumbHeight, setBreadcrumbHeight] = useState(0);

    // ⬇️ Medir altura dinámica del breadcrumb con debouncing
    useEffect(() => {
        if (!breadcrumbRef.current) return;

        let timeoutId: NodeJS.Timeout;
        const observer = new ResizeObserver(() => {
            // Debounce para evitar re-renderizaciones excesivas
            clearTimeout(timeoutId);
            timeoutId = setTimeout(() => {
                if (breadcrumbRef.current) {
                    setBreadcrumbHeight(breadcrumbRef.current.offsetHeight);
                }
            }, 100);
        });

        observer.observe(breadcrumbRef.current);
        return () => {
            clearTimeout(timeoutId);
            observer.disconnect();
        };
    }, []);

    const coursePath = `/home/courses/${courseData.id}`;

    const breadcrumbItems = matches
        .filter((match, index) => index > 2 && match.handle && (match.handle as Handle).breadcrumb)
        .map((match, index, array) => {
            const handle = match.handle as Handle;
            const breadcrumbTitle =
                typeof handle.breadcrumb === "function"
                    ? handle.breadcrumb(match as any)
                    : handle.breadcrumb;

            const isLast = index === array.length - 1;

            return (
                <div key={match.id} className="flex items-center">
                    <span className="mx-2 text-[hsl(var(--muted-foreground))]">
                        <ChevronRight className="w-5 h-5" />
                    </span>

                    {isLast ? (
                        <span className="text-3xl font-extrabold text-[hsl(var(--foreground))]">
                            {breadcrumbTitle}
                        </span>
                    ) : (
                        <Link
                            to={match.pathname}
                            prefetch="intent"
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

    const isOnCourseIndex = breadcrumbItems.length === 0;

    return (
        <div className="flex flex-col min-h-screen">

            {/* BREADCRUMB (NO FIJO) */}
            <div ref={breadcrumbRef}>
                <nav
                    className="flex items-center text-4xl font-bold border-b pb-4 mb-4 border-[hsl(var(--border))] mx-6 pt-6"
                    aria-label="Breadcrumb"
                >
                    {isOnCourseIndex ? (
                        <span className="text-3xl font-extrabold text-[hsl(var(--foreground))] flex items-center gap-1">
                            {courseData.name}
                        </span>
                    ) : (
                        <Link
                            to={coursePath}
                            prefetch="intent"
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

                    {breadcrumbItems}
                </nav>
            </div>

            {/* ÁREA DE CONTENIDO QUE SABE LA ALTURA DEL BREADCRUMB */}
            <div
                style={{
                    // variable CSS disponible para todas las rutas hijas
                    "--breadcrumb-height": `${breadcrumbHeight}px`,
                    "--content-height": `calc(100vh - ${breadcrumbHeight}px)`
                } as React.CSSProperties}
                className="flex-1"
            >
                <Outlet />
            </div>
        </div>
    );
}

export async function loader({ request, params }: LoaderFunctionArgs) {
    const res = await fetchCourseData(request, params.courseId);
    const response_data: CourseData = await res.json();
    if (!res.ok) throw { response_data, status: res.status };
    return json({ courseData: response_data }, {
        headers: {
            "Cache-Control": "no-store, max-age=0"
        }
    });
}

// Forzar revalidación después de acciones que modifiquen roadmaps
export function shouldRevalidate({
    formAction,
    currentUrl,
    nextUrl,
    defaultShouldRevalidate,
}: {
    formAction?: string;
    currentUrl: URL;
    nextUrl: URL;
    defaultShouldRevalidate: boolean;
}) {
    // Siempre revalidar después de acciones relacionadas con roadmaps
    if (formAction?.includes('/roadmap/')) {
        return true;
    }
    
    // Revalidar cuando se navega de vuelta desde crear roadmap
    if (currentUrl.pathname.includes('/roadmap/create') && !nextUrl.pathname.includes('/roadmap/create')) {
        return true;
    }
    
    // Para otras acciones, usar el comportamiento por defecto
    return defaultShouldRevalidate;
}

export function ErrorBoundary() {
    const caught = useRouteError();
    return <ErrorScreen caught={caught} />;
}

export type CourseData = {
    id: string;
    name: string;
    description: string;
    institution_name: string;
    roadmaps: RoadmapData[];
    student: Student;
};

export type Student = {
    id: string;
    role: string;
};

export type RoadmapData = {
    id: string;
    name: string;
    description: string;
    generated: boolean;
    materials: MaterialData[];
    subjects: SubjectData[];
};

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
};

export type MaterialData = {
    id: string;
    name: string;
};

export type SubjectData = {
    subject_id: string;
    subject_name: string;
    description: string;
    progress: number;
    justification: string;
    need_to_reforce: string;
    exams: ExamData[];
    image_url: string;
};

export type ExamData = {
    id: string;
    target_learning_progress: number;
    result_learning_progress: number;
    description: string;
};
