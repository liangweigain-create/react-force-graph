import React, { useState } from 'react';
import { Document, Page, pdfjs } from 'react-pdf';
import { ChevronLeft, ChevronRight, ZoomIn, ZoomOut, Maximize, RotateCw } from 'lucide-react';
import 'react-pdf/dist/Page/AnnotationLayer.css';
import 'react-pdf/dist/Page/TextLayer.css';

// Configure worker for Vite
import pdfWorker from 'pdfjs-dist/build/pdf.worker.min?url';
pdfjs.GlobalWorkerOptions.workerSrc = pdfWorker;

const PdfPreview: React.FC = () => {
    const [numPages, setNumPages] = useState<number | null>(null);
    const [pageNumber, setPageNumber] = useState(1);
    const [scale, setScale] = useState(1.0);
    const [rotation, setRotation] = useState(0);

    // Sample PDF from public folder
    const pdfUrl = '/sample.pdf'; 

    function onDocumentLoadSuccess({ numPages }: { numPages: number }) {
        setNumPages(numPages);
    }

    return (
        <div className="flex flex-col h-full bg-gray-100 border-r border-gray-200">
            {/* Toolbar */}
            <div className="flex items-center justify-between p-2 bg-white border-b border-gray-200 shadow-sm z-10">
                <div className="flex items-center space-x-2">
                    <button 
                        onClick={() => setPageNumber(prev => Math.max(prev - 1, 1))}
                        disabled={pageNumber <= 1}
                        className="p-1 hover:bg-gray-100 rounded disabled:opacity-50"
                    >
                        <ChevronLeft size={20} />
                    </button>
                    <span className="text-sm font-medium">
                        {pageNumber} / {numPages || '--'}
                    </span>
                    <button 
                        onClick={() => setPageNumber(prev => Math.min(prev + 1, numPages || prev))}
                        disabled={pageNumber >= (numPages || 1)}
                        className="p-1 hover:bg-gray-100 rounded disabled:opacity-50"
                    >
                        <ChevronRight size={20} />
                    </button>
                </div>
                
                <div className="flex items-center space-x-2">
                    <button onClick={() => setScale(s => Math.max(s - 0.1, 0.5))} className="p-1 hover:bg-gray-100 rounded">
                        <ZoomOut size={18} />
                    </button>
                    <span className="text-xs font-medium w-12 text-center">{Math.round(scale * 100)}%</span>
                    <button onClick={() => setScale(s => Math.min(s + 0.1, 2.0))} className="p-1 hover:bg-gray-100 rounded">
                        <ZoomIn size={18} />
                    </button>
                </div>

                <div className="flex items-center space-x-2">
                     <button onClick={() => setRotation(r => (r + 90) % 360)} className="p-1 hover:bg-gray-100 rounded">
                        <RotateCw size={18} />
                    </button>
                    <button className="p-1 hover:bg-gray-100 rounded">
                        <Maximize size={18} />
                    </button>
                </div>
            </div>

            {/* PDF Viewport */}
            <div className="flex-1 overflow-auto flex justify-center p-4 bg-gray-50/50">
                <Document
                    file={pdfUrl}
                    onLoadSuccess={onDocumentLoadSuccess}
                    loading={
                        <div className="flex flex-col items-center justify-center h-full text-gray-400">
                            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mb-2"></div>
                            <p>Loading PDF...</p>
                        </div>
                    }
                    error={
                        <div className="flex flex-col items-center justify-center h-full text-red-400">
                             <p>Error loading PDF.</p>
                             <p className="text-xs">Likely CORS issue with external URL in dev mode.</p>
                             <p className="text-xs">Try downloading the PDF and placing it in public/</p>
                        </div>
                    }
                >
                    <Page 
                        pageNumber={pageNumber} 
                        scale={scale} 
                        rotate={rotation}
                        className="shadow-lg"
                        renderTextLayer={true}
                        renderAnnotationLayer={true}
                    />
                </Document>
            </div>
        </div>
    );
};

export default PdfPreview;
