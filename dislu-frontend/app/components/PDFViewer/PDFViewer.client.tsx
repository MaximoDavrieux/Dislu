import React, { useEffect } from "react";
import { Document, Page, pdfjs } from "react-pdf";
import pdfWorker from "./pdf.worker"; // <-- ahora apunta al wrapper

pdfjs.GlobalWorkerOptions.workerSrc = pdfWorker;

export interface PDFViewerProps {
    file: string;
    onLoadFinish?: () => void;
}

const PDFViewer: React.FC<PDFViewerProps> = ({ file, onLoadFinish }) => {
    useEffect(() => {
        if (onLoadFinish) onLoadFinish();
    }, [onLoadFinish]);

    return (
        <div className="w-full h-full">
            <Document file={file} onLoadSuccess={onLoadFinish}>
                <Page pageNumber={1} width={600} />
            </Document>
        </div>
    );
};

export default PDFViewer;
