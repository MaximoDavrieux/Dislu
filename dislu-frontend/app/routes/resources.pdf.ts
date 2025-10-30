/**
 * Proxy seguro para servir PDFs desde URLs externas (GCS, S3, etc.)
 * Evita errores CORS al cargar el PDF directamente desde el cliente.
 *
 * Ejemplo de uso:
 * /resources/pdf?url=https%3A%2F%2Fstorage.googleapis.com%2Fdislu-bucket%2Farchivo.pdf
 */

import { LoaderFunctionArgs } from "@remix-run/node";

export async function loader({ request }: LoaderFunctionArgs) {
    const url = new URL(request.url);
    const pdfUrl = url.searchParams.get("url");

    console.log(" Incoming PDF URL:", pdfUrl);

    if (!pdfUrl) {
        return new Response("Missing 'url' parameter", { status: 400 });
    }

    try {
        // Hacemos el fetch del archivo PDF
        console.log("hago Fecth a url:", pdfUrl);
        const response = await fetch(pdfUrl);
        console.log("🔗 FETCH STATUS:", response.status, response.statusText);

        if (!response.ok) {
            const errorText = await response.text();
            console.error("Error al obtener PDF:", errorText);
            return new Response(`Failed to fetch PDF: ${response.statusText}`, {
                status: response.status,
            });
        }

        // Convertimos el contenido binario
        const arrayBuffer = await response.arrayBuffer();

        // Devolvemos el PDF como respuesta
        return new Response(arrayBuffer, {
            status: 200,
            headers: {
                "Content-Type": "application/pdf",
                "Content-Disposition": 'inline; filename="document.pdf"',
            },
        });
    } catch (err: any) {
        console.error("💥 Loader error:", err);
        return new Response(`Error fetching PDF: ${err.message}`, { status: 500 });
    }
}
