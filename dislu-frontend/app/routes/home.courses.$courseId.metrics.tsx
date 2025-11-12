import { Card, CardHeader, CardContent, CardTitle, CardDescription } from "~/components/ui/card"
import { Users, BookOpen, TrendingUp, Star, ChevronDown } from "lucide-react"
import { Bar, BarChart as RechartsBarChart, LineChart, Line, CartesianGrid, XAxis, YAxis } from "recharts"
import { ChartContainer, ChartTooltip, ChartTooltipContent, ChartConfig } from "~/components/ui/chart"
import { LoaderFunctionArgs } from "@remix-run/node"
import { useLoaderData } from "@remix-run/react"
import {Handle} from "~/routes/home.courses.$courseId";
import {CourseMetrics, getCourseMetrics, RoadmapMetrics} from "~/utils/courseMetrics.server"
import {useState} from "react";

export const handle: Handle = {
    breadcrumb: 'Métricas',
};

// =======================
// === CONFIGURACIÓN DE GRÁFICOS ===
// =======================

const progressChartConfig = {
    progress_percentage: {
        label: "Progreso (%)",
        color: "hsl(var(--chart-1))",
    },
} satisfies ChartConfig

const scoreChartConfig = {
    student_count: {
        label: "Estudiantes",
        color: "hsl(var(--chart-2))",
    },
} satisfies ChartConfig

// =======================
// === LOADER DE DATOS ===
// =======================

export async function loader({ request, params }: LoaderFunctionArgs) {
    const courseId = params.courseId;
    if (!courseId) throw new Error("Course ID not found in params");

    const metrics = await getCourseMetrics(request, courseId);

    return { metrics };
}

// =======================
// === COMPONENTE PRINCIPAL ===
// =======================

export default function CourseMetricsView() {
    const { metrics } = useLoaderData<{ metrics: CourseMetrics }>()

    const safeFormat = (value: number | null | undefined, decimals: number = 1): string => {
        if (value === null || value === undefined) return '0.0';
        const numValue = Number(value);
        if (isNaN(numValue)) return '0.0';
        return numValue.toFixed(decimals);
    };

    const progressTrendFormatted = metrics.progress_trend.map(item => {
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

    // Calcular progreso promedio desde todos los subjects para ser más precisos
    const allSubjects = metrics.roadmaps_data.flatMap(roadmap => roadmap.subjects);
    const courseAvgProgress = allSubjects.length > 0
        ? allSubjects.reduce((sum, subject) => sum + subject.avg_completion_percentage, 0) / allSubjects.length
        : 0;

    // ⭐ COMPONENTE RoadmapDetail CON LA AGRUPACIÓN DE MÉTRICAS GENERALES
    const RoadmapDetail = ({ roadmap }: { roadmap: RoadmapMetrics }) => {
        const [isExpanded, setIsExpanded] = useState(false); // Estado de colapso

        return (
            <Card className="shadow-lg mb-6">

                {/* HEADER CLICKABLE para expandir/colapsar */}
                <CardHeader
                    className="bg-muted/30 rounded-t-lg border-b p-4 cursor-pointer hover:bg-muted/50 transition-colors"
                    onClick={() => setIsExpanded(!isExpanded)}
                >
                    <div className="flex justify-between items-center">
                        {/* Título (SOLO NOMBRE DEL ROADMAP) */}
                        <CardTitle className="text-lg font-semibold">
                            <span>{roadmap.roadmap_name}</span>
                        </CardTitle>

                        {/* ✅ NUEVA PROPUESTA: Agrupación de métricas y flecha en un mismo contenedor derecho */}
                        <div className="flex items-center gap-6">

                            {/* Grupo de Métricas */}
                            <div className="flex items-baseline gap-4 text-sm text-muted-foreground">
                                {/* Completitud Promedio */}
                                <div className="flex items-baseline gap-1">
                                    <span className="font-semibold text-base text-primary">
                                        {safeFormat(roadmap.avg_completion_percentage)}%
                                    </span>
                                    <span className="text-xs">Completitud</span>
                                </div>

                                {/* Exámenes Generados */}
                                <div className="flex items-baseline gap-1">
                                    <span className="font-semibold text-base text-foreground">
                                        {roadmap.total_exams_generated}
                                    </span>
                                    <span className="text-xs">Exámenes</span>
                                </div>

                                {/* Estudiantes Activos */}
                                <div className="flex items-baseline gap-1">
                                    <Users className="h-4 w-4 inline mr-1 text-blue-500" />
                                    <span className="font-semibold text-base text-foreground">
                                        {roadmap.active_students}
                                    </span>
                                    <span className="text-xs">Estudiantes activos</span>
                                </div>

                                {/* Nota Promedio */}
                                <div className="flex items-baseline gap-1">
                                    <Star className="h-4 w-4 inline mr-1 text-yellow-500" />
                                    <span className="font-semibold text-base text-green-600 dark:text-green-400">
                                        {safeFormat(roadmap.avg_score)}
                                    </span>
                                    <span className="text-xs">Nota Prom.</span>
                                </div>
                            </div>

                            {/* Ícono de Expansión con Animación */}
                            <ChevronDown
                                className={`h-5 w-5 text-muted-foreground transition-transform duration-300 ${isExpanded ? 'rotate-180' : 'rotate-0'}`}
                            />
                        </div>
                        {/* FIN NUEVA PROPUESTA */}
                    </div>
                </CardHeader>

                {/* ANIMACIÓN: Contenedor con transición max-height y opacity (SIN CAMBIOS) */}
                <div
                    className={`
                        overflow-hidden transition-all duration-500 ease-in-out
                        ${isExpanded ? 'max-h-[1000px] opacity-100' : 'max-h-0 opacity-0'}
                    `}
                >
                    <CardContent className="p-0">
                        <div className="divide-y">
                            {/* Encabezado de la tabla de Subjects */}
                            <div className="grid grid-cols-5 gap-4 p-4 text-sm font-bold text-muted-foreground bg-accent/10">
                                <div className="col-span-1">Tema (Subject)</div>
                                <div className="col-span-1 text-center">Progreso (%)</div>
                                <div className="col-span-1 text-center">Exámenes</div>
                                <div className="col-span-1 text-center">Estudiantes Activos</div>
                                <div className="col-span-1 text-center">Nota Promedio</div>
                            </div>

                            {/* Detalle de Subjects */}
                            {roadmap.subjects.map((subject) => (
                                <div key={subject.subject_id} className="grid grid-cols-5 gap-4 p-4 hover:bg-muted/10 transition-colors">
                                    <div className="col-span-1 font-medium text-sm text-foreground">{subject.subject_name}</div>
                                    <div className="col-span-1 text-center">
                                        <span className="block text-sm font-semibold text-primary">{safeFormat(subject.avg_completion_percentage)}%</span>
                                    </div>
                                    <div className="col-span-1 text-center">
                                        <span className="block text-sm font-semibold">{subject.total_exams_generated}</span>
                                    </div>
                                    <div className="col-span-1 text-center">
                                        <span className="block text-sm font-semibold text-blue-600 dark:text-blue-400">
                                            <Users className="w-4 h-4 inline mr-1 align-sub" /> {subject.active_students}
                                        </span>
                                    </div>
                                    <div className="col-span-1 text-center">
                                        <span className="block text-sm font-semibold text-green-600 dark:text-green-400">
                                            <Star className="w-4 h-4 inline mr-1 align-sub" /> {safeFormat(subject.avg_score)}
                                        </span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </div>
            </Card>
        );
    };

    return (
        <div className="space-y-8 p-4">

            <h1 className="text-3xl font-extrabold text-foreground mb-6">
                Métricas del Curso: {metrics.course_overview.course_name}
            </h1>
            <p className="text-muted-foreground -mt-4 mb-8">Análisis de rendimiento, actividad y progreso.</p>

            {/* 1. Overview del Curso */}
            <div>
                <h2 className="text-xl font-bold mb-4">Resumen del Curso</h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <MetricCard
                        title="Total Alumnos"
                        value={metrics.course_overview.total_students}
                        icon={<Users className="h-5 w-5" />}
                        description="Estudiantes matriculados"
                    />
                    <MetricCard
                        title="Progreso Promedio"
                        value={`${safeFormat(courseAvgProgress)}%`}
                        icon={<TrendingUp className="h-5 w-5" />}
                        description="Completitud del contenido"
                    />
                    <MetricCard
                        title="Temas Generados"
                        value={metrics.course_overview.total_subjects_created}
                        icon={<BookOpen className="h-5 w-5" />}
                        description="Contenido didáctico total"
                    />
                </div>
            </div>

            {/* 2. Gráficos de Rendimiento y Progreso */}
            <div>
                <h2 className="text-xl font-bold mb-4 mt-8">Análisis de Rendimiento</h2>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
                    {/* Gráfico de Progreso de Aprendizaje */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Evolución del Progreso Promedio</CardTitle>
                            <CardDescription>
                                Tendencia de completitud del curso en el tiempo.
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <ChartContainer config={progressChartConfig} className="h-[300px] w-full">
                                <LineChart data={progressTrendFormatted}>
                                    <CartesianGrid strokeDasharray="3 3" />
                                    <XAxis
                                        dataKey="month"
                                        tickLine={false}
                                        axisLine={false}
                                        tickMargin={8}
                                    />
                                    <YAxis
                                        domain={[0, 100]}
                                        tickFormatter={(value) => `${value}%`}
                                        tickLine={false}
                                        axisLine={false}
                                        tickMargin={8}
                                    />
                                    <ChartTooltip content={<ChartTooltipContent />} />
                                    <Line
                                        type="monotone"
                                        dataKey="progress_percentage"
                                        stroke="hsl(var(--chart-1))"
                                        strokeWidth={3}
                                        dot={{ fill: "hsl(var(--chart-1))", r: 4 }}
                                        activeDot={{ r: 6 }}
                                    />
                                </LineChart>
                            </ChartContainer>
                        </CardContent>
                    </Card>

                    {/* Gráfico de Distribución de Notas */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Distribución de Notas (Exámenes)</CardTitle>
                            <CardDescription>
                                Cantidad de alumnos por rango de nota obtenida.
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <ChartContainer config={scoreChartConfig} className="h-[300px] w-full">
                                <RechartsBarChart data={metrics.score_distribution}>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                                    <XAxis
                                        dataKey="range"
                                        tickLine={false}
                                        axisLine={false}
                                        tickMargin={8}
                                        className="text-xs"
                                    />
                                    <YAxis />
                                    <ChartTooltip content={<ChartTooltipContent />} />
                                    <Bar
                                        dataKey="student_count"
                                        fill="hsl(var(--chart-2))"
                                        radius={[4, 4, 0, 0]}
                                        name="Estudiantes"
                                    />
                                </RechartsBarChart>
                            </ChartContainer>
                        </CardContent>
                    </Card>
                </div>
            </div>

            {/* 3. Roadmaps y Subjects Detallados */}
            <div>
                <h2 className="text-xl font-bold mb-4 mt-8">Métricas por Roadmap y Tema (Subject)</h2>
                {metrics.roadmaps_data.length === 0 ? (
                    <div className="text-muted-foreground p-4 bg-muted rounded-lg border">
                        No hay roadmaps generados para este curso aún.
                    </div>
                ) : (
                    <div className="space-y-6">
                        {metrics.roadmaps_data.map(roadmap => (
                            <RoadmapDetail key={roadmap.roadmap_id} roadmap={roadmap} />
                        ))}
                    </div>
                )}
            </div>

        </div>
    )
}

// Componente MetricCard (sin cambios)
function MetricCard({
                        title,
                        value,
                        icon,
                        description,
                        trend,
                    }: {
    title?: string
    value?: string | number
    icon?: React.ReactNode
    description?: string
    trend?: "up" | "down"
}) {
    if (!title) return null;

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
