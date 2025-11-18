import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function fixUtf8Encoding(text: string): string {
  try {
    if (!text || typeof text !== "string") return text;

    if (!/[ÃÂ]/.test(text)) {
      return text; // No parece tener problemas de codificación
    }

    const bytes = new Uint8Array([...text].map((char) => char.charCodeAt(0)));
    const decoder = new TextDecoder("utf-8");
    return decoder.decode(bytes);
  } catch (error) {
    // Si hay algún error, devolvemos el texto original
    console.warn("Error al decodificar UTF-8:", error);
    return text;
  }
}
