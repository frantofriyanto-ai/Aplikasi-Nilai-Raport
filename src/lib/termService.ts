import { User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  ALL_SUBJECT_KEYS,
  DEFAULT_SCHOOL_SETTINGS,
  DEFAULT_TP_CONFIG,
  normalizeAbsenIntegratedSubjects,
  normalizeAttitudeRating,
  normalizeGradeWeights,
} from '../data/defaultData';
import { SchoolSettings, StudentRecord, SubjectKey, TpConfigMap } from '../types/school';
import { OperationType, db, handleFirestoreError } from './firebase';

export const SEMESTER_OPTIONS = ['1 (Ganjil)', '2 (Genap)'] as const;
export type SemesterOption = (typeof SEMESTER_OPTIONS)[number];

export const DEFAULT_SCHOOL_YEARS = [
  '2024/2025',
  '2025/2026',
  '2026/2027',
  '2027/2028',
  '2028/2029',
];

export function normalizeSemester(val: string | undefined): SemesterOption {
  const s = String(val || '').trim().toLowerCase();
  if (s.includes('2') || s.includes('genap')) return '2 (Genap)';
  return '1 (Ganjil)';
}

export function isValidSchoolYear(val: string): boolean {
  return /^[0-9]{4}\/[0-9]{4}$/.test(val.trim());
}

export function normalizeSchoolYear(val: string | undefined): string {
  const trimmed = String(val || '').trim();
  if (isValidSchoolYear(trimmed)) return trimmed;
  return DEFAULT_SCHOOL_SETTINGS.tahunAjaran;
}

export function buildTermId(tahunAjaran: string, semester: string): string {
  const yearClean = normalizeSchoolYear(tahunAjaran).replace('/', '-');
  const semNum = normalizeSemester(semester).startsWith('2') ? '2' : '1';
  return `${yearClean}_${semNum}`;
}

export function sanitizeDocId(raw: string, fallbackPrefix = 's'): string {
  const cleaned = String(raw || '')
    .trim()
    .replace(/[^a-zA-Z0-9_-]/g, '_')
    .slice(0, 120);
  return cleaned || `${fallbackPrefix}-${Date.now()}`;
}

function clampStr(val: unknown, maxLen: number): string {
  return String(val ?? '').slice(0, maxLen);
}

function clampNum(val: unknown, min: number, max: number, fallback: number): number {
  const n = Number(val);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(min, Math.min(max, n));
}

export function sanitizeSettingsForFirestore(
  raw: SchoolSettings,
  semesterOverride?: SemesterOption,
  tahunAjaranOverride?: string
): SchoolSettings {
  const w = normalizeGradeWeights(
    raw.bobotPsas,
    raw.bobotKehadiran,
    raw.bobotPerilaku,
    raw.bobotKerapihan
  );
  const absenSubjects = normalizeAbsenIntegratedSubjects(raw.absenIntegratedSubjects).filter((k) =>
    ALL_SUBJECT_KEYS.includes(k)
  );
  return {
    namaSekolah: clampStr(raw.namaSekolah || DEFAULT_SCHOOL_SETTINGS.namaSekolah, 160),
    npsn: clampStr(raw.npsn, 40),
    alamatSekolah: clampStr(raw.alamatSekolah, 300),
    kelas: clampStr(raw.kelas, 60),
    fase: clampStr(raw.fase, 40),
    semester: normalizeSemester(semesterOverride ?? raw.semester),
    tahunAjaran: normalizeSchoolYear(tahunAjaranOverride ?? raw.tahunAjaran),
    waliKelas: clampStr(raw.waliKelas, 120),
    nipWaliKelas: clampStr(raw.nipWaliKelas, 60),
    kepalaSekolah: clampStr(raw.kepalaSekolah, 120),
    nipKepalaSekolah: clampStr(raw.nipKepalaSekolah, 60),
    tanggalRapor: clampStr(raw.tanggalRapor, 60),
    kota: clampStr(raw.kota, 80),
    kktp: clampNum(raw.kktp, 0, 100, 75),
    hariEfektif: Math.round(clampNum(raw.hariEfektif, 1, 366, 112)),
    bobotPsas: w.bobotPsas,
    bobotKehadiran: w.bobotKehadiran,
    bobotPerilaku: w.bobotPerilaku,
    bobotKerapihan: w.bobotKerapihan,
    absenIntegratedSubjects: absenSubjects.slice(0, 10),
  };
}

export function sanitizeTpConfigForFirestore(raw: TpConfigMap): TpConfigMap {
  const out = {} as TpConfigMap;
  for (const key of ALL_SUBJECT_KEYS) {
    const list = Array.isArray(raw?.[key]) && raw[key].length > 0 ? raw[key] : DEFAULT_TP_CONFIG[key];
    out[key] = list.slice(0, 30).map((tp, idx) => ({
      id: sanitizeDocId(tp.id || `${key}-tp-${idx + 1}`, `${key}-tp`),
      kode: clampStr(tp.kode || `TP ${idx + 1}`, 40),
      deskripsi: clampStr(tp.deskripsi || '', 300),
    }));
  }
  return out;
}

function sanitizeScoreMap(raw: Record<SubjectKey, number> | undefined): Record<SubjectKey, number> {
  const out = {} as Record<SubjectKey, number>;
  for (const key of ALL_SUBJECT_KEYS) {
    out[key] = clampNum(raw?.[key], 0, 100, 0);
  }
  return out;
}

function sanitizeTpGradesMap(
  raw: Record<SubjectKey, Record<string, number>> | undefined
): Record<SubjectKey, Record<string, number>> {
  const out = {} as Record<SubjectKey, Record<string, number>>;
  for (const key of ALL_SUBJECT_KEYS) {
    const src = raw?.[key] || {};
    const subOut: Record<string, number> = {};
    for (const [tpId, val] of Object.entries(src).slice(0, 30)) {
      subOut[sanitizeDocId(tpId, 'tp')] = clampNum(val, 0, 100, 0);
    }
    out[key] = subOut;
  }
  return out;
}

export function buildStudentFirestorePayload(
  student: StudentRecord,
  uid: string,
  termId: string,
  isCreate: boolean
) {
  const base = {
    ownerId: uid,
    termId,
    nis: clampStr(student.nis, 40),
    nisn: clampStr(student.nisn, 40),
    nama: clampStr(student.nama.trim() || 'Siswa', 120),
    jenisKelamin: student.jenisKelamin === 'P' ? 'P' : 'L',
    grades: sanitizeScoreMap(student.grades),
    tpGrades: sanitizeTpGradesMap(student.tpGrades),
    psasGrades: sanitizeScoreMap(student.psasGrades),
    attendance: {
      sakit: Math.round(clampNum(student.attendance?.sakit, 0, 366, 0)),
      izin: Math.round(clampNum(student.attendance?.izin, 0, 366, 0)),
      alpa: Math.round(clampNum(student.attendance?.alpa, 0, 366, 0)),
    },
    perilaku: normalizeAttitudeRating(student.perilaku),
    kerapihan: normalizeAttitudeRating(student.kerapihan),
    ekstrakurikuler: clampStr(student.ekstrakurikuler || 'Pramuka', 120),
    predikatEkskul: clampStr(student.predikatEkskul || 'Baik', 40),
    catatanWali: clampStr(student.catatanWali || '', 1000),
    updatedAt: serverTimestamp(),
  };

  if (isCreate) {
    return {
      ...base,
      createdAt: serverTimestamp(),
    };
  }
  return base;
}

export interface TermSummary {
  termId: string;
  semester: SemesterOption;
  tahunAjaran: string;
}

export interface LoadedTermData {
  termId: string;
  semester: SemesterOption;
  tahunAjaran: string;
  settings: SchoolSettings;
  tpConfig: TpConfigMap;
  students: StudentRecord[];
  seededSample?: boolean;
}

export async function getUserLastTermId(uid: string): Promise<string | null> {
  const path = `users/${uid}/private/profile`;
  try {
    const snap = await getDoc(doc(db, 'users', uid, 'private', 'profile'));
    if (!snap.exists()) return null;
    const data = snap.data();
    return typeof data.lastTermId === 'string' ? data.lastTermId : null;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function upsertUserProfile(user: User, lastTermId?: string): Promise<void> {
  const path = `users/${user.uid}/private/profile`;
  try {
    const ref = doc(db, 'users', user.uid, 'private', 'profile');
    const existing = await getDoc(ref);
    const safeEmail = clampStr(user.email || '', 200);
    const safeName = clampStr(user.displayName || user.email?.split('@')[0] || 'Guru', 120);
    const safePhoto = user.photoURL ? clampStr(user.photoURL, 500) : '';

    if (!existing.exists()) {
      const payload: Record<string, unknown> = {
        ownerId: user.uid,
        email: safeEmail,
        displayName: safeName,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      if (safePhoto) payload.photoURL = safePhoto;
      if (lastTermId) payload.lastTermId = lastTermId;
      await setDoc(ref, payload);
    } else {
      const patch: Record<string, unknown> = {
        email: safeEmail,
        displayName: safeName,
        updatedAt: serverTimestamp(),
      };
      if (safePhoto) patch.photoURL = safePhoto;
      if (lastTermId) patch.lastTermId = lastTermId;
      await updateDoc(ref, patch);
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function listUserTerms(uid: string): Promise<TermSummary[]> {
  const path = `users/${uid}/terms`;
  try {
    const q = query(
      collection(db, 'users', uid, 'terms'),
      where('ownerId', '==', uid),
      limit(50)
    );
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => {
        const data = d.data();
        return {
          termId: d.id,
          semester: normalizeSemester(data.semester),
          tahunAjaran: normalizeSchoolYear(data.tahunAjaran),
        };
      })
      .sort((a, b) => {
        const yearCmp = b.tahunAjaran.localeCompare(a.tahunAjaran);
        if (yearCmp !== 0) return yearCmp;
        return a.semester.localeCompare(b.semester);
      });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function loadTermData(uid: string, termId: string): Promise<LoadedTermData | null> {
  const termPath = `users/${uid}/terms/${termId}`;
  try {
    const termSnap = await getDoc(doc(db, 'users', uid, 'terms', termId));
    if (!termSnap.exists()) return null;

    const termData = termSnap.data();
    const semester = normalizeSemester(termData.semester);
    const tahunAjaran = normalizeSchoolYear(termData.tahunAjaran);
    const settings = sanitizeSettingsForFirestore(
      { ...DEFAULT_SCHOOL_SETTINGS, ...(termData.settings || {}) },
      semester,
      tahunAjaran
    );
    const tpConfig = sanitizeTpConfigForFirestore(termData.tpConfig || DEFAULT_TP_CONFIG);

    const studentsPath = `users/${uid}/terms/${termId}/students`;
    const sq = query(
      collection(db, 'users', uid, 'terms', termId, 'students'),
      where('ownerId', '==', uid),
      where('termId', '==', termId),
      limit(200)
    );
    const studentsSnap = await getDocs(sq);
    const students: StudentRecord[] = studentsSnap.docs
      .map((sd) => {
        const d = sd.data();
        return {
          id: sd.id,
          nis: String(d.nis || ''),
          nisn: String(d.nisn || ''),
          nama: String(d.nama || ''),
          jenisKelamin: d.jenisKelamin === 'P' ? ('P' as const) : ('L' as const),
          grades: sanitizeScoreMap(d.grades),
          tpGrades: sanitizeTpGradesMap(d.tpGrades),
          psasGrades: sanitizeScoreMap(d.psasGrades),
          attendance: {
            sakit: Number(d.attendance?.sakit) || 0,
            izin: Number(d.attendance?.izin) || 0,
            alpa: Number(d.attendance?.alpa) || 0,
          },
          perilaku: normalizeAttitudeRating(d.perilaku),
          kerapihan: normalizeAttitudeRating(d.kerapihan),
          ekstrakurikuler: String(d.ekstrakurikuler || 'Pramuka'),
          predikatEkskul: String(d.predikatEkskul || 'Baik'),
          catatanWali: String(d.catatanWali || ''),
        };
      })
      .sort((a, b) => a.nis.localeCompare(b.nis) || a.nama.localeCompare(b.nama));

    return {
      termId,
      semester,
      tahunAjaran,
      settings,
      tpConfig,
      students,
      seededSample: Boolean(termData.seededSample),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, termPath);
  }
}

export async function createTermWithStudents(
  uid: string,
  semester: SemesterOption,
  tahunAjaran: string,
  settings: SchoolSettings,
  tpConfig: TpConfigMap,
  students: StudentRecord[],
  seededSample = false
): Promise<string> {
  const termId = buildTermId(tahunAjaran, semester);
  const path = `users/${uid}/terms/${termId}`;
  try {
    const cleanSettings = sanitizeSettingsForFirestore(settings, semester, tahunAjaran);
    const cleanTp = sanitizeTpConfigForFirestore(tpConfig);
    const termRef = doc(db, 'users', uid, 'terms', termId);

    // First batch creates the term + first chunk of students atomically
    const firstChunk = students.slice(0, 350);
    const batch = writeBatch(db);
    batch.set(termRef, {
      ownerId: uid,
      termId,
      semester,
      tahunAjaran: normalizeSchoolYear(tahunAjaran),
      settings: cleanSettings,
      tpConfig: cleanTp,
      seededSample,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    for (const st of firstChunk) {
      const sId = sanitizeDocId(st.id, 's');
      const stRef = doc(db, 'users', uid, 'terms', termId, 'students', sId);
      batch.set(stRef, buildStudentFirestorePayload(st, uid, termId, true));
    }
    await batch.commit();

    // Extra chunks if ever > 350 students
    for (let i = 350; i < students.length; i += 350) {
      const chunk = students.slice(i, i + 350);
      const nextBatch = writeBatch(db);
      for (const st of chunk) {
        const sId = sanitizeDocId(st.id, 's');
        const stRef = doc(db, 'users', uid, 'terms', termId, 'students', sId);
        nextBatch.set(stRef, buildStudentFirestorePayload(st, uid, termId, true));
      }
      await nextBatch.commit();
    }

    return termId;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function saveTermMeta(
  uid: string,
  termId: string,
  semester: SemesterOption,
  tahunAjaran: string,
  settings: SchoolSettings,
  tpConfig: TpConfigMap
): Promise<void> {
  const path = `users/${uid}/terms/${termId}`;
  try {
    const cleanSettings = sanitizeSettingsForFirestore(settings, semester, tahunAjaran);
    const cleanTp = sanitizeTpConfigForFirestore(tpConfig);
    const termRef = doc(db, 'users', uid, 'terms', termId);
    const snap = await getDoc(termRef);
    if (!snap.exists()) {
      await setDoc(termRef, {
        ownerId: uid,
        termId,
        semester,
        tahunAjaran: normalizeSchoolYear(tahunAjaran),
        settings: cleanSettings,
        tpConfig: cleanTp,
        seededSample: false,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(termRef, {
        semester,
        tahunAjaran: normalizeSchoolYear(tahunAjaran),
        settings: cleanSettings,
        tpConfig: cleanTp,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function saveSingleStudent(
  uid: string,
  termId: string,
  student: StudentRecord
): Promise<void> {
  const sId = sanitizeDocId(student.id, 's');
  const path = `users/${uid}/terms/${termId}/students/${sId}`;
  try {
    const stRef = doc(db, 'users', uid, 'terms', termId, 'students', sId);
    const snap = await getDoc(stRef);
    if (!snap.exists()) {
      await setDoc(stRef, buildStudentFirestorePayload(student, uid, termId, true));
    } else {
      await updateDoc(stRef, buildStudentFirestorePayload(student, uid, termId, false));
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function saveChangedStudentsBatch(
  uid: string,
  termId: string,
  students: StudentRecord[],
  knownIds: Set<string>
): Promise<void> {
  if (students.length === 0) return;
  const path = `users/${uid}/terms/${termId}/students`;
  try {
    for (let i = 0; i < students.length; i += 350) {
      const chunk = students.slice(i, i + 350);
      const batch = writeBatch(db);
      for (const st of chunk) {
        const sId = sanitizeDocId(st.id, 's');
        const stRef = doc(db, 'users', uid, 'terms', termId, 'students', sId);
        if (knownIds.has(sId)) {
          batch.update(stRef, buildStudentFirestorePayload(st, uid, termId, false));
        } else {
          batch.set(stRef, buildStudentFirestorePayload(st, uid, termId, true));
        }
      }
      await batch.commit();
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteSingleStudent(
  uid: string,
  termId: string,
  studentId: string
): Promise<void> {
  const sId = sanitizeDocId(studentId, 's');
  const path = `users/${uid}/terms/${termId}/students/${sId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'terms', termId, 'students', sId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
