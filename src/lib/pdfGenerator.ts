import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { Candidate } from '../types';
import { normalizeCandidateDaerahNegeri } from './poskodMalaysia';

function formatUpkkSummary(upkk?: Candidate['upkk']): string {
  if (!upkk) return '-';
  const grades = Object.values(upkk).filter((v) => v && typeof v === 'string' && v.trim() !== '');
  if (grades.length === 0) return '-';
  const counts: Record<string, number> = {};
  grades.forEach((g) => {
    const key = (g as string).trim().toUpperCase();
    counts[key] = (counts[key] || 0) + 1;
  });
  return Object.entries(counts)
    .sort()
    .map(([g, count]) => `${count}${g}`)
    .join(', ');
}

/**
 * Muat turun terus fail PDF (.pdf) bagi Borang Permohonan Calon (Individu atau Pukal)
 * Berfungsi 100% di semua pelayar dan di dalam iframe tanpa bergantung pada window.print()
 */
export function downloadBorangCandidatesPDF(
  candidates: Candidate[],
  titlePrefix = 'Calon Terima Tawaran Kemasukan',
  customFilename?: string
) {
  if (!candidates || candidates.length === 0) {
    return;
  }

  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  candidates.forEach((candidate, index) => {
    if (index > 0) {
      doc.addPage();
    }

    const norm = normalizeCandidateDaerahNegeri(candidate);
    const daerah = norm.daerah !== 'TIADA MAKLUMAT' ? norm.daerah : (candidate.daerah || '-');
    const negeri = norm.negeri !== 'TIADA MAKLUMAT' ? norm.negeri : (candidate.negeri || '-');

    // Header Dokumen
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12.5);
    doc.setTextColor(15, 23, 42);
    doc.text('BORANG PERMOHONAN KEMASUKAN TINGKATAN 1', 105, 13, { align: 'center' });

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.setTextColor(6, 95, 70);
    doc.text('SEKOLAH MENENGAH AGAMA KOTA GELANGGI 3 (e-QABUL)', 105, 18.5, { align: 'center' });

    if (titlePrefix) {
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.5);
      doc.setTextColor(100, 116, 139);
      doc.text(`Kategori: ${titlePrefix}  |  Calon #${index + 1} daripada ${candidates.length}`, 105, 23, { align: 'center' });
    }

    doc.setDrawColor(15, 23, 42);
    doc.setLineWidth(0.5);
    doc.line(12, 25.5, 198, 25.5);

    // Kotak Gambar Pasport (Sebelah Kanan Atas)
    const imgX = 169;
    const imgY = 28.5;
    const imgW = 27;
    const imgH = 34;
    doc.setDrawColor(203, 213, 225);
    doc.setLineWidth(0.3);
    doc.rect(imgX, imgY, imgW, imgH);

    if (candidate.gambarUrl && candidate.gambarUrl.startsWith('data:image/')) {
      try {
        const format = candidate.gambarUrl.includes('image/png') ? 'PNG' : 'JPEG';
        doc.addImage(candidate.gambarUrl, format, imgX + 0.5, imgY + 0.5, imgW - 1, imgH - 1);
      } catch {
        doc.setFontSize(6.5);
        doc.setTextColor(148, 163, 184);
        doc.text('Gambar Pasport', imgX + imgW / 2, imgY + imgH / 2, { align: 'center' });
      }
    } else {
      doc.setFontSize(6.5);
      doc.setTextColor(148, 163, 184);
      doc.text('Gambar Pasport', imgX + imgW / 2, imgY + imgH / 2, { align: 'center' });
    }

    // BAHAGIAN A: BUTIRAN PEMOHON
    doc.setFillColor(236, 253, 245);
    doc.rect(12, 28.5, 153, 6, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.setTextColor(6, 78, 59);
    doc.text('A. BUTIRAN PEMOHON', 15, 32.8);

    const alamatPenuh = [
      candidate.alamat1,
      candidate.alamat2,
      `${candidate.poskod || ''} ${daerah}`.trim(),
      negeri,
    ]
      .filter(Boolean)
      .join(', ');

    autoTable(doc, {
      startY: 36,
      margin: { left: 12, right: 45 },
      theme: 'grid',
      styles: {
        fontSize: 7.5,
        cellPadding: 1.6,
        textColor: [15, 23, 42],
        lineColor: [226, 232, 240],
        lineWidth: 0.2,
        overflow: 'linebreak',
      },
      columnStyles: {
        0: { fontStyle: 'bold', fillColor: [248, 250, 252], cellWidth: 36 },
        1: { cellWidth: 117 },
      },
      body: [
        ['Nama Penuh', (candidate.name || '-').toUpperCase()],
        ['No. Kad Pengenalan', candidate.ic || '-'],
        ['No. Sijil Kelahiran', candidate.noSijilLahir || '-'],
        ['Tarikh & Tempat Lahir', `${candidate.tarikhLahir || '-'}  (${(candidate.tempatLahir || '-').toUpperCase()})`],
        ['Jantina', (candidate.jantina || '-').toUpperCase()],
        ['Sekolah Rendah Asal', (candidate.namaSekolahRendah || '-').toUpperCase()],
        ['Alamat Kediaman', (alamatPenuh || '-').toUpperCase()],
        ['Daerah / Negeri', `${daerah.toUpperCase()} / ${negeri.toUpperCase()}`],
      ],
    });

    let currentY = (doc as any).lastAutoTable?.finalY ? (doc as any).lastAutoTable.finalY + 4 : 96;

    // BAHAGIAN B: MAKLUMAT IBU BAPA / PENJAGA
    doc.setFillColor(236, 253, 245);
    doc.rect(12, currentY, 186, 6, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.setTextColor(6, 78, 59);
    doc.text('B. MAKLUMAT IBU BAPA / PENJAGA', 15, currentY + 4.3);

    autoTable(doc, {
      startY: currentY + 7.5,
      margin: { left: 12, right: 12 },
      theme: 'grid',
      styles: {
        fontSize: 7.2,
        cellPadding: 1.5,
        textColor: [15, 23, 42],
        lineColor: [226, 232, 240],
        lineWidth: 0.2,
        overflow: 'linebreak',
      },
      headStyles: {
        fillColor: [30, 41, 59],
        textColor: [255, 255, 255],
        fontStyle: 'bold',
        fontSize: 7.5,
      },
      head: [['Butiran', 'Bapa / Penjaga', 'Ibu']],
      columnStyles: {
        0: { fontStyle: 'bold', fillColor: [248, 250, 252], cellWidth: 34 },
        1: { cellWidth: 76 },
        2: { cellWidth: 76 },
      },
      body: [
        ['Nama Penuh', (candidate.namaBapa || '-').toUpperCase(), (candidate.namaIbu || '-').toUpperCase()],
        ['No. Kad Pengenalan', candidate.icBapa || '-', candidate.icIbu || '-'],
        ['Warganegara', (candidate.warganegaraBapa || '-').toUpperCase(), (candidate.warganegaraIbu || '-').toUpperCase()],
        ['Pekerjaan', (candidate.pekerjaanBapa || '-').toUpperCase(), (candidate.pekerjaanIbu || '-').toUpperCase()],
        ['No. Telefon', candidate.telefonBapa || '-', candidate.telefonIbu || '-'],
        [
          'Alamat Lengkap',
          [candidate.alamatBapa1, candidate.alamatBapa2, candidate.poskodBapa, candidate.daerahBapa, candidate.negeriBapa]
            .filter(Boolean)
            .join(', ')
            .toUpperCase() || '-',
          [candidate.alamatIbu1, candidate.alamatIbu2, candidate.poskodIbu, candidate.daerahIbu, candidate.negeriIbu]
            .filter(Boolean)
            .join(', ')
            .toUpperCase() || '-',
        ],
      ],
    });

    currentY = (doc as any).lastAutoTable?.finalY ? (doc as any).lastAutoTable.finalY + 4 : 155;

    // BAHAGIAN C: MAKLUMAT AKADEMIK (PBD & UPKK)
    doc.setFillColor(236, 253, 245);
    doc.rect(12, currentY, 186, 6, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.setTextColor(6, 78, 59);
    doc.text('C. KEPUTUSAN AKADEMIK (PBD & UPKK)', 15, currentY + 4.3);

    const pbdStr = `BM: ${candidate.pbd?.bm || '-'}   |   BI: ${candidate.pbd?.bi || '-'}   |   Matematik: ${candidate.pbd?.matematik || '-'}   |   Sains: ${candidate.pbd?.sains || '-'}`;
    const upkk1 = `Al-Quran: ${candidate.upkk?.alquran || '-'}  |  Akidah: ${candidate.upkk?.akidah || '-'}  |  Sirah: ${candidate.upkk?.sirah || '-'}  |  Adab: ${candidate.upkk?.adab || '-'}  |  Jawi & Khat: ${candidate.upkk?.jawikhat || '-'}`;
    const upkk2 = `Bahasa Arab: ${candidate.upkk?.bahasaarab || '-'}  |  Ibadah: ${candidate.upkk?.ibadah || '-'}  |  PCHI: ${candidate.upkk?.penghayatancarahidupislam || '-'}  |  Amali Solat: ${candidate.upkk?.amalisolat || '-'}`;

    autoTable(doc, {
      startY: currentY + 7.5,
      margin: { left: 12, right: 12 },
      theme: 'grid',
      styles: {
        fontSize: 7.2,
        cellPadding: 1.5,
        textColor: [15, 23, 42],
        lineColor: [226, 232, 240],
        lineWidth: 0.2,
        overflow: 'linebreak',
      },
      columnStyles: {
        0: { fontStyle: 'bold', fillColor: [248, 250, 252], cellWidth: 34 },
        1: { cellWidth: 152 },
      },
      body: [
        ['Tahap Penguasaan PBD', pbdStr],
        ['Ringkasan UPKK', `${formatUpkkSummary(candidate.upkk)}   (${upkk1})`],
        ['Butiran UPKK Lanjutan', upkk2],
      ],
    });

    currentY = (doc as any).lastAutoTable?.finalY ? (doc as any).lastAutoTable.finalY + 4 : 200;

    // BAHAGIAN D: STATUS TEMUDUGA, MARKAH & TAWARAN
    doc.setFillColor(236, 253, 245);
    doc.rect(12, currentY, 186, 6, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.setTextColor(6, 78, 59);
    doc.text('D. REKOD TEMUDUGA & STATUS TAWARAN KEMASUKAN', 15, currentY + 4.3);

    const tScore = candidate.markahTahfiz?.jumlah !== undefined ? String(candidate.markahTahfiz.jumlah) : 'Belum Dinilai';
    const aScore = candidate.markahAkademik?.jumlah !== undefined ? String(candidate.markahAkademik.jumlah) : 'Belum Dinilai';
    const totalScore =
      candidate.markahTahfiz?.jumlah !== undefined || candidate.markahAkademik?.jumlah !== undefined
        ? String(Number(candidate.markahTahfiz?.jumlah || 0) + Number(candidate.markahAkademik?.jumlah || 0))
        : '-';

    const statusTawaranLabel =
      candidate.statusTawaran === 'BERJAYA'
        ? 'DITAWARKAN (BERJAYA)'
        : candidate.statusTawaran === 'GAGAL'
        ? 'TIDAK BERJAYA'
        : 'DALAM PERTIMBANGAN';

    const maklumBalasLabel =
      candidate.maklumBalasTawaran === 'TERIMA'
        ? 'TERIMA TAWARAN'
        : candidate.maklumBalasTawaran === 'TOLAK'
        ? 'TOLAK TAWARAN'
        : candidate.maklumBalasTawaran === 'TERBATAL'
        ? 'TERBATAL'
        : 'BELUM RESPON';

    autoTable(doc, {
      startY: currentY + 7.5,
      margin: { left: 12, right: 12 },
      theme: 'grid',
      styles: {
        fontSize: 7.5,
        cellPadding: 1.6,
        textColor: [15, 23, 42],
        lineColor: [226, 232, 240],
        lineWidth: 0.2,
      },
      columnStyles: {
        0: { fontStyle: 'bold', fillColor: [248, 250, 252], cellWidth: 36 },
        1: { cellWidth: 57 },
        2: { fontStyle: 'bold', fillColor: [248, 250, 252], cellWidth: 36 },
        3: { cellWidth: 57 },
      },
      body: [
        ['Status Temuduga', candidate.statusTemuduga || 'MENUNGGU', 'Markah Tahfiz', tScore],
        ['Markah Akademik', aScore, 'Jumlah Markah', totalScore],
        ['Status Tawaran', statusTawaranLabel, 'Maklum Balas Calon', maklumBalasLabel],
      ],
    });
  });

  const cleanPrefix = (customFilename || titlePrefix || 'Borang_Permohonan')
    .replace(/[^a-zA-Z0-9_-]+/g, '_')
    .replace(/_+/g, '_');

  const finalFilename =
    candidates.length === 1
      ? `Borang_${candidates[0].ic || 'Calon'}_${(candidates[0].name || '').replace(/[^a-zA-Z0-9]+/g, '_').slice(0, 25)}.pdf`
      : `${cleanPrefix}_${candidates.length}_Calon.pdf`;

  doc.save(finalFilename);
}

/**
 * Muat turun terus fail PDF (.pdf) Senarai Jadual Calon Terima Tawaran
 * Memaparkan khusus lajur:
 * 1. Bil
 * 2. Nama Penuh Calon
 * 3. IC
 * 4. Alamat
 * 5. Maklumat Ibu
 * 6. Maklumat Ayah / Penjaga
 * 7. Respond
 */
export function downloadSenaraiCalonPDF(
  candidates: Candidate[],
  options: {
    title: string;
    subtitle?: string;
    filename: string;
    sesiKemasukan?: string;
    tahfizMax?: number;
    akademikMax?: number;
  }
) {
  const doc = new jsPDF({
    orientation: 'landscape',
    unit: 'mm',
    format: 'a4',
  });

  const countL = candidates.filter((c) => (c.jantina || '').toUpperCase().includes('L')).length;
  const countP = candidates.filter((c) => (c.jantina || '').toUpperCase().includes('P')).length;
  const dateStr = new Date().toLocaleDateString('ms-MY', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });

  // Header
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(15, 23, 42);
  doc.text('SEKOLAH MENENGAH AGAMA KOTA GELANGGI 3 (e-QABUL)', 9, 11);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(6, 95, 70);
  doc.text(options.title.toUpperCase(), 9, 16);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(71, 85, 105);
  const subInfo = [
    options.subtitle ? options.subtitle : null,
    `Sesi Kemasukan: ${options.sesiKemasukan || '2026 / 2027'}`,
    `Jumlah Calon: ${candidates.length} orang (Lelaki: ${countL}, Perempuan: ${countP})`,
    `Tarikh Cetakan: ${dateStr}`,
  ]
    .filter(Boolean)
    .join('   |   ');
  doc.text(subInfo, 9, 20.5);

  const tableRows = candidates.map((c, idx) => {
    const norm = normalizeCandidateDaerahNegeri(c);
    const daerah = norm.daerah !== 'TIADA MAKLUMAT' ? norm.daerah : (c.daerah || '');
    const negeri = norm.negeri !== 'TIADA MAKLUMAT' ? norm.negeri : (c.negeri || '');

    const alamatPenuh = [
      c.alamat1,
      c.alamat2,
      [c.poskod, daerah].filter(Boolean).join(' '),
      negeri,
    ]
      .filter(Boolean)
      .join(', ')
      .toUpperCase() || '-';

    const infoIbu = [
      `Nama: ${(c.namaIbu || '-').toUpperCase()}`,
      `No. KP: ${c.icIbu || '-'}`,
      `No. Tel: ${c.telefonIbu || '-'}`,
      c.pekerjaanIbu ? `Pekerjaan: ${c.pekerjaanIbu.toUpperCase()}` : null,
    ]
      .filter(Boolean)
      .join('\n');

    const infoAyah = [
      `Nama: ${(c.namaBapa || '-').toUpperCase()}`,
      `No. KP: ${c.icBapa || '-'}`,
      `No. Tel: ${c.telefonBapa || '-'}`,
      c.pekerjaanBapa ? `Pekerjaan: ${c.pekerjaanBapa.toUpperCase()}` : null,
    ]
      .filter(Boolean)
      .join('\n');

    const respondLabel =
      c.maklumBalasTawaran === 'TERIMA'
        ? 'TERIMA TAWARAN'
        : c.maklumBalasTawaran === 'TOLAK'
        ? 'TOLAK TAWARAN'
        : c.maklumBalasTawaran === 'TERBATAL'
        ? 'TERBATAL'
        : 'BELUM RESPON';

    return [
      idx + 1,
      (c.name || '-').toUpperCase(),
      c.ic || '-',
      alamatPenuh,
      infoIbu,
      infoAyah,
      respondLabel,
    ];
  });

  // Jumlah lebar lajur = 8 + 48 + 26 + 58 + 57 + 57 + 25 = 279 mm
  // Margin kiri 9mm + kanan 9mm = 18mm -> 279 + 18 = 297mm (Tepat lebar A4 Landscape)
  autoTable(doc, {
    startY: 23.5,
    margin: { left: 9, right: 9, top: 10, bottom: 10 },
    theme: 'grid',
    styles: {
      fontSize: 7.2,
      cellPadding: 1.8,
      textColor: [15, 23, 42],
      lineColor: [203, 213, 225],
      lineWidth: 0.2,
      overflow: 'linebreak',
      valign: 'middle',
    },
    headStyles: {
      fillColor: [6, 78, 59],
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      halign: 'center',
      valign: 'middle',
      fontSize: 7.5,
      cellPadding: 2,
    },
    columnStyles: {
      0: { halign: 'center', cellWidth: 8 },
      1: { cellWidth: 48, fontStyle: 'bold' },
      2: { halign: 'center', cellWidth: 26, fontStyle: 'bold' },
      3: { cellWidth: 58 },
      4: { cellWidth: 57 },
      5: { cellWidth: 57 },
      6: { halign: 'center', cellWidth: 25, fontStyle: 'bold' },
    },
    head: [
      [
        'Bil',
        'Nama Penuh Calon',
        'IC',
        'Alamat',
        'Maklumat Ibu',
        'Maklumat Ayah / Penjaga',
        'Respond',
      ],
    ],
    body: tableRows,
  });

  const safeName = options.filename.endsWith('.pdf') ? options.filename : `${options.filename}.pdf`;
  doc.save(safeName);
}
