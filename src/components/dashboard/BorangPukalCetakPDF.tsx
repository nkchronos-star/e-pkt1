import React from 'react';
import { createPortal } from 'react-dom';
import { Candidate } from '../../types';
import PrintTemplate from './PrintTemplate';
import { Printer, Download, FileSpreadsheet, X } from 'lucide-react';
import { downloadBorangCandidatesPDF, downloadSenaraiCalonPDF } from '../../lib/pdfGenerator';

export default function BorangPukalCetakPDF({
  candidates,
  onClose,
  titlePrefix,
}: {
  candidates: Candidate[];
  onClose: () => void;
  titlePrefix?: string;
}) {
  const handleDirectDownloadBorangPDF = () => {
    downloadBorangCandidatesPDF(
      candidates,
      titlePrefix || 'Senarai Calon',
      `Borang_Pukal_${titlePrefix || 'Calon'}`
    );
  };

  const handleDirectDownloadSenaraiPDF = () => {
    downloadSenaraiCalonPDF(candidates, {
      title: `SENARAI ${titlePrefix ? titlePrefix.toUpperCase() : 'CALON PERMOHONAN'}`,
      filename: `Senarai_${(titlePrefix || 'Calon').replace(/[^a-zA-Z0-9_-]+/g, '_')}_${candidates.length}_Calon.pdf`,
    });
  };

  return createPortal(
    <div className="fixed inset-0 z-[100] bg-slate-100 overflow-y-auto print:static print:bg-white print:overflow-visible print:block printable-area">
      {/* Action Bar (Not printed) */}
      <div className="sticky top-0 bg-slate-900 text-white p-4 flex flex-wrap justify-between items-center print:hidden shadow-lg z-10 gap-3 border-b border-slate-700">
        <div>
          <h2 className="font-extrabold text-base sm:text-lg flex items-center gap-2">
            Pratonton &amp; Muat Turun PDF ({candidates.length} Calon {titlePrefix ? `- ${titlePrefix}` : ''})
          </h2>
          <p className="text-xs text-slate-300 mt-0.5">
            Klik <strong className="text-emerald-400">&quot;Muat Turun Fail PDF Borang&quot;</strong> atau <strong className="text-amber-300">&quot;Muat Turun Senarai PDF&quot;</strong> untuk terus menyimpan fail PDF ke komputer/telefon anda.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleDirectDownloadBorangPDF}
            className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-xl font-bold text-xs sm:text-sm shadow flex items-center gap-2 transition cursor-pointer"
          >
            <Download className="w-4 h-4" /> Muat Turun Fail PDF Borang ({candidates.length})
          </button>
          <button
            type="button"
            onClick={handleDirectDownloadSenaraiPDF}
            className="bg-amber-600 hover:bg-amber-700 text-white px-4 py-2 rounded-xl font-bold text-xs sm:text-sm shadow flex items-center gap-2 transition cursor-pointer"
          >
            <FileSpreadsheet className="w-4 h-4" /> Muat Turun Senarai Jadual PDF
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="bg-blue-600 hover:bg-blue-700 text-white px-3.5 py-2 rounded-xl font-bold text-xs sm:text-sm shadow flex items-center gap-1.5 transition cursor-pointer"
          >
            <Printer className="w-4 h-4" /> Cetak Printer
          </button>
          <button
            type="button"
            onClick={onClose}
            className="bg-slate-700 hover:bg-slate-600 text-slate-200 px-3.5 py-2 rounded-xl font-bold text-xs sm:text-sm transition flex items-center gap-1 cursor-pointer"
          >
            <X className="w-4 h-4" /> Tutup
          </button>
        </div>
      </div>

      <div className="w-full py-8 print:py-0 print:block">
        <div className="max-w-4xl mx-auto flex flex-col gap-8 print:block print:gap-0">
          {candidates.map((candidate) => (
            <div key={candidate.id || candidate.ic} className="bg-white shadow-lg print:shadow-none break-after-page print:mb-0">
              <PrintTemplate candidate={candidate} />
            </div>
          ))}
        </div>
      </div>
      <style dangerouslySetInnerHTML={{__html: `
        @media print {
          @page { size: A4 portrait; margin: 1cm; }
          .break-after-page {
              page-break-after: always !important;
              break-after: page !important;
          }
          .break-after-page:last-child {
              page-break-after: auto !important;
              break-after: auto !important;
          }
        }
      `}} />
    </div>,
    document.body
  );
}
