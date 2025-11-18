import { useState, useEffect, useMemo } from "react";
import { Course, UserData } from "~/utils/types.server";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from "~/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "~/components/ui/tabs";
import { Button } from "~/components/ui/button";
import { Input } from "~/components/ui/input";
import { useRevalidator } from "@remix-run/react";
import { Search, ArrowUpDown, UserPlus, UserMinus, ArrowRightLeft, Save } from "lucide-react";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "~/components/ui/table";

export type UserCourse = {
    user_id: string;
    name: string;
    surname: string;
    email: string;
    role: string;
    institution_id: string;
    profile_picture: string;
};

interface CourseManagementModalProps {
    course: Course;
    onClose: () => void;
}

export default function CourseManagementModal({ course, onClose }: CourseManagementModalProps) {
    const revalidator = useRevalidator();
    const [currentTab, setCurrentTab] = useState("teachers");
    const [teachers, setTeachers] = useState<UserCourse[]>([]);
    const [students, setStudents] = useState<UserCourse[]>([]);
    const [users, setUsers] = useState<UserData[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [searchTermCourseUsers, setSearchTermCourseUsers] = useState("");
    const [searchTermInstitutionUsers, setSearchTermInstituonUsers] = useState("");

    const [searchTerm, setSearchTerm] = useState("");
    const [showSearch, setShowSearch] = useState(false);
    const [sortKey, setSortKey] = useState<'name' | 'surname' | 'email'>('surname');
    const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');

    useEffect(() => {
        setShowSearch(false);
        setSearchTerm("");
    }, [currentTab]);

    useEffect(() => {
        if (!course) return;

        const loadData = async () => {
            try {
                setIsLoading(true);
                const [courseUsersRes, institutionUsersRes] = await Promise.all([
                    fetch(`/home/api/course/${course.id}/users`, {
                        credentials: 'include'
                    }),
                    fetch(`/home/api/institution/users`, {
                        credentials: 'include'
                    })
                ]);

                const courseUsers: UserCourse[] = await courseUsersRes.json();
                const institutionUsers: UserData[] = await institutionUsersRes.json();

                const courseUserIds = new Set(courseUsers.map((u) => u.user_id));
                const availableUsers = institutionUsers.filter((user) => !courseUserIds.has(user.id));

                setTeachers(courseUsers.filter((user) => user.role === "PROFESSOR"));
                setStudents(courseUsers.filter((user) => user.role === "STUDENT"));
                setUsers(availableUsers);
            } catch (error) {
                console.error("Error loading data:", error);
            } finally {
                setIsLoading(false);
            }
        };

        loadData();
    }, [course]);

    function addToCourse(user: UserData) {
        const newUser: UserCourse = {
            user_id: user.id,
            name: user.name,
            surname: user.surname,
            email: user.email,
            role: currentTab === "teachers" ? "PROFESSOR" : "STUDENT",
            institution_id: user.institution_id,
            profile_picture: user.profile_picture,
        };

        if (currentTab === "teachers") {
            setTeachers((prev) => [...prev, newUser]);
        } else {
            setStudents((prev) => [...prev, newUser]);
        }

        setUsers((prev) => prev.filter((u) => u.id !== user.id));
    }

    function removeUser(user: UserCourse) {
        const removedUser: UserData = {
            id: user.user_id,
            name: user.name,
            surname: user.surname,
            email: user.email,
            institution_id: user.institution_id,
            profile_picture: user.profile_picture,
            institution_name: "",
        };

        if (currentTab === "teachers") {
            setTeachers((prev) => prev.filter((t) => t.user_id !== user.user_id));
        } else {
            setStudents((prev) => prev.filter((s) => s.user_id !== user.user_id));
        }

        setUsers((prev) => [...prev, removedUser]);
    }

    function moveUser(user: UserCourse) {
        if (currentTab === "teachers") {
            setTeachers((prev) => prev.filter((t) => t.user_id !== user.user_id));
            setStudents((prev) => [...prev, { ...user, role: "STUDENT" }]);
        } else {
            setStudents((prev) => prev.filter((s) => s.user_id !== user.user_id));
            setTeachers((prev) => [...prev, { ...user, role: "PROFESSOR" }]);
        }
    }

    const handleSort = (key: 'name' | 'surname' | 'email') => {
        if (sortKey === key) {
            setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
        } else {
            setSortKey(key);
            setSortDirection('asc');
        }
    };

    const currentList = currentTab === "teachers" ? teachers : students;

    const filteredAndSortedUsers = useMemo(() => {
        const filtered = currentList.filter(user => {
            const fullName = `${user.name} ${user.surname}`.toLowerCase();
            const email = user.email.toLowerCase();
            const term = searchTerm.toLowerCase();
            return fullName.includes(term) || email.includes(term);
        });

        return filtered.sort((a, b) => {
            const aValue = a[sortKey];
            const bValue = b[sortKey];
            const comparison = aValue.localeCompare(bValue);
            return sortDirection === 'asc' ? comparison : comparison * -1;
        });
    }, [currentList, searchTerm, sortKey, sortDirection]);

    const filteredAvailableUsers = useMemo(() => {
        return users.filter(user => {
            const fullName = `${user.name} ${user.surname}`.toLowerCase();
            const email = user.email.toLowerCase();
            const term = searchTerm.toLowerCase();
            return fullName.includes(term) || email.includes(term);
        });
    }, [users, searchTerm]);

    const SortableHeader = ({ title, sortKey: key }: { title: string, sortKey: 'name' | 'surname' | 'email' }) => (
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

    async function handleSave() {
        const payload = {
            students: students.map((s) => s.user_id),
            profesors: teachers.map((t) => t.user_id),
        };

        try {
            const response = await fetch(`/home/api/course/${course.id}/users`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                credentials: 'include',
                body: JSON.stringify(payload),
            });

            const result = await response.json();
            const msg = result?.message ?? result?.error;

            /*
            if (msg) {
                alert(msg);
            }*/

            if (response.ok) {
                revalidator.revalidate();
                onClose();
            }
        } catch (error) {
            console.error("Error saving:", error);
            alert("Error al actualizar el curso");
        }
    }

    return (
        <Dialog open={true} onOpenChange={onClose}>
            <DialogContent className="max-w-6xl max-h-[90vh] overflow-hidden bg-[hsl(var(--background))] rounded-lg">
                <DialogHeader>
                    <DialogTitle className="text-2xl font-bold">{course.name}</DialogTitle>
                </DialogHeader>

                {isLoading ? (
                    <div className="flex items-center justify-center p-8">
                        <p>Cargando...</p>
                    </div>
                ) : (
                    <div className="flex flex-col gap-4 overflow-hidden">
                        <Tabs value={currentTab} onValueChange={setCurrentTab} className="flex-1 flex flex-col">
                            <TabsList className="grid w-full grid-cols-2">
                                <TabsTrigger
                                    value="teachers"
                                    className="data-[state=active]:bg-blue-500 data-[state=active]:text-white transition-colors duration-200"
                                >
                                    Profesores ({teachers.length})
                                </TabsTrigger>
                                <TabsTrigger
                                    value="students"
                                    className="data-[state=active]:bg-blue-500 data-[state=active]:text-white transition-colors duration-200"
                                >
                                    Estudiantes ({students.length})
                                </TabsTrigger>
                            </TabsList>

                            <TabsContent value="teachers" className="flex-1 overflow-auto mt-4">
                                <div className="rounded border shadow-sm bg-[hsl(var(--card))]">
                                    <div className="p-3 flex items-center justify-between border-b">
                                        <h3 className="font-semibold text-lg">Asignados</h3>
                                        {!showSearch ? (
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                onClick={() => setShowSearch(true)}
                                                className="h-8 w-8 p-0"
                                            >
                                                <Search className="h-4 w-4" />
                                            </Button>
                                        ) : (
                                            <div className="relative">
                                                <Input
                                                    placeholder="Buscar por email..."
                                                    value={searchTerm}
                                                    onChange={(e) => setSearchTerm(e.target.value)}
                                                    className="w-64 pr-8"
                                                    autoFocus
                                                />
                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    onClick={() => {
                                                        setShowSearch(false);
                                                        setSearchTerm("");
                                                    }}
                                                    className="absolute right-1 top-1/2 -translate-y-1/2 h-6 w-6 p-0"
                                                >
                                                    ×
                                                </Button>
                                            </div>
                                        )}
                                    </div>
                                    <div className="overflow-auto max-h-60">
                                        <Table>
                                            <TableHeader className="bg-[hsl(var(--muted))]">
                                                <TableRow>
                                                    <TableHead className="px-0 py-2">
                                                        <SortableHeader title="Nombre" sortKey="name" />
                                                    </TableHead>
                                                    <TableHead className="px-0 py-2">
                                                        <SortableHeader title="Apellido" sortKey="surname" />
                                                    </TableHead>
                                                    <TableHead className="px-0 py-2">
                                                        <SortableHeader title="Email" sortKey="email" />
                                                    </TableHead>
                                                    <TableHead className="w-[120px] px-0 py-2">Rol</TableHead>
                                                    <TableHead className="text-right px-4">Acciones</TableHead>
                                                </TableRow>
                                            </TableHeader>
                                            <TableBody>
                                                {filteredAndSortedUsers.length > 0 ? (
                                                    filteredAndSortedUsers.map((user) => (
                                                        <TableRow key={user.user_id} className="hover:bg-[hsl(var(--muted))]/50">
                                                            <TableCell>{user.name}</TableCell>
                                                            <TableCell>{user.surname}</TableCell>
                                                            <TableCell className="text-[hsl(var(--muted-foreground))]">
                                                                {user.email}
                                                            </TableCell>
                                                            <TableCell>
                                                                <span className="inline-flex items-center rounded-full px-3 py-1 text-xs font-medium bg-blue-500/10 text-blue-600 dark:bg-blue-300/10 dark:text-blue-300">
                                                                    PROFESSOR
                                                                </span>
                                                            </TableCell>
                                                            <TableCell className="text-right">
                                                                <div className="flex gap-1 justify-end">
                                                                    <Button
                                                                        variant="ghost"
                                                                        size="sm"
                                                                        onClick={() => removeUser(user)}
                                                                        className="h-8 px-2"
                                                                        title="Quitar"
                                                                    >
                                                                        <UserMinus className="h-4 w-4" />
                                                                    </Button>
                                                                    <Button
                                                                        variant="ghost"
                                                                        size="sm"
                                                                        onClick={() => moveUser(user)}
                                                                        className="h-8 px-2"
                                                                        title="Mover a estudiantes"
                                                                    >
                                                                        <ArrowRightLeft className="h-4 w-4" />
                                                                    </Button>
                                                                </div>
                                                            </TableCell>
                                                        </TableRow>
                                                    ))
                                                ) : (
                                                    <TableRow>
                                                        <TableCell colSpan={5} className="h-24 text-center text-[hsl(var(--muted-foreground))]">
                                                            No hay profesores asignados
                                                        </TableCell>
                                                    </TableRow>
                                                )}
                                            </TableBody>
                                        </Table>
                                    </div>
                                </div>
                            </TabsContent>

                            <TabsContent value="students" className="flex-1 overflow-auto mt-4">
                                <div className="rounded border shadow-sm bg-[hsl(var(--card))]">
                                    <div className="p-3 flex items-center justify-between border-b">
                                        <h3 className="font-semibold text-lg">Asignados</h3>
                                        {!showSearch ? (
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                onClick={() => setShowSearch(true)}
                                                className="h-8 w-8 p-0"
                                            >
                                                <Search className="h-4 w-4" />
                                            </Button>
                                        ) : (
                                            <div className="relative">
                                                <Input
                                                    placeholder="Buscar por email..."
                                                    value={searchTerm}
                                                    onChange={(e) => setSearchTerm(e.target.value)}
                                                    className="w-64 pr-8"
                                                    autoFocus
                                                />
                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    onClick={() => {
                                                        setShowSearch(false);
                                                        setSearchTerm("");
                                                    }}
                                                    className="absolute right-1 top-1/2 -translate-y-1/2 h-6 w-6 p-0"
                                                >
                                                    ×
                                                </Button>
                                            </div>
                                        )}
                                    </div>
                                    <div className="overflow-auto max-h-60">
                                        <Table>
                                            <TableHeader className="bg-[hsl(var(--muted))]">
                                                <TableRow>
                                                    <TableHead className="px-0 py-2">
                                                        <SortableHeader title="Nombre" sortKey="name" />
                                                    </TableHead>
                                                    <TableHead className="px-0 py-2">
                                                        <SortableHeader title="Apellido" sortKey="surname" />
                                                    </TableHead>
                                                    <TableHead className="px-0 py-2">
                                                        <SortableHeader title="Email" sortKey="email" />
                                                    </TableHead>
                                                    <TableHead className="w-[120px] px-0 py-2">Rol</TableHead>
                                                    <TableHead className="text-right px-4">Acciones</TableHead>
                                                </TableRow>
                                            </TableHeader>
                                            <TableBody>
                                                {filteredAndSortedUsers.length > 0 ? (
                                                    filteredAndSortedUsers.map((user) => (
                                                        <TableRow key={user.user_id} className="hover:bg-[hsl(var(--muted))]/50">
                                                            <TableCell>{user.name}</TableCell>
                                                            <TableCell>{user.surname}</TableCell>
                                                            <TableCell className="text-[hsl(var(--muted-foreground))]">
                                                                {user.email}
                                                            </TableCell>
                                                            <TableCell>
                                                                <span className="inline-flex items-center rounded-full px-3 py-1 text-xs font-medium bg-green-500/10 text-green-600 dark:bg-green-300/10 dark:text-green-300">
                                                                    STUDENT
                                                                </span>
                                                            </TableCell>
                                                            <TableCell className="text-right">
                                                                <div className="flex gap-1 justify-end">
                                                                    <Button
                                                                        variant="ghost"
                                                                        size="sm"
                                                                        onClick={() => removeUser(user)}
                                                                        className="h-8 px-2"
                                                                        title="Quitar"
                                                                    >
                                                                        <UserMinus className="h-4 w-4" />
                                                                    </Button>
                                                                    <Button
                                                                        variant="ghost"
                                                                        size="sm"
                                                                        onClick={() => moveUser(user)}
                                                                        className="h-8 px-2"
                                                                        title="Mover a profesores"
                                                                    >
                                                                        <ArrowRightLeft className="h-4 w-4" />
                                                                    </Button>
                                                                </div>
                                                            </TableCell>
                                                        </TableRow>
                                                    ))
                                                ) : (
                                                    <TableRow>
                                                        <TableCell colSpan={5} className="h-24 text-center text-[hsl(var(--muted-foreground))]">
                                                            No hay estudiantes asignados
                                                        </TableCell>
                                                    </TableRow>
                                                )}
                                            </TableBody>
                                        </Table>
                                    </div>
                                </div>
                            </TabsContent>
                        </Tabs>

                        <div className="rounded border shadow-sm bg-[hsl(var(--card))] mt-4">
                            <div className="p-3 flex items-center justify-between border-b">
                                <h3 className="font-semibold text-lg">Usuarios Disponibles</h3>
                                {!showSearch ? (
                                    <Button
                                        variant="ghost"
                                        size="sm"
                                        onClick={() => setShowSearch(true)}
                                        className="h-8 w-8 p-0"
                                    >
                                        <Search className="h-4 w-4" />
                                    </Button>
                                ) : (
                                    <div className="relative">
                                        <Input
                                            placeholder="Buscar por email..."
                                            value={searchTerm}
                                            onChange={(e) => setSearchTerm(e.target.value)}
                                            className="w-64 pr-8"
                                            autoFocus
                                        />
                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            onClick={() => {
                                                setShowSearch(false);
                                                setSearchTerm("");
                                            }}
                                            className="absolute right-1 top-1/2 -translate-y-1/2 h-6 w-6 p-0"
                                        >
                                            ×
                                        </Button>
                                    </div>
                                )}
                            </div>
                            <div className="overflow-auto max-h-48">
                                <Table>
                                    <TableHeader className="bg-[hsl(var(--muted))]">
                                        <TableRow>
                                            <TableHead>Nombre</TableHead>
                                            <TableHead>Apellido</TableHead>
                                            <TableHead>Email</TableHead>
                                            <TableHead className="text-right px-4">Acciones</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {filteredAvailableUsers.length > 0 ? (
                                            filteredAvailableUsers.map((user) => (
                                                <TableRow key={user.id} className="hover:bg-[hsl(var(--muted))]/50">
                                                    <TableCell>{user.name}</TableCell>
                                                    <TableCell>{user.surname}</TableCell>
                                                    <TableCell className="text-[hsl(var(--muted-foreground))]">
                                                        {user.email}
                                                    </TableCell>
                                                    <TableCell className="text-right">
                                                        <Button
                                                            variant="ghost"
                                                            size="sm"
                                                            onClick={() => addToCourse(user)}
                                                            className="h-8 px-2"
                                                            title="Agregar"
                                                        >
                                                            <UserPlus className="h-4 w-4" />
                                                        </Button>
                                                    </TableCell>
                                                </TableRow>
                                            ))
                                        ) : (
                                            <TableRow>
                                                <TableCell colSpan={4} className="h-24 text-center text-[hsl(var(--muted-foreground))]">
                                                    No hay usuarios disponibles
                                                </TableCell>
                                            </TableRow>
                                        )}
                                    </TableBody>
                                </Table>
                            </div>
                        </div>

                        <div className="flex justify-end gap-2 pt-4 border-t">
                            <Button variant="outline" onClick={onClose}>
                                Cancelar
                            </Button>
                            <Button onClick={handleSave} className="gap-2">
                                <Save className="h-4 w-4" />
                                Guardar Cambios
                            </Button>
                        </div>
                    </div>
                )}
            </DialogContent>
        </Dialog>
    );
}

