import { LoaderFunctionArgs } from "@remix-run/node";

// === TIPOS NECESARIOS (Integrados en el servidor) ===

// Definición de las Métricas de un Subject
export type SubjectMetrics = {
	subject_id: string;
	subject_name: string;
	avg_completion_percentage: number;
	total_exams_generated: number;
	avg_score: number;
}

// Definición de las Métricas de un Roadmap
export type RoadmapMetrics = {
	roadmap_id: string;
	roadmap_name: string;
	avg_completion_percentage: number;
	total_exams_generated: number;
	subjects: SubjectMetrics[];
}

// Nuevo tipo de datos para el dashboard a nivel de curso
export type CourseMetrics = {
	// 1. Métricas del Curso (Overview)
	course_overview: {
		total_students: number;
		total_exams_generated: number;
		total_subjects_created: number;
		course_name: string; // Para mostrarlo en el dashboard
	};

	// 2. Métrica de tendencia de progreso (Gráfico de línea)
	progress_trend: Array<{
		month: string; // 'YYYY-MM'
		progress_percentage: number; // Progreso promedio del curso
	}>;

	// 3. Métrica de distribución de nota (Gráfico de torta/barra)
	score_distribution: Array<{
		range: string; // Ej: '0-50', '51-70', '71-90', '91-100'
		student_count: number;
	}>;


	// 4. Métricas detalladas por Roadmaps (Roadmap, Subjects)
	roadmaps_data: RoadmapMetrics[];
};

// === DATOS DE MOCKEO ===

// Helper para simular latencia de red
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

const mockMetrics: CourseMetrics = {
	course_overview: {
		course_name: "Introducción a las Redes Sociales",
		total_students: 125,
		total_exams_generated: 450,
		total_subjects_created: 18,
	},
	progress_trend: [
		{ month: "2025-01", progress_percentage: 25.5 },
		{ month: "2025-02", progress_percentage: 38.0 },
		{ month: "2025-03", progress_percentage: 45.1 },
		{ month: "2025-04", progress_percentage: 52.6 },
		{ month: "2025-05", progress_percentage: 61.2 },
		{ month: "2025-06", progress_percentage: 68.5 },
	],
	score_distribution: [
		{ range: '0-50', student_count: 15 },
		{ range: '51-70', student_count: 28 },
		{ range: '71-90', student_count: 55 },
		{ range: '91-100', student_count: 27 },
	],
	roadmaps_data: [
		{
			roadmap_id: "rm1",
			roadmap_name: "Fundamentos de Marketing Digital",
			avg_completion_percentage: 75.2,
			total_exams_generated: 210,
			subjects: [
				{ subject_id: "s1", subject_name: "Introducción al Funnel", avg_completion_percentage: 85.0, total_exams_generated: 70, avg_score: 8.5 },
				{ subject_id: "s2", subject_name: "SEO Básico", avg_completion_percentage: 65.5, total_exams_generated: 50, avg_score: 7.2 },
				{ subject_id: "s3", subject_name: "Publicidad en Facebook", avg_completion_percentage: 78.0, total_exams_generated: 90, avg_score: 8.9 },
			],
		},
		{
			roadmap_id: "rm2",
			roadmap_name: "Estrategias Avanzadas de Contenido",
			avg_completion_percentage: 62.8,
			total_exams_generated: 150,
			subjects: [
				{ subject_id: "s4", subject_name: "Content Mapping", avg_completion_percentage: 70.0, total_exams_generated: 60, avg_score: 7.8 },
				{ subject_id: "s5", subject_name: "Análisis de KPI", avg_completion_percentage: 55.0, total_exams_generated: 40, avg_score: 6.5 },
				{ subject_id: "s6", subject_name: "Viralidad y Tendencias", avg_completion_percentage: 68.0, total_exams_generated: 50, avg_score: 7.9 },
			],
		},
	],
};

// === FUNCIÓN DEL SERVIDOR (LOADER) ===

export async function getCourseMetrics(request: Request, courseId: string): Promise<CourseMetrics> {
	// Aquí iría la llamada al backend real para obtener las métricas del curso
	// const response = await fetch(`/api/courses/${courseId}/metrics`, { headers: request.headers });
	// if (!response.ok) throw new Error("Failed to fetch course metrics");
	// return response.json();

	// Usamos el mock y un delay para simular la red
	await delay(500);
	return mockMetrics;
}