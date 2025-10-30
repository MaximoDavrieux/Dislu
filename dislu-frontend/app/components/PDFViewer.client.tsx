"use client";

import { useEffect, useState } from "react";
import { Document, Page, pdfjs } from "react-pdf";
import "react-pdf/dist/Page/AnnotationLayer.css";
import "react-pdf/dist/Page/TextLayer.css";

pdfjs.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjs.version}/pdf.worker.min.js`;

export default function PDFViewer({
                                      file,
                                      onLoadFinish,
                                  }: {
    file: string;
    onLoadFinish?: () => void;
}) {
    const [pdfData, setPdfData] = useState<Uint8Array | null>(null);
    const [numPages, setNumPages] = useState<number | null>(null);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const loadPdf = async () => {
            try {
                setError(null);
                setPdfData(null);

                const fetchUrl = `/resources/pdf?url=${encodeURIComponent(file)}`;
                console.log("📄 Fetching PDF through proxy:", fetchUrl);

                const res = await fetch(fetchUrl, { credentials: "include" });
                if (!res.ok) throw new Error(`HTTP ${res.status}`);

                const arrayBuffer = await res.arrayBuffer();
                setPdfData(new Uint8Array(arrayBuffer));
            } catch (err: any) {
                console.error("❌ Error cargando PDF:", err);
                setError("No se pudo cargar el archivo PDF.");
                onLoadFinish?.();
            }
        };
        loadPdf();
    }, [file]);

    const onDocumentLoadSuccess = ({ numPages }: { numPages: number }) => {
        setNumPages(numPages);
        onLoadFinish?.();
    };

    if (error) {
        return (
            <div className="text-red-500 text-sm mt-4">
                {error}
            </div>
        );
    }

    if (!pdfData) {
        return (
            <div className="text-muted-foreground mt-4">
                Cargando archivo PDF...
            </div>
        );
    }

    return (
        <Document
            file={{ data: pdfData }}
            onLoadSuccess={onDocumentLoadSuccess}
            onLoadError={(err) => {
                console.error(err);
                setError("Error al procesar el PDF.");
                onLoadFinish?.();
            }}
            loading={null}
        >
            {Array.from(new Array(numPages), (_, i) => (
                <Page
                    key={`page_${i + 1}`}
                    pageNumber={i + 1}
                    width={Math.min(window.innerWidth * 0.9, 900)}
                />
            ))}
        </Document>
    );
}
