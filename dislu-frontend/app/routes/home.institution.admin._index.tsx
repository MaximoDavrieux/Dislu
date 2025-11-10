import { Card, CardHeader, CardContent, CardTitle, CardDescription } from "~/components/ui/card"
import { Users, GraduationCap, BookOpen, TrendingUp, Award, MessageSquare, FileText, BarChart } from "lucide-react"
import { Bar, BarChart as RechartsBarChart, Line, LineChart, Area, AreaChart, CartesianGrid, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from "recharts"
import { ChartContainer, ChartTooltip, ChartTooltipContent, ChartConfig } from "~/components/ui/chart"
import { LoaderFunctionArgs, defer } from "@remix-run/node" // 1. Importar 'defer' en lugar de 'json'
import { useLoaderData, Await } from "@remix-run/react" // 2. Importar 'Await'
import { Suspense } from "react" // 3. Importar 'Suspense'
import { 
    fetchOverviewMetrics,
    fetchStudentsMetrics,
    fetchProfessorsMetrics,
    fetchCoursesMetrics,
    fetchActivityMetrics,
    fetchActivityTrend,
    fetchLearningProgressTrend,
    fetchTopCourses
} from "~/utils/institution.server"

// --- Valores por defecto (se mantienen igual) ---
const defaultOverview = { total_users: 0, total_courses: 0, total_roadmaps: 0 };
const defaultStudents = { total_students: 0, avg_learning_progress: 0, avg_exams_per_student: 0, avg_score: 0 };
const defaultProfessors = { total_professors: 0, avg_courses_per_professor: 0, total_subjects_created: 0, avg_roadmaps_per_professor: 0 };
const defaultCourses = { total_courses: 0, avg_professors_per_course: 0, avg_students_per_course: 0, avg_roadmaps_per_course: 0 };
const defaultActivity = { total_conversations: 0, total_exams_taken: 0, total_study_materials: 0, avg_messages_per_conversation: 0 };
const defaultActivityTrend: any[] = [];
const defaultLearningProgressTrend: any[] = [];
const defaultTopCourses: any[] = [];
// --- Fin de valores por defecto ---

/**
 * Helper (se mantiene igual)
 */
async function getJsonOrDefault(promise: Promise<Response>, defaultValue: any) {
    try {
        const res = await promise;
        if (!res.ok) {
            console.error(`API request failed with status ${res.status}`);
            return defaultValue;
        }
        return await res.json();
    } catch (error) {
        console.error("Failed to fetch or parse JSON:", error);
        return defaultValue;
    }
}

export async function loader({ request }: LoaderFunctionArgs) {
    // 4. No usamos 'await Promise.all'. Iniciamos las promesas.
    const overviewPromise = getJsonOrDefault(fetchOverviewMetrics(request), defaultOverview);
    const studentsPromise = getJsonOrDefault(fetchStudentsMetrics(request), defaultStudents);
    const professorsPromise = getJsonOrDefault(fetchProfessorsMetrics(request), defaultProfessors);
    const coursesPromise = getJsonOrDefault(fetchCoursesMetrics(request), defaultCourses);
    const activityPromise = getJsonOrDefault(fetchActivityMetrics(request), defaultActivity);
    const activityTrendPromise = getJsonOrDefault(fetchActivityTrend(request), defaultActivityTrend);
    const learningProgressTrendPromise = getJsonOrDefault(fetchLearningProgressTrend(request), defaultLearningProgressTrend);
    const topCoursesPromise = getJsonOrDefault(fetchTopCourses(request), defaultTopCourses);

    // 5. Devolvemos 'defer' con las promesas
    return defer({
        overview: overviewPromise,
        students: studentsPromise,
        professors: professorsPromise,
        courses: coursesPromise,
        activity: activityPromise,
        activity_trend: activityTrendPromise,
        learning_progress_trend: learningProgressTrendPromise,
        top_courses: topCoursesPromise
    });
}

// El tipo InstitutionMetrics sigue siendo útil para los datos *resueltos*
type InstitutionMetrics = {
// ... (El tipo se mantiene igual) ...
// ... (copiado de tu archivo para brevedad) ...
    total_users: number;
    total_courses: number;
    total_roadmaps: number;
    students: {
        total_students: number;
        avg_learning_progress: number;
        avg_exams_per_student: number;
        avg_score: number;
    };
    professors: {
        total_professors: number;
        avg_courses_per_professor: number;
        total_subjects_created: number;
        avg_roadmaps_per_professor: number;
    };
    courses: {
        total_courses: number;
        avg_professors_per_course: number;
        avg_students_per_course: number;
        avg_roadmaps_per_course: number;
    };
    activity: {
        total_conversations: number;
        total_exams_taken: number;
        total_study_materials: number;
        avg_messages_per_conversation: number;
    };
    charts: {
        activity_trend: Array<{ month: string; exams: number; conversations: number; materials: number; }>;
        learning_progress_trend: Array<{ month: string; progress: number; }>;
        top_courses: Array<{ course: string; students: number; exams: number; }>;
    };
}


// ... (configs de gráficos se mantienen igual) ...
const activityChartConfig = {
    exams: { label: "Exámenes", color: "hsl(var(--chart-1))" },
    conversations: { label: "Conversaciones", color: "hsl(var(--chart-2))" },
    materials: { label: "Materiales", color: "hsl(var(--chart-3))" },
} satisfies ChartConfig;

const progressChartConfig = {
    progress: { label: "Progreso (%)", color: "hsl(var(--chart-1))" },
} satisfies ChartConfig;

const coursesChartConfig = {
    students: { label: "Estudiantes", color: "hsl(var(--chart-1))" },
    exams: { label: "Exámenes", color: "hsl(var(--chart-2))" },
} satisfies ChartConfig;


// --- Componentes Fallback ---
// Estos se mostrarán mientras los datos cargan. Muestran 0 como pediste.

const OverviewFallback = () => (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <MetricCard title="Total Usuarios" value={0} icon={<Users className="h-5 w-5" />} description="Cargando..." />
        <MetricCard title="Total Cursos" value={0} icon={<BookOpen className="h-5 w-5" />} description="Cargando..." />
        <MetricCard title="Total Roadmaps" value={0} icon={<FileText className="h-5 w-5" />} description="Cargando..." />
    </div>
);

const StudentsFallback = () => (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard title="Cantidad de Estudiantes" value={0} icon={<Users className="h-5 w-5" />} description="Cargando..." />
        <MetricCard title="Progreso Promedio" value="0%" icon={<TrendingUp className="h-5 w-5" />} description="Cargando..." />
        <MetricCard title="Exámenes por Estudiante" value={0} icon={<FileText className="h-5 w-5" />} description="Cargando..." />
        <MetricCard title="Calificación Promedio" value={0} icon={<Award className="h-5 w-5" />} description="Cargando..." />
    </div>
);

const ProfessorsFallback = () => (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard title="Cantidad de Profesores" value={0} icon={<GraduationCap className="h-5 w-5" />} description="Cargando..." />
        <MetricCard title="Cursos por Profesor" value={0} icon={<BookOpen className="h-5 w-5" />} description="Cargando..." />
        <MetricCard title="Subjects Generados" value={0} icon={<FileText className="h-5 w-5" />} description="Cargando..." />
        <MetricCard title="Roadmaps por Profesor" value={0} icon={<BarChart className="h-5 w-5" />} description="Cargando..." />
    </div>
);

const CoursesFallback = () => (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <MetricCard title="Profesores por Curso" value={0} icon={<GraduationCap className="h-5 w-5" />} description="Cargando..." />
        <MetricCard title="Estudiantes por Curso" value={0} icon={<Users className="h-5 w-5" />} description="Cargando..." />
        <MetricCard title="Roadmaps por Curso" value={0} icon={<FileText className="h-5 w-5" />} description="Cargando..." />
    </div>
);

const ActivityFallback = () => (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard title="Conversaciones con IA" value={0} icon={<MessageSquare className="h-5 w-5" />} description="Cargando..." />
        <MetricCard title="Exámenes Realizados" value={0} icon={<FileText className="h-5 w-5" />} description="Cargando..." />
        <MetricCard title="Materiales Subidos" value={0} icon={<BookOpen className="h-5 w-5" />} description="Cargando..." />
        <MetricCard title="Mensajes por Conversación" value={0} icon={<MessageSquare className="h-5 w-5" />} description="Cargando..." />
    </div>
);

const ChartFallback = () => (
    <div className="flex items-center justify-center h-full text-muted-foreground">
        Cargando datos del gráfico...
    </div>
);

// --- Fin Componentes Fallback ---


export default function InstitutionInfo() {
    // 6. useLoaderData ahora devuelve las promesas
    const deferredData = useLoaderData<typeof loader>();

    return (
        <div className="space-y-8 p-4">
            {/* Overview General */}
            <div>
                <h2 className="text-2xl font-bold mb-4">Panorama General</h2>
                {/* 7. Envolvemos la sección en Suspense + Await */}
                <Suspense fallback={<OverviewFallback />}>
                    <Await resolve={deferredData.overview}>
                        {(overview: InstitutionMetrics) => (
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                <MetricCard
                                    title="Total Usuarios"
                                    value={overview.total_users ?? 0}
                                    icon={<Users className="h-5 w-5" />}
                                    description="Usuarios registrados en la plataforma"
                                />
                                <MetricCard
                                    title="Total Cursos"
                                    value={overview.total_courses ?? 0}
                                    icon={<BookOpen className="h-5 w-5" />}
                                    description="Cursos activos en la institución"
                                />
                                <MetricCard
                                    title="Total Roadmaps"
                                    value={overview.total_roadmaps ?? 0}
                                    icon={<FileText className="h-5 w-5" />}
                                    description="Roadmaps de aprendizaje creados"
                                />
                            </div>
                        )}
                    </Await>
                </Suspense>
            </div>

            {/* Sección de Estudiantes */}
            <div>
                <h2 className="text-2xl font-bold mb-4">Estudiantes</h2>
                <Suspense fallback={<StudentsFallback />}>
                    <Await resolve={deferredData.students}>
                        {(students: InstitutionMetrics['students']) => (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                                <MetricCard
                                    title="Cantidad de Estudiantes"
                                    value={students.total_students ?? 0}
                                    icon={<Users className="h-5 w-5" />}
                                    description="Estudiantes activos"
                                />
                                <MetricCard
                                    title="Progreso Promedio"
                                    value={`${(students.avg_learning_progress ?? 0).toFixed(1)}%`}
                                    icon={<TrendingUp className="h-5 w-5" />}
                                    description="Nivel de completitud promedio"
                                    trend="up"
                                />
                                <MetricCard
                                    title="Exámenes por Estudiante"
                                    value={(students.avg_exams_per_student ?? 0).toFixed(1)}
                                    icon={<FileText className="h-5 w-5" />}
                                    description="Promedio de exámenes generados"
                                />
                                <MetricCard
                                    title="Calificación Promedio"
                                    value={(students.avg_score ?? 0).toFixed(1)}
                                    icon={<Award className="h-5 w-5" />}
                                    description="Score promedio en exámenes"
                                    trend="up"
                                />
                            </div>
                        )}
                    </Await>
                </Suspense>
            </div>

            {/* Sección de Profesores */}
            <div>
                <h2 className="text-2xl font-bold mb-4">Profesores</h2>
                <Suspense fallback={<ProfessorsFallback />}>
                    <Await resolve={deferredData.professors}>
                         {(professors: InstitutionMetrics['professors']) => (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                                <MetricCard
                                    title="Cantidad de Profesores"
                                    value={professors.total_professors ?? 0}
                                    icon={<GraduationCap className="h-5 w-5" />}
                                    description="Profesores en la institución"
                                />
                                <MetricCard
                                    title="Cursos por Profesor"
                                    value={(professors.avg_courses_per_professor ?? 0).toFixed(1)}
                                    icon={<BookOpen className="h-5 w-5" />}
                                    description="Carga docente promedio"
                                />
                                <MetricCard
                                    title="Subjects Generados"
                                    value={professors.total_subjects_created ?? 0}
                                    icon={<FileText className="h-5 w-5" />}
                                    description="Total de temas creados"
                                />
                                <MetricCard
                                    title="Roadmaps por Profesor"
                                    value={(professors.avg_roadmaps_per_professor ?? 0).toFixed(1)}
                                    icon={<BarChart className="h-5 w-5" />}
                                    description="Promedio de roadmaps creados"
                                />
                            </div>
                         )}
                    </Await>
                </Suspense>
            </div>

            {/* Sección de Cursos */}
            <div>
                <h2 className="text-2xl font-bold mb-4">Cursos</h2>
                <Suspense fallback={<CoursesFallback />}>
                    <Await resolve={deferredData.courses}>
                        {(courses: InstitutionMetrics['courses']) => (
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                <MetricCard
                                    title="Profesores por Curso"
                                    value={(courses.avg_professors_per_course ?? 0).toFixed(1)}
                                    icon={<GraduationCap className="h-5 w-5" />}
                                    description="Promedio de docentes"
                                />
                                <MetricCard
                                    title="Estudiantes por Curso"
                                    value={(courses.avg_students_per_course ?? 0).toFixed(1)}
                                    icon={<Users className="h-5 w-5" />}
                                    description="Tamaño promedio de clase"
                                />
                                <MetricCard
                                    title="Roadmaps por Curso"
                                    value={(courses.avg_roadmaps_per_course ?? 0).toFixed(1)}
                                    icon={<FileText className="h-5 w-5" />}
                                    description="Contenido promedio por curso"
                                />
                            </div>
                        )}
                    </Await>
                </Suspense>
            </div>

            {/* Sección de Actividad */}
            <div>
                <h2 className="text-2xl font-bold mb-4">Actividad</h2>
                <Suspense fallback={<ActivityFallback />}>
                    <Await resolve={deferredData.activity}>
                        {(activity: InstitutionMetrics['activity']) => (
                             <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                                <MetricCard
                                    title="Conversaciones con IA"
                                    value={activity.total_conversations ?? 0}
                                    icon={<MessageSquare className="h-5 w-5" />}
                                    description="Uso del tutor inteligente"
                                />
                                <MetricCard
                                    title="Exámenes Realizados"
                                    value={activity.total_exams_taken ?? 0}
                                    icon={<FileText className="h-5 w-5" />}
                                    description="Total de evaluaciones"
                                />
                                <MetricCard
                                    title="Materiales Subidos"
                                    value={activity.total_study_materials ?? 0}
                                    icon={<BookOpen className="h-5 w-5" />}
                                    description="Recursos de aprendizaje"
                                />
                                <MetricCard
                                    title="Mensajes por Conversación"
                                    value={(activity.avg_messages_per_conversation ?? 0).toFixed(1)}
                                    icon={<MessageSquare className="h-5 w-5" />}
                                    description="Engagement con el tutor"
                                />
                            </div>
                        )}
                    </Await>
                </Suspense>
            </div>

            {/* Sección de Gráficos */}
            <div>
                <h2 className="text-2xl font-bold mb-4">Análisis y Tendencias</h2>
                
                {/* Gráficos en dos columnas */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
                    {/* Gráfico de actividad en el tiempo */}
                    <Card>
                    <CardHeader>
                        <CardTitle>Actividad Mensual</CardTitle>
                        <CardDescription>
                        Evolución de exámenes, conversaciones y materiales
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <ChartContainer config={activityChartConfig} className="h-[300px] w-full">
                            <Suspense fallback={<ChartFallback />}>
                                <Await resolve={deferredData.activity_trend}>
                                    {(activity_trend: InstitutionMetrics['charts']['activity_trend']) => (
                                        (activity_trend?.length ?? 0) > 0 ? (
                                            <AreaChart data={activity_trend}>
                                                <CartesianGrid strokeDasharray="3 3" />
                                                <XAxis dataKey="month" tickLine={false} axisLine={false} tickMargin={8} />
                                                <ChartTooltip content={<ChartTooltipContent />} />
                                                <Area type="monotone" dataKey="materials" stackId="1" stroke="hsl(200, 80%, 45%)" fill="hsl(200, 80%, 45%)" />
                                                <Area type="monotone" dataKey="conversations" stackId="1" stroke="hsl(200, 80%, 60%)" fill="hsl(200, 80%, 60%)" />
                                                <Area type="monotone" dataKey="exams" stackId="1" stroke="hsl(200, 80%, 75%)" fill="hsl(200, 80%, 75%)" />
                                            </AreaChart>
                                        ) : (
                                            <div className="flex items-center justify-center h-full text-muted-foreground">
                                                Sin datos de actividad
                                            </div>
                                        )
                                    )}
                                </Await>
                            </Suspense>
                        </ChartContainer>
                    </CardContent>
                    </Card>

                    {/* Gráfico de progreso de aprendizaje */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Evolución del Progreso</CardTitle>
                            <CardDescription>
                                Progreso promedio de aprendizaje de estudiantes
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <ChartContainer config={progressChartConfig} className="h-[300px] w-full">
                                <Suspense fallback={<ChartFallback />}>
                                    <Await resolve={deferredData.learning_progress_trend}>
                                        {(learning_progress_trend: InstitutionMetrics['charts']['learning_progress_trend']) => (
                                            (learning_progress_trend?.length ?? 0) > 0 ? (
                                                <LineChart data={learning_progress_trend}>
                                                    <CartesianGrid strokeDasharray="3 3" />
                                                    <XAxis dataKey="month" tickLine={false} axisLine={false} tickMargin={8} />
                                                    <YAxis tickLine={false} axisLine={false} tickMargin={8} />
                                                    <ChartTooltip content={<ChartTooltipContent />} />
                                                    <Line type="monotone" dataKey="progress" stroke="hsl(var(--chart-1))" strokeWidth={3} dot={{ fill: "hsl(var(--chart-1))", r: 4 }} activeDot={{ r: 6 }} />
                                                </LineChart>
                                            ) : (
                                                <div className="flex items-center justify-center h-full text-muted-foreground">
                                                    Sin datos de progreso
                                                </div>
                                            )
                                        )}
                                    </Await>
                                </Suspense>
                            </ChartContainer>
                        </CardContent>
                    </Card>
                </div>

                {/* Gráficos en dos columnas - segunda fila */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Top 5 Cursos */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Top 5 Cursos Más Activos</CardTitle>
                            <CardDescription>
                                Cursos con mayor cantidad de estudiantes y exámenes
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <ChartContainer config={coursesChartConfig} className="h-[300px] w-full">
                                <Suspense fallback={<ChartFallback />}>
                                    <Await resolve={deferredData.top_courses}>
                                        {(top_courses: InstitutionMetrics['charts']['top_courses']) => (
                                            (top_courses?.length ?? 0) > 0 ? (
                                                <RechartsBarChart data={top_courses} layout="vertical">
                                                    <CartesianGrid strokeDasharray="3 3" />
                                                    <XAxis type="number" />
                                                    <YAxis dataKey="course" type="category" width={100} tickLine={false} axisLine={false} />
                                                    <ChartTooltip content={<ChartTooltipContent />} />
                                                    <Bar dataKey="students" fill="hsl(var(--chart-1))" radius={[0, 4, 4, 0]} />
                                                </RechartsBarChart>
                                            ) : (
                                                <div className="flex items-center justify-center h-full text-muted-foreground">
                                                    Sin datos de cursos
                                                </div>
                                            )
                                        )}
                                    </Await>
                                </Suspense>
                            </ChartContainer>
                        </CardContent>
                    </Card>

                    {/* Distribución de Usuarios */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Distribución de Usuarios</CardTitle>
                            <CardDescription>
                                Proporción de estudiantes vs profesores
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            {/* Este gráfico depende de dos promesas, así que las resolvemos juntas */}
                            <Suspense fallback={<ChartFallback />}>
                                <Await resolve={Promise.all([deferredData.students, deferredData.professors])}>
                                    {([students, professors]: [InstitutionMetrics['students'], InstitutionMetrics['professors']]) => {
                                        const userDistributionData = [
                                            { name: "Estudiantes", value: students.total_students ?? 0, color: "hsl(var(--chart-1))" },
                                            { name: "Profesores", value: professors.total_professors ?? 0, color: "hsl(var(--chart-2))" },
                                        ];
                                        const totalUsersForPie = userDistributionData.reduce((acc, item) => acc + item.value, 0);

                                        return (
                                            <>
                                                <div className="flex items-center justify-center h-[300px]">
                                                    {totalUsersForPie > 0 ? (
                                                        <ResponsiveContainer width="100%" height="100%">
                                                            <PieChart>
                                                                <Pie
                                                                    data={userDistributionData}
                                                                    cx="50%"
                                                                    cy="50%"
                                                                    labelLine={false}
                                                                    label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                                                                    outerRadius={100}
                                                                    fill="#8884d8"
                                                                    dataKey="value"
                                                                >
                                                                    {userDistributionData.map((entry, index) => (
                                                                        <Cell key={`cell-${index}`} fill={entry.color} />
                                                                    ))}
                                                                </Pie>
                                                                <Tooltip />
                                                            </PieChart>
                                                        </ResponsiveContainer>
                                                    ) : (
                                                        <div className="flex items-center justify-center h-full text-muted-foreground">
                                                            Sin datos de usuarios
                                                        </div>
                                                    )}
                                                </div>
                                                <div className="mt-4 flex justify-center gap-4">
                                                    <div className="flex items-center gap-2">
                                                        <div className="w-3 h-3 rounded-full bg-[hsl(var(--chart-1))]" />
                                                        <span className="text-sm">Estudiantes: {students.total_students ?? 0}</span>
                                                    </div>
                                                    <div className="flex items-center gap-2">
                                                        <div className="w-3 h-3 rounded-full bg-[hsl(var(--chart-2))]" />
                                                        <span className="text-sm">Profesores: {professors.total_professors ?? 0}</span>
                                                    </div>
                                                </div>
                                            </>
                                        );
                                    }}
                                </Await>
                            </Suspense>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    )
}

// Componente reutilizable para las cards de métricas (se mantiene igual)
function MetricCard({
    title,
    value,
    icon,
    description,
    trend,
}: {
    title: string
    value: string | number
    icon: React.ReactNode
    description?: string
    trend?: "up" | "down"
}) {
    return (
        <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">{title}</CardTitle>
                <div className="text-muted-foreground">{icon}</div>
            </CardHeader>
            <CardContent>
                <div className="flex items-baseline gap-2">
                    <div className="text-2xl font-bold">{value}</div>
                    {trend && (
                        <TrendingUp
                            className={`h-4 w-4 ${trend === "up" ? "text-green-500" : "text-red-500 rotate-180"
                                }`}
                        />
                    )}
                </div>
                {description && (
                    <p className="text-xs text-muted-foreground mt-1">{description}</p>
                )}
            </CardContent>
        </Card>
    )
}
