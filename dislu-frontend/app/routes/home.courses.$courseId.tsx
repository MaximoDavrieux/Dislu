import { LoaderFunctionArgs } from "@remix-run/node";
import { Outlet, useLocation, useRouteError } from "@remix-run/react";
import { useLoaderData } from "@remix-run/react";
import { fetchCourseData, fetchCourseUsers } from "~/utils/course.server";
import { CardHeader, CardTitle, CardDescription } from "~/components/ui/card";
import { ToggleGroup, ToggleGroupItem } from "~/components/ui/toggle-group";
import { Link } from "@remix-run/react";
import { ErrorScreen } from "~/components/error-screen";
import {fetchUserData} from "~/utils/user.server";

export default function Course() {

    const { courseData } = useLoaderData<{ courseData: CourseData }>();
    const location = useLocation().pathname;

    //NOTE: Esto es mas limpio poniendo un outlet y renderizando lo que esta aca en un index
    return (

        <div className="@container/main flex flex-1 flex-col gap-2">

            <div className="flex space-x-2 items-baseline ml-4 mt-4">

                {/*<CardTitle className="text-xl">Curso:</CardTitle>*/}
                <CardTitle className="text-2xl font-bold">{courseData.name}</CardTitle>
                {/*<CardDescription>{courseData.description}</CardDescription>*/}
            </div>
            {/*
            <ToggleGroup
                type="single"
                className="justify-end mr-5"
            >
                <ToggleGroupItem value="Info" className=" rounded px-5 py-3 text-base" asChild >
                    <Link to={location} className="">Inicio</Link>
                </ToggleGroupItem>
                <ToggleGroupItem value="Usuario" className="rounded px-5 py-3 text-base" asChild>
                    <Link to={"./users"}>Alumnos</Link>
                </ToggleGroupItem>
            </ToggleGroup>
*/}
            <Outlet />
        </div>
    )
}


export async function loader({ request, params }: LoaderFunctionArgs) {
    // --- Fetch curso completo ---
    const res = await fetchCourseData(request, params.courseId);
    const courseData = await res.json();

    // --- Fetch usuarios del curso ---
    const usersRes = await fetchCourseUsers(request, params.courseId);
    const users = await usersRes.json();

    // --- Fetch usuario actual (logueado) ---
    const userRes = await fetchUserData(request);
    const currentUserData = await userRes.json();

    console.log("currentUserData:", currentUserData);
    console.log("Usuarios del curso:", users);

    // --- Buscar si el usuario actual pertenece al curso ---
    const currentUser = users.find(
        (u: any) => u.user_id === currentUserData.user_id
    );

    // --- Si pertenece, usar su rol; si no, asignar invitado ---
    //const student = currentUser
    //    ? { id: currentUser.user_id, role: currentUser.role }
    //    : { id: currentUserData.user_id, role: "GUEST" };

    console.log("currentUser.role: ", currentUser.role);
    const fullCourseData = { ...courseData, currentUser };

    return { courseData: fullCourseData };
}

export function ErrorBoundary() {
    const caught = useRouteError();
    return ErrorScreen({ caught });
}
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
