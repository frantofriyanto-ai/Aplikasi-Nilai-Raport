export type SubjectKey =
  | 'ipas'
  | 'agama'
  | 'pkn'
  | 'matematika'
  | 'bindo'
  | 'seni'
  | 'binggris'
  | 'bsunda'
  | 'pjok'
  | 'kokurikuler';

export interface SubjectDefinition {
  key: SubjectKey;
  shortLabel: string;
  fullName: string;
  group: 'Intrakurikuler' | 'Muatan Lokal' | 'Kokurikuler';
}

export interface TujuanPembelajaran {
  id: string;
  kode: string;
  deskripsi: string;
}

export type TpConfigMap = Record<SubjectKey, TujuanPembelajaran[]>;

export type GradesMap = Record<SubjectKey, number>;

export type StudentTpGradesMap = Record<SubjectKey, Record<string, number>>;

export type AttitudeRating = 'Perlu Bimbingan' | 'Cukup' | 'Baik' | 'Sangat Baik';

export interface AttendanceRecord {
  sakit: number;
  izin: number;
  alpa: number;
}

export interface StudentRecord {
  id: string;
  nis: string;
  nisn: string;
  nama: string;
  jenisKelamin: 'L' | 'P';
  grades: GradesMap;
  tpGrades: StudentTpGradesMap;
  psasGrades: GradesMap;
  attendance: AttendanceRecord;
  perilaku: AttitudeRating;
  kerapihan: AttitudeRating;
  ekstrakurikuler: string;
  predikatEkskul: string;
  catatanWali: string;
}

export interface SchoolSettings {
  namaSekolah: string;
  npsn: string;
  alamatSekolah: string;
  kelas: string;
  fase: string;
  semester: string;
  tahunAjaran: string;
  waliKelas: string;
  nipWaliKelas: string;
  kepalaSekolah: string;
  nipKepalaSekolah: string;
  tanggalRapor: string;
  kota: string;
  kktp: number;
  hariEfektif: number;
  bobotPsas: number;
  bobotKehadiran: number;
  bobotPerilaku: number;
  bobotKerapihan: number;
  absenIntegratedSubjects: SubjectKey[];
}

export type ActiveTab = 'nilai' | 'absensi' | 'rapor' | 'apps-script' | 'panduan';
