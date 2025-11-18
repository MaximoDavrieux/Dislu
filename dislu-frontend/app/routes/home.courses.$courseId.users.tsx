import { ActionFunctionArgs, LoaderFunctionArgs, json } from "@remix-run/node";
import { useLoaderData, Link, useFetcher, useRouteLoaderData } from "@remix-run/react";
import { addUserToCourse, fetchCourseData, fetchCourseUsers, removeUserFromCourse } from "~/utils/course.server";
import type { CourseData, Handle } from "./home.courses.$courseId";
import { useState, useMemo } from 'react';
import { Input } from "~/components/ui/input";
import { Course } from "~/utils/types.server";
import { Button } from "~/components/ui/button";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "~/components/ui/table";
import { ArrowUpDown, User as UserIcon, UserPlus, UserX } from "lucide-react";
import CourseManagementModal from "~/components/course-management-modal";
import { fetchInstitutionUsers } from "~/utils/institution.server";
import { User } from "./home.institution.admin.users";
import SearchableSelect from "~/components/searchable-select";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "~/components/ui/select";
import { Role } from "./types";

// ------------------------------------------------
// --- CONFIGURACIÓN DEL BREADCRUMB (HANDLE) ---
// ------------------------------------------------
export const handle: Handle = {
    breadcrumb: 'Miembros',
};

// --- TIPOS PARA EL ORDENAMIENTO (Mantenidos) ---
type SortKey = keyof UserCourse;
type SortDirection = 'asc' | 'desc';

// --- LOADER (Mantenido) ---
export async function loader({ request, params }: LoaderFunctionArgs) {
    if (!params.courseId) {
        throw json(
            { message: "Course ID empty" },
            { status: 404 }
        );
    }

    const res = await fetchCourseUsers(request, params.courseId);
    const institution_res = await fetchInstitutionUsers(request);
    if (!res.ok) {
        throw json(
            { message: "Failed to load course users" },
            { status: res.status }
        );
    }

    const course_users: UserCourse[] = await res.json();
    const users: User[] = await institution_res.json();
    console.log("Usuarios de la institucion", users);
    const courseUserIds = new Set(course_users.map(u => u.user_id));

    const institution_users = users.filter((user) => !courseUserIds.has(user.id))
    return json({ course_users, courseId: params.courseId, institution_users });
}

export async function action({ request }: ActionFunctionArgs) {
    const formData = await request.formData();
    const userId = formData.get("userId") as string;

    const courseId = formData.get("courseId") as string;
    const action = formData.get("action") as string;
    const role = formData.get("role") as string;


    if (action === "remove") {
        console.log("Expulsando usuario " + userId);
        const body = JSON.stringify({ user_id: userId, course_id: courseId })
        const res = await removeUserFromCourse(request, body);
        const result = await res.json();
        console.log(result);
        return json(result);
    }

    if (action === "add") {
        console.log("Agregando usuario " + userId + "con rol " + role);
        const body = JSON.stringify({ user_id: userId, course_id: courseId, role: role })
        const res = await addUserToCourse(request, body);
        const result = await res.json();
        console.log(result);
        return json(result);
    }

}

export default function CourseUsers() {
    const { course_users, courseId, institution_users } = useLoaderData<typeof loader>();
    const data = useRouteLoaderData<{ courseData: CourseData }>(
        "routes/home.courses.$courseId"
    );
    console.log(institution_users);
    const course: Course = {
        id: data!.courseData.id!,
        name: data!.courseData.name!,
        description: "",
        institution_name: "",
        is_self_enrollment_allowed: false,
        image_link: "",

    };
    const fetcher = useFetcher();
    // --- ESTADO LOCAL PARA BÚSQUEDA Y ORDENAMIENTO (Mantenido) ---
    const [searchTerm, setSearchTerm] = useState('');
    const [sortKey, setSortKey] = useState<SortKey>('surname');
    const [sortDirection, setSortDirection] = useState<SortDirection>('asc');
    const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);

    const [selectedUser, setSelectedUser] = useState<string | null>(null);
    const [selectedRole, setSelectedRole] = useState<"professor" | "student" | "">("");

    const [searchOpen, setsearchOpen] = useState<boolean>(false);
    console.log(selectedUser);
    console.log("ROL:", selectedRole);
    // --- MANEJADORES (Mantenido) ---
    const handleSort = (key: SortKey) => {
        if (sortKey === key) {
            setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
        } else {
            setSortKey(key);
            setSortDirection('asc');
        }
    };

    const handleRemoveUser = (userId: string) => {
        fetcher.submit(
            { userId, courseId, action: "remove" },
            { method: "post" }
        );
    }

    const handleOpenAddUser = (userId: string, role: string) => {
        fetcher.submit(
            { userId, courseId, role, action: "add" },
            { method: "post" }
        );
    }

    // --- DATOS FILTRADOS Y ORDENADOS (Mantenido) ---
    const filteredAndSortedUsers = useMemo(() => {
        let filtered = course_users.filter(user => {
            const fullName = `${user.name} ${user.surname}`.toLowerCase();
            const email = user.email.toLowerCase();
            const role = user.role.toLowerCase();

            const term = searchTerm.toLowerCase();

            return fullName.includes(term) || email.includes(term) || role.includes(term);
        });

        filtered.sort((a, b) => {
            const aValue = a[sortKey as keyof UserCourse];
            const bValue = b[sortKey as keyof UserCourse];

            let comparison = 0;
            if (typeof aValue === 'string' && typeof bValue === 'string') {
                comparison = aValue.localeCompare(bValue);
            } else if (aValue > bValue) {
                comparison = 1;
            } else if (aValue < bValue) {
                comparison = -1;
            }

            return sortDirection === 'asc' ? comparison : comparison * -1;
        });

        return filtered;
    }, [course_users, searchTerm, sortKey, sortDirection]);

    // --- COMPONENTE DE ENCABEZADO DE TABLA ORDENABLE (HOVER MODIFICADO) ---
    const SortableHeader = ({ title, sortKey: key }: { title: string, sortKey: SortKey }) => (
        <Button
            variant="ghost"
            onClick={() => handleSort(key)}
            // CLASES MODIFICADAS:
            // 1. Se elimina 'hover:bg-[hsl(var(--muted))]/60' para quitar el fondo.
            // 2. Se añade una clase condicional dentro del div para controlar el estilo del texto.
            className="p-2 h-auto text-sm font-semibold text-[hsl(var(--foreground))]
                       hover:text-[hsl(var(--foreground))] transition-colors duration-150"
        >
            <div
                className={`flex items-center space-x-1 ${
                    // Si el elemento está activo (ordenado) O si está en hover, lo ponemos extrabold
                    sortKey === key || 'group-hover:font-extrabold' ? 'font-extrabold' : ''
                    }`}
            >
                {/* Se envuelve el contenido en un 'group' para poder usar group-hover, pero
                   simplificaremos a una clase condicional directa para el efecto deseado, usando solo el hover del botón. */}
                <span
                    className={`
                        transition-all duration-150 
                        ${sortKey === key ? 'font-extrabold' : 'font-semibold'} 
                        hover:font-extrabold
                    `}
                >
                    {title}
                </span>

                {/* Ícono de ordenación (no cambia) */}
                {sortKey === key ? (
                    <ArrowUpDown className={`ml-1 h-4 w-4 text-[hsl(var(--primary))] transition-transform ${sortDirection === 'desc' ? 'rotate-180' : ''}`} />
                ) : (
                    <ArrowUpDown className="ml-1 h-4 w-4 opacity-50" />
                )}
            </div>
        </Button>
    );

    // ------------------------------------------------
    // --- RENDERIZADO DEL COMPONENTE (Mantenido) ---
    // ------------------------------------------------
    return (
        <div className="p-6 lg:p-8 flex-1 overflow-auto ">

            {/* Encabezado y Barra de Herramientas */}
            <div className="mb-8 flex flex-col md:flex-row md:items-end justify-between max-w-5xl mx-auto">
                <div>
                    <h2 className="text-3xl font-bold text-[hsl(var(--foreground))] tracking-tight">
                        Miembros del Curso
                    </h2>
                    <p className="text-xl font-normal text-[hsl(var(--muted-foreground))] mt-1">
                        Cantidad de miembros: {course_users.length}
                    </p>
                </div>
            </div>

            {/* Contenedor de la Tabla y Búsqueda: Max-width para achicar la tabla */}
            <div className="rounded border shadow-md bg-[hsl(var(--card))] max-w-5xl mx-auto">

                {/* Controles: Búsqueda */}
                <div className="p-4 flex items-center justify-between">
                    <div className=" rounded relative w-full max-w-sm">
                        <Input
                            placeholder="Buscar por nombre, email o rol..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="rounded w-full pl-10"
                        />
                        <UserIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-[hsl(var(--muted-foreground))]" />
                    </div>

                    {data?.courseData.student.role == Role.PROFESSOR && (
                        <Button onClick={() => setSelectedCourse(course)}
                            className="px-3 py-3 text-sm flex items-center justify-end gap-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded shadow-md transition"

                        >
                            Administrar usuarios del curso
                        </Button>
                    )}
                </div>

                {/* --- TABLA DE DATOS --- */}
                <div className="relative w-full overflow-auto">
                    <Table className="min-w-full">
                        <TableHeader className="bg-[hsl(var(--muted))]">
                            <TableRow>
                                <TableHead className="px-0 py-2">
                                    <SortableHeader title="Nombre" sortKey="name" />
                                </TableHead>
                                <TableHead className="px-0 py-2">
                                    <SortableHeader title="Apellido" sortKey="surname" />
                                </TableHead>
                                <TableHead className="hidden sm:table-cell px-0 py-2">
                                    <SortableHeader title="Email" sortKey="email" />
                                </TableHead>
                                <TableHead className="w-[120px] px-0 py-2">
                                    <SortableHeader title="Rol" sortKey="role" />
                                </TableHead>

                                {data?.courseData.student.role == Role.PROFESSOR && (
                                    <TableHead className="w-[120px] px-0 py-2">
                                    </TableHead>
                                )}
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {data?.courseData.student.role == Role.PROFESSOR && (
                                <TableRow key="add" className="text-center text-md hover:bg-[hsl(var(--muted))]/50" >
                                    {/*{searchOpen ? (*/}
                                    <>
                                        <TableCell colSpan={3} >
                                            <SearchableSelect id="user-select" selectedVal={selectedUser} handleChange={setSelectedUser} options={institution_users} />

                                        </TableCell>
                                        <TableCell colSpan={1}  >

                                            <Select value={selectedRole} onValueChange={setSelectedRole}>
                                                <SelectTrigger className="w-32 mx-auto bg-transparent border-0 shadow-none p-0">
                                                    <SelectValue
                                                        placeholder={
                                                            <span className="inline-flex items-center rounded-full px-3 py-1 text-xs font-medium 
                                    bg-gray-500/10 text-gray-600 dark:bg-gray-300/10 dark:text-gray-300">
                                                                ROL
                                                            </span>
                                                        }
                                                    >
                                                        {selectedRole && (
                                                            <span
                                                                className={`
                            inline-flex items-center rounded-full px-3 py-1 text-xs font-medium
                            ${selectedRole.toLowerCase() === "professor" ?
                                                                        "bg-blue-500/10 text-blue-600 dark:bg-blue-300/10 dark:text-blue-300" :
                                                                        "bg-green-500/10 text-green-600 dark:bg-green-300/10 dark:text-green-300"}
                        `}
                                                            >
                                                                {selectedRole.toLowerCase() === "professor" ? "Profesor" : "Estudiante"}
                                                            </span>
                                                        )}
                                                    </SelectValue>
                                                </SelectTrigger>

                                                <SelectContent>
                                                    <SelectItem value="PROFESSOR" className="cursor-pointer">
                                                        <span className="inline-flex items-center rounded-full px-3 py-1 text-xs font-medium
                                 bg-blue-500/10 text-blue-600 dark:bg-blue-300/10 dark:text-blue-300">
                                                            Profesor
                                                        </span>
                                                    </SelectItem>

                                                    <SelectItem value="STUDENT" className="cursor-pointer">
                                                        <span className="inline-flex items-center rounded-full px-3 py-1 text-xs font-medium
                                 bg-green-500/10 text-green-600 dark:bg-green-300/10 dark:text-green-300">
                                                            Estudiante
                                                        </span>
                                                    </SelectItem>
                                                </SelectContent>
                                            </Select>

                                        </TableCell>
                                        <TableCell colSpan={1}  >
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                className="h-8 px-2 text-green-600 hover:text-green-700 hover:bg-green-50 dark:hover:bg-green-950"
                                                onClick={() => handleOpenAddUser(selectedUser!, selectedRole)}
                                                disabled={!selectedUser && !(selectedRole == "student" || selectedRole == "professor")}
                                                title="Agregar usuario"
                                            >
                                                <UserPlus className="h-4 w-4" />
                                            </Button>
                                        </TableCell>


                                    </>

                                    {/*) :
                                        (<TableCell colSpan={5} className="text-center text-md" onClick={() => setsearchOpen(true)} >
                                            +

                                        </TableCell>
                                        )*/}
                                </TableRow>
                            )}

                            {filteredAndSortedUsers.length > 0 ? (
                                filteredAndSortedUsers.map((user) => (
                                    <TableRow key={user.user_id} className="hover:bg-[hsl(var(--muted))]/50">

                                        {/* Nombre */}
                                        <TableCell>{user.name}</TableCell>

                                        {/* Apellido */}
                                        <TableCell>{user.surname}</TableCell>

                                        {/* Email */}
                                        <TableCell className="hidden sm:table-cell text-[hsl(var(--muted-foreground))]">
                                            {user.email}
                                        </TableCell>

                                        {/* Rol (con estilo de badge) */}
                                        <TableCell>
                                            <span
                                                className={`
                                                    inline-flex items-center rounded-full px-3 py-1 text-xs font-medium 
                                                    ${user.role.toLowerCase() === 'professor' ?
                                                        'bg-blue-500/10 text-blue-600 dark:bg-blue-300/10 dark:text-blue-300' :
                                                        'bg-green-500/10 text-green-600 dark:bg-green-300/10 dark:text-green-300'}
                                                `}
                                            >
                                                {user.role.toLowerCase() === "professor" ? "Profesor" : "Estudiante"}

                                            </span>
                                        </TableCell>


                                        {data?.courseData.student.role == Role.PROFESSOR && (
                                            <TableCell>
                                                <div className="flex justify-center">
                                                    <Button
                                                        variant="ghost"
                                                        size="sm"
                                                        onClick={() => handleRemoveUser(user.user_id)}
                                                        className="h-8 px-2 text-red-600 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-950"
                                                        title="Expulsar usuario"
                                                    >
                                                        <UserX className="h-4 w-4" />
                                                    </Button>
                                                </div>
                                            </TableCell>
                                        )}

                                    </TableRow>
                                ))
                            ) : (
                                <TableRow>
                                    <TableCell colSpan={5} className="h-24 text-center text-[hsl(var(--muted-foreground))]">
                                        No se encontraron miembros.
                                    </TableCell>
                                </TableRow>
                            )}

                        </TableBody>
                    </Table>
                </div>
            </div>
            {selectedCourse && (
                <CourseManagementModal
                    course={selectedCourse}
                    onClose={() => setSelectedCourse(null)}
                />
            )}

            {/* Mensaje de estado vacío general (Mantenido) */}
            {course_users.length === 0 && (
                <div className="mt-8 text-center py-10 border border-dashed border-[hsl(var(--border))] rounded-xl bg-[hsl(var(--muted))]/40 max-w-4xl mx-auto">
                    <h3 className="text-xl font-semibold text-[hsl(var(--muted-foreground))] mb-2">
                        El curso no tiene miembros.
                    </h3>
                    <p className="text-[hsl(var(--muted-foreground))]/70">
                        Comienza invitando a profesores y estudiantes.
                    </p>
                </div>
            )}
        </div>
    );
}

// Definición explícita de UserCourse (Mantenida)
export type UserCourse = {
    user_id: string,
    name: string,
    surname: string,
    email: string,
    role: string,
    institution_id: string
    profile_picture: string
}
