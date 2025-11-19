import { Card, CardHeader, CardContent, CardTitle, CardDescription } from "~/components/ui/card"
import { Users, GraduationCap, BookOpen, TrendingUp, MessageSquare, FileText } from "lucide-react"
import { Bar, BarChart as RechartsBarChart, Line, LineChart, Area, AreaChart, CartesianGrid, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts"
import { ChartContainer, ChartTooltip, ChartTooltipContent, ChartConfig } from "~/components/ui/chart"
import {json, LoaderFunctionArgs} from "@remix-run/node"
import { useLoaderData } from "@remix-run/react"
import {fetchInstitutionMetrics} from "~/utils/institution.server"

type InstitutionMetrics = {
    // Overview general
    total_users: number
    total_courses: number
    total_roadmaps: number

    // Métricas de estudiantes
    students: {
        total_students: number
        avg_learning_progress: number
        avg_exams_per_student: number
        avg_score?: number
    }

    // Métricas de profesores
    professors: {
        total_professors: number
        avg_courses_per_professor: number
        total_subjects_created: number
        avg_roadmaps_per_professor?: number
    }

    // Métricas de cursos
    courses: {
        total_courses?: number
        avg_professors_per_course: number
        avg_students_per_course: number
        avg_roadmaps_per_course: number
    }

    // Métricas de actividad
    activity: {
        total_conversations: number
        total_exams_taken: number
        total_study_materials?: number
        avg_messages_per_conversation: number
    }

    // Datos para gráficos
    topCoursesData?: Array<{
        course: string
        students: number
        exams: number
        activity?: number
    }>

    activityTrendData?: Array<{
        month: string
        exams: number
        conversations: number
        subjects: number
    }>

    learningProgressTrendData?: Array<{
        month: string
        progress: number
    }>
}

// Datos fallback para gráficos cuando no hay datos del backend
const activityTrendData = [
    { month: "Ene", exams: 320, conversations: 85, subjects: 28 },
    { month: "Feb", exams: 412, conversations: 102, subjects: 35 },
    { month: "Mar", exams: 498, conversations: 128, subjects: 42 },
    { month: "Abr", exams: 585, conversations: 145, subjects: 51 },
    { month: "May", exams: 672, conversations: 168, subjects: 58 },
    { month: "Jun", exams: 734, conversations: 189, subjects: 67 },
]

const learningProgressData = [
    { month: "Ene", progress: 45.2 },
    { month: "Feb", progress: 52.8 },
    { month: "Mar", progress: 58.3 },
    { month: "Abr", progress: 61.7 },
    { month: "May", progress: 65.4 },
    { month: "Jun", progress: 67.5 },
]

/*const topCoursesData = [
    { course: "Programación I", students: 45, exams: 234 },
    { course: "Matemática", students: 38, exams: 198 },
    { course: "Física", students: 32, exams: 176 },
    { course: "Química", students: 28, exams: 145 },
    { course: "Inglés", students: 25, exams: 132 },
]*/



const activityChartConfig = {
    exams: {
        label: "Exámenes",
        color: "hsl(var(--chart-1))",
    },
    conversations: {
        label: "Conversaciones",
        color: "hsl(var(--chart-2))",
    },
    subjects: {
        label: "Subjects",
        color: "hsl(var(--chart-3))",
    },
} satisfies ChartConfig

const progressChartConfig = {
    progress: {
        label: "Progreso (%)",
        color: "hsl(var(--chart-1))",
    },
} satisfies ChartConfig

const coursesChartConfig = {
    activity: {
        label: "Exámenes por Estudiante",
        color: "hsl(var(--chart-1))",
    },
} satisfies ChartConfig

export async function loader({ request }: LoaderFunctionArgs) {
    const metrics = await fetchInstitutionMetrics(request);
    return json({ metrics });
}

export default function InstitutionInfo() {
    const { metrics } = useLoaderData<{ metrics: InstitutionMetrics }>()
    //const metrics = mockMetrics // TODO: reemplazar con datos del loader

    // Helper para formatear números de forma segura
    const safeFormat = (value: number | null | undefined, decimals: number = 1): string => {
        if (value === null || value === undefined) return '0.0';
        
        // Convertir a número explícitamente (puede ser un Decimal de Postgres)
        const numValue = Number(value);
        
        if (isNaN(numValue)) return '0.0';
        
        return numValue.toFixed(decimals);
    };

    const userDistributionData = [
        { name: "Estudiantes", value: metrics.students.total_students, color: "hsl(var(--chart-1))" },
        { name: "Profesores", value: metrics.professors.total_professors, color: "hsl(var(--chart-2))" },
    ]

    // Calcular actividad (exámenes por estudiante) para cada curso
    const coursesRaw =
        Array.isArray(metrics.topCoursesData) ? metrics.topCoursesData : [];

    console.log("metrics:", metrics);
    console.log("coursesRaw: ",coursesRaw);

    const topCoursesWithActivity = coursesRaw.map(course => ({
        ...course,
        activity:
            course.students > 0
                ? Number((course.exams / course.students).toFixed(1))
                : 0,
    }));

    // Formatear datos de tendencia de actividad
    console.log("activityTrendData RAW:", metrics.activityTrendData);
    const activityTrendFormatted = (metrics.activityTrendData || activityTrendData).map(item => {
        // Si viene del backend, el formato es YYYY-MM, necesitamos convertirlo a nombre de mes
        if (item.month && item.month.includes('-')) {
            const [, monthNum] = item.month.split('-');
            const monthNames = ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"];
            const formatted = {
                ...item,
                month: monthNames[parseInt(monthNum) - 1]
            };
            console.log("Formatted item:", formatted);
            return formatted;
        }
        return item;
    })
    console.log("activityTrendFormatted FINAL:", activityTrendFormatted);

    // Formatear datos de tendencia de progreso de aprendizaje
    const learningProgressFormatted = (metrics.learningProgressTrendData || learningProgressData).map(item => {
        // Si viene del backend, el formato es YYYY-MM, necesitamos convertirlo a nombre de mes
        if (item.month && item.month.includes('-')) {
            const [, monthNum] = item.month.split('-');
            const monthNames = ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"];
            return {
                ...item,
                month: monthNames[parseInt(monthNum) - 1]
            };
        }
        return item;
    })

    return (
        <div className="space-y-8 p-4">
            {/* Overview General */}
            <div>
                <h2 className="text-[hsl(var(--foreground))] text-2xl font-bold mb-4">Panorama General</h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <MetricCard
                        title="Total Usuarios"
                        value={metrics.total_users}
                        icon={<Users className="h-5 w-5" />}
                        description="Usuarios registrados en la plataforma"
                    />
                    <MetricCard
                        title="Total Cursos"
                        value={metrics.total_courses}
                        icon={<BookOpen className="h-5 w-5" />}
                        description="Cursos activos en la institución"
                    />
                    <MetricCard
                        title="Total Roadmaps"
                        value={metrics.total_roadmaps}
                        icon={<FileText className="h-5 w-5" />}
                        description="Roadmaps de aprendizaje creados"
                    />
                </div>
            </div>

            {/* Sección de Estudiantes */}
            <div>
                <h2 className="text-[hsl(var(--foreground))] text-2xl font-bold mb-4">Estudiantes</h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <MetricCard
                        title="Cantidad de Estudiantes"
                        value={metrics.students.total_students}
                        icon={<Users className="h-5 w-5" />}
                        description="Estudiantes activos"
                    />
                    <MetricCard
                        title="Progreso Promedio"
                        value={`${safeFormat(metrics.students.avg_learning_progress)}%`}
                        icon={<TrendingUp className="h-5 w-5" />}
                        description="Nivel de completitud promedio"
                    />
                    <MetricCard
                        title="Exámenes por Estudiante"
                        value={safeFormat(metrics.students.avg_exams_per_student)}
                        icon={<FileText className="h-5 w-5" />}
                        description="Promedio de exámenes generados"
                    />
                </div>
            </div>

            {/* Sección de Profesores */}
            <div>
                <h2 className="text-[hsl(var(--foreground))] text-2xl font-bold mb-4">Profesores</h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <MetricCard
                        title="Cantidad de Profesores"
                        value={metrics.professors.total_professors}
                        icon={<GraduationCap className="h-5 w-5" />}
                        description="Profesores en la institución"
                    />
                    <MetricCard
                        title="Cursos por Profesor"
                        value={safeFormat(metrics.professors.avg_courses_per_professor)}
                        icon={<BookOpen className="h-5 w-5" />}
                        description="Carga docente promedio"
                    />
                    <MetricCard
                        title="Subjects Generados"
                        value={metrics.professors.total_subjects_created}
                        icon={<FileText className="h-5 w-5" />}
                        description="Total de temas creados"
                    />
                </div>
            </div>

            {/* Sección de Cursos */}
            <div>
                <h2 className="text-[hsl(var(--foreground))] text-2xl font-bold mb-4">Cursos</h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <MetricCard
                        title="Estudiantes por Curso"
                        value={safeFormat(metrics.courses.avg_students_per_course)}
                        icon={<Users className="h-5 w-5" />}
                        description="Tamaño promedio de clase"
                    />
                    <MetricCard
                        title="Profesores por Curso"
                        value={safeFormat(metrics.courses.avg_professors_per_course)}
                        icon={<GraduationCap className="h-5 w-5" />}
                        description="Promedio de docentes"
                    />
                    <MetricCard
                        title="Roadmaps por Curso"
                        value={safeFormat(metrics.courses.avg_roadmaps_per_course)}
                        icon={<FileText className="h-5 w-5" />}
                        description="Contenido promedio por curso"
                    />
                </div>
            </div>

            {/* Sección de Actividad */}
            <div>
                <h2 className="text-[hsl(var(--foreground))] text-2xl font-bold mb-4">Actividad</h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <MetricCard
                        title="Conversaciones con IA"
                        value={metrics.activity.total_conversations}
                        icon={<MessageSquare className="h-5 w-5" />}
                        description="Uso del tutor inteligente"
                    />
                    <MetricCard
                        title="Exámenes Realizados"
                        value={metrics.activity.total_exams_taken}
                        icon={<FileText className="h-5 w-5" />}
                        description="Total de evaluaciones"
                    />
                    <MetricCard
                        title="Mensajes por Conversación"
                        value={safeFormat(metrics.activity.avg_messages_per_conversation)}
                        icon={<MessageSquare className="h-5 w-5" />}
                        description="Engagement con el tutor"
                    />
                </div>
            </div>

            {/* Sección de Gráficos */}
            <div>
                <h2 className="text-[hsl(var(--foreground))] text-2xl font-bold mb-4">Análisis y Tendencias</h2>
                
                {/* Gráficos en dos columnas */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
                    {/* Gráfico de actividad en el tiempo */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Actividad Mensual</CardTitle>
                            <CardDescription>
                                Evolución de exámenes, conversaciones y subjects
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <ChartContainer config={activityChartConfig} className="h-[300px] w-full">
                                <AreaChart data={activityTrendFormatted}>
                                    <CartesianGrid strokeDasharray="3 3" />
                                    <XAxis 
                                        dataKey="month" 
                                        tickLine={false}
                                        axisLine={false}
                                        tickMargin={8}
                                    />
                                    <ChartTooltip content={<ChartTooltipContent />} />
                                    <Area
                                        type="monotone"
                                        dataKey="exams"
                                        stackId="1"
                                        stroke="hsl(var(--chart-1))"
                                        fill="hsl(var(--chart-1))"
                                        fillOpacity={0.6}
                                    />
                                    <Area
                                        type="monotone"
                                        dataKey="conversations"
                                        stackId="1"
                                        stroke="hsl(var(--chart-2))"
                                        fill="hsl(var(--chart-2))"
                                        fillOpacity={0.6}
                                    />
                                    <Area
                                        type="monotone"
                                        dataKey="subjects"
                                        stackId="1"
                                        stroke="hsl(var(--chart-3))"
                                        fill="hsl(var(--chart-3))"
                                        fillOpacity={0.6}
                                    />
                                </AreaChart>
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
                                <LineChart data={learningProgressFormatted}>
                                    <CartesianGrid strokeDasharray="3 3" />
                                    <XAxis 
                                        dataKey="month" 
                                        tickLine={false}
                                        axisLine={false}
                                        tickMargin={8}
                                    />
                                    <YAxis 
                                        tickLine={false}
                                        axisLine={false}
                                        tickMargin={8}
                                    />
                                    <ChartTooltip content={<ChartTooltipContent />} />
                                    <Line
                                        type="monotone"
                                        dataKey="progress"
                                        stroke="hsl(var(--chart-1))"
                                        strokeWidth={3}
                                        dot={{ fill: "hsl(var(--chart-1))", r: 4 }}
                                        activeDot={{ r: 6 }}
                                    />
                                </LineChart>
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
                                Promedio de exámenes por alumnos
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <ChartContainer config={coursesChartConfig} className="h-[300px] w-full">
                                <RechartsBarChart data={topCoursesWithActivity} layout="vertical">
                                    <CartesianGrid strokeDasharray="3 3" />
                                    <XAxis type="number" />
                                    <YAxis 
                                        dataKey="course" 
                                        type="category" 
                                        width={100}
                                        tickLine={false}
                                        axisLine={false}
                                    />
                                    <ChartTooltip content={<ChartTooltipContent />} />
                                    <Bar 
                                        dataKey="activity" 
                                        fill="hsl(var(--chart-1))" 
                                        radius={[0, 4, 4, 0]}
                                    />
                                </RechartsBarChart>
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
                            <div className="flex items-center justify-center h-[300px]">
                                <ResponsiveContainer width="100%" height="100%">
                                    <PieChart>
                                        <Pie
                                            data={userDistributionData}
                                            cx="50%"
                                            cy="50%"
                                            labelLine={false}
                                            label={({ name, percent }) => 
                                                `${name}: ${(percent * 100).toFixed(0)}%`
                                            }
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
                            </div>
                            <div className="mt-4 flex justify-center gap-4">
                                <div className="flex items-center gap-2">
                                    <div className="w-3 h-3 rounded-full bg-[hsl(var(--chart-1))]" />
                                    <span className="text-sm">Estudiantes: {metrics.students.total_students}</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <div className="w-3 h-3 rounded-full bg-[hsl(var(--chart-2))]" />
                                    <span className="text-sm">Profesores: {metrics.professors.total_professors}</span>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    )
}

// Componente reutilizable para las cards de métricas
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
