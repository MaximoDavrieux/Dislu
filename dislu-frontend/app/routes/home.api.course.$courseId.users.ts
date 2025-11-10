import { LoaderFunctionArgs, json } from "@remix-run/node";
import { fetchCourseUsers } from "~/utils/course.server";

export async function loader({ request, params }: LoaderFunctionArgs) {
    if (!params.courseId) {
        return json({ error: "Course ID is required" }, { status: 400 });
    }
    
    const res = await fetchCourseUsers(request, params.courseId);
    
    if (!res.ok) {
        return json({ error: "Failed to fetch course users" }, { status: res.status });
    }
    
    const users = await res.json();
    return json(users);
}

export async function action({ request, params }: LoaderFunctionArgs) {
    if (!params.courseId) {
        return json({ error: "Course ID is required" }, { status: 400 });
    }
    
    const body = await request.json();
    const { updateCourseUsers } = await import("~/utils/course.server");
    
    const res = await updateCourseUsers(request, JSON.stringify(body), params.courseId);
    
    if (!res.ok) {
        return json({ error: "Failed to update course users" }, { status: res.status });
    }
    
    const result = await res.json();
    return json(result);
}

