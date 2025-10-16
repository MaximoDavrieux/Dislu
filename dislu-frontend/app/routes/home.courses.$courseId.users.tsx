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
            <div className="@container/main flex gap-2 justify-end mr-5 mb-2">

                <Button
                    asChild
                    variant="secondary"
                    className="flex-1 max-w-[160px] rounded px-5 py-3 text-base "
                >
                    <Link to="..">Volver</Link>
                </Button>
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
