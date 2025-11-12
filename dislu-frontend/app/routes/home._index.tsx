import { useEffect, useRef, useState } from "react";
import { Link, useLoaderData } from "@remix-run/react";
import { LoaderFunctionArgs } from "@remix-run/node";
import type { CardData } from "app/components/section-cards";
import { fetchUserCourses } from "~/utils/course.server";
import type { UserCourses } from "~/utils/types.server";
import { motion } from "framer-motion";
import { Button } from "~/components/ui/button";
import { Input } from "~/components/ui/input";

/* ---------------------------
   Loader
   --------------------------- */
export async function loader({ request }: LoaderFunctionArgs) {
    const courses: UserCourses[] = await (await fetchUserCourses(request)).json();
    console.log("courses:", courses);
    return { courses };
}

/* ---------------------------
   Main component
   --------------------------- */
export default function Index() {
    const { courses } = useLoaderData<{ courses: UserCourses[] }>();

    console.log("courses:", courses);
    const [searchTerm, setSearchTerm] = useState("");
    const [hoveredCourse, setHoveredCourse] = useState<UserCourses | null>(null);
    const [hoveredPosition, setHoveredPosition] = useState<{
        top: number;
        left: number;
        width: number;
        height: number;
    } | null>(null);

    const hoverTimeoutRef = useRef<NodeJS.Timeout | null>(null);
    const gridRef = useRef<HTMLDivElement | null>(null);

    // Filtrado de cursos
    const filteredCourses = (courses ?? []).filter((c) => {
        if (!searchTerm) return true;
        const q = searchTerm.toLowerCase();
        return (
            (c.course_name ?? "").toLowerCase().includes(q) ||
            (c.course_description ?? "").toLowerCase().includes(q)
        );
    });

    for (const course of filteredCourses) {
        if (!course.image_link || course.image_link === "default") {
            const randomId = Math.floor(Math.random() * 220) + 1;
            course.image_link = `https://picsum.photos/id/${randomId}/900/600`;
        }
    }

    // Hover con delay y posicionamiento
    const handleMouseEnter = (
        course: UserCourses,
        e: React.MouseEvent<HTMLDivElement>
    ) => {
        const target = e.currentTarget;
        const rect = target.getBoundingClientRect();
        const gridRect = gridRef.current?.getBoundingClientRect();

        if (hoverTimeoutRef.current) clearTimeout(hoverTimeoutRef.current);

        // 🔹 Delay de 700 ms antes de mostrar el modal
        hoverTimeoutRef.current = setTimeout(() => {
            setHoveredCourse(course);
            if (gridRect) {
                setHoveredPosition({
                    top: rect.top - gridRect.top,
                    left: rect.left - gridRect.left,
                    width: rect.width,
                    height: rect.height,
                });
            } else {
                setHoveredPosition({
                    top: rect.top,
                    left: rect.left,
                    width: rect.width,
                    height: rect.height,
                });
            }
        }, 700);
    };

    const handleMouseLeave = () => {
        if (hoverTimeoutRef.current) clearTimeout(hoverTimeoutRef.current);
        setHoveredCourse(null);
    };

    const translateRole = (role?: string) => {
        if (!role) return "";
        const map: Record<string, string> = {
            PROFESSOR: "PROFESOR",
            STUDENT: "ALUMNO",
        };
        return map[role] ?? role;
    };

    /* ---------------------------
       Render
       --------------------------- */
    return (
        <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6">
            {/* Header */}
            <div className="flex justify-start items-center px-4 md:px-6">
                <div className="relative w-full max-w-[280px]">
                    <Input
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        placeholder="Buscar cursos..."
                        className="w-full pl-4 pr-10 border border-[hsl(var(--border))] bg-[hsl(var(--card))] text-[hsl(var(--foreground))]"
                    />
                    {searchTerm && (
                        <button
                            className="absolute right-2 top-1/2 -translate-y-1/2 px-2 py-1 text-[hsl(var(--foreground))] hover:text-[hsl(var(--primary))]"
                            onClick={() => setSearchTerm("")}
                            aria-label="Limpiar búsqueda"
                        >
                            ✕
                        </button>
                    )}
                </div>
            </div>

            {/* Grid */}

            {filteredCourses.length > 0 ? (
                <div
                    ref={gridRef}
                    className="relative grid grid-cols-1 sm:grid-cols-3 gap-4 px-4 md:px-6"
                >
                    {filteredCourses.map((course) => (
                        <motion.div
                            key={course.course_id}
                            onMouseEnter={(e) => handleMouseEnter(course, e)}
                            onMouseLeave={handleMouseLeave}
                            className="relative cursor-pointer rounded-xl border border-[hsl(var(--border))] shadow-sm bg-white dark:bg-[hsl(var(--card))] text-[hsl(var(--card-foreground))] hover:shadow-md transition-all duration-300 flex flex-col overflow-hidden"
                            initial={{ opacity: 0, y: 8 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -8 }}
                        >
                            <Link
                                to={`/home/courses/${course.course_id}`}
                                className="flex flex-col flex-1"
                            >
                                <div
                                    className="card-img-top h-32 bg-cover bg-center"
                                    style={{
                                        backgroundImage: `url(${course.image_link})`,
                                    }}
                                />

                                <div className="p-3 flex-1 flex flex-col justify-between">
                                    <div>
                                        <p
                                            className="text-[hsl(var(--foreground))] font-semibold break-words"
                                            title={course.course_name}
                                        >
                                            {course.course_name}
                                        </p>

                                        {course.course_description && (
                                            <p className="text-sm text-[hsl(var(--muted-foreground))] mt-1 line-clamp-2">
                                                {course.course_description}
                                            </p>
                                        )}
                                    </div>

                                    <div className="border-t border-[hsl(var(--border))] mt-2 pt-2 pb-1">
                                        <span className="text-xs text-[hsl(var(--muted-foreground))] block text-left">
                                            {translateRole(course.role)}
                                        </span>
                                    </div>
                                </div>
                            </Link>
                        </motion.div>
                    ))}
                </div>
            ) : (
                <h1 className="text-3xl font-bold text-center text-[hsl(var(--foreground))] mt-8">
                    Todavía no te has unido a un curso!
                </h1>
            )}

        </div>
    );
}

/* ---------------------------
   Helper
   --------------------------- */
export function convertCourseToCard(courses: UserCourses[]): CardData[] {
    if (!courses || courses.length === 0) return [];

    return courses.map((item) => ({
        title: item.course_name,
        description: item.course_description,
        value: "",
        footerTitle: item.role,
        footerSubtitle: "",
        link: `/home/courses/${item.course_id}`,
    }));
}
