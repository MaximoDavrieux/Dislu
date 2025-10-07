import {LoaderFunctionArgs} from "@remix-run/node";
import {Outlet} from "@remix-run/react";
import {useLoaderData} from "@remix-run/react";
import {fetchCourseData} from "~/utils/course.server";
import {CardHeader, CardTitle, CardDescription} from "~/components/ui/card";

export default function Course() {

    const {courseData} = useLoaderData<{ courseData: CourseData }>();
    //NOTE: Esto es mas limpio poniendo un outlet y renderizando lo que esta aca en un index
    return (

        <div className="@container/main flex flex-1 flex-col gap-2">
            <CardHeader>
                <CardTitle>{courseData.name}</CardTitle>
                {/*<CardDescription>{courseData.description}</CardDescription>*/}
            </CardHeader>

            <Outlet/>
        </div>
    )
}


export async function loader({request, params}: LoaderFunctionArgs) {
    const courseData: CourseData = await (await fetchCourseData(request, params.courseId)).json();
    console.log(courseData);
    return {courseData};
}

export type CourseData = {

    id: string,
    name: string,
    description: string,
    institution_name: string,
    roadmaps: RoadmapData[]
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
    exams: ExamData[]
}

export type ExamData = {
    id: string,
    target_learning_progress: number,
    result_learning_progress: number,
    description: string
}
