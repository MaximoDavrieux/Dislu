import { Id } from "../../shared/utils/types.js";

export type SubjectProgress = {
    subject_name: string;
    avg_progress: number | null; // puede ser null si no hay datos
};

export type CourseMetrics = {
    course_id: Id;
    total_students: number;
    total_roadmaps: number;
    total_subjects: number;
    total_materials: number;
    total_exams: number;
    avg_progress: number;
    avg_score: number;
    subjects_progress: SubjectProgress[];
};

export type GetCourseMetricsDTO = {
    course_id: Id;
};
