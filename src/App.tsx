/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { User, onAuthStateChanged, signInWithPopup, signOut } from 'firebase/auth';
import { Copy, Database, FileSpreadsheet, FolderPlus } from 'lucide-react';
import { AppsScriptView } from './components/AppsScriptView';
import { AttendanceView } from './components/AttendanceView';
import { GradeTable } from './components/GradeTable';
import { GuideView } from './components/GuideView';
import { LoginScreen } from './components/LoginScreen';
import { ReportCardView } from './components/ReportCardView';
import { TermSelectorBar } from './components/TermSelectorBar';
import {
  DEFAULT_SCHOOL_SETTINGS,
  DEFAULT_STUDENTS,
  DEFAULT_TP_CONFIG,
  calculateAttendanceRate,
  computeFinalSubjectScore,
  ensureStudentsHaveTpGrades,
  getAttitudeScore,
  isSubjectIntegratedWithAbsen,
  normalizeAbsenIntegratedSubjects,
  normalizeAttitudeRating,
  normalizeGradeWeights,
  recalculateAllStudentFinalGrades,
} from './data/defaultData';
import { auth, googleProvider } from './lib/firebase';
import {
  DEFAULT_SCHOOL_YEARS,
  SemesterOption,
  TermSummary,
  buildTermId,
  createTermWithStudents,
  deleteSingleStudent,
  getUserLastTermId,
  listUserTerms,
  loadTermData,
  normalizeSchoolYear,
  normalizeSemester,
  saveChangedStudentsBatch,
  saveTermMeta,
  upsertUserProfile,
} from './lib/termService';
import {
  ActiveTab,
  AttendanceRecord,
  AttitudeRating,
  SchoolSettings,
  StudentRecord,
  SubjectKey,
  TpConfigMap,
} from './types/school';
import { exportGradebookToExcel } from './utils/excelExport';
import { ImportedStudentDraft, buildStudentsFromDrafts } from './utils/studentImport';

const NAV_ITEMS: { id: ActiveTab; label: string }[] = [
  { id: 'nilai', label: 'Daftar Nilai' },
  { id: 'absensi', label: 'Absensi & Sikap' },
  { id: 'rapor', label: 'Cetak Rapor' },
  { id: 'apps-script', label: 'Kode Apps Script' },
  { id: 'panduan', label: 'Panduan' },
];

const SAVE_DEBOUNCE_MS = 1200;

export default function App() {
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<ActiveTab>('nilai');
  const [toast, setToast] = useState<string | null>(null);

  const [semester, setSemester] = useState<SemesterOption>(
    normalizeSemester(DEFAULT_SCHOOL_SETTINGS.semester)
  );
  const [tahunAjaran, setTahunAjaran] = useState<string>(DEFAULT_SCHOOL_SETTINGS.tahunAjaran);
  const [customYears, setCustomYears] = useState<string[]>([]);
  const [savedTerms, setSavedTerms] = useState<TermSummary[]>([]);
  const [termLoading, setTermLoading] = useState(false);
  const [termExists, setTermExists] = useState(false);
  const [isCreatingTerm, setIsCreatingTerm] = useState(false);
  const [copySourceTermId, setCopySourceTermId] = useState<string>('');

  const [syncLabel, setSyncLabel] = useState('Tersinkron');
  const [syncTone, setSyncTone] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');

  const [settings, setSettings] = useState<SchoolSettings>(DEFAULT_SCHOOL_SETTINGS);
  const [tpConfig, setTpConfig] = useState<TpConfigMap>(DEFAULT_TP_CONFIG);
  const [students, setStudents] = useState<StudentRecord[]>([]);

  const dirtyMetaRef = useRef(false);
  const dirtyStudentIdsRef = useRef<Set<string>>(new Set());
  const knownStudentIdsRef = useRef<Set<string>>(new Set());
  const saveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const latestRef = useRef({
    user,
    semester,
    tahunAjaran,
    termExists,
    settings,
    tpConfig,
    students,
  });

  useEffect(() => {
    latestRef.current = {
      user,
      semester,
      tahunAjaran,
      termExists,
      settings,
      tpConfig,
      students,
    };
  }, [user, semester, tahunAjaran, termExists, settings, tpConfig, students]);

  const activeTermId = useMemo(
    () => buildTermId(tahunAjaran, semester),
    [tahunAjaran, semester]
  );

  const availableYears = useMemo(() => {
    const merged = new Set<string>([
      ...DEFAULT_SCHOOL_YEARS,
      ...customYears,
      ...savedTerms.map((t) => t.tahunAjaran),
      tahunAjaran,
    ]);
    return Array.from(merged).sort((a, b) => b.localeCompare(a));
  }, [customYears, savedTerms, tahunAjaran]);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => setToast((cur) => (cur === msg ? null : cur)), 3200);
  }, []);

  const flushPendingSaves = useCallback(async () => {
    if (saveTimerRef.current) {
      clearTimeout(saveTimerRef.current);
      saveTimerRef.current = null;
    }

    const snap = latestRef.current;
    if (!snap.user || !snap.termExists) {
      dirtyMetaRef.current = false;
      dirtyStudentIdsRef.current.clear();
      return;
    }

    const metaDirty = dirtyMetaRef.current;
    const studentIds = Array.from(dirtyStudentIdsRef.current);
    if (!metaDirty && studentIds.length === 0) return;

    dirtyMetaRef.current = false;
    dirtyStudentIdsRef.current.clear();

    const termId = buildTermId(snap.tahunAjaran, snap.semester);
    setSyncLabel('Menyimpan ke cloud...');
    setSyncTone('saving');

    try {
      if (metaDirty) {
        await saveTermMeta(
          snap.user.uid,
          termId,
          snap.semester,
          snap.tahunAjaran,
          snap.settings,
          snap.tpConfig
        );
      }

      if (studentIds.length > 0) {
        const studentMap = new Map(snap.students.map((st) => [st.id, st]));
        const changed = studentIds
          .map((id) => studentMap.get(id))
          .filter((st): st is StudentRecord => Boolean(st));
        if (changed.length > 0) {
          await saveChangedStudentsBatch(
            snap.user.uid,
            termId,
            changed,
            knownStudentIdsRef.current
          );
          for (const st of changed) {
            knownStudentIdsRef.current.add(st.id);
          }
        }
      }

      const nowTime = new Date().toLocaleTimeString('id-ID', {
        hour: '2-digit',
        minute: '2-digit',
      });
      setSyncLabel(`Tersimpan ${nowTime}`);
      setSyncTone('saved');
    } catch (error) {
      dirtyMetaRef.current = metaDirty || dirtyMetaRef.current;
      for (const id of studentIds) dirtyStudentIdsRef.current.add(id);
      setSyncLabel('Gagal menyimpan');
      setSyncTone('error');
      showToast('Gagal menyimpan perubahan ke server. Coba periksa koneksi.');
      console.error(error);
    }
  }, [showToast]);

  const scheduleSave = useCallback(
    (metaChanged: boolean, studentIds: string[] = []) => {
      const snap = latestRef.current;
      if (!snap.user || !snap.termExists) return;
      if (metaChanged) dirtyMetaRef.current = true;
      for (const id of studentIds) dirtyStudentIdsRef.current.add(id);

      setSyncLabel('Menunggu simpan...');
      setSyncTone('saving');
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
      saveTimerRef.current = setTimeout(() => {
        void flushPendingSaves();
      }, SAVE_DEBOUNCE_MS);
    },
    [flushPendingSaves]
  );

  const openTerm = useCallback(
    async (uid: string, targetSemester: SemesterOption, targetYear: string) => {
      const normalizedYear = normalizeSchoolYear(targetYear);
      const targetTermId = buildTermId(normalizedYear, targetSemester);
      setTermLoading(true);
      setSyncLabel('Memuat data periode...');
      setSyncTone('saving');
      try {
        const loaded = await loadTermData(uid, targetTermId);
        setSemester(targetSemester);
        setTahunAjaran(normalizedYear);
        if (loaded) {
          const ensuredStudents = ensureStudentsHaveTpGrades(
            loaded.students,
            loaded.tpConfig,
            loaded.settings.bobotPsas,
            loaded.settings.bobotKehadiran,
            loaded.settings.hariEfektif,
            loaded.settings.bobotPerilaku,
            loaded.settings.bobotKerapihan,
            loaded.settings.absenIntegratedSubjects
          );
          setSettings(loaded.settings);
          setTpConfig(loaded.tpConfig);
          setStudents(ensuredStudents);
          knownStudentIdsRef.current = new Set(ensuredStudents.map((st) => st.id));
          setTermExists(true);
          setSyncLabel('Tersinkron');
          setSyncTone('saved');
        } else {
          setSettings({
            ...DEFAULT_SCHOOL_SETTINGS,
            semester: targetSemester,
            tahunAjaran: normalizedYear,
          });
          setTpConfig(DEFAULT_TP_CONFIG);
          setStudents([]);
          knownStudentIdsRef.current = new Set();
          setTermExists(false);
          setSyncLabel('Periode kosong');
          setSyncTone('idle');
        }
        dirtyMetaRef.current = false;
        dirtyStudentIdsRef.current.clear();

        if (auth.currentUser) {
          await upsertUserProfile(auth.currentUser, targetTermId);
        }
      } catch (error) {
        setSyncLabel('Gagal memuat periode');
        setSyncTone('error');
        showToast('Gagal memuat data semester & tahun pelajaran.');
        console.error(error);
      } finally {
        setTermLoading(false);
      }
    },
    [showToast]
  );

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
      setAuthError(null);

      if (!nextUser) {
        if (saveTimerRef.current) {
          clearTimeout(saveTimerRef.current);
          saveTimerRef.current = null;
        }
        setSavedTerms([]);
        setTermExists(false);
        setStudents([]);
        knownStudentIdsRef.current = new Set();
        return;
      }

      if (!nextUser.emailVerified) {
        setAuthError('Email akun Google Anda belum terverifikasi.');
        return;
      }

      setTermLoading(true);
      try {
        await upsertUserProfile(nextUser);
        const [terms, lastTermId] = await Promise.all([
          listUserTerms(nextUser.uid),
          getUserLastTermId(nextUser.uid),
        ]);
        setSavedTerms(terms);
        if (terms.length > 0) {
          setCopySourceTermId(terms[0].termId);
        }

        const matchedLast = lastTermId ? terms.find((t) => t.termId === lastTermId) : undefined;
        const initialTerm = matchedLast || terms[0];
        if (initialTerm) {
          await openTerm(nextUser.uid, initialTerm.semester, initialTerm.tahunAjaran);
        } else {
          setSemester('1 (Ganjil)');
          setTahunAjaran(DEFAULT_SCHOOL_SETTINGS.tahunAjaran);
          setSettings({
            ...DEFAULT_SCHOOL_SETTINGS,
            semester: '1 (Ganjil)',
            tahunAjaran: DEFAULT_SCHOOL_SETTINGS.tahunAjaran,
          });
          setTpConfig(DEFAULT_TP_CONFIG);
          setStudents([]);
          setTermExists(false);
          setSyncLabel('Pilih aksi untuk memulai');
          setSyncTone('idle');
          setTermLoading(false);
        }
      } catch (error) {
        setSyncLabel('Gagal memuat akun');
        setSyncTone('error');
        showToast('Gagal menghubungkan data akun.');
        console.error(error);
        setTermLoading(false);
      }
    });

    return unsubscribe;
  }, [openTerm, showToast]);

  const handleSignIn = async () => {
    setIsSigningIn(true);
    setAuthError(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error: unknown) {
      const code = (error as { code?: string })?.code || '';
      if (code === 'auth/popup-closed-by-user') {
        return;
      }
      console.error('Firebase Auth Sign-In Error:', error);
      const host = typeof window !== 'undefined' ? window.location.hostname : '';
      const projectId = auth.app.options.projectId || 'Firebase';

      if (code === 'auth/unauthorized-domain') {
        setAuthError(
          `Domain "${host}" belum diizinkan untuk login Google. Tambahkan "${host}" (tanpa https://) di Firebase Console → Authentication → Settings → Authorized domains pada proyek ${projectId}.`
        );
      } else if (code === 'auth/popup-blocked') {
        setAuthError(
          'Jendela popup Google diblokir browser. Izinkan pop-up untuk situs ini lalu coba lagi.'
        );
      } else if (code === 'auth/cancelled-popup-request') {
        setAuthError(
          'Proses masuk sebelumnya dibatalkan. Silakan klik tombol Masuk dengan Google sekali lagi.'
        );
      } else if (code === 'auth/operation-not-allowed') {
        setAuthError(
          `Login Google belum diaktifkan pada proyek Firebase (${projectId}). Aktifkan di Authentication → Sign-in method.`
        );
      } else if (code === 'auth/network-request-failed') {
        setAuthError(
          'Koneksi ke layanan login gagal. Periksa internet Anda atau nonaktifkan pemblokir iklan/ekstensi lalu coba lagi.'
        );
      } else if (code === 'auth/invalid-api-key') {
        setAuthError(
          'Konfigurasi Firebase tidak valid. Pastikan file konfigurasi proyek ikut terunggah saat deploy.'
        );
      } else if (code === 'auth/internal-error') {
        setAuthError(
          `Layanan login Google mengembalikan kendala internal (${code}). Pastikan domain "${host}" sudah terdaftar di Authorized domains proyek ${projectId}.`
        );
      } else {
        setAuthError(
          `Gagal masuk dengan Google${code ? ` (${code})` : ''}. Pastikan popup diizinkan dan domain "${host}" terdaftar di Firebase Console.`
        );
      }
    } finally {
      setIsSigningIn(false);
    }
  };

  const handleSignOut = async () => {
    await flushPendingSaves();
    await signOut(auth);
  };

  const handleSwitchTerm = async (nextSemester: SemesterOption, nextYear: string) => {
    if (!user) return;
    const cleanYear = normalizeSchoolYear(nextYear);
    if (nextSemester === semester && cleanYear === tahunAjaran) return;
    await flushPendingSaves();
    await openTerm(user.uid, nextSemester, cleanYear);
  };

  const handleAddSchoolYear = async (newYear: string) => {
    const clean = normalizeSchoolYear(newYear);
    setCustomYears((prev) => (prev.includes(clean) ? prev : [...prev, clean]));
    await handleSwitchTerm(semester, clean);
  };

  const initializeCurrentTerm = async (mode: 'sample' | 'empty' | 'copy') => {
    if (!user || isCreatingTerm) return;
    setIsCreatingTerm(true);
    setSyncLabel('Menyiapkan periode baru...');
    setSyncTone('saving');
    try {
      let nextSettings: SchoolSettings = {
        ...DEFAULT_SCHOOL_SETTINGS,
        semester,
        tahunAjaran,
      };
      let nextTp: TpConfigMap = DEFAULT_TP_CONFIG;
      let nextStudents: StudentRecord[] = [];

      if (mode === 'sample') {
        nextStudents = DEFAULT_STUDENTS;
      } else if (mode === 'copy' && copySourceTermId) {
        const src = await loadTermData(user.uid, copySourceTermId);
        if (src) {
          nextSettings = {
            ...src.settings,
            semester,
            tahunAjaran,
          };
          nextTp = src.tpConfig;
          nextStudents = src.students;
        }
      }

      const termId = await createTermWithStudents(
        user.uid,
        semester,
        tahunAjaran,
        nextSettings,
        nextTp,
        nextStudents,
        mode === 'sample'
      );

      setSettings(nextSettings);
      setTpConfig(nextTp);
      setStudents(nextStudents);
      knownStudentIdsRef.current = new Set(nextStudents.map((st) => st.id));
      setTermExists(true);
      setSavedTerms((prev) => {
        const filtered = prev.filter((t) => t.termId !== termId);
        return [{ termId, semester, tahunAjaran }, ...filtered].sort((a, b) => {
          const yCmp = b.tahunAjaran.localeCompare(a.tahunAjaran);
          if (yCmp !== 0) return yCmp;
          return a.semester.localeCompare(b.semester);
        });
      });
      setCopySourceTermId(termId);
      setSyncLabel('Tersimpan');
      setSyncTone('saved');
      showToast(
        mode === 'sample'
          ? `Periode Semester ${semester} ${tahunAjaran} dibuat dengan 8 siswa contoh.`
          : mode === 'copy'
            ? `Data siswa & pengaturan berhasil disalin ke Semester ${semester} ${tahunAjaran}.`
            : `Periode kosong Semester ${semester} ${tahunAjaran} siap digunakan.`
      );
    } catch (error) {
      setSyncLabel('Gagal membuat periode');
      setSyncTone('error');
      showToast('Gagal membuat data periode baru.');
      console.error(error);
    } finally {
      setIsCreatingTerm(false);
    }
  };

  const adjustWeights = (
    changedKey: 'bobotPsas' | 'bobotKehadiran' | 'bobotPerilaku' | 'bobotKerapihan',
    rawValue: number
  ) => {
    const val = Math.max(0, Math.min(100, Number.isFinite(Number(rawValue)) ? Number(rawValue) : 0));
    const current = {
      bobotPsas: settings.bobotPsas,
      bobotKehadiran: settings.bobotKehadiran,
      bobotPerilaku: settings.bobotPerilaku,
      bobotKerapihan: settings.bobotKerapihan,
    };
    current[changedKey] = val;

    const otherKeys = (
      ['bobotPsas', 'bobotKehadiran', 'bobotPerilaku', 'bobotKerapihan'] as const
    ).filter((k) => k !== changedKey);
    let remaining = 100 - val;
    for (const k of otherKeys) {
      if (current[k] > remaining) current[k] = remaining;
      remaining -= current[k];
    }

    const bobotTp = Math.max(
      0,
      100 -
        current.bobotPsas -
        current.bobotKehadiran -
        current.bobotPerilaku -
        current.bobotKerapihan
    );

    const updatedStudents = recalculateAllStudentFinalGrades(
      students,
      tpConfig,
      current.bobotPsas,
      current.bobotKehadiran,
      settings.hariEfektif,
      current.bobotPerilaku,
      current.bobotKerapihan,
      settings.absenIntegratedSubjects
    );

    setSettings((prev) => ({ ...prev, ...current }));
    setStudents(updatedStudents);
    scheduleSave(
      true,
      updatedStudents.map((s) => s.id)
    );
    showToast(
      `Bobot: ${bobotTp}% TP + ${current.bobotPsas}% PSAS + ${current.bobotKehadiran}% Hadir + ${current.bobotPerilaku}% Perilaku + ${current.bobotKerapihan}% Kerapihan.`
    );
  };

  const handleUpdateSettings = (next: SchoolSettings) => {
    const nextSem = normalizeSemester(next.semester);
    const nextYear = normalizeSchoolYear(next.tahunAjaran);

    if (nextSem !== semester || nextYear !== tahunAjaran) {
      void handleSwitchTerm(nextSem, nextYear);
      return;
    }

    const w = normalizeGradeWeights(
      next.bobotPsas,
      next.bobotKehadiran,
      next.bobotPerilaku,
      next.bobotKerapihan
    );
    const nextAbsenSubjects = normalizeAbsenIntegratedSubjects(next.absenIntegratedSubjects);
    const normalized: SchoolSettings = {
      ...next,
      semester: nextSem,
      tahunAjaran: nextYear,
      bobotPsas: w.bobotPsas,
      bobotKehadiran: w.bobotKehadiran,
      bobotPerilaku: w.bobotPerilaku,
      bobotKerapihan: w.bobotKerapihan,
      absenIntegratedSubjects: nextAbsenSubjects,
    };
    const changedCalc =
      normalized.bobotPsas !== settings.bobotPsas ||
      normalized.bobotKehadiran !== settings.bobotKehadiran ||
      normalized.bobotPerilaku !== settings.bobotPerilaku ||
      normalized.bobotKerapihan !== settings.bobotKerapihan ||
      normalized.hariEfektif !== settings.hariEfektif ||
      normalized.absenIntegratedSubjects.join(',') !==
        settings.absenIntegratedSubjects.join(',');

    setSettings(normalized);
    if (changedCalc) {
      const updated = recalculateAllStudentFinalGrades(
        students,
        tpConfig,
        normalized.bobotPsas,
        normalized.bobotKehadiran,
        normalized.hariEfektif,
        normalized.bobotPerilaku,
        normalized.bobotKerapihan,
        normalized.absenIntegratedSubjects
      );
      setStudents(updated);
      scheduleSave(
        true,
        updated.map((s) => s.id)
      );
    } else {
      scheduleSave(true);
    }
  };

  const handleSetAbsenSubjects = (nextSubjects: SubjectKey[]) => {
    const clean = normalizeAbsenIntegratedSubjects(nextSubjects);
    const updated = recalculateAllStudentFinalGrades(
      students,
      tpConfig,
      settings.bobotPsas,
      settings.bobotKehadiran,
      settings.hariEfektif,
      settings.bobotPerilaku,
      settings.bobotKerapihan,
      clean
    );
    setSettings((prev) => ({ ...prev, absenIntegratedSubjects: clean }));
    setStudents(updated);
    scheduleSave(
      true,
      updated.map((s) => s.id)
    );
    showToast(`Integrasi absensi aktif pada ${clean.length} mata pelajaran.`);
  };

  const handleToggleAbsenSubject = (subjectKey: SubjectKey) => {
    const exists = settings.absenIntegratedSubjects.includes(subjectKey);
    const next = exists
      ? settings.absenIntegratedSubjects.filter((k) => k !== subjectKey)
      : [...settings.absenIntegratedSubjects, subjectKey];
    handleSetAbsenSubjects(next);
  };

  const handleUpdateBobotPsas = (val: number) => adjustWeights('bobotPsas', val);
  const handleUpdateBobotKehadiran = (val: number) => adjustWeights('bobotKehadiran', val);
  const handleUpdateBobotPerilaku = (val: number) => adjustWeights('bobotPerilaku', val);
  const handleUpdateBobotKerapihan = (val: number) => adjustWeights('bobotKerapihan', val);

  const handleUpdateTpGrade = (
    studentId: string,
    subject: SubjectKey,
    tpId: string,
    value: number
  ) => {
    const tps = tpConfig[subject] || [];
    setStudents((prev) =>
      prev.map((st) => {
        if (st.id !== studentId) return st;
        const nextSubjectTp = {
          ...(st.tpGrades?.[subject] || {}),
          [tpId]: value,
        };
        const psasVal = st.psasGrades?.[subject] ?? st.grades[subject];
        const attRate = calculateAttendanceRate(st, settings.hariEfektif);
        const syncedFinal = computeFinalSubjectScore(
          nextSubjectTp,
          tps,
          psasVal,
          settings.bobotPsas,
          st.grades[subject],
          settings.bobotKehadiran,
          attRate,
          settings.bobotPerilaku,
          getAttitudeScore(st.perilaku),
          settings.bobotKerapihan,
          getAttitudeScore(st.kerapihan),
          isSubjectIntegratedWithAbsen(subject, settings.absenIntegratedSubjects)
        );
        return {
          ...st,
          tpGrades: { ...st.tpGrades, [subject]: nextSubjectTp },
          grades: { ...st.grades, [subject]: syncedFinal },
        };
      })
    );
    scheduleSave(false, [studentId]);
  };

  const handleUpdatePsasGrade = (studentId: string, subject: SubjectKey, value: number) => {
    const tps = tpConfig[subject] || [];
    setStudents((prev) =>
      prev.map((st) => {
        if (st.id !== studentId) return st;
        const attRate = calculateAttendanceRate(st, settings.hariEfektif);
        const syncedFinal = computeFinalSubjectScore(
          st.tpGrades?.[subject],
          tps,
          value,
          settings.bobotPsas,
          st.grades[subject],
          settings.bobotKehadiran,
          attRate,
          settings.bobotPerilaku,
          getAttitudeScore(st.perilaku),
          settings.bobotKerapihan,
          getAttitudeScore(st.kerapihan),
          isSubjectIntegratedWithAbsen(subject, settings.absenIntegratedSubjects)
        );
        return {
          ...st,
          psasGrades: { ...st.psasGrades, [subject]: value },
          grades: { ...st.grades, [subject]: syncedFinal },
        };
      })
    );
    scheduleSave(false, [studentId]);
  };

  const handleUpdateTpCode = (subject: SubjectKey, tpId: string, kode: string) => {
    setTpConfig((prev) => ({
      ...prev,
      [subject]: (prev[subject] || []).map((tp) => (tp.id === tpId ? { ...tp, kode } : tp)),
    }));
    scheduleSave(true);
  };

  const handleUpdateTpDescription = (subject: SubjectKey, tpId: string, deskripsi: string) => {
    setTpConfig((prev) => ({
      ...prev,
      [subject]: (prev[subject] || []).map((tp) => (tp.id === tpId ? { ...tp, deskripsi } : tp)),
    }));
    scheduleSave(true);
  };

  const handleAddTp = (subject: SubjectKey) => {
    const current = tpConfig[subject] || [];
    const nextIndex = current.length + 1;
    const newTp = {
      id: `${subject}-tp-${Date.now()}`,
      kode: `TP ${nextIndex}`,
      deskripsi: `Tujuan Pembelajaran ${nextIndex}`,
    };
    const nextList = [...current, newTp];
    const updatedStudents = students.map((st) => {
      const nextSubjectTp = {
        ...(st.tpGrades?.[subject] || {}),
        [newTp.id]: st.grades[subject] ?? 80,
      };
      const psasVal = st.psasGrades?.[subject] ?? st.grades[subject];
      const attRate = calculateAttendanceRate(st, settings.hariEfektif);
      const syncedFinal = computeFinalSubjectScore(
        nextSubjectTp,
        nextList,
        psasVal,
        settings.bobotPsas,
        st.grades[subject],
        settings.bobotKehadiran,
        attRate,
        settings.bobotPerilaku,
        getAttitudeScore(st.perilaku),
        settings.bobotKerapihan,
        getAttitudeScore(st.kerapihan),
        isSubjectIntegratedWithAbsen(subject, settings.absenIntegratedSubjects)
      );
      return {
        ...st,
        tpGrades: { ...st.tpGrades, [subject]: nextSubjectTp },
        grades: { ...st.grades, [subject]: syncedFinal },
      };
    });

    setTpConfig((prev) => ({ ...prev, [subject]: nextList }));
    setStudents(updatedStudents);
    scheduleSave(
      true,
      updatedStudents.map((s) => s.id)
    );
    showToast(`${newTp.kode} ditambahkan.`);
  };

  const handleDeleteTp = (subject: SubjectKey, tpId: string) => {
    const current = tpConfig[subject] || [];
    if (current.length <= 1) return;
    const filtered = current
      .filter((tp) => tp.id !== tpId)
      .map((tp, idx) => (/^TP \d+$/.test(tp.kode) ? { ...tp, kode: `TP ${idx + 1}` } : tp));

    const updatedStudents = students.map((st) => {
      const nextSubjectTp = { ...(st.tpGrades?.[subject] || {}) };
      delete nextSubjectTp[tpId];
      const psasVal = st.psasGrades?.[subject] ?? st.grades[subject];
      const attRate = calculateAttendanceRate(st, settings.hariEfektif);
      const syncedFinal = computeFinalSubjectScore(
        nextSubjectTp,
        filtered,
        psasVal,
        settings.bobotPsas,
        st.grades[subject],
        settings.bobotKehadiran,
        attRate,
        settings.bobotPerilaku,
        getAttitudeScore(st.perilaku),
        settings.bobotKerapihan,
        getAttitudeScore(st.kerapihan),
        isSubjectIntegratedWithAbsen(subject, settings.absenIntegratedSubjects)
      );
      return {
        ...st,
        tpGrades: { ...st.tpGrades, [subject]: nextSubjectTp },
        grades: { ...st.grades, [subject]: syncedFinal },
      };
    });

    setTpConfig((prev) => ({ ...prev, [subject]: filtered }));
    setStudents(updatedStudents);
    scheduleSave(
      true,
      updatedStudents.map((s) => s.id)
    );
    showToast('TP telah dihapus.');
  };

  const handleUpdateAttendance = (
    studentId: string,
    field: keyof AttendanceRecord,
    value: number
  ) => {
    setStudents((prev) =>
      prev.map((st) => {
        if (st.id !== studentId) return st;
        const updated = { ...st, attendance: { ...st.attendance, [field]: value } };
        if (settings.bobotKehadiran <= 0) return updated;
        return recalculateAllStudentFinalGrades(
          [updated],
          tpConfig,
          settings.bobotPsas,
          settings.bobotKehadiran,
          settings.hariEfektif,
          settings.bobotPerilaku,
          settings.bobotKerapihan,
          settings.absenIntegratedSubjects
        )[0];
      })
    );
    scheduleSave(false, [studentId]);
  };

  const handleUpdateAttitude = (
    studentId: string,
    field: 'perilaku' | 'kerapihan',
    value: AttitudeRating
  ) => {
    const normalized = normalizeAttitudeRating(value);
    setStudents((prev) =>
      prev.map((st) => {
        if (st.id !== studentId) return st;
        const updated = { ...st, [field]: normalized };
        return recalculateAllStudentFinalGrades(
          [updated],
          tpConfig,
          settings.bobotPsas,
          settings.bobotKehadiran,
          settings.hariEfektif,
          settings.bobotPerilaku,
          settings.bobotKerapihan,
          settings.absenIntegratedSubjects
        )[0];
      })
    );
    scheduleSave(false, [studentId]);
  };

  const handleAddStudent = (newStudent: Omit<StudentRecord, 'id'>) => {
    const created: StudentRecord = { ...newStudent, id: `s-${Date.now()}` };
    setStudents((prev) => [...prev, created]);
    scheduleSave(false, [created.id]);
    showToast(`Siswa "${newStudent.nama}" berhasil ditambahkan.`);
  };

  const handleImportStudents = (
    drafts: ImportedStudentDraft[],
    mode: 'append' | 'replace'
  ) => {
    const newRecords = buildStudentsFromDrafts(
      drafts,
      tpConfig,
      settings.bobotPsas,
      settings.bobotKehadiran,
      settings.bobotPerilaku,
      settings.bobotKerapihan,
      settings.absenIntegratedSubjects
    );

    if (mode === 'replace' && user && termExists) {
      const oldIds = students.map((s) => s.id);
      for (const id of oldIds) {
        void deleteSingleStudent(user.uid, activeTermId, id);
        knownStudentIdsRef.current.delete(id);
      }
    }

    setStudents((prev) => (mode === 'replace' ? newRecords : [...prev, ...newRecords]));
    scheduleSave(
      false,
      newRecords.map((r) => r.id)
    );
    showToast(
      `${newRecords.length} siswa berhasil diimpor (${
        mode === 'replace' ? 'mengganti daftar sebelumnya' : 'ditambahkan ke daftar'
      }).`
    );
  };

  const handleDeleteStudent = (studentId: string) => {
    const target = students.find((s) => s.id === studentId);
    setStudents((prev) => prev.filter((st) => st.id !== studentId));
    dirtyStudentIdsRef.current.delete(studentId);
    knownStudentIdsRef.current.delete(studentId);
    if (user && termExists) {
      void deleteSingleStudent(user.uid, activeTermId, studentId).catch((err) => {
        console.error(err);
        showToast('Gagal menghapus data siswa di server.');
      });
    }
    if (target) showToast(`Data "${target.nama}" telah dihapus.`);
  };

  const handleUpdateStudentMeta = (
    studentId: string,
    patch: Partial<
      Pick<
        StudentRecord,
        'ekstrakurikuler' | 'predikatEkskul' | 'catatanWali' | 'perilaku' | 'kerapihan'
      >
    >
  ) => {
    setStudents((prev) =>
      prev.map((st) => {
        if (st.id !== studentId) return st;
        const updated = { ...st, ...patch };
        if (patch.perilaku !== undefined || patch.kerapihan !== undefined) {
          return recalculateAllStudentFinalGrades(
            [updated],
            tpConfig,
            settings.bobotPsas,
            settings.bobotKehadiran,
            settings.hariEfektif,
            settings.bobotPerilaku,
            settings.bobotKerapihan,
            settings.absenIntegratedSubjects
          )[0];
        }
        return updated;
      })
    );
    scheduleSave(false, [studentId]);
  };

  const handleResetSample = () => {
    const nextSettings: SchoolSettings = {
      ...DEFAULT_SCHOOL_SETTINGS,
      semester,
      tahunAjaran,
    };
    setTpConfig(DEFAULT_TP_CONFIG);
    setStudents(DEFAULT_STUDENTS);
    setSettings(nextSettings);
    scheduleSave(
      true,
      DEFAULT_STUDENTS.map((s) => s.id)
    );
    showToast('Data contoh beserta nilai per TP & PSAS berhasil dipulihkan.');
  };

  const handleExportExcel = () => {
    exportGradebookToExcel(students, settings, tpConfig);
    showToast('File Excel (.xlsx) lengkap dengan Nilai TP & PSAS berhasil diekspor.');
  };

  if (!authReady) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
        <div className="text-sm text-slate-600">Memeriksa sesi pengguna...</div>
      </div>
    );
  }

  if (!user || !user.emailVerified) {
    return (
      <LoginScreen
        onSignIn={() => void handleSignIn()}
        isSigningIn={isSigningIn}
        errorMessage={authError}
      />
    );
  }

  const needsTermInit =
    !termLoading &&
    !termExists &&
    activeTab !== 'apps-script' &&
    activeTab !== 'panduan';

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Top Bar 3-Zona sesuai standar navigasi */}
      <header className="no-print sticky top-0 z-30 bg-white border-b border-slate-200">
        <div className="max-w-[1400px] mx-auto px-6 h-16 flex items-center justify-between gap-8">
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              setActiveTab('nilai');
            }}
            className="text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
          >
            RaporKu SD
          </a>

          <nav className="hidden md:flex items-center gap-7" aria-label="Menu Utama">
            {NAV_ITEMS.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`py-5 text-sm font-medium border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive
                      ? 'border-teal-700 text-teal-700 font-semibold'
                      : 'border-transparent text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          <div className="shrink-0">
            <button
              type="button"
              onClick={handleExportExcel}
              disabled={!termExists || students.length === 0}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-teal-700 rounded-lg hover:bg-teal-800 disabled:opacity-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <FileSpreadsheet className="w-4 h-4" />
              Ekspor Excel
            </button>
          </div>
        </div>

        {/* Navigasi Mobile */}
        <div className="md:hidden border-t border-slate-100 px-4 flex items-center gap-4 overflow-x-auto">
          {NAV_ITEMS.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`py-2.5 text-xs font-medium border-b-2 whitespace-nowrap shrink-0 ${
                  isActive
                    ? 'border-teal-700 text-teal-700 font-semibold'
                    : 'border-transparent text-slate-600'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </header>

      <main className="max-w-[1400px] mx-auto px-4 sm:px-6 py-6 space-y-6">
        <TermSelectorBar
          schoolName={settings.namaSekolah}
          kelas={settings.kelas}
          fase={settings.fase}
          waliKelas={settings.waliKelas}
          semester={semester}
          tahunAjaran={tahunAjaran}
          availableYears={availableYears}
          savedTerms={savedTerms}
          userDisplayName={user.displayName || user.email?.split('@')[0] || 'Guru'}
          userEmail={user.email || ''}
          userPhotoURL={user.photoURL}
          syncLabel={syncLabel}
          syncTone={syncTone}
          onChangeSemester={(sem) => void handleSwitchTerm(sem, tahunAjaran)}
          onChangeSchoolYear={(yr) => void handleSwitchTerm(semester, yr)}
          onAddSchoolYear={(yr) => void handleAddSchoolYear(yr)}
          onSignOut={() => void handleSignOut()}
        />

        {termLoading ? (
          <div className="bg-white border border-slate-200 rounded-lg p-12 text-center text-sm text-slate-500">
            Memuat data Semester {semester} Tahun Pelajaran {tahunAjaran}...
          </div>
        ) : needsTermInit ? (
          <section className="bg-white border border-slate-200 rounded-lg p-8 sm:p-10 max-w-2xl mx-auto space-y-6">
            <div className="space-y-2">
              <div className="text-xs font-semibold text-teal-700">
                Periode Baru
              </div>
              <h2 className="text-xl font-bold text-slate-900">
                Semester {semester} · Tahun Pelajaran {tahunAjaran}
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                Belum ada data yang tersimpan pada semester dan tahun pelajaran ini. Pilih cara
                untuk memulai pengisian daftar nilai.
              </p>
            </div>

            <div className="space-y-3">
              {savedTerms.length > 0 && (
                <div className="p-4 border border-slate-200 rounded-lg flex flex-wrap items-center justify-between gap-3">
                  <div className="space-y-1">
                    <div className="text-sm font-semibold text-slate-900">
                      Salin dari periode sebelumnya
                    </div>
                    <div className="flex items-center gap-2">
                      <select
                        value={copySourceTermId || savedTerms[0].termId}
                        onChange={(e) => setCopySourceTermId(e.target.value)}
                        className="px-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-teal-700"
                      >
                        {savedTerms.map((t) => (
                          <option key={t.termId} value={t.termId}>
                            Semester {t.semester} · {t.tahunAjaran}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={isCreatingTerm}
                    onClick={() => void initializeCurrentTerm('copy')}
                    className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-teal-700 rounded-lg hover:bg-teal-800 disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Copy className="w-4 h-4" />
                    Salin Periode
                  </button>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  disabled={isCreatingTerm}
                  onClick={() => void initializeCurrentTerm('sample')}
                  className="inline-flex items-center justify-center gap-2 px-4 py-3 text-xs font-semibold text-slate-900 bg-slate-50 border border-slate-200 rounded-lg hover:bg-slate-100 disabled:opacity-50 cursor-pointer"
                >
                  <Database className="w-4 h-4 text-teal-700" />
                  Muat Data Contoh (8 Siswa)
                </button>
                <button
                  type="button"
                  disabled={isCreatingTerm}
                  onClick={() => void initializeCurrentTerm('empty')}
                  className="inline-flex items-center justify-center gap-2 px-4 py-3 text-xs font-semibold text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 disabled:opacity-50 cursor-pointer"
                >
                  <FolderPlus className="w-4 h-4 text-slate-600" />
                  Mulai dari Daftar Kosong
                </button>
              </div>
            </div>
          </section>
        ) : (
          <>
            {activeTab === 'nilai' && (
              <GradeTable
                students={students}
                tpConfig={tpConfig}
                settings={settings}
                kktp={settings.kktp}
                bobotPsas={settings.bobotPsas}
                bobotKehadiran={settings.bobotKehadiran}
                bobotPerilaku={settings.bobotPerilaku}
                bobotKerapihan={settings.bobotKerapihan}
                hariEfektif={settings.hariEfektif}
                absenIntegratedSubjects={settings.absenIntegratedSubjects}
                onUpdateTpGrade={handleUpdateTpGrade}
                onUpdatePsasGrade={handleUpdatePsasGrade}
                onUpdateBobotPsas={handleUpdateBobotPsas}
                onUpdateBobotKehadiran={handleUpdateBobotKehadiran}
                onUpdateBobotPerilaku={handleUpdateBobotPerilaku}
                onUpdateBobotKerapihan={handleUpdateBobotKerapihan}
                onUpdateAttitude={handleUpdateAttitude}
                onUpdateTpCode={handleUpdateTpCode}
                onUpdateTpDescription={handleUpdateTpDescription}
                onAddTp={handleAddTp}
                onDeleteTp={handleDeleteTp}
                onAddStudent={handleAddStudent}
                onImportStudents={handleImportStudents}
                onDeleteStudent={handleDeleteStudent}
                onResetSample={handleResetSample}
              />
            )}

            {activeTab === 'absensi' && (
              <AttendanceView
                students={students}
                hariEfektif={settings.hariEfektif}
                bobotKehadiran={settings.bobotKehadiran}
                bobotPerilaku={settings.bobotPerilaku}
                bobotKerapihan={settings.bobotKerapihan}
                absenIntegratedSubjects={settings.absenIntegratedSubjects}
                onToggleAbsenSubject={handleToggleAbsenSubject}
                onSetAbsenSubjects={handleSetAbsenSubjects}
                onUpdateAttendance={handleUpdateAttendance}
                onUpdateAttitude={handleUpdateAttitude}
                onUpdateHariEfektif={(days) => {
                  const updated = recalculateAllStudentFinalGrades(
                    students,
                    tpConfig,
                    settings.bobotPsas,
                    settings.bobotKehadiran,
                    days,
                    settings.bobotPerilaku,
                    settings.bobotKerapihan,
                    settings.absenIntegratedSubjects
                  );
                  setSettings((prev) => ({ ...prev, hariEfektif: days }));
                  setStudents(updated);
                  scheduleSave(
                    true,
                    updated.map((s) => s.id)
                  );
                }}
              />
            )}

            {activeTab === 'rapor' && (
              <ReportCardView
                students={students}
                tpConfig={tpConfig}
                settings={settings}
                availableYears={availableYears}
                onUpdateSettings={handleUpdateSettings}
                onUpdateStudentMeta={handleUpdateStudentMeta}
              />
            )}
          </>
        )}

        {activeTab === 'apps-script' && (
          <AppsScriptView onGoToGuide={() => setActiveTab('panduan')} />
        )}

        {activeTab === 'panduan' && (
          <GuideView onGoToCode={() => setActiveTab('apps-script')} />
        )}
      </main>

      {toast && (
        <div
          role="status"
          className="no-print fixed bottom-5 right-5 z-50 bg-slate-900 text-white text-xs font-medium px-4 py-2.5 rounded-lg shadow-lg"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
