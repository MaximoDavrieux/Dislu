// PDFViewer.client.tsx
import React, { useEffect } from "react";
import { Document, Page, pdfjs } from "react-pdf";
// Importamos el worker correcto desde pdfjs-dist
import pdfWorker from "pdfjs-dist/build/pdf.worker.min.mjs?url";

// Configuramos el worker
pdfjs.GlobalWorkerOptions.workerSrc = pdfWorker;

export interface PDFViewerProps {
    file: string;
    onLoadFinish?: () => void;
}

const PDFViewer: React.FC<PDFViewerProps> = ({ file, onLoadFinish }) => {
    useEffect(() => {
        if (onLoadFinish) {
            // simulamos carga terminada al montar
            onLoadFinish();
        }
    }, [onLoadFinish]);

    return (
        <div className="w-full h-full flex justify-center">
            <Document file={file} onLoadSuccess={onLoadFinish}>
                <Page pageNumber={1} width={600} />
            </Document>
        </div>
    );
};

export default PDFViewer;
