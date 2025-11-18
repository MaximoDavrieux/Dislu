import { fetchInstitutionCourses } from "~/utils/institution.server";
import { LoaderFunctionArgs } from "@remix-run/node";
import { Course } from "~/utils/types.server";
import { ErrorScreen } from "~/components/error-screen";
import { useLoaderData, useRouteError } from "@remix-run/react";
import { Button } from "~/components/ui/button";
import { ArrowUpDown, BookOpen } from "lucide-react";
import { useState, useMemo } from "react";
import CourseManagementModal from "~/components/course-management-modal";
import { Input } from "~/components/ui/input";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "~/components/ui/table";

type SortKey = keyof Course;
type SortDirection = 'asc' | 'desc';

export async function loader({ request }: LoaderFunctionArgs) {
    const res = await fetchInstitutionCourses(request);
    if (!res.ok) throw { res, status: res.status };
    const institution_courses: Course[] = await res.json();
    return { institution_courses };
}

export default function InstitutionCourses() {
    const { institution_courses } = useLoaderData<{ institution_courses: Course[] }>();
    const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [sortKey, setSortKey] = useState<SortKey>('name');
    const [sortDirection, setSortDirection] = useState<SortDirection>('asc');

    const handleSort = (key: SortKey) => {
        if (sortKey === key) {
            setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
        } else {
            setSortKey(key);
            setSortDirection('asc');
        }
    };

    const filteredAndSortedCourses = useMemo(() => {
        const filtered = institution_courses.filter(course => {
            const name = course.name.toLowerCase();
            const description = (course.description || '').toLowerCase();
            const id = course.id.toLowerCase();
            const term = searchTerm.toLowerCase();

            return name.includes(term) || description.includes(term) || id.includes(term);
        });

        return filtered.sort((a, b) => {
            const aValue = a[sortKey];
            const bValue = b[sortKey];

            let comparison = 0;
            if (typeof aValue === 'string' && typeof bValue === 'string') {
                comparison = aValue.localeCompare(bValue);
            } else if (typeof aValue === 'number' && typeof bValue === 'number') {
                comparison = aValue - bValue;
            }

            return sortDirection === 'asc' ? comparison : comparison * -1;
        });
    }, [institution_courses, searchTerm, sortKey, sortDirection]);

    const SortableHeader = ({ title, sortKey: key }: { title: string, sortKey: SortKey }) => (
        <Button
            variant="ghost"
            onClick={() => handleSort(key)}
            className="p-2 h-auto text-sm font-semibold text-[hsl(var(--foreground))]
                       hover:text-[hsl(var(--foreground))] transition-colors duration-150"
        >
            <span className={`transition-all duration-150 ${sortKey === key ? 'font-extrabold' : 'font-semibold'} hover:font-extrabold`}>
                {title}
            </span>
            {sortKey === key ? (
                <ArrowUpDown className={`ml-1 h-4 w-4 text-[hsl(var(--primary))] transition-transform ${sortDirection === 'desc' ? 'rotate-180' : ''}`} />
            ) : (
                <ArrowUpDown className="ml-1 h-4 w-4 opacity-50" />
            )}
        </Button>
    );

    return (
        <div className="p-6 lg:p-8 flex-1 overflow-auto">
            <div className="mb-8 flex flex-col md:flex-row md:items-end justify-between max-w-5xl mx-auto">
                <div>
                    <h2 className="text-3xl font-bold text-[hsl(var(--foreground))] tracking-tight">
                        Cursos de la Institución
                    </h2>
                    <p className="text-xl font-normal text-[hsl(var(--muted-foreground))] mt-1">
                        Total de cursos: {institution_courses.length}
                    </p>
                </div>
            </div>

            <div className="rounded border shadow-md bg-[hsl(var(--card))] max-w-5xl mx-auto">
                <div className="p-4 flex items-center">
                    <div className="rounded relative w-full max-w-sm">
                        <Input
                            placeholder="Buscar por nombre, código o descripción..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="rounded w-full pl-10"
                        />
                        <BookOpen className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-[hsl(var(--muted-foreground))]" />
                    </div>
                </div>

                <div className="relative w-full overflow-auto">
                    <Table className="min-w-full">
                        <TableHeader className="bg-[hsl(var(--muted))]">
                            <TableRow>
                                <TableHead className="px-0 py-2">
                                    <SortableHeader title="Código" sortKey="id" />
                                </TableHead>
                                <TableHead className="px-0 py-2">
                                    <SortableHeader title="Nombre" sortKey="name" />
                                </TableHead>
                                {/*
                                <TableHead className="hidden lg:table-cell px-0 py-2">
                                    <SortableHeader title="Descripción" sortKey="description" />
                                </TableHead>
                                */}
                                <TableHead className="px-0 py-2 text-center">
                                    <SortableHeader title="Estudiantes" sortKey="student_count" />
                                </TableHead>
                                <TableHead className="px-0 py-2 text-center">
                                    <SortableHeader title="Profesores" sortKey="professor_count" />
                                </TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {filteredAndSortedCourses.length > 0 ? (
                                filteredAndSortedCourses.map((course) => (
                                    <TableRow
                                        key={course.id}
                                        className="hover:bg-[hsl(var(--muted))]/50 cursor-pointer"
                                        onClick={() => setSelectedCourse(course)}
                                    >
                                        <TableCell className="font-mono text-xs uppercase">
                                            {course.id}
                                        </TableCell>
                                        <TableCell className="font-medium">
                                            {course.name}
                                        </TableCell>
                                        {/*
                                        <TableCell className="hidden lg:table-cell text-[hsl(var(--muted-foreground))]">
                                            <div className="max-w-md truncate" title={course.description}>
                                                {course.description}
                                            </div>
                                        </TableCell>*/}
                                        <TableCell className="text-center">
                                            {course.student_count || 0}
                                        </TableCell>
                                        <TableCell className="text-center">
                                            {course.professor_count || 0}
                                        </TableCell>
                                    </TableRow>
                                ))
                            ) : (
                                <TableRow>
                                    <TableCell colSpan={5} className="h-24 text-center text-[hsl(var(--muted-foreground))]">
                                        No se encontraron cursos.
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </div>
            </div>

            {institution_courses.length === 0 && (
                <div className="mt-8 text-center py-10 border border-dashed border-[hsl(var(--border))] rounded-xl bg-[hsl(var(--muted))]/40 max-w-4xl mx-auto">
                    <h3 className="text-xl font-semibold text-[hsl(var(--muted-foreground))] mb-2">
                        No hay cursos registrados.
                    </h3>
                    <p className="text-[hsl(var(--muted-foreground))]/70">
                        Comienza creando tu primer curso.
                    </p>
                </div>
            )}

            {selectedCourse && (
                <CourseManagementModal
                    course={selectedCourse}
                    onClose={() => setSelectedCourse(null)}
                />
            )}
        </div>
    );
}

export function ErrorBoundary() {
    const caught = useRouteError();
    return (
        <ErrorScreen caught={caught} />
    );
}
