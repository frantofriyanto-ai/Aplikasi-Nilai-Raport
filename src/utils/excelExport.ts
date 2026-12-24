import * as XLSX from 'xlsx';
import {
  SUBJECTS,
  calculateAttendanceRate,
  calculateAverageScore,
  calculatePresentDays,
  calculateTotalScore,
  computeTpAverage,
  getPredikat,
  isSubjectIntegratedWithAbsen,
  normalizeAttitudeRating,
  normalizeGradeWeights,
} from '../data/defaultData';
import { SchoolSettings, StudentRecord, SubjectKey, TpConfigMap } from '../types/school';

export function exportGradebookToExcel(
  students: StudentRecord[],
  settings: SchoolSettings,
  tpConfig: TpConfigMap
): void {
  const wb = XLSX.utils.book_new();
  const w = normalizeGradeWeights(
    settings.bobotPsas,
    settings.bobotKehadiran,
    settings.bobotPerilaku,
    settings.bobotKerapihan
  );
  const { bobotTp, bobotPsas, bobotKehadiran, bobotPerilaku, bobotKerapihan } = w;

  // Sheet 1: Daftar Nilai Siswa (Rekap Nilai Akhir 10 Mapel)
  const nilaiHeader = [
    'No',
    'NIS',
    'NISN',
    'Nama Siswa',
    'L/P',
    ...SUBJECTS.map((s) => s.shortLabel),
    'Jumlah',
    'Rata-rata',
    'Predikat',
    'Kehadiran (%)',
    'Perilaku',
    'Kerapihan',
  ];

  const nilaiRows = students.map((student, index) => {
    const total = calculateTotalScore(student);
    const avg = Number(calculateAverageScore(student).toFixed(2));
    const predikat = getPredikat(avg, settings.kktp);
    const rate = Number(calculateAttendanceRate(student, settings.hariEfektif).toFixed(1));
    return [
      index + 1,
      student.nis,
      student.nisn,
      student.nama,
      student.jenisKelamin,
      ...SUBJECTS.map((s) => student.grades[s.key]),
      total,
      avg,
      `${predikat.huruf} (${predikat.label})`,
      rate,
      normalizeAttitudeRating(student.perilaku),
      normalizeAttitudeRating(student.kerapihan),
    ];
  });

  const avgRow: (string | number)[] = [
    '',
    '',
    '',
    'Rata-rata Kelas',
    '',
    ...SUBJECTS.map((s) => {
      if (students.length === 0) return 0;
      const sum = students.reduce((acc, st) => acc + st.grades[s.key], 0);
      return Number((sum / students.length).toFixed(1));
    }),
    students.length > 0
      ? Number(
          (
            students.reduce((acc, st) => acc + calculateTotalScore(st), 0) / students.length
          ).toFixed(1)
        )
      : 0,
    students.length > 0
      ? Number(
          (
            students.reduce((acc, st) => acc + calculateAverageScore(st), 0) / students.length
          ).toFixed(2)
        )
      : 0,
    '',
    students.length > 0
      ? Number(
          (
            students.reduce(
              (acc, st) => acc + calculateAttendanceRate(st, settings.hariEfektif),
              0
            ) / students.length
          ).toFixed(1)
        )
      : 100,
    '',
    '',
  ];

  const nilaiSheetData = [
    [`DAFTAR NILAI SISWA (REKAP) - ${settings.namaSekolah.toUpperCase()}`],
    [
      `Kelas: ${settings.kelas} | Fase: ${settings.fase} | Semester: ${settings.semester} | TA: ${settings.tahunAjaran} | KKTP: ${settings.kktp} | Bobot: ${bobotTp}% TP + ${bobotPsas}% PSAS + ${bobotKehadiran}% Kehadiran + ${bobotPerilaku}% Perilaku + ${bobotKerapihan}% Kerapihan`,
    ],
    [],
    nilaiHeader,
    ...nilaiRows,
    avgRow,
  ];

  const wsNilai = XLSX.utils.aoa_to_sheet(nilaiSheetData);
  wsNilai['!cols'] = [
    { wch: 5 },
    { wch: 12 },
    { wch: 13 },
    { wch: 28 },
    { wch: 5 },
    ...SUBJECTS.map(() => ({ wch: 12 })),
    { wch: 10 },
    { wch: 11 },
    { wch: 20 },
    { wch: 14 },
    { wch: 18 },
    { wch: 18 },
  ];
  XLSX.utils.book_append_sheet(wb, wsNilai, 'Daftar Nilai');

  // Sheet 2: Nilai per Tujuan Pembelajaran (TP) & PSAS
  const maxTpCount = Math.max(1, ...SUBJECTS.map((s) => tpConfig[s.key]?.length || 0));
  const tpColsHeader = Array.from({ length: maxTpCount }, (_, i) => `TP ${i + 1}`);
  const tpHeader = [
    'No',
    'NIS',
    'Nama Siswa',
    'Mata Pelajaran',
    ...tpColsHeader,
    'Rata-rata TP',
    'PSAS',
    'Integrasi Absen',
    'Kehadiran (%)',
    'Perilaku',
    'Kerapihan',
    'Nilai Akhir Mapel',
    'Predikat',
  ];

  const tpRows: (string | number)[][] = [];
  let rowNum = 1;
  for (const sub of SUBJECTS) {
    const tps = tpConfig[sub.key] || [];
    const usesAbsen = isSubjectIntegratedWithAbsen(sub.key, settings.absenIntegratedSubjects);
    for (const student of students) {
      const score = student.grades[sub.key];
      const rataTp = Number(
        computeTpAverage(student.tpGrades?.[sub.key], tps, score).toFixed(1)
      );
      const psas = student.psasGrades?.[sub.key] ?? score;
      const attPct = Number(
        calculateAttendanceRate(student, settings.hariEfektif).toFixed(1)
      );
      const pred = getPredikat(score, settings.kktp);
      const tpCells = Array.from({ length: maxTpCount }, (_, i) => {
        const tp = tps[i];
        if (!tp) return '';
        return student.tpGrades?.[sub.key]?.[tp.id] ?? score;
      });
      tpRows.push([
        rowNum++,
        student.nis,
        student.nama,
        sub.fullName,
        ...tpCells,
        rataTp,
        psas,
        usesAbsen
          ? `Ya (Hadir ${bobotKehadiran}% + Sikap ${bobotPerilaku + bobotKerapihan}%)`
          : 'Tidak (0%)',
        attPct,
        normalizeAttitudeRating(student.perilaku),
        normalizeAttitudeRating(student.kerapihan),
        score,
        `${pred.huruf} (${pred.label})`,
      ]);
    }
  }

  const wsTp = XLSX.utils.aoa_to_sheet([
    [`RINCIAN NILAI PER TP & PSAS - ${settings.namaSekolah.toUpperCase()}`],
    [
      `Kelas: ${settings.kelas} | Semester: ${settings.semester} | TA: ${settings.tahunAjaran} | Bobot: ${bobotTp}% TP + ${bobotPsas}% PSAS + ${bobotKehadiran}% Kehadiran + ${bobotPerilaku}% Perilaku + ${bobotKerapihan}% Kerapihan`,
    ],
    [],
    tpHeader,
    ...tpRows,
  ]);
  wsTp['!cols'] = [
    { wch: 5 },
    { wch: 12 },
    { wch: 26 },
    { wch: 36 },
    ...tpColsHeader.map(() => ({ wch: 8 })),
    { wch: 13 },
    { wch: 9 },
    { wch: 16 },
    { wch: 14 },
    { wch: 18 },
    { wch: 18 },
    { wch: 16 },
    { wch: 20 },
  ];
  XLSX.utils.book_append_sheet(wb, wsTp, 'Nilai TP & PSAS');

  // Sheet 3: Rekap Nilai PSAS 10 Mapel
  const psasHeader = [
    'No',
    'NIS',
    'Nama Siswa',
    'L/P',
    ...SUBJECTS.map((s) => s.shortLabel),
    'Rata-rata PSAS',
  ];
  const psasRows = students.map((student, idx) => {
    const vals = SUBJECTS.map((s) => student.psasGrades?.[s.key] ?? student.grades[s.key]);
    const avgPsas = Number((vals.reduce((a, b) => a + b, 0) / SUBJECTS.length).toFixed(2));
    return [idx + 1, student.nis, student.nama, student.jenisKelamin, ...vals, avgPsas];
  });
  const wsPsas = XLSX.utils.aoa_to_sheet([
    [`REKAP NILAI PSAS (PENILAIAN SUMATIF AKHIR SEMESTER) - ${settings.namaSekolah.toUpperCase()}`],
    [`Kelas: ${settings.kelas} | Semester: ${settings.semester} | TA: ${settings.tahunAjaran}`],
    [],
    psasHeader,
    ...psasRows,
  ]);
  wsPsas['!cols'] = [
    { wch: 5 },
    { wch: 12 },
    { wch: 28 },
    { wch: 5 },
    ...SUBJECTS.map(() => ({ wch: 12 })),
    { wch: 15 },
  ];
  XLSX.utils.book_append_sheet(wb, wsPsas, 'Nilai PSAS');

  // Sheet 4: Daftar Deskripsi TP
  const masterTpHeader = ['Mata Pelajaran', 'Kode TP', 'Deskripsi Tujuan Pembelajaran'];
  const masterTpRows: string[][] = [];
  for (const sub of SUBJECTS) {
    for (const tp of tpConfig[sub.key] || []) {
      masterTpRows.push([sub.fullName, tp.kode, tp.deskripsi]);
    }
  }
  const wsMasterTp = XLSX.utils.aoa_to_sheet([
    [`DAFTAR TUJUAN PEMBELAJARAN (TP) - ${settings.namaSekolah.toUpperCase()}`],
    [],
    masterTpHeader,
    ...masterTpRows,
  ]);
  wsMasterTp['!cols'] = [{ wch: 36 }, { wch: 10 }, { wch: 70 }];
  XLSX.utils.book_append_sheet(wb, wsMasterTp, 'Daftar TP');

  // Sheet 5: Absensi & Sikap Siswa
  const absenHeader = [
    'No',
    'NIS',
    'Nama Siswa',
    'L/P',
    'Sakit (S)',
    'Izin (I)',
    'Tanpa Keterangan (A)',
    'Total Tidak Hadir',
    'Hari Efektif',
    'Total Hadir',
    'Persentase Kehadiran (%)',
    'Perilaku',
    'Kerapihan',
  ];

  const absenRows = students.map((student, index) => {
    const s = student.attendance.sakit;
    const i = student.attendance.izin;
    const a = student.attendance.alpa;
    const hadir = calculatePresentDays(student, settings.hariEfektif);
    const rate = Number(calculateAttendanceRate(student, settings.hariEfektif).toFixed(1));
    return [
      index + 1,
      student.nis,
      student.nama,
      student.jenisKelamin,
      s,
      i,
      a,
      s + i + a,
      settings.hariEfektif,
      hadir,
      rate,
      normalizeAttitudeRating(student.perilaku),
      normalizeAttitudeRating(student.kerapihan),
    ];
  });

  const wsAbsen = XLSX.utils.aoa_to_sheet([
    [`REKAP ABSENSI & SIKAP SISWA - ${settings.namaSekolah.toUpperCase()}`],
    [
      `Kelas: ${settings.kelas} | Semester: ${settings.semester} | Tahun Ajaran: ${settings.tahunAjaran} | Hari Efektif: ${settings.hariEfektif} hari`,
    ],
    [],
    absenHeader,
    ...absenRows,
  ]);
  wsAbsen['!cols'] = [
    { wch: 5 },
    { wch: 12 },
    { wch: 28 },
    { wch: 5 },
    { wch: 11 },
    { wch: 11 },
    { wch: 21 },
    { wch: 18 },
    { wch: 13 },
    { wch: 13 },
    { wch: 24 },
    { wch: 18 },
    { wch: 18 },
  ];
  XLSX.utils.book_append_sheet(wb, wsAbsen, 'Absensi & Sikap');

  // Sheet 6: Profil & Catatan Rapor
  const profilHeader = [
    'No',
    'NIS',
    'NISN',
    'Nama Siswa',
    'Ekstrakurikuler',
    'Predikat Ekskul',
    'Catatan Wali Kelas',
  ];
  const profilRows = students.map((st, idx) => [
    idx + 1,
    st.nis,
    st.nisn,
    st.nama,
    st.ekstrakurikuler,
    st.predikatEkskul,
    st.catatanWali,
  ]);

  const wsProfil = XLSX.utils.aoa_to_sheet([
    [`INFORMASI SEKOLAH & CATATAN RAPOR`],
    [`Sekolah: ${settings.namaSekolah} (NPSN: ${settings.npsn})`],
    [`Alamat: ${settings.alamatSekolah}`],
    [`Wali Kelas: ${settings.waliKelas} (NIP: ${settings.nipWaliKelas})`],
    [`Kepala Sekolah: ${settings.kepalaSekolah} (NIP: ${settings.nipKepalaSekolah})`],
    [],
    profilHeader,
    ...profilRows,
  ]);
  wsProfil['!cols'] = [
    { wch: 5 },
    { wch: 12 },
    { wch: 13 },
    { wch: 28 },
    { wch: 26 },
    { wch: 16 },
    { wch: 55 },
  ];
  XLSX.utils.book_append_sheet(wb, wsProfil, 'Catatan Rapor');

  const safeClass = settings.kelas.replace(/[^a-zA-Z0-9_-]/g, '_');

  // Sheet 7: Rekap Ketercapaian TP (T / R)
  const statusTpHeader = [
    'No',
    'NISN',
    'Nama Siswa',
    'Mata Pelajaran',
    'Nilai Rapor',
    ...tpColsHeader,
    'Jumlah T',
    'Jumlah R',
    'Validasi Nilai',
  ];
  const statusTpRows: (string | number)[][] = [];
  let statusRowNum = 1;
  for (const sub of SUBJECTS) {
    const tps = tpConfig[sub.key] || [];
    for (const student of students) {
      const finalVal = student.grades[sub.key] ?? 0;
      let countT = 0;
      let countR = 0;
      const statusCells = Array.from({ length: maxTpCount }, (_, i) => {
        const tp = tps[i];
        if (!tp) return '';
        const tpVal = student.tpGrades?.[sub.key]?.[tp.id] ?? finalVal;
        const passed = tpVal >= settings.kktp;
        if (passed) countT += 1;
        else countR += 1;
        return passed ? 'T' : 'R';
      });
      const isValid =
        finalVal >= 0 &&
        finalVal <= 100 &&
        tps.every((tp) => {
          const v = student.tpGrades?.[sub.key]?.[tp.id] ?? finalVal;
          return v >= 0 && v <= 100;
        });
      statusTpRows.push([
        statusRowNum++,
        student.nisn,
        student.nama,
        sub.fullName,
        finalVal,
        ...statusCells,
        countT,
        countR,
        isValid ? 'Valid' : 'Cek Nilai',
      ]);
    }
  }
  const wsStatusTp = XLSX.utils.aoa_to_sheet([
    [`REKAP TINGKAT KETERCAPAIAN TP (T = LULUS >= ${settings.kktp}, R = TIDAK LULUS < ${settings.kktp})`],
    [`Kelas: ${settings.kelas} | Semester: ${settings.semester} | Tahun Ajaran: ${settings.tahunAjaran}`],
    [],
    statusTpHeader,
    ...statusTpRows,
  ]);
  wsStatusTp['!cols'] = [
    { wch: 5 },
    { wch: 13 },
    { wch: 28 },
    { wch: 36 },
    { wch: 12 },
    ...tpColsHeader.map(() => ({ wch: 8 })),
    { wch: 10 },
    { wch: 10 },
    { wch: 14 },
  ];
  XLSX.utils.book_append_sheet(wb, wsStatusTp, 'Ketercapaian TP (T-R)');

  const filename = `Daftar_Nilai_TP_PSAS_SD_${safeClass}.xlsx`;
  XLSX.writeFile(wb, filename);
}

export function exportERaporFormatExcel(
  students: StudentRecord[],
  settings: SchoolSettings,
  tpConfig: TpConfigMap,
  subjectKey: SubjectKey
): void {
  const sub = SUBJECTS.find((s) => s.key === subjectKey) || SUBJECTS[0];
  const tps = tpConfig[subjectKey] || [];
  const wb = XLSX.utils.book_new();

  const headerRow1: string[] = [
    'NO',
    'NISN',
    'NAMA SISWA',
    'NILAI RAPOR',
    'TINGKAT KETERCAPAIAN TP',
    ...Array.from({ length: Math.max(0, tps.length - 1) }, () => ''),
    'VALIDASI NILAI',
  ];
  const headerRow2: string[] = [
    '',
    '',
    '',
    '',
    ...tps.map((tp) => tp.kode),
    '',
  ];

  const dataRows = students.map((student, index) => {
    const finalVal = student.grades[subjectKey] ?? 0;
    const tpFlags = tps.map((tp) => {
      const tpVal = student.tpGrades?.[subjectKey]?.[tp.id] ?? finalVal;
      return tpVal >= settings.kktp ? 'T' : 'R';
    });
    const isValid =
      finalVal >= 0 &&
      finalVal <= 100 &&
      tps.every((tp) => {
        const v = student.tpGrades?.[subjectKey]?.[tp.id] ?? finalVal;
        return v >= 0 && v <= 100;
      });
    return [
      index + 1,
      student.nisn,
      student.nama,
      finalVal,
      ...tpFlags,
      isValid ? 'Valid' : 'Cek Nilai',
    ];
  });

  const ws = XLSX.utils.aoa_to_sheet([
    [`FORMAT IMPORT NILAI RAPOR ${sub.fullName.toUpperCase()} , KELAS ${settings.kelas.toUpperCase()}`],
    [],
    headerRow1,
    headerRow2,
    ...dataRows,
  ]);

  const tpStartCol = 4;
  const tpEndCol = 4 + Math.max(1, tps.length) - 1;
  const validCol = tpEndCol + 1;

  ws['!merges'] = [
    { s: { r: 0, c: 0 }, e: { r: 0, c: validCol } },
    { s: { r: 2, c: 0 }, e: { r: 3, c: 0 } },
    { s: { r: 2, c: 1 }, e: { r: 3, c: 1 } },
    { s: { r: 2, c: 2 }, e: { r: 3, c: 2 } },
    { s: { r: 2, c: 3 }, e: { r: 3, c: 3 } },
    { s: { r: 2, c: tpStartCol }, e: { r: 2, c: tpEndCol } },
    { s: { r: 2, c: validCol }, e: { r: 3, c: validCol } },
  ];

  ws['!cols'] = [
    { wch: 5 },
    { wch: 14 },
    { wch: 28 },
    { wch: 13 },
    ...tps.map(() => ({ wch: 9 })),
    { wch: 15 },
  ];

  XLSX.utils.book_append_sheet(wb, ws, 'Worksheet');
  const safeClass = settings.kelas.replace(/[^a-zA-Z0-9_-]/g, '_');
  const safeSubject = sub.fullName.replace(/[^a-zA-Z0-9_-]/g, '_');
  XLSX.writeFile(wb, `f_nilai_${safeClass}_${safeSubject}.xlsx`);
}
