import React from 'react';
import { createPortal } from 'react-dom';
import { Candidate } from '../../types';
import PrintTemplate from './PrintTemplate';
import { Download, Printer, X } from 'lucide-react';
import { downloadBorangCandidatesPDF } from '../../lib/pdfGenerator';

export default function BorangCetakPDF({ candidate, onClose }: { candidate: Candidate; onClose: () => void }) {
  const handleDownloadPDF = () => {
    downloadBorangCandidatesPDF([candidate], 'Borang Permohonan Calon');
  };

  return createPortal(
    <div className="fixed inset-0 z-[100] bg-slate-100 overflow-y-auto print:static print:bg-white print:overflow-visible print:block printable-area">
      {/* Action Bar (Not printed) */}
      <div className="sticky top-0 bg-slate-900 text-white p-4 flex flex-wrap justify-between items-center gap-3 print:hidden shadow-md z-10">
        <div>
          <h2 className="font-extrabold text-base sm:text-lg">Pratonton &amp; Muat Turun Borang Calon</h2>
          <p className="text-xs text-slate-300">{candidate.name} ({candidate.ic})</p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleDownloadPDF}
            className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-xl font-bold text-xs sm:text-sm flex items-center gap-2 shadow cursor-pointer"
          >
            <Download className="w-4 h-4" /> Muat Turun Fail PDF (.pdf)
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-xl font-bold text-xs sm:text-sm flex items-center gap-2 shadow cursor-pointer"
          >
            <Printer className="w-4 h-4" /> Cetak Printer
          </button>
          <button
            type="button"
            onClick={onClose}
            className="bg-slate-700 hover:bg-slate-600 text-slate-200 px-4 py-2 rounded-xl font-bold text-xs sm:text-sm flex items-center gap-1 cursor-pointer"
          >
            <X className="w-4 h-4" /> Tutup
          </button>
        </div>
      </div>

      <div className="w-full py-8 print:py-0 print:block">
        <div className="max-w-4xl mx-auto bg-white shadow-lg print:shadow-none break-after-page print:mb-0">
          <PrintTemplate candidate={candidate} />
        </div>
      </div>
      <style dangerouslySetInnerHTML={{__html: `
        @media print {
          @page { size: A4 portrait; margin: 1cm; }
          .break-after-page {
              page-break-after: always !important;
              break-after: page !important;
          }
        }
      `}} />
    </div>,
    document.body
  );
}
