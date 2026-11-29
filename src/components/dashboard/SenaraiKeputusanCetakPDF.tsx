import React from 'react';
import { createPortal } from 'react-dom';
import { Printer, X, Download } from 'lucide-react';
import { downloadSenaraiCalonPDF } from '../../lib/pdfGenerator';
import { normalizeCandidateDaerahNegeri } from '../../lib/poskodMalaysia';

interface SenaraiKeputusanItem {
  candidate: any;
  gender: 'LELAKI' | 'PEREMPUAN';
  tScore: number | null;
  aScore: number | null;
  hasTahfiz: boolean;
  hasAkademik: boolean;
  hasBoth: boolean;
  hasAny: boolean;
  jumlahScore: number;
  peratus: number;
  globalRank: number | null;
  genderRank: number | null;
}

interface SenaraiKeputusanCetakPDFProps {
  items: SenaraiKeputusanItem[];
  genderFilter: 'SEMUA' | 'LELAKI' | 'PEREMPUAN';
  statusFilter: string;
  settings: any;
  tahfizMax: number;
  akademikMax: number;
  jumlahMax: number;
  onClose: () => void;
}

export default function SenaraiKeputusanCetakPDF({
  items,
  genderFilter,
  statusFilter,
  settings,
  tahfizMax,
  akademikMax,
  onClose,
}: SenaraiKeputusanCetakPDFProps) {
  const totalCalon = items.length;
  const countLelaki = items.filter(i => i.gender === 'LELAKI').length;
  const countPerempuan = items.filter(i => i.gender === 'PEREMPUAN').length;

  const filterLabel = statusFilter === 'SEMUA' ? 'Semua Status'
    : statusFilter === 'LAYAK_TEMUDUGA' ? 'Calon Layak Temuduga'
    : statusFilter === 'BERJAYA' ? 'Calon Berjaya Ditawarkan'
    : statusFilter === 'TERIMA' ? 'Murid Menerima Tawaran (Yang Ditawarkan)'
    : statusFilter === 'SIMPANAN' ? 'Calon Simpanan'
    : statusFilter === 'TIDAK_LAYAK' ? 'Calon Tidak Layak'
    : statusFilter === 'BELUM_SELESAI' ? 'Belum Selesai Penilaian'
    : statusFilter;

  const genderLabel = genderFilter === 'LELAKI' ? 'Lelaki (Banin)'
    : genderFilter === 'PEREMPUAN' ? 'Perempuan (Banat)'
    : 'Keseluruhan (Lelaki & Perempuan)';

  const dateStr = new Date().toLocaleDateString('ms-MY', {
    day: '2-digit',
    month: 'long',
    year: 'numeric'
  });

  const handleDownloadPDF = () => {
    downloadSenaraiCalonPDF(
      items.map(i => i.candidate),
      {
        title: `SENARAI CALON (${filterLabel.toUpperCase()} - ${genderLabel.toUpperCase()})`,
        filename: `Senarai_Calon_${statusFilter}_${genderFilter}_${totalCalon}_Calon.pdf`,
        sesiKemasukan: settings?.sesiKemasukan || '2026 / 2027',
        tahfizMax,
        akademikMax,
      }
    );
  };

  return createPortal(
    <div className="fixed inset-0 z-[100] bg-slate-100 overflow-y-auto print:static print:bg-white print:overflow-visible print:block printable-area">
      {/* Action Bar (Hanya muncul di skrin, TIDAK dicetak) */}
      <div className="sticky top-0 bg-slate-900 text-white p-3.5 sm:p-4 flex flex-wrap justify-between items-center print:hidden shadow-xl z-20 gap-3 border-b border-slate-700">
        <div>
          <h2 className="font-extrabold text-base sm:text-lg flex items-center gap-2">
            <Printer className="w-5 h-5 text-amber-400" />
            Pratonton &amp; Muat Turun Senarai Calon ({totalCalon} Calon)
          </h2>
          <p className="text-xs text-slate-300 mt-0.5">
            Klik <strong className="text-emerald-400">&quot;Muat Turun Fail PDF (.pdf)&quot;</strong> untuk terus memuat turun fail PDF ke peranti anda.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <button 
            type="button"
            onClick={handleDownloadPDF} 
            className="bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white px-4 py-2 rounded-xl font-bold text-xs sm:text-sm shadow flex items-center gap-2 transition cursor-pointer"
          >
            <Download className="w-4 h-4" /> Muat Turun Fail PDF (.pdf)
          </button>
          <button 
            type="button"
            onClick={() => window.print()} 
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-xl font-bold text-xs sm:text-sm shadow flex items-center gap-2 transition cursor-pointer"
          >
            <Printer className="w-4 h-4" /> Cetak Printer
          </button>
          <button 
            type="button"
            onClick={onClose} 
            className="bg-slate-700 hover:bg-slate-600 text-slate-200 px-4 py-2 rounded-xl font-bold text-xs sm:text-sm transition flex items-center gap-1.5 cursor-pointer"
          >
            <X className="w-4 h-4" /> Tutup
          </button>
        </div>
      </div>

      {/* Dokumen Rasmi Bercetak (A4 Landscape) */}
      <div className="w-full py-4 px-3 print:p-0 print:block">
        <div className="max-w-[1300px] mx-auto bg-white p-5 sm:p-8 shadow-lg print:shadow-none print:p-0 print:max-w-none text-slate-900 font-sans">
          
          {/* Header Dokumen Rasmi */}
          <div className="border-b-2 border-slate-800 pb-3 mb-4 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-full bg-white border border-slate-300 p-1 flex items-center justify-center shrink-0">
                {settings?.logoSekolahUrl ? (
                  <img src={settings.logoSekolahUrl} alt="Logo Sekolah" className="w-10 h-10 object-contain" />
                ) : (
                  <img src="https://i.postimg.cc/mrcDcHn3/logo-sma-cantik.png" alt="Logo SMA" className="w-10 h-10 object-contain" />
                )}
              </div>
              <div>
                <h1 className="text-sm sm:text-base font-black uppercase tracking-tight text-slate-900 leading-tight">
                  {settings?.namaSekolah || 'SEKOLAH MENENGAH AGAMA KOTA GELANGGI 3'}
                </h1>
                <p className="text-xs font-bold text-emerald-800 uppercase tracking-wide">
                  SENARAI CALON ({filterLabel.toUpperCase()})
                </p>
                <p className="text-[11px] text-slate-600 mt-0.5">
                  Sesi Kemasukan: <strong className="text-slate-800">{settings?.sesiKemasukan || '2026 / 2027'}</strong> &bull; Kategori: <strong className="text-slate-800">{genderLabel}</strong> &bull; Jumlah Calon: <strong className="text-slate-800">{totalCalon} orang ({countLelaki} L / {countPerempuan} P)</strong>
                </p>
              </div>
            </div>

            <div className="text-right shrink-0 select-none hidden sm:block">
              <div className="inline-flex items-center gap-1 font-black text-xs tracking-tight text-slate-900">
                <span className="text-emerald-700 italic">e-</span>
                <span>QABUL</span>
              </div>
              <div className="text-[10px] text-slate-500 font-medium">Tarikh Cetakan:</div>
              <div className="text-[11px] font-bold text-slate-700">{dateStr}</div>
            </div>
          </div>

          {/* Jadual Senarai Calon: Nama Penuh Calon, IC, Alamat, Maklumat Ibu, Maklumat Ayah / Penjaga, Respond */}
          <div className="overflow-x-auto">
            <table className="w-full text-left text-[11px] leading-snug border-collapse border border-slate-300">
              <thead>
                <tr className="bg-emerald-900 text-white font-bold uppercase tracking-wider text-[10px]">
                  <th className="border border-slate-300 px-2 py-2 text-center w-9">Bil</th>
                  <th className="border border-slate-300 px-3 py-2 w-[18%]">Nama Penuh Calon</th>
                  <th className="border border-slate-300 px-2.5 py-2 text-center w-[11%]">IC</th>
                  <th className="border border-slate-300 px-3 py-2 w-[22%]">Alamat</th>
                  <th className="border border-slate-300 px-3 py-2 w-[20%]">Maklumat Ibu</th>
                  <th className="border border-slate-300 px-3 py-2 w-[20%]">Maklumat Ayah / Penjaga</th>
                  <th className="border border-slate-300 px-2.5 py-2 text-center w-[9%]">Respond</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {items.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-4 py-8 text-center text-slate-500 italic">
                      Tiada rekod calon yang sepadan dengan penapis ini.
                    </td>
                  </tr>
                ) : (
                  items.map((item, idx) => {
                    const c = item.candidate;
                    const norm = normalizeCandidateDaerahNegeri(c);
                    const daerah = norm.daerah !== 'TIADA MAKLUMAT' ? norm.daerah : (c.daerah || '');
                    const negeri = norm.negeri !== 'TIADA MAKLUMAT' ? norm.negeri : (c.negeri || '');
                    const alamatLengkap = [
                      c.alamat1,
                      c.alamat2,
                      [c.poskod, daerah].filter(Boolean).join(' '),
                      negeri,
                    ]
                      .filter(Boolean)
                      .join(', ');

                    return (
                      <tr key={c.id || c.ic || idx} className="hover:bg-slate-50/80 align-middle">
                        <td className="border border-slate-300 px-2 py-2 text-center font-medium text-slate-600">
                          {idx + 1}
                        </td>
                        <td className="border border-slate-300 px-3 py-2 font-bold text-slate-900 uppercase break-words">
                          {c.name || '-'}
                        </td>
                        <td className="border border-slate-300 px-2.5 py-2 text-center font-mono font-bold text-slate-800">
                          {c.ic || '-'}
                        </td>
                        <td className="border border-slate-300 px-3 py-2 text-[10.5px] text-slate-800 uppercase break-words">
                          {alamatLengkap || '-'}
                        </td>
                        <td className="border border-slate-300 px-3 py-2 text-[10.5px] text-slate-800 break-words space-y-0.5">
                          <div><span className="font-semibold text-slate-500">Nama:</span> <strong className="uppercase">{c.namaIbu || '-'}</strong></div>
                          <div><span className="font-semibold text-slate-500">No. KP:</span> {c.icIbu || '-'}</div>
                          <div><span className="font-semibold text-slate-500">No. Tel:</span> <strong className="text-emerald-800">{c.telefonIbu || '-'}</strong></div>
                          {c.pekerjaanIbu && <div><span className="font-semibold text-slate-500">Pekerjaan:</span> <span className="uppercase">{c.pekerjaanIbu}</span></div>}
                        </td>
                        <td className="border border-slate-300 px-3 py-2 text-[10.5px] text-slate-800 break-words space-y-0.5">
                          <div><span className="font-semibold text-slate-500">Nama:</span> <strong className="uppercase">{c.namaBapa || '-'}</strong></div>
                          <div><span className="font-semibold text-slate-500">No. KP:</span> {c.icBapa || '-'}</div>
                          <div><span className="font-semibold text-slate-500">No. Tel:</span> <strong className="text-emerald-800">{c.telefonBapa || '-'}</strong></div>
                          {c.pekerjaanBapa && <div><span className="font-semibold text-slate-500">Pekerjaan:</span> <span className="uppercase">{c.pekerjaanBapa}</span></div>}
                        </td>
                        <td className="border border-slate-300 px-2.5 py-2 text-center font-bold">
                          {c.maklumBalasTawaran === 'TERIMA' ? (
                            <span className="inline-block px-2 py-1 rounded bg-emerald-100 text-emerald-800 font-extrabold text-[10px]">
                              TERIMA TAWARAN
                            </span>
                          ) : c.maklumBalasTawaran === 'TOLAK' ? (
                            <span className="inline-block px-2 py-1 rounded bg-slate-200 text-slate-700 font-bold text-[10px]">
                              TOLAK TAWARAN
                            </span>
                          ) : c.maklumBalasTawaran === 'TERBATAL' ? (
                            <span className="inline-block px-2 py-1 rounded bg-rose-100 text-rose-700 font-bold text-[10px]">
                              TERBATAL
                            </span>
                          ) : (
                            <span className="inline-block px-2 py-1 rounded bg-amber-100 text-amber-800 font-bold text-[10px]">
                              BELUM RESPON
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {/* Ruang Pengesahan & Tandatangan (Bercetak) */}
          <div className="mt-6 pt-3 border-t border-slate-300 grid grid-cols-2 gap-8 text-[10.5px] break-inside-avoid">
            <div>
              <p className="font-bold text-slate-700 mb-1">Disediakan Oleh:</p>
              <div className="h-12 border-b border-dashed border-slate-400"></div>
              <p className="mt-1 font-bold text-slate-900">Urusetia Temuduga &amp; Kemasukan</p>
              <p className="text-[10px] text-slate-500">Tarikh: {dateStr}</p>
            </div>
            <div>
              <p className="font-bold text-slate-700 mb-1">Disemak &amp; Disahkan Oleh:</p>
              <div className="h-12 border-b border-dashed border-slate-400"></div>
              <p className="mt-1 font-bold text-slate-900">Pengetua / Pengerusi Jawatankuasa Pemilihan</p>
              <p className="text-[10px] text-slate-500">SMA Kota Gelanggi 3</p>
            </div>
          </div>

        </div>
      </div>

      <style dangerouslySetInnerHTML={{__html: `
        @media print {
          @page { 
            size: A4 landscape; 
            margin: 0.6cm; 
          }
          body {
            background: white !important;
            color: black !important;
          }
          .printable-area {
            position: static !important;
            overflow: visible !important;
            background: white !important;
          }
          table {
            page-break-inside: auto;
          }
          tr {
            page-break-inside: avoid;
            page-break-after: auto;
          }
          thead {
            display: table-header-group;
          }
          tfoot {
            display: table-footer-group;
          }
          .break-inside-avoid {
            page-break-inside: avoid !important;
          }
        }
      `}} />
    </div>,
    document.body
  );
}
