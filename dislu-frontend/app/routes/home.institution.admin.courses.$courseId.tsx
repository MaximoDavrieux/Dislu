import { ToggleGroup, ToggleGroupItem } from "~/components/ui/toggle-group";
import { useNavigate, useLocation, Outlet, useLoaderData, Form, useActionData, useFetcher } from "@remix-run/react";
import { Button } from "~/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "~/components/ui/card";
import { Link } from "@remix-run/react";
import { useEffect, useState } from "react";
import { LoaderFunction, LoaderFunctionArgs } from "@remix-run/node";
import { fetchCourseUsers, updateCourseUsers } from "~/utils/course.server";
import { fetchInstitutionUsers } from "~/utils/institution.server";
import { User } from "./home.institution.admin.users";
import { UserData } from "~/utils/types.server";
import { Tabs, TabsList, TabsContent, TabsTrigger } from "~/components/ui/tabs";
import UserCard from "~/components/user-card";
export async function loader({ request, params }: LoaderFunctionArgs) {
    if (!params.courseId) throw new Response(
        JSON.stringify({ message: "Course empty" }),
        { status: 404 });
    const course_users: UserCourse[] =
        await (await fetchCourseUsers(request, params.courseId)).json();
    const institution_users: UserData[] =
        await (await fetchInstitutionUsers(request)).json();

    console.log(course_users);
    console.log(institution_users);

    return { course_users, institution_users };
}

export async function action({ request, params }: LoaderFunctionArgs) {
    if (!params.courseId) throw new Response(
        JSON.stringify({ message: "Course empty" }),
        { status: 404 });
    const courseUsers = await request.json();
    const response = await updateCourseUsers(request, JSON.stringify(courseUsers), params.courseId);
    const result = await response.json()
    return result;
}
export type UserCourse = {
    user_id: string,
    name: string,
    surname: string,
    email: string,
    role: string,
    institution_id: string
    avatar: string
}

type ActionResult = {
    message?: string;
    error?: string;
    result?: string;
};
export default function AddUser() {
    const { course_users, institution_users } =
        useLoaderData<{ course_users: UserCourse[], institution_users: UserData[] }>();
    const courseUserIds = new Set(course_users.map((u) => u.user_id));
    const institution_user_filteredArr = institution_users.filter((user) =>
        !courseUserIds.has(user.id));
    const studentsArr = course_users.filter((user) => user.role == "STUDENT")
    const teachersArr = course_users.filter((user) => user.role == "PROFESSOR")
    console.log(course_users);

    console.log(institution_user_filteredArr);





    const [teachers, setTeachers] = useState<UserCourse[]>(teachersArr);

    const [students, setStudents] = useState<UserCourse[]>(studentsArr);

    const [users, setUsers] = useState<UserData[]>(institution_user_filteredArr);


    const navigate = useNavigate();
    const location = useLocation();
    const state = location.state as { backgroundLocation?: Location };
    const isModal = !!state?.backgroundLocation;
    const [currentTab, setCurrentTab] = useState("teachers");
    function AddToCourse(user: UserData) {
        if (currentTab == "teachers") {
            const newTeacher: UserCourse = {
                user_id: user.id,
                name: user.name,
                surname: user.surname,
                email: user.email,
                role: "PROFESSOR",
                institution_id: user.institution_id,
                avatar: user.avatar
            }
            setTeachers(prev => [...prev, newTeacher]);

        }
        else if (currentTab == "students") {
            const newStudent: UserCourse = {
                user_id: user.id,
                name: user.name,
                surname: user.surname,
                email: user.email,
                role: "STUDENT",
                institution_id: user.institution_id,
                avatar: user.avatar
            }


            setStudents(prev => [...prev, newStudent]);


        }
        else return

        setUsers(prev => prev.filter(t => user.id != t.id));

    }


    function removeUser(user: UserCourse) {
        const removedUser: UserData = {
            id: user.user_id,
            name: user.name,
            surname: user.surname,
            email: user.email,
            institution_id: user.institution_id,
            avatar: user.avatar
        }


        if (currentTab == "teachers")
            setTeachers(prev => prev.filter(t => user.user_id != t.user_id));

        else if (currentTab == "students")
            setStudents(prev => prev.filter(t => user.user_id != t.user_id));
        else return


        setUsers(prev => [...prev, removedUser]);

    }

    function moveUser(user: UserCourse) {
        if (currentTab == "teachers") {
            setTeachers(prev => prev.filter(t => user.user_id != t.user_id));
            const user_aux: UserCourse = {
                user_id: user.user_id,
                name: user.name,
                surname: user.surname,
                email: user.email,
                role: "STUDENT",
                institution_id: user.institution_id,
                avatar: user.avatar
            }


            setStudents(prev => [...prev, user_aux]);
        }
        else if (currentTab == "students") {
            setStudents(prev => prev.filter(t => user.user_id != t.user_id));
            const user_aux: UserCourse = {
                user_id: user.user_id,
                name: user.name,
                surname: user.surname,
                email: user.email,
                role: "PROFESSOR",
                institution_id: user.institution_id,
                avatar: user.avatar
            }
            setTeachers(prev => [...prev, user_aux]);
        }
        else return
    }

    const closeModal = () => navigate(-1);


    const fetcher = useFetcher<ActionResult>();

    function handleSave() {
        const payload = {
            students: students.map(s => s.user_id),
            profesors: teachers.map(t => t.user_id),
        };

        fetcher.submit(payload, {
            method: "post",
            encType: "application/json",
        });
    }

    useEffect(() => {

        if (!fetcher.data) return;

        console.log("Data de la actualizacion dataa", fetcher.data);
        const msg = fetcher.data?.message ?? fetcher.data?.error;
        console.log(msg);
        if (msg) alert(msg);
    }
        , [fetcher.data]);
    return (
        <div className="fixed inset-0 flex items-center justify-center bg-black/50">
            <Card className="relative w-full max-w-2xl  overflow-y-auto">
                <Tabs value={currentTab} onValueChange={setCurrentTab} className="">
                    <CardHeader>
                        <CardTitle>
                            <TabsList>
                                <TabsTrigger value="teachers">Profesores</TabsTrigger>
                                <TabsTrigger value="students">Estudiantes</TabsTrigger>
                            </TabsList>
                        </CardTitle>
                        <Button
                            onClick={closeModal}
                            className="absolute top-2 right-2 bg-transparent"
                        >
                            X
                        </Button>
                    </CardHeader>

                    <CardContent className="grid p-6 space-y-4">
                        <TabsContent value="teachers">

                            <CardTitle className="mb-4"> Profesores </CardTitle>
                            {teachers.length > 0 ? (
                                teachers.map((teacher, index) => (
                                    <div className="relative flex items-center space-x-2">
                                        <UserCard key={index} user_data={teacher} />

                                        <Button className="rounded" onClick={() => removeUser(teacher)}> - </Button>
                                        <Button className="rounded" onClick={() => moveUser(teacher)}> → </Button>
                                    </div>
                                ))
                            ) :
                                (<h1 className="text-sm text-grey-500/25 text-center">
                                    No hay profesores asignados
                                </h1>
                                )
                            }

                        </TabsContent>

                        <TabsContent value="students">

                            <CardTitle> Estudiantes </CardTitle>
                            {students.length > 0 ? (
                                students.map((student, index) => (
                                    <div className="relative flex items-center space-x-2">
                                        <UserCard key={index} user_data={student} />
                                        <Button className="rounded" onClick={() => removeUser(student)}> - </Button>
                                        <Button className="rounded" onClick={() => moveUser(student)}> ← </Button>

                                    </div>
                                ))
                            ) :
                                (<h1 className="text-sm text-grey-500/25 text-center">
                                    No hay estudiantes asignados
                                </h1>
                                )
                            }

                        </TabsContent>
                        <br />
                        <CardTitle className="mb-4"> Usuarios </CardTitle>
                        {users.length > 0 ? (

                            users.map((user, index) => (
                                <div className="relative flex items-center space-x-2">
                                    <UserCard key={index} user_data={user} />
                                    <Button className="rounded" onClick={() => AddToCourse(user)}> + </Button>
                                </div>
                            ))

                        ) : (<h1 className="text-sm text-grey-500/25 text-center">
                            No se encontraron mas usuarios
                        </h1>
                        )
                        }
                        <Button
                            className="ml-auto  "
                            onClick={handleSave}
                        >
                            Actualizar
                        </Button>
                    </CardContent>
                </Tabs>
            </Card>
        </div>
    )
}
