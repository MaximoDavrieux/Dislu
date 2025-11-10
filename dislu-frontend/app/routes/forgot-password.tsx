import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { Link } from '@remix-run/react';

import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from 'app/components/ui/form';
import { Button } from 'app/components/ui/button';
import {
    CardDescription,
    CardTitle,
} from 'app/components/ui/card';
import { Input } from 'app/components/ui/input';

// Asumo que esta ruta al esquema es correcta
import { emailSchema } from 'app/lib/validation-schemas';

// Schema for email validation
const formSchema = z.object({
    email: emailSchema,
});

const LOGO_SRC = "/logo-light.png";

export default function ForgetPassword() {
    const form = useForm<z.infer<typeof formSchema>>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            email: '',
        },
    });

    async function onSubmit(values: z.infer<typeof formSchema>) {
        try {
            // Lógica simulada para enviar el email
            console.log("Solicitud de reset enviada para:", values.email);
            toast.success('Enviamos el link de recuperación. Por favor, revisa tu casilla de mail.');
        } catch (error) {
            console.error('Error enviando mail de recuperación', error);
            toast.error('No se pudo enviar el link. Intenta de nuevo.');
        }
    }

    return (
        // Estructura de layout idéntica a Login/Signup
        <div className="flex min-h-svh w-full items-center justify-center p-4 sm:p-8 bg-gray-50 dark:bg-gray-950">
            {/* Altura fijada a md:h-[550px] para consistencia */}
            <div className="flex w-full max-w-4xl h-full md:h-[550px] shadow-2xl rounded-none md:rounded-xl overflow-hidden">

                {/* Panel Izquierdo: Branding/Brillo */}
                <div className="hidden md:flex flex-col justify-between p-8 w-1/2 bg-blue-600 dark:bg-blue-950 text-white">
                    <div className="mt-8 flex items-center space-x-4">
                        <img src={LOGO_SRC} alt="Dislu Logo" className="h-20 w-auto filter brightness-0 invert" />
                        <span className="text-6xl font-bold tracking-widest">DISLU</span>
                    </div>

                    {/* Contenido principal */}
                    <div className="mt-auto mb-auto max-w-xs">
                        <h2 className="text-4xl font-extrabold leading-tight">
                            Recupera el <span className="text-yellow-300">acceso</span> a tu plataforma de IA.
                        </h2>
                        <p className="mt-3 text-blue-200 dark:text-gray-300 text-base">
                            La seguridad de tus datos académicos es nuestra prioridad. Te ayudaremos a restablecer tu contraseña rápidamente.
                        </p>
                    </div>

                    <footer className="text-xs text-blue-200 dark:text-gray-400">
                        &copy; 2025 Dislu. Plataforma educativa y de tutoría.
                    </footer>
                </div>

                {/* Panel Derecho: Formulario de Recuperación */}
                {/* [AJUSTE CLAVE]: Volvemos a 'items-center p-8' para centrar la tarjeta */}
                <div className="w-full md:w-1/2 flex items-center justify-center p-8 bg-white dark:bg-gray-850">
                    <div className="w-full max-w-sm">

                        <CardTitle className="text-center md:text-left text-2xl font-bold text-gray-800 dark:text-gray-100 mb-4">
                            Recuperar Contraseña
                        </CardTitle>
                        <CardDescription className="text-center md:text-left text-muted-foreground mb-8">
                            Ingresa tu correo electrónico asociado a tu cuenta Dislu.
                        </CardDescription>

                        <Form {...form}>
                            {/* [AJUSTE CLAVE]: Aumentamos el espacio vertical del formulario a 'space-y-8' */}
                            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
                                {/* Email Field */}
                                <FormField
                                    control={form.control}
                                    name="email"
                                    render={({ field }) => (
                                        <FormItem className="grid gap-2">
                                            <FormLabel htmlFor="email" className='font-medium text-sm'>Email</FormLabel>
                                            <FormControl>
                                                <Input
                                                    id="email"
                                                    placeholder="ejemplo@correo.com"
                                                    type="email"
                                                    autoComplete="email"
                                                    className="h-10 rounded-lg dark:bg-gray-700 dark:border-gray-600"
                                                    {...field}
                                                />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />

                                <Button type="submit" className="w-full h-10 rounded text-white font-semibold bg-blue-600 hover:bg-blue-700 transition-colors shadow-md">
                                    Enviar enlace de restablecimiento
                                </Button>

                                {/* Enlace para volver: Le damos un margen superior mayor (mt-6) */}
                                <div className="mt-6 text-center text-sm">
                                    <Link
                                        to="/login_dummy"
                                        className="font-bold text-blue-600 hover:text-blue-700 dark:text-blue-400">
                                        ← Volver al inicio de Sesion
                                    </Link>
                                </div>
                            </form>
                        </Form>
                    </div>
                </div>

            </div>
        </div>
    );
}