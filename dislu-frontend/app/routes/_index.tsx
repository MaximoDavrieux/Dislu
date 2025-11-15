import type { MetaFunction } from "@remix-run/node";
import { ifLoggedIn } from "~/utils/commons.server";
import { Link, Outlet, redirect, useLoaderData } from "@remix-run/react"
import Header from "../components/Header";
import { getSession } from "~/utils/commons.server"; import {

    BrainIcon,
    GraduationCapIcon,
    BarChart3Icon,
    UsersIcon,
    SchoolIcon,
    SparklesIcon,
} from "lucide-react"
import { Button } from "~/components/ui/button"
import { LoaderFunctionArgs } from "@remix-run/node";
import { useEffect } from "react";
export const meta: MetaFunction = () => {
    return [
        { title: "Dislu" },
        { name: "description", content: "Dislu!" },
    ];
};


export async function loader({ request }: LoaderFunctionArgs) {
    const result = await ifLoggedIn(request, async () => redirect("/home"));
    return result?.response ?? null;
}
export default function Index() {

    useEffect(() => {
        localStorage.setItem("theme", "light");
        document.documentElement.classList.add("light");
        document.documentElement.classList.remove("dark");
    }, []);

    return (
        <main className="min-h-screen flex flex-col bg-background text-foreground">
            <section className="flex items-center justify-center min-h-screen px-8 md:px-20">
                <div className="h-72 flex flex-col md:flex-row items-center justify-center gap-12">
                    <div className="h-full flex-shrink-0 flex justify-center md:justify-start">
                        <img
                            src="/logo-light.png"
                            alt="Dislu Logo"
                            className="h-full w-auto dark:hidden"
                        />
                    </div>
                    <div className="text-center md:text-left">
                        <h1 className="text-5xl font-bold leading-tight">
                            La evolución del aprendizaje <br />
                            impulsada por <span className="text-primary">Inteligencia Artificial</span>
                        </h1>
                        <p className="text-lg text-muted-foreground mt-4 max-w-xl">
                            Dislu te conecta con herramientas inteligentes que evalúan, enseñan y guían tu
                            crecimiento académico.
                        </p>
                        <div className="flex flex-col sm:flex-row gap-4 mt-8 justify-center md:justify-start">
                            <Link to="/signup">
                                <Button size="lg" className="px-8 py-6 text-lg rounded">
                                    Crear cuenta
                                </Button>
                            </Link>
                            <Link to="/login">
                                <Button variant="outline" size="lg" className="px-8 py-6 text-lg rounded">
                                    Iniciar sesión
                                </Button>
                            </Link>
                        </div>
                    </div>
                </div>
            </section>
            <section className="px-6 md:px-12 py-20 bg-muted/40 border-t border-border text-center">
                <h2 className="text-4xl font-bold mb-14 text-center text-muted-foreground uppercase tracking-wide">
                    Características principales
                </h2>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-12 max-w-5xl mx-auto">
                    <div className="flex flex-col items-center gap-4">
                        <BrainIcon className="h-10 w-10 text-primary" />
                        <h3 className="font-semibold text-lg">Tutoría Inteligente</h3>
                        <p className="text-sm text-muted-foreground max-w-xs">
                            Asistencia personalizada impulsada por IA para resolver dudas, obtener
                            explicaciones y reforzar el aprendizaje.
                        </p>
                    </div>
                    <div className="flex flex-col items-center gap-4">
                        <GraduationCapIcon className="h-10 w-10 text-primary" />
                        <h3 className="font-semibold text-lg">Evaluaciones Adaptativas</h3>
                        <p className="text-sm text-muted-foreground max-w-xs">
                            Generación automática de preguntas y tests ajustados a tu progreso y
                            nivel de dificultad.
                        </p>
                    </div>
                    <div className="flex flex-col items-center gap-4">
                        <BarChart3Icon className="h-10 w-10 text-primary" />
                        <h3 className="font-semibold text-lg">Métricas Inteligentes</h3>
                        <p className="text-sm text-muted-foreground max-w-xs">
                            Paneles con estadísticas y reportes para docentes e instituciones,
                            facilitando decisiones pedagógicas basadas en datos.
                        </p>
                    </div>
                </div>
            </section>

            <section className="px-6 md:px-12 py-20 text-center border-t border-border">
                <h2 className="text-4xl font-bold mb-14 text-center text-muted-foreground uppercase tracking-wide">
                    Beneficios de usar Dislu
                </h2>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-12 mt-8 max-w-6xl mx-auto">
                    <div className="flex flex-col items-center gap-3">
                        <UsersIcon className="h-10 w-10 text-primary" />
                        <h3 className="font-semibold text-lg">Para estudiantes</h3>
                        <p className="text-muted-foreground">
                            Reforzá tus conocimientos, autoevaluá tu progreso y recibí orientación
                            personalizada para mejorar tu desempeño académico.
                        </p>
                    </div>

                    <div className="flex flex-col items-center gap-3">
                        <SchoolIcon className="h-10 w-10 text-primary" />
                        <h3 className="font-semibold text-lg">Para docentes</h3>
                        <p className="text-muted-foreground">
                            Medí el avance de tus estudiantes, detectá los temas críticos y
                            optimizá tu enseñanza con el apoyo de herramientas automáticas.
                        </p>
                    </div>

                    <div className="flex flex-col items-center gap-3">
                        <SparklesIcon className="h-10 w-10 text-primary" />
                        <h3 className="font-semibold text-lg">Para instituciones</h3>
                        <p className="text-muted-foreground">
                            Potenciá la innovación educativa con una plataforma moderna, segura y
                            alineada a los lineamientos pedagógicos de tu organización.
                        </p>
                    </div>
                </div>
            </section>

            <section className="px-6 md:px-12 py-20 bg-primary text-primary-foreground text-center border-t border-border">
                <h2 className="text-4xl font-bold mb-14 text-center uppercase tracking-wide">
                    Llevá la educación al siguiente nivel con Dislu
                </h2>
                <p className="max-w-2xl mx-auto mb-8 text-primary-foreground/90">
                    Unite a nuestra plataforma y descubrí cómo la inteligencia artificial puede
                    transformar la forma de enseñar, aprender y evaluar.
                </p>
            </section>

            <footer className="py-6 border-t border-border text-center text-sm text-muted-foreground mt-auto">
                © {new Date().getFullYear()} Dislu. Plataforma educativa de evaluación y tutoría
                asistida por IA.
            </footer>
        </main>
    );
}
