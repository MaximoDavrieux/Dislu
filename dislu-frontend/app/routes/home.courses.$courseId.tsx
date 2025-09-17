import { ActionFunctionArgs, LoaderFunctionArgs } from "@remix-run/node";
import { Form, Link, useLoaderData } from "@remix-run/react";
import { Button } from "~/components/ui/button";
import { fileStorage, getStorageKey } from "~/utils/pdfStore.server";
import { unstable_parseMultipartFormData, type UploadHandler } from "@remix-run/node";
import { CardDescription, CardHeader, CardTitle } from "~/components/ui/card";
import { fetchCourseData } from "~/utils/course.server";
import { Dropzone, DropzoneContent, DropzoneEmptyState } from '~/components/ui/dropzone/file-upload';
import { useRef, useState } from "react";
import { X, FileText } from "lucide-react";

export default function Course() {
    const { courseData } = useLoaderData<{ courseData: CourseData }>();

    const [files, setFiles] = useState<File[]>([]);
    const fileInputRef = useRef<HTMLInputElement | null>(null);

    const syncInputFiles = (updatedFiles: File[]) => {
        if (fileInputRef.current) {
            const dt = new DataTransfer();
            updatedFiles.forEach(f => dt.items.add(f));
            fileInputRef.current.files = dt.files;
        }
    };

    const handleDrop = (newFiles: File[]) => {
        // siempre reemplaza por un solo archivo
        const updatedFiles = [newFiles[0]];
        setFiles(updatedFiles);
        syncInputFiles(updatedFiles);
    };

    const handleRemove = () => {
        setFiles([]);
        syncInputFiles([]);
    };

    return (
        <div className="mt-4 flex justify-center">
            <Button type="submit">Submit</Button>
        </div>
    )
}


export async function action({ request }: ActionFunctionArgs) {
    console.log(request.headers.get("content-type"));

    const uploadHandler: UploadHandler = async ({ name, filename, data, contentType }) => {
        console.log("Entra", name, filename);

        if (name === "material") {
            let chunks: Uint8Array[] = [];
            for await (const chunk of data) {
                chunks.push(chunk);
            }
            const fileBuffer = Buffer.concat(chunks);
            const file = new File([fileBuffer], filename ?? "default", { type: contentType });

            const storageKey = getStorageKey("1");
            await fileStorage.set(storageKey, file);
            return fileStorage.get(storageKey);
        }
    };

    const formData = await unstable_parseMultipartFormData(request, uploadHandler);
    console.log("Entries", [...formData.entries()]);
    return null;
}

export async function loader({ request, params }: LoaderFunctionArgs) {
    const courseData: CourseData = await (await fetchCourseData(request, params.courseId)).json();
    return { courseData };
}

export type CourseData = {
    id: string;
    name: string;
    description: string;
    institution_name: string;
    sections: Section[];
};

export type Section = {
    id: string;
    title: string;
    description: string;
    file_name: string;
};
