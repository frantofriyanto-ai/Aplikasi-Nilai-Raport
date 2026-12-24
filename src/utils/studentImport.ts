import * as XLSX from 'xlsx';
import { ALL_SUBJECT_KEYS, createInitialTpGrades } from '../data/defaultData';
import { StudentRecord, SubjectKey, TpConfigMap } from '../types/school';

export interface ImportedStudentDraft {
  nis: string;
  nisn: string;
  nama: string;
  jenisKelamin: 'L' | 'P';
  ekstrakurikuler: string;
}

function normalizeJk(raw: unknown): 'L' | 'P' {
  const s = String(raw || '').trim().toUpperCase();
  if (s === 'P' || s.startsWith('PEREMPUAN') || s === 'PR' || s === 'W') {
    return 'P';
  }
  return 'L';
}

function mapRowsToDrafts(rows: unknown[][]): ImportedStudentDraft[] {
  const nonEmpty = rows.filter((row) =>
    Array.isArray(row) && row.some((cell) => String(cell ?? '').trim() !== '')
  );
  if (nonEmpty.length === 0) return [];

  // Deteksi baris header jika mengandung kata kunci seperti "nama"
  const firstRowLower = nonEmpty[0].map((c) => String(c ?? '').trim().toLowerCase());
  const namaHeaderIdx = firstRowLower.findIndex(
    (h) => h === 'nama' || h === 'nama siswa' || h === 'nama lengkap' || h === 'peserta didik' || h.includes('nama')
  );

  let startIdx = 0;
  let colMap = {
    nis: -1,
    nisn: -1,
    nama: -1,
    jk: -1,
    ekskul: -1,
  };

  if (namaHeaderIdx !== -1) {
    startIdx = 1;
    colMap.nama = namaHeaderIdx;
    firstRowLower.forEach((h, idx) => {
      if (idx === colMap.nama) return;
      if (h === 'nis' || h === 'no induk') colMap.nis = idx;
      else if (h === 'nisn') colMap.nisn = idx;
      else if (h === 'l/p' || h === 'jk' || h.includes('kelamin') || h === 'gender') colMap.jk = idx;
      else if (h.includes('ekskul') || h.includes('ekstra')) colMap.ekskul = idx;
    });
  } else {
    // Tanpa header: tebak berdasarkan jumlah kolom
    const colCount = nonEmpty[0].length;
    if (colCount === 1) {
      colMap.nama = 0;
    } else if (colCount === 2) {
      // Bisa [NIS, Nama] atau [Nama, L/P]
      const secondIsJk = ['L', 'P', 'LAKI-LAKI', 'PEREMPUAN'].includes(
        String(nonEmpty[0][1] ?? '').trim().toUpperCase()
      );
      if (secondIsJk) {
        colMap.nama = 0;
        colMap.jk = 1;
      } else {
        colMap.nis = 0;
        colMap.nama = 1;
      }
    } else if (colCount === 3) {
      colMap.nis = 0;
      colMap.nama = 1;
      colMap.jk = 2;
    } else {
      // 4+ kolom: asumsi [NIS, NISN, Nama, L/P, Ekskul?] atau [No, NIS, Nama, L/P]
      const col0IsSmallNum = /^\d{1,2}$/.test(String(nonEmpty[0][0] ?? '').trim());
      if (col0IsSmallNum && colCount >= 4) {
        colMap.nis = 1;
        colMap.nama = 2;
        colMap.jk = 3;
        if (colCount >= 5) colMap.ekskul = 4;
      } else {
        colMap.nis = 0;
        colMap.nisn = 1;
        colMap.nama = 2;
        colMap.jk = 3;
        if (colCount >= 5) colMap.ekskul = 4;
      }
    }
  }

  const drafts: ImportedStudentDraft[] = [];
  for (let i = startIdx; i < nonEmpty.length; i++) {
    const row = nonEmpty[i];
    const namaRaw = colMap.nama >= 0 ? String(row[colMap.nama] ?? '').trim() : '';
    if (!namaRaw) continue;

    const seq = drafts.length + 1;
    const nisRaw = colMap.nis >= 0 ? String(row[colMap.nis] ?? '').trim() : '';
    const nisnRaw = colMap.nisn >= 0 ? String(row[colMap.nisn] ?? '').trim() : '';
    const jkRaw = colMap.jk >= 0 ? row[colMap.jk] : 'L';
    const ekskulRaw = colMap.ekskul >= 0 ? String(row[colMap.ekskul] ?? '').trim() : '';

    drafts.push({
      nis: nisRaw || `242502${String(seq).padStart(3, '0')}`,
      nisn: nisnRaw || '-',
      nama: namaRaw,
      jenisKelamin: normalizeJk(jkRaw),
      ekstrakurikuler: ekskulRaw || 'Pramuka',
    });
  }

  return drafts;
}

export async function parseStudentExcelOrCsv(file: File): Promise<ImportedStudentDraft[]> {
  const buffer = await file.arrayBuffer();
  const workbook = XLSX.read(buffer, { type: 'array' });
  const firstSheetName = workbook.SheetNames[0];
  if (!firstSheetName) return [];
  const sheet = workbook.Sheets[firstSheetName];
  const rows = XLSX.utils.sheet_to_json<unknown[]>(sheet, { header: 1, defval: '' });
  return mapRowsToDrafts(rows);
}

export function parseStudentPastedText(text: string): ImportedStudentDraft[] {
  const lines = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  if (lines.length === 0) return [];

  const rows = lines.map((line) => {
    if (line.includes('\t')) return line.split('\t').map((c) => c.trim());
    if (line.includes(';')) return line.split(';').map((c) => c.trim());
    if (line.includes(',')) return line.split(',').map((c) => c.trim());
    return [line];
  });

  return mapRowsToDrafts(rows);
}

export function buildStudentsFromDrafts(
  drafts: ImportedStudentDraft[],
  tpConfig: TpConfigMap,
  bobotPsas = 30,
  bobotKehadiran = 10,
  bobotPerilaku = 10,
  bobotKerapihan = 10,
  absenIntegratedSubjects: SubjectKey[] = ALL_SUBJECT_KEYS
): StudentRecord[] {
  const now = Date.now();
  return drafts.map((d, idx) => {
    const { tpGrades, psasGrades, grades } = createInitialTpGrades(
      tpConfig,
      80,
      bobotPsas,
      bobotKehadiran,
      100,
      bobotPerilaku,
      85,
      bobotKerapihan,
      85,
      absenIntegratedSubjects
    );
    return {
      id: `s-${now}-${idx}`,
      nis: d.nis,
      nisn: d.nisn,
      nama: d.nama,
      jenisKelamin: d.jenisKelamin,
      grades,
      tpGrades,
      psasGrades,
      attendance: { sakit: 0, izin: 0, alpa: 0 },
      perilaku: 'Baik',
      kerapihan: 'Baik',
      ekstrakurikuler: d.ekstrakurikuler || 'Pramuka',
      predikatEkskul: 'Baik',
      catatanWali: 'Menunjukkan sikap belajar yang baik dan terus berusaha meningkatkan prestasi.',
    };
  });
}

export function downloadStudentImportTemplate(): void {
  const wb = XLSX.utils.book_new();
  const rows = [
    ['NIS', 'NISN', 'Nama Siswa', 'L/P', 'Ekstrakurikuler'],
    ['242501009', '0154829109', 'Kirana Larasati', 'P', 'Pramuka & Tari'],
    ['242501010', '0154829110', 'Naufal Azka Ramadhan', 'L', 'Pramuka & Futsal'],
    ['242501011', '0154829111', 'Zahra Aulia Putri', 'P', 'Pramuka'],
  ];
  const ws = XLSX.utils.aoa_to_sheet(rows);
  ws['!cols'] = [{ wch: 14 }, { wch: 14 }, { wch: 30 }, { wch: 8 }, { wch: 24 }];
  XLSX.utils.book_append_sheet(wb, ws, 'Template Siswa');
  XLSX.writeFile(wb, 'Template_Import_Siswa_SD.xlsx');
}
