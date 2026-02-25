// import React from 'react';
import PdfPreview from './components/PdfPreview';
import KnowledgeGraph from './components/KnowledgeGraph';
import DocumentInfo from './components/DocumentInfo';

function App() {
  return (
    <div className="flex h-screen w-screen overflow-hidden bg-gray-100">
      {/* Left Panel: PDF Preview (66%) */}
      <div className="w-2/3 h-full border-r border-gray-300 bg-white">
        <PdfPreview />
      </div>

      {/* Right Panel: Graph & Info (33%) */}
      <div className="w-1/3 h-full flex flex-col">
        {/* Top: Knowledge Graph (45%) */}
        <div className="h-[45%] border-b border-gray-300 bg-gray-50 relative">
          <KnowledgeGraph />
        </div>

        {/* Bottom: Document Info (55%) */}
        <div className="flex-1 overflow-hidden bg-white">
          <DocumentInfo />
        </div>
      </div>
    </div>
  );
}

export default App;
