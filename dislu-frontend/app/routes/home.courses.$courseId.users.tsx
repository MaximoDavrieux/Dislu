import { LoaderFunctionArgs } from "@remix-run/node";
import { fetchCourseUsers } from "~/utils/course.server";
import { UserCourse } from "./home.institution.admin.courses.$courseId";
import { useLoaderData } from "@remix-run/react";
import UserCard from "~/components/user-card";
import { Button } from "~/components/ui/button";
import { Link } from "@remix-run/react";

export async function loader({ request, params }: LoaderFunctionArgs) {
    if (!params.courseId) throw new Response(
        JSON.stringify({ message: "Course empty" }),
        { status: 404 });
    const course_users: UserCourse[] =
        await (await fetchCourseUsers(request, params.courseId)).json();

    console.log(course_users);

    return { course_users };
}


export default function CourseUsers() {
    const { course_users } = useLoaderData<{ course_users: UserCourse[] }>();
    return (
        <div>
            <div className="flex justify-end items-center mr-5 mb-4">
                <div className="flex items-center gap-2 bg-muted/40 dark:bg-muted/20 rounded px-3 py-2 shadow-sm">
                <Button
                    asChild
                    variant="ghost"
                    className="text-base px-5 py-3 rounded"
                >
                    <Link to="..">Volver</Link>
                </Button>
                </div>
            </div>
            <div className="flex justify-center items-center space-x-2 w-lg">

                {course_users.length > 0 ? (

                    course_users.map((user, index) => (
                        <div className="flex items-center space-x-2">
                            <UserCard key={index} user_data={user} />
                        </div>
                    ))

                ) : (<h1 className="text-grey-500/25 text-center">
                    No se encontraron mas usuarios
                </h1>
                )
                }

            </div>
        </div>
    )

}
