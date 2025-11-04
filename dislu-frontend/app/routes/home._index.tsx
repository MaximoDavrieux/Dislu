import { useEffect, useRef, useState } from "react";
import { Link, useLoaderData } from "@remix-run/react";
import { LoaderFunctionArgs } from "@remix-run/node";
import type { CardData } from "app/components/section-cards";
import { fetchUserCourses } from "~/utils/course.server";
import type { UserCourses } from "~/utils/types.server";
import { motion, AnimatePresence } from "framer-motion";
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
            <div
                ref={gridRef}
                className="relative grid grid-cols-1 sm:grid-cols-3 gap-4 px-4 md:px-6"
            >
                {filteredCourses.map((course) => (
                    <motion.div
                        key={course.course_id}
                        onMouseEnter={(e) => handleMouseEnter(course, e)}
                        onMouseLeave={handleMouseLeave}
                        className="rounded-lg shadow-md bg-white dark:bg-[hsl(var(--card))] text-[hsl(var(--card-foreground))] transition-all duration-300 flex flex-col overflow-hidden hover:scale-[1.02] cursor-pointer"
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
                                    backgroundImage: `url(${
                                        (course as any).image_url ||
                                        "https://via.placeholder.com/600x240?text=Curso"
                                    })`,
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

                                <div className="card-footer border-t px-3 py-1 flex items-center justify-between">
                  <span className="text-xs text-[hsl(var(--muted-foreground))]">
                    {course.role ?? ""}
                  </span>
                                </div>
                            </div>
                        </Link>
                    </motion.div>
                ))}

                {/* Hover modal */}
                <AnimatePresence>
                    {hoveredCourse && hoveredPosition && (
                        <motion.div
                            key={hoveredCourse.course_id}
                            className="absolute z-50 pointer-events-none overflow-hidden rounded-lg shadow-2xl bg-[hsl(var(--card))] text-[hsl(var(--card-foreground))] p-4"
                            style={{
                                top: hoveredPosition.top,
                                left: hoveredPosition.left,
                                width: hoveredPosition.width,
                                height: hoveredPosition.height,
                            }}
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 0.12 }}
                        >
                            <p className="font-semibold mb-2 text-[1rem] text-left">
                                {hoveredCourse.course_name}
                            </p>

                            {hoveredCourse.course_description && (
                                <p
                                    className="text-sm text-left whitespace-pre-line text-[hsl(var(--muted-foreground))]"
                                    style={{ textAlign: "left" }}
                                >
                                    {hoveredCourse.course_description}
                                </p>
                            )}
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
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
