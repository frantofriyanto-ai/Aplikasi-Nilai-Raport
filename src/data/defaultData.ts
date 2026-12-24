import {
  AttitudeRating,
  GradesMap,
  SchoolSettings,
  StudentRecord,
  StudentTpGradesMap,
  SubjectDefinition,
  SubjectKey,
  TpConfigMap,
  TujuanPembelajaran,
} from '../types/school';

export const ATTITUDE_OPTIONS: AttitudeRating[] = [
  'Perlu Bimbingan',
  'Cukup',
  'Baik',
  'Sangat Baik',
];

export function normalizeAttitudeRating(raw: unknown): AttitudeRating {
  const s = String(raw ?? '').trim().toLowerCase();
  if (s === 'sangat baik' || s === 'sb' || s === 'a') return 'Sangat Baik';
  if (s === 'cukup' || s === 'c') return 'Cukup';
  if (s === 'perlu bimbingan' || s === 'pb' || s === 'kurang' || s === 'd') return 'Perlu Bimbingan';
  return 'Baik';
}

export function getAttitudeScore(rating?: string): number {
  const norm = normalizeAttitudeRating(rating);
  if (norm === 'Sangat Baik') return 95;
  if (norm === 'Baik') return 85;
  if (norm === 'Cukup') return 75;
  return 60;
}

export function normalizeGradeWeights(
  bobotPsas = 30,
  bobotKehadiran = 10,
  bobotPerilaku = 10,
  bobotKerapihan = 10
): {
  bobotTp: number;
  bobotPsas: number;
  bobotKehadiran: number;
  bobotPerilaku: number;
  bobotKerapihan: number;
} {
  const p = Math.max(0, Math.min(100, Number.isFinite(Number(bobotPsas)) ? Number(bobotPsas) : 30));
  const k = Math.max(0, Math.min(100 - p, Number.isFinite(Number(bobotKehadiran)) ? Number(bobotKehadiran) : 10));
  const pr = Math.max(0, Math.min(100 - p - k, Number.isFinite(Number(bobotPerilaku)) ? Number(bobotPerilaku) : 10));
  const kr = Math.max(0, Math.min(100 - p - k - pr, Number.isFinite(Number(bobotKerapihan)) ? Number(bobotKerapihan) : 10));
  const tp = Math.max(0, 100 - p - k - pr - kr);
  return {
    bobotTp: tp,
    bobotPsas: p,
    bobotKehadiran: k,
    bobotPerilaku: pr,
    bobotKerapihan: kr,
  };
}

export const SUBJECTS: SubjectDefinition[] = [
  { key: 'agama', shortLabel: 'Agama', fullName: 'Pendidikan Agama dan Budi Pekerti', group: 'Intrakurikuler' },
  { key: 'pkn', shortLabel: 'PKN', fullName: 'Pendidikan Pancasila (PKN)', group: 'Intrakurikuler' },
  { key: 'bindo', shortLabel: 'B. Indo', fullName: 'Bahasa Indonesia', group: 'Intrakurikuler' },
  { key: 'matematika', shortLabel: 'MTK', fullName: 'Matematika', group: 'Intrakurikuler' },
  { key: 'ipas', shortLabel: 'IPAS', fullName: 'Ilmu Pengetahuan Alam dan Sosial (IPAS)', group: 'Intrakurikuler' },
  { key: 'seni', shortLabel: 'Seni', fullName: 'Seni dan Budaya', group: 'Intrakurikuler' },
  { key: 'pjok', shortLabel: 'PJOK', fullName: 'Pendidikan Jasmani, Olahraga, dan Kesehatan', group: 'Intrakurikuler' },
  { key: 'binggris', shortLabel: 'B. Ing', fullName: 'Bahasa Inggris', group: 'Intrakurikuler' },
  { key: 'bsunda', shortLabel: 'B. Sunda', fullName: 'Bahasa Sunda', group: 'Muatan Lokal' },
  { key: 'kokurikuler', shortLabel: 'Kokurikuler', fullName: 'Kokurikuler (Projek Penguatan Profil Pelajar)', group: 'Kokurikuler' },
];

export const ALL_SUBJECT_KEYS: SubjectKey[] = SUBJECTS.map((s) => s.key);

export function normalizeAbsenIntegratedSubjects(raw: unknown): SubjectKey[] {
  if (raw === undefined || raw === null) return [...ALL_SUBJECT_KEYS];
  if (Array.isArray(raw)) {
    return raw.filter((k): k is SubjectKey => ALL_SUBJECT_KEYS.includes(k as SubjectKey));
  }
  const str = String(raw).trim();
  if (!str || str.toLowerCase() === 'semua' || str.toLowerCase() === 'all') {
    return [...ALL_SUBJECT_KEYS];
  }
  if (str.toLowerCase() === 'none' || str.toLowerCase() === 'tidak ada' || str === '-') {
    return [];
  }
  return str
    .split(',')
    .map((s) => s.trim() as SubjectKey)
    .filter((k) => ALL_SUBJECT_KEYS.includes(k));
}

export function isSubjectIntegratedWithAbsen(
  subjectKey: SubjectKey,
  integratedSubjects?: SubjectKey[]
): boolean {
  if (!integratedSubjects) return true;
  return integratedSubjects.includes(subjectKey);
}

export const DEFAULT_TP_CONFIG: TpConfigMap = {
  agama: [
    { id: 'agama-tp1', kode: 'TP 1', deskripsi: 'Membaca dan memahami makna ayat/doa pilihan dengan tartil dan benar' },
    { id: 'agama-tp2', kode: 'TP 2', deskripsi: 'Meneladani akhlak terpuji dalam kehidupan sehari-hari di sekolah dan rumah' },
    { id: 'agama-tp3', kode: 'TP 3', deskripsi: 'Mempraktikkan tata cara ibadah wajib dan sunnah secara tertib' },
  ],
  pkn: [
    { id: 'pkn-tp1', kode: 'TP 1', deskripsi: 'Mengidentifikasi nilai-nilai Pancasila dalam kehidupan bermasyarakat' },
    { id: 'pkn-tp2', kode: 'TP 2', deskripsi: 'Memahami norma, aturan, hak, dan kewajiban sebagai warga sekolah' },
    { id: 'pkn-tp3', kode: 'TP 3', deskripsi: 'Menunjukkan sikap toleransi dan menghargai keberagaman budaya Indonesia' },
  ],
  bindo: [
    { id: 'bindo-tp1', kode: 'TP 1', deskripsi: 'Menentukan ide pokok dan informasi penting dari teks bacaan' },
    { id: 'bindo-tp2', kode: 'TP 2', deskripsi: 'Menulis teks narasi dan deskripsi menggunakan ejaan yang tepat' },
    { id: 'bindo-tp3', kode: 'TP 3', deskripsi: 'Menyampaikan pendapat dan hasil diskusi secara lisan dengan santun' },
  ],
  matematika: [
    { id: 'matematika-tp1', kode: 'TP 1', deskripsi: 'Menyelesaikan operasi hitung bilangan cacah dan pecahan dalam soal cerita' },
    { id: 'matematika-tp2', kode: 'TP 2', deskripsi: 'Menghitung keliling, luas bangun datar, dan satuan pengukuran baku' },
    { id: 'matematika-tp3', kode: 'TP 3', deskripsi: 'Membaca dan menyajikan data sederhana dalam bentuk tabel dan diagram' },
  ],
  ipas: [
    { id: 'ipas-tp1', kode: 'TP 1', deskripsi: 'Menjelaskan sistem pernapasan, pencernaan, dan cara menjaga kesehatan organ' },
    { id: 'ipas-tp2', kode: 'TP 2', deskripsi: 'Menganalisis hubungan antarmakhluk hidup dalam ekosistem dan rantai makanan' },
    { id: 'ipas-tp3', kode: 'TP 3', deskripsi: 'Mengidentifikasi kondisi geografis, kekayaan alam, dan sejarah daerah sekitar' },
  ],
  seni: [
    { id: 'seni-tp1', kode: 'TP 1', deskripsi: 'Mengenal unsur rupa, ritme, dan pola ragam hias Nusantara' },
    { id: 'seni-tp2', kode: 'TP 2', deskripsi: 'Membuat karya seni rupa dua atau tiga dimensi secara kreatif' },
    { id: 'seni-tp3', kode: 'TP 3', deskripsi: 'Menyanyikan lagu daerah dengan tempo dan ekspresi yang sesuai' },
  ],
  pjok: [
    { id: 'pjok-tp1', kode: 'TP 1', deskripsi: 'Mempraktikkan variasi gerak dasar lokomotor, non-lokomotor, dan manipulatif' },
    { id: 'pjok-tp2', kode: 'TP 2', deskripsi: 'Menunjukkan sportivitas dan kerja sama dalam permainan bola kecil/besar' },
    { id: 'pjok-tp3', kode: 'TP 3', deskripsi: 'Menerapkan pola hidup bersih, sehat, dan kebugaran jasmani harian' },
  ],
  binggris: [
    { id: 'binggris-tp1', kode: 'TP 1', deskripsi: 'Memahami kosakata dan ungkapan sederhana tentang aktivitas sehari-hari' },
    { id: 'binggris-tp2', kode: 'TP 2', deskripsi: 'Merespons instruksi lisan dan dialog pendek dengan pelafalan tepat' },
    { id: 'binggris-tp3', kode: 'TP 3', deskripsi: 'Menulis kalimat sederhana sesuai konteks gambar dan tema pelajaran' },
  ],
  bsunda: [
    { id: 'bsunda-tp1', kode: 'TP 1', deskripsi: 'Ngaregepkeun jeung mahamkeun eusi carita pondok atawa pupuh Sunda' },
    { id: 'bsunda-tp2', kode: 'TP 2', deskripsi: 'Ngagunakeun tatakrama basa Sunda (undak-usuk basa) kalawan merenah' },
    { id: 'bsunda-tp3', kode: 'TP 3', deskripsi: 'Nulis jeung maca kalimah sederhana dina basa Sunda kalawan bener' },
  ],
  kokurikuler: [
    { id: 'kokurikuler-tp1', kode: 'TP 1', deskripsi: 'Berpartisipasi aktif dan bergotong royong dalam pelaksanaan projek kelas' },
    { id: 'kokurikuler-tp2', kode: 'TP 2', deskripsi: 'Mengembangkan kreativitas dan kemandirian dalam menyelesaikan produk projek' },
    { id: 'kokurikuler-tp3', kode: 'TP 3', deskripsi: 'Mempresentasikan hasil karya projek dan melakukan refleksi diri' },
  ],
};

export const DEFAULT_SCHOOL_SETTINGS: SchoolSettings = {
  namaSekolah: 'SD Negeri 01 Harapan Bangsa',
  npsn: '20219845',
  alamatSekolah: 'Jl. Pendidikan No. 14, Kec. Sukajadi, Kota Bandung',
  kelas: 'V-A (Lima)',
  fase: 'Fase C',
  semester: '1 (Ganjil)',
  tahunAjaran: '2026/2027',
  waliKelas: 'Siti Aminah, S.Pd.SD',
  nipWaliKelas: '19860512 201001 2 014',
  kepalaSekolah: 'Drs. H. Bambang Sudjatmiko, M.Pd',
  nipKepalaSekolah: '19690318 199403 1 006',
  tanggalRapor: '19 Desember 2026',
  kota: 'Bandung',
  kktp: 75,
  hariEfektif: 112,
  bobotPsas: 30,
  bobotKehadiran: 10,
  bobotPerilaku: 10,
  bobotKerapihan: 10,
  absenIntegratedSubjects: ALL_SUBJECT_KEYS,
};

export function computeTpAverage(
  tpMap: Record<string, number> | undefined,
  tps: TujuanPembelajaran[],
  fallback = 0
): number {
  if (!tps || tps.length === 0) return fallback;
  const sum = tps.reduce((acc, tp) => acc + (Number(tpMap?.[tp.id]) || 0), 0);
  return sum / tps.length;
}

export function computeFinalSubjectScore(
  tpMap: Record<string, number> | undefined,
  tps: TujuanPembelajaran[],
  psasScore: number,
  bobotPsas = 30,
  fallback = 0,
  bobotKehadiran = 10,
  attendanceRate = 100,
  bobotPerilaku = 10,
  perilakuScore = 85,
  bobotKerapihan = 10,
  kerapihanScore = 85,
  useAttendance = true
): number {
  const avgTp = computeTpAverage(tpMap, tps, fallback);
  const psas = Math.max(0, Number(psasScore) || 0);
  if (avgTp <= 0 && psas <= 0) return 0;

  const w = normalizeGradeWeights(bobotPsas, bobotKehadiran, bobotPerilaku, bobotKerapihan);
  const effKehadiran = useAttendance ? w.bobotKehadiran : 0;
  const effPerilaku = useAttendance ? w.bobotPerilaku : 0;
  const effKerapihan = useAttendance ? w.bobotKerapihan : 0;
  const effTp = useAttendance
    ? w.bobotTp
    : w.bobotTp + w.bobotKehadiran + w.bobotPerilaku + w.bobotKerapihan;
  const clampedAttendance = Math.max(0, Math.min(100, Number(attendanceRate) || 0));
  const clampedPerilaku = Math.max(0, Math.min(100, Number(perilakuScore) || 0));
  const clampedKerapihan = Math.max(0, Math.min(100, Number(kerapihanScore) || 0));
  const finalVal =
    (avgTp * effTp +
      psas * w.bobotPsas +
      clampedAttendance * effKehadiran +
      clampedPerilaku * effPerilaku +
      clampedKerapihan * effKerapihan) /
    100;
  return Math.round(finalVal);
}

function buildTpAndPsasFromBase(
  baseGrades: GradesMap,
  tpConfig: TpConfigMap,
  seed: number,
  bobotPsas: number,
  bobotKehadiran = 10,
  attendanceRate = 100,
  bobotPerilaku = 10,
  perilakuScore = 85,
  bobotKerapihan = 10,
  kerapihanScore = 85,
  absenIntegratedSubjects: SubjectKey[] = ALL_SUBJECT_KEYS
): { tpGrades: StudentTpGradesMap; psasGrades: GradesMap; syncedGrades: GradesMap } {
  const tpGrades = {} as StudentTpGradesMap;
  const psasGrades = {} as GradesMap;
  const syncedGrades = {} as GradesMap;

  for (const sub of SUBJECTS) {
    const base = baseGrades[sub.key];
    const tps = tpConfig[sub.key];
    const map: Record<string, number> = {};
    const offsets = [-2, 1, 2, -1, 0];

    tps.forEach((tp, idx) => {
      const delta = offsets[(idx + seed) % offsets.length];
      map[tp.id] = Math.max(0, Math.min(100, base + delta));
    });

    const psasDelta = seed % 2 === 0 ? -1 : 1;
    const psasVal = Math.max(0, Math.min(100, base + psasDelta));

    tpGrades[sub.key] = map;
    psasGrades[sub.key] = psasVal;
    syncedGrades[sub.key] = computeFinalSubjectScore(
      map,
      tps,
      psasVal,
      bobotPsas,
      base,
      bobotKehadiran,
      attendanceRate,
      bobotPerilaku,
      perilakuScore,
      bobotKerapihan,
      kerapihanScore,
      isSubjectIntegratedWithAbsen(sub.key, absenIntegratedSubjects)
    );
  }

  return { tpGrades, psasGrades, syncedGrades };
}

interface RawStudentSeed {
  id: string;
  nis: string;
  nisn: string;
  nama: string;
  jenisKelamin: 'L' | 'P';
  grades: GradesMap;
  attendance: { sakit: number; izin: number; alpa: number };
  perilaku: AttitudeRating;
  kerapihan: AttitudeRating;
  ekstrakurikuler: string;
  predikatEkskul: string;
  catatanWali: string;
}

const RAW_STUDENTS: RawStudentSeed[] = [
  {
    id: 's-1',
    nis: '242501001',
    nisn: '0154829101',
    nama: 'Adelia Putri Rahmawati',
    jenisKelamin: 'P',
    grades: { agama: 92, pkn: 89, bindo: 91, matematika: 88, ipas: 90, seni: 94, pjok: 87, binggris: 90, bsunda: 88, kokurikuler: 93 },
    attendance: { sakit: 1, izin: 0, alpa: 0 },
    perilaku: 'Sangat Baik',
    kerapihan: 'Sangat Baik',
    ekstrakurikuler: 'Pramuka & Tari Tradisional',
    predikatEkskul: 'Sangat Baik',
    catatanWali: 'Menunjukkan ketekunan belajar yang sangat baik dan aktif membantu teman dalam kegiatan kokurikuler.',
  },
  {
    id: 's-2',
    nis: '242501002',
    nisn: '0154829102',
    nama: 'Bagas Pratama Nugraha',
    jenisKelamin: 'L',
    grades: { agama: 85, pkn: 82, bindo: 80, matematika: 86, ipas: 84, seni: 81, pjok: 92, binggris: 79, bsunda: 83, kokurikuler: 86 },
    attendance: { sakit: 2, izin: 1, alpa: 0 },
    perilaku: 'Baik',
    kerapihan: 'Baik',
    ekstrakurikuler: 'Pramuka & Futsal',
    predikatEkskul: 'Baik',
    catatanWali: 'Sangat menonjol pada bidang olahraga dan kerja sama tim. Terus tingkatkan ketelitian membaca soal.',
  },
  {
    id: 's-3',
    nis: '242501003',
    nisn: '0154829103',
    nama: 'Citra Kirana Dewi',
    jenisKelamin: 'P',
    grades: { agama: 90, pkn: 88, bindo: 93, matematika: 84, ipas: 87, seni: 92, pjok: 85, binggris: 91, bsunda: 90, kokurikuler: 90 },
    attendance: { sakit: 0, izin: 1, alpa: 0 },
    perilaku: 'Sangat Baik',
    kerapihan: 'Sangat Baik',
    ekstrakurikuler: 'Pramuka & Melukis',
    predikatEkskul: 'Sangat Baik',
    catatanWali: 'Kreatif dalam karya seni dan lancar berkomunikasi baik dalam Bahasa Indonesia maupun Bahasa Sunda.',
  },
  {
    id: 's-4',
    nis: '242501004',
    nisn: '0154829104',
    nama: 'Dimas Aditya Maulana',
    jenisKelamin: 'L',
    grades: { agama: 80, pkn: 78, bindo: 76, matematika: 74, ipas: 77, seni: 82, pjok: 86, binggris: 73, bsunda: 79, kokurikuler: 82 },
    attendance: { sakit: 1, izin: 2, alpa: 1 },
    perilaku: 'Cukup',
    kerapihan: 'Perlu Bimbingan',
    ekstrakurikuler: 'Pramuka',
    predikatEkskul: 'Baik',
    catatanWali: 'Perlu pendampingan rutin pada latihan berhitung Matematika, Bahasa Inggris, serta kedisiplinan kerapihan.',
  },
  {
    id: 's-5',
    nis: '242501005',
    nisn: '0154829105',
    nama: 'Farah Nabila Azzahra',
    jenisKelamin: 'P',
    grades: { agama: 95, pkn: 91, bindo: 92, matematika: 94, ipas: 93, seni: 89, pjok: 86, binggris: 92, bsunda: 89, kokurikuler: 95 },
    attendance: { sakit: 0, izin: 0, alpa: 0 },
    perilaku: 'Sangat Baik',
    kerapihan: 'Sangat Baik',
    ekstrakurikuler: 'Pramuka & Sains Club',
    predikatEkskul: 'Sangat Baik',
    catatanWali: 'Kehadiran penuh 100% dan konsisten menguasai seluruh materi pelajaran dengan sangat memuaskan.',
  },
  {
    id: 's-6',
    nis: '242501006',
    nisn: '0154829106',
    nama: 'Galih Permana Kusuma',
    jenisKelamin: 'L',
    grades: { agama: 84, pkn: 81, bindo: 82, matematika: 79, ipas: 83, seni: 80, pjok: 89, binggris: 78, bsunda: 85, kokurikuler: 84 },
    attendance: { sakit: 2, izin: 0, alpa: 0 },
    perilaku: 'Baik',
    kerapihan: 'Baik',
    ekstrakurikuler: 'Pramuka & Angklung',
    predikatEkskul: 'Baik',
    catatanWali: 'Sikap sopan santun sangat baik dan antusias mengikuti praktik IPAS maupun kesenian daerah.',
  },
  {
    id: 's-7',
    nis: '242501007',
    nisn: '0154829107',
    nama: 'Hana Salma Khairunnisa',
    jenisKelamin: 'P',
    grades: { agama: 88, pkn: 86, bindo: 89, matematika: 83, ipas: 85, seni: 90, pjok: 84, binggris: 87, bsunda: 86, kokurikuler: 88 },
    attendance: { sakit: 1, izin: 1, alpa: 0 },
    perilaku: 'Sangat Baik',
    kerapihan: 'Baik',
    ekstrakurikuler: 'Pramuka & Dokter Kecil',
    predikatEkskul: 'Sangat Baik',
    catatanWali: 'Memiliki kepedulian sosial yang tinggi serta mampu menyampaikan pendapat dengan jelas di kelas.',
  },
  {
    id: 's-8',
    nis: '242501008',
    nisn: '0154829108',
    nama: 'Irfan Hakim Wijaya',
    jenisKelamin: 'L',
    grades: { agama: 83, pkn: 80, bindo: 79, matematika: 85, ipas: 86, seni: 78, pjok: 88, binggris: 81, bsunda: 77, kokurikuler: 85 },
    attendance: { sakit: 0, izin: 2, alpa: 0 },
    perilaku: 'Baik',
    kerapihan: 'Cukup',
    ekstrakurikuler: 'Pramuka & Catur',
    predikatEkskul: 'Baik',
    catatanWali: 'Memiliki rasa ingin tahu tinggi pada eksperimen IPAS dan logika berhitung Matematika.',
  },
];

export const DEFAULT_STUDENTS: StudentRecord[] = RAW_STUDENTS.map((seed, idx) => {
  const absent = seed.attendance.sakit + seed.attendance.izin + seed.attendance.alpa;
  const present = Math.max(0, DEFAULT_SCHOOL_SETTINGS.hariEfektif - absent);
  const attRate = (present / DEFAULT_SCHOOL_SETTINGS.hariEfektif) * 100;
  const { tpGrades, psasGrades, syncedGrades } = buildTpAndPsasFromBase(
    seed.grades,
    DEFAULT_TP_CONFIG,
    idx,
    DEFAULT_SCHOOL_SETTINGS.bobotPsas,
    DEFAULT_SCHOOL_SETTINGS.bobotKehadiran,
    attRate,
    DEFAULT_SCHOOL_SETTINGS.bobotPerilaku,
    getAttitudeScore(seed.perilaku),
    DEFAULT_SCHOOL_SETTINGS.bobotKerapihan,
    getAttitudeScore(seed.kerapihan)
  );
  return {
    ...seed,
    grades: syncedGrades,
    tpGrades,
    psasGrades,
  };
});

export function createInitialTpGrades(
  tpConfig: TpConfigMap,
  defaultValue = 80,
  bobotPsas = 30,
  bobotKehadiran = 10,
  attendanceRate = 100,
  bobotPerilaku = 10,
  perilakuScore = 85,
  bobotKerapihan = 10,
  kerapihanScore = 85,
  absenIntegratedSubjects: SubjectKey[] = ALL_SUBJECT_KEYS
): { tpGrades: StudentTpGradesMap; psasGrades: GradesMap; grades: GradesMap } {
  const tpGrades = {} as StudentTpGradesMap;
  const psasGrades = {} as GradesMap;
  const grades = {} as GradesMap;

  for (const sub of SUBJECTS) {
    const map: Record<string, number> = {};
    for (const tp of tpConfig[sub.key]) {
      map[tp.id] = defaultValue;
    }
    tpGrades[sub.key] = map;
    psasGrades[sub.key] = defaultValue;
    grades[sub.key] = computeFinalSubjectScore(
      map,
      tpConfig[sub.key],
      defaultValue,
      bobotPsas,
      defaultValue,
      bobotKehadiran,
      attendanceRate,
      bobotPerilaku,
      perilakuScore,
      bobotKerapihan,
      kerapihanScore,
      isSubjectIntegratedWithAbsen(sub.key, absenIntegratedSubjects)
    );
  }

  return { tpGrades, psasGrades, grades };
}

export function ensureStudentsHaveTpGrades(
  students: StudentRecord[],
  tpConfig: TpConfigMap,
  bobotPsas = 30,
  bobotKehadiran = 10,
  hariEfektif = 112,
  bobotPerilaku = 10,
  bobotKerapihan = 10,
  absenIntegratedSubjects: SubjectKey[] = ALL_SUBJECT_KEYS
): StudentRecord[] {
  return students.map((st, idx) => {
    const perilaku = normalizeAttitudeRating(st.perilaku);
    const kerapihan = normalizeAttitudeRating(st.kerapihan);
    const perilakuScore = getAttitudeScore(perilaku);
    const kerapihanScore = getAttitudeScore(kerapihan);
    const hasTp = st.tpGrades && SUBJECTS.every((s) => st.tpGrades[s.key]);
    const hasPsas = st.psasGrades && SUBJECTS.every((s) => st.psasGrades[s.key] !== undefined);
    const attRate = calculateAttendanceRate(st, hariEfektif);

    if (hasTp && hasPsas) {
      const syncedGrades = { ...st.grades };
      const nextTpGrades = { ...st.tpGrades };
      const nextPsasGrades = { ...st.psasGrades };
      for (const sub of SUBJECTS) {
        const subMap = { ...(nextTpGrades[sub.key] || {}) };
        for (const tp of tpConfig[sub.key]) {
          if (subMap[tp.id] === undefined) {
            subMap[tp.id] = st.grades[sub.key] ?? 80;
          }
        }
        nextTpGrades[sub.key] = subMap;
        syncedGrades[sub.key] = computeFinalSubjectScore(
          subMap,
          tpConfig[sub.key],
          nextPsasGrades[sub.key],
          bobotPsas,
          st.grades[sub.key],
          bobotKehadiran,
          attRate,
          bobotPerilaku,
          perilakuScore,
          bobotKerapihan,
          kerapihanScore,
          isSubjectIntegratedWithAbsen(sub.key, absenIntegratedSubjects)
        );
      }
      return {
        ...st,
        perilaku,
        kerapihan,
        tpGrades: nextTpGrades,
        psasGrades: nextPsasGrades,
        grades: syncedGrades,
      };
    }

    const built = buildTpAndPsasFromBase(
      st.grades,
      tpConfig,
      idx,
      bobotPsas,
      bobotKehadiran,
      attRate,
      bobotPerilaku,
      perilakuScore,
      bobotKerapihan,
      kerapihanScore,
      absenIntegratedSubjects
    );
    return {
      ...st,
      perilaku,
      kerapihan,
      tpGrades: hasTp ? st.tpGrades : built.tpGrades,
      psasGrades: hasPsas ? st.psasGrades : built.psasGrades,
      grades: built.syncedGrades,
    };
  });
}

export function recalculateAllStudentFinalGrades(
  students: StudentRecord[],
  tpConfig: TpConfigMap,
  bobotPsas: number,
  bobotKehadiran = 10,
  hariEfektif = 112,
  bobotPerilaku = 10,
  bobotKerapihan = 10,
  absenIntegratedSubjects: SubjectKey[] = ALL_SUBJECT_KEYS
): StudentRecord[] {
  return students.map((st) => {
    const nextGrades = { ...st.grades };
    const attRate = calculateAttendanceRate(st, hariEfektif);
    const perilakuScore = getAttitudeScore(st.perilaku);
    const kerapihanScore = getAttitudeScore(st.kerapihan);
    for (const sub of SUBJECTS) {
      nextGrades[sub.key] = computeFinalSubjectScore(
        st.tpGrades?.[sub.key],
        tpConfig[sub.key] || [],
        st.psasGrades?.[sub.key] ?? st.grades[sub.key],
        bobotPsas,
        st.grades[sub.key],
        bobotKehadiran,
        attRate,
        bobotPerilaku,
        perilakuScore,
        bobotKerapihan,
        kerapihanScore,
        isSubjectIntegratedWithAbsen(sub.key, absenIntegratedSubjects)
      );
    }
    return { ...st, grades: nextGrades };
  });
}

export function calculateTotalScore(student: StudentRecord): number {
  return SUBJECTS.reduce((sum, subject) => sum + (Number(student.grades[subject.key]) || 0), 0);
}

export function calculateAverageScore(student: StudentRecord): number {
  const total = calculateTotalScore(student);
  return total / SUBJECTS.length;
}

export function getPredikat(score: number, kktp: number): {
  huruf: 'A' | 'B' | 'C' | 'D';
  label: 'Sangat Baik' | 'Baik' | 'Cukup' | 'Perlu Bimbingan';
} {
  if (score >= 90) return { huruf: 'A', label: 'Sangat Baik' };
  if (score >= 80) return { huruf: 'B', label: 'Baik' };
  if (score >= kktp) return { huruf: 'C', label: 'Cukup' };
  return { huruf: 'D', label: 'Perlu Bimbingan' };
}

export function getCompetencyDescription(
  subjectName: string,
  score: number,
  studentFirstName: string,
  kktp: number,
  tps?: TujuanPembelajaran[],
  tpScores?: Record<string, number>
): string {
  if (tps && tps.length > 0 && tpScores) {
    const ranked = tps
      .map((tp) => ({
        tp,
        val: Number(tpScores[tp.id]) || 0,
      }))
      .sort((a, b) => b.val - a.val);

    const best = ranked[0];
    const lowest = ranked[ranked.length - 1];

    const bestText = best.tp.deskripsi.charAt(0).toLowerCase() + best.tp.deskripsi.slice(1);
    const lowText = lowest.tp.deskripsi.charAt(0).toLowerCase() + lowest.tp.deskripsi.slice(1);

    if (best.val >= 90 && lowest.val >= kktp) {
      return `Ananda ${studentFirstName} menunjukkan penguasaan sangat baik dalam ${bestText}.`;
    }
    if (lowest.val < kktp && ranked.length > 1) {
      return `Ananda ${studentFirstName} menunjukkan pemahaman baik dalam ${bestText}, namun perlu bimbingan dalam ${lowText}.`;
    }
    if (lowest.val < kktp) {
      return `Ananda ${studentFirstName} memerlukan bimbingan khusus dalam ${lowText}.`;
    }
    return `Ananda ${studentFirstName} menunjukkan penguasaan yang baik dalam ${bestText}, dan perlu penguatan berkelanjutan dalam ${lowText}.`;
  }

  if (score >= 90) {
    return `Ananda ${studentFirstName} menunjukkan penguasaan yang sangat baik dan mampu menerapkan materi ${subjectName} secara mandiri dan konsisten.`;
  }
  if (score >= 80) {
    return `Ananda ${studentFirstName} menunjukkan pemahaman yang baik pada capaian pembelajaran ${subjectName} sesuai harapan fase.`;
  }
  if (score >= kktp) {
    return `Ananda ${studentFirstName} cukup memahami konsep dasar ${subjectName}, namun perlu penguatan latihan agar lebih terampil.`;
  }
  return `Ananda ${studentFirstName} memerlukan bimbingan dan pendampingan khusus dalam memahami materi inti ${subjectName}.`;
}

export function calculatePresentDays(student: StudentRecord, hariEfektif: number): number {
  const absent =
    (Number(student.attendance.sakit) || 0) +
    (Number(student.attendance.izin) || 0) +
    (Number(student.attendance.alpa) || 0);
  return Math.max(0, hariEfektif - absent);
}

export function calculateAttendanceRate(student: StudentRecord, hariEfektif: number): number {
  if (hariEfektif <= 0) return 100;
  const present = calculatePresentDays(student, hariEfektif);
  return (present / hariEfektif) * 100;
}

export function getSubjectClassAverage(students: StudentRecord[], key: SubjectKey): number {
  if (students.length === 0) return 0;
  const total = students.reduce((sum, s) => sum + (Number(s.grades[key]) || 0), 0);
  return total / students.length;
}
