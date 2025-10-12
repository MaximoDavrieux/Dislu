import { ToggleGroup, ToggleGroupItem } from "~/components/ui/toggle-group";
import { useNavigate, useLocation, Outlet, useLoaderData } from "@remix-run/react";
import { Button } from "~/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "~/components/ui/card";
import { Link } from "@remix-run/react";
import { useState } from "react";
import { LoaderFunction, LoaderFunctionArgs } from "@remix-run/node";
import { fetchCourseUsers } from "~/utils/course.server";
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
export type UserCourse = {
    user_id: string,
    name: string,
    surname: string,
    email: string,
    role: string,
}
export default function AddUser() {
    const { course_users, institution_users } =
        useLoaderData<{ course_users: UserCourse[], institution_users: UserData[] }>();
    const courseUserIds = new Set(course_users.map((u) => u.user_id));
    const institution_user_filtered = institution_users.filter((user) =>
        !courseUserIds.has(user.id));
    const students = course_users.filter((user) => user.role == "STUDENT")
    const teachers = course_users.filter((user) => user.role == "PROFESSOR")
    console.log(course_users);

    console.log(institution_user_filtered);
    const navigate = useNavigate();
    const location = useLocation();
    const state = location.state as { backgroundLocation?: Location };
    const isModal = !!state?.backgroundLocation;

    const closeModal = () => navigate(-1);
    return (
        <div className="fixed inset-0 flex items-center justify-center bg-black/50">
            <Card className="relative w-full max-w-2xl  overflow-y-auto">
                <Tabs defaultValue="teachers" className="">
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

                                        <Button className="rounded"> - </Button>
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
                                students.map((teacher, index) => (
                                    <div className="relative flex items-center space-x-2">
                                        <UserCard key={index} user_data={teacher} />
                                        <Button className="rounded"> - </Button>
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
                        {institution_user_filtered.length > 0 ? (

                            institution_user_filtered.map((user, index) => (
                                <div className="relative flex items-center space-x-2">
                                    <UserCard key={index} user_data={user} />
                                    <Button className="rounded"> + </Button>
                                </div>
                            ))

                        ) : (<h1 className="text-sm text-grey-500/25 text-center">
                            No se encontraron mas usuarios
                        </h1>
                        )
                        }

                        <Button
                            className="ml-auto  "
                        >
                            Actualizar
                        </Button>
                    </CardContent>
                </Tabs>
            </Card>
        </div>
    )
}
