import { Form, Link, useLocation } from "@remix-run/react";
import { Button } from "app/components/ui/button";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuGroup,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuTrigger,
} from "app/components/ui/dropdown-menu";

export default function Header({ userId }: { userId: string | null }) {
    const isOnHome = useLocation().pathname.startsWith("/home");

    return (
        <header className="border-b border-white bg-secondary drop-shadow-xl dark:drop-shadow-white">
            <div className="flex items-center justify-between px-4 py-3">
                {/* Logo */}
                <Link to="/" className="flex items-center gap-2">
                    <img
                        src="/logo-light.png"
                        alt="Dislu Logo"
                        className="h-8 w-8 object-contain dark:hidden"
                    />
                    <img
                        src="/logo-dark.png"
                        alt="Dislu Logo Dark"
                        className="h-8 w-8 object-contain hidden dark:block"
                    />
                    <h1 className="text-2xl font-bold text-white">Dislu</h1>
                </Link>

                {/* Botones derecha */}
                <div className="flex items-center gap-4">
                    {userId ? (
                        <>
                            {/* Botón menú */}
                            {isOnHome && (
                                <DropdownMenu>
                                    <DropdownMenuTrigger asChild>
                                        <Button variant="outline">Menu</Button>
                                    </DropdownMenuTrigger>

                                    <DropdownMenuContent className="z-50 w-56 bg-white text-black" align="start">
                                        <DropdownMenuLabel>Opciones</DropdownMenuLabel>
                                        <DropdownMenuGroup>
                                            <DropdownMenuItem>
                                                <Link to="/home">Home</Link>
                                            </DropdownMenuItem>
                                            <DropdownMenuItem>
                                                <Link to="/home/courses/search">Buscar Cursos</Link>
                                            </DropdownMenuItem>
                                            <DropdownMenuItem>
                                                <Link to="/home/courses/create">Crear curso</Link>
                                            </DropdownMenuItem>
                                            <DropdownMenuItem>
                                                <Link to="/home/chatbot">Chatbot</Link>
                                            </DropdownMenuItem>
                                            <DropdownMenuItem>
                                                <Link to="/home/profile">Perfil</Link>
                                            </DropdownMenuItem>
                                            <DropdownMenuItem>
                                                <Link to="/home/courses/1">Curso de test</Link>
                                            </DropdownMenuItem>
                                        </DropdownMenuGroup>
                                    </DropdownMenuContent>
                                </DropdownMenu>
                            )}

                            {/* Logout */}
                            <Form method="post" action="/logout">
                                <button
                                    type="submit"
                                    className="rounded bg-red-600 px-3 py-1 text-white hover:bg-red-700"
                                >
                                    Logout
                                </button>
                            </Form>
                        </>
                    ) : (
                        <Link to="/login_dummy/" className="text-lg text-white">
                            Login
                        </Link>
                    )}
                </div>
            </div>
        </header>
    );
}