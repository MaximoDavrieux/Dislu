import { z } from 'zod';

// Validación de email
export const emailSchema = z
    .string()
    .min(1, { message: "El email es obligatorio." })
    .email({ message: "Debe ser un email válido." })

// Ejemplo de esquema para password
export const passwordSchema = z
    .string()
    .min(6, { message: "La contraseña debe tener al menos 6 caracteres." })
    .max(100, { message: "La contraseña no puede superar los 100 caracteres." })

// Ejemplo de esquema para confirmar password
export const confirmPasswordSchema = z
    .string()
    .min(6, { message: "La confirmación debe tener al menos 6 caracteres." })

// Ejemplo de esquema para login
export const loginSchema = z.object({
    email: emailSchema,
    password: passwordSchema,
})

// Ejemplo de esquema para registro
export const registerSchema = z
    .object({
        email: emailSchema,
        password: passwordSchema,
        confirmPassword: confirmPasswordSchema,
    })
    .refine((data) => data.password === data.confirmPassword, {
        message: "Las contraseñas no coinciden.",
        path: ["confirmPassword"], // muestra el error en el campo de confirmación
    })