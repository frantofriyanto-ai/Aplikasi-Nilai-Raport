import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  BookMarked,
  FileSpreadsheet,
  Plus,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {
  ATTITUDE_OPTIONS,
  SUBJECTS,
  calculateAttendanceRate,
  calculateAverageScore,
  calculatePresentDays,
  calculateTotalScore,
  computeTpAverage,
  createInitialTpGrades,
  getAttitudeScore,
  getPredikat,
  getSubjectClassAverage,
  isSubjectIntegratedWithAbsen,
  normalizeAttitudeRating,
} from '../data/defaultData';
import {
  AttitudeRating,
  SchoolSettings,
  StudentRecord,
  SubjectKey,
  TpConfigMap,
} from '../types/school';
import { exportERaporFormatExcel } from '../utils/excelExport';
import { ImportedStudentDraft } from '../utils/studentImport';
import { ImportStudentModal } from './ImportStudentModal';

interface GradeTableProps {
  students: StudentRecord[];
  tpConfig: TpConfigMap;
  settings: SchoolSettings;
  kktp: number;
  bobotPsas: number;
  bobotKehadiran: number;
  bobotPerilaku: number;
  bobotKerapihan: number;
  hariEfektif: number;
  absenIntegratedSubjects: SubjectKey[];
  onUpdateTpGrade: (
    studentId: string,
    subject: SubjectKey,
    tpId: string,
    value: number
  ) => void;
  onUpdatePsasGrade: (studentId: string, subject: SubjectKey, value: number) => void;
  onUpdateBobotPsas: (bobotPsas: number) => void;
  onUpdateBobotKehadiran: (bobotKehadiran: number) => void;
  onUpdateBobotPerilaku: (bobotPerilaku: number) => void;
  onUpdateBobotKerapihan: (bobotKerapihan: number) => void;
  onUpdateAttitude: (
    studentId: string,
    field: 'perilaku' | 'kerapihan',
    value: AttitudeRating
  ) => void;
  onUpdateTpCode: (subject: SubjectKey, tpId: string, kode: string) => void;
  onUpdateTpDescription: (subject: SubjectKey, tpId: string, deskripsi: string) => void;
  onAddTp: (subject: SubjectKey) => void;
  onDeleteTp: (subject: SubjectKey, tpId: string) => void;
  onAddStudent: (student: Omit<StudentRecord, 'id'>) => void;
  onImportStudents: (drafts: ImportedStudentDraft[], mode: 'append' | 'replace') => void;
  onDeleteStudent: (studentId: string) => void;
  onResetSample: () => void;
}

const attitudeBadgeClass = (rating: AttitudeRating): string => {
  if (rating === 'Sangat Baik') return 'bg-emerald-50 border-emerald-200 text-emerald-800';
  if (rating === 'Baik') return 'bg-teal-50 border-teal-200 text-teal-800';
  if (rating === 'Cukup') return 'bg-amber-50 border-amber-200 text-amber-800';
  return 'bg-red-50 border-red-200 text-red-700';
};

interface ScoreInputProps {
  value: number;
  onCommit: (val: number) => void;
  ariaLabel: string;
  className: string;
}

const ScoreInput: React.FC<ScoreInputProps> = ({ value, onCommit, ariaLabel, className }) => {
  const [focused, setFocused] = useState(false);
  const [draft, setDraft] = useState(String(value));

  return (
    <input
      type="number"
      min={0}
      max={100}
      aria-label={ariaLabel}
      value={focused ? draft : String(value)}
      onFocus={(e) => {
        setFocused(true);
        setDraft(String(value));
        e.target.select();
      }}
      onChange={(e) => {
        const raw = e.target.value;
        setDraft(raw);
        if (raw.trim() !== '') {
          const num = Number(raw);
          if (Number.isFinite(num) && num >= 0 && num <= 100) {
            onCommit(Math.round(num));
          }
        }
      }}
      onBlur={() => {
        const raw = draft.trim();
        const num = raw === '' ? 0 : Number(raw);
        const clamped = Number.isFinite(num) ? Math.max(0, Math.min(100, Math.round(num))) : 0;
        setDraft(String(clamped));
        setFocused(false);
        if (clamped !== value) {
          onCommit(clamped);
        }
      }}
      className={className}
    />
  );
};

export const GradeTable: React.FC<GradeTableProps> = ({
  students,
  tpConfig,
  settings,
  kktp,
  bobotPsas,
  bobotKehadiran,
  bobotPerilaku,
  bobotKerapihan,
  hariEfektif,
  absenIntegratedSubjects,
  onUpdateTpGrade,
  onUpdatePsasGrade,
  onUpdateBobotPsas,
  onUpdateBobotKehadiran,
  onUpdateBobotPerilaku,
  onUpdateBobotKerapihan,
  onUpdateAttitude,
  onUpdateTpCode,
  onUpdateTpDescription,
  onAddTp,
  onDeleteTp,
  onAddStudent,
  onImportStudents,
  onDeleteStudent,
  onResetSample,
}) => {
  const [viewMode, setViewMode] = useState<'rekap' | 'per-tp' | 'ketercapaian'>('per-tp');
  const [selectedSubject, setSelectedSubject] = useState<SubjectKey>('ipas');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'tuntas' | 'remedial'>('all');
  const [showTpEditor, setShowTpEditor] = useState(true);
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isImportOpen, setIsImportOpen] = useState(false);

  const [detailTarget, setDetailTarget] = useState<{
    studentId: string;
    subject: SubjectKey;
  } | null>(null);

  const [newNama, setNewNama] = useState('');
  const [newNis, setNewNis] = useState('');
  const [newNisn, setNewNisn] = useState('');
  const [newJk, setNewJk] = useState<'L' | 'P'>('L');
  const [newEkskul, setNewEkskul] = useState('Pramuka');
  const [newPerilaku, setNewPerilaku] = useState<AttitudeRating>('Baik');
  const [newKerapihan, setNewKerapihan] = useState<AttitudeRating>('Baik');
  const [formError, setFormError] = useState('');

  const activeSubjectDef =
    SUBJECTS.find((s) => s.key === selectedSubject) || SUBJECTS[0];
  const activeTps = tpConfig[selectedSubject] || [];
  const bobotTp = Math.max(
    0,
    100 - bobotPsas - bobotKehadiran - bobotPerilaku - bobotKerapihan
  );
  const isSubjectAbsenActive = isSubjectIntegratedWithAbsen(
    selectedSubject,
    absenIntegratedSubjects
  );
  const effBobotKehadiran = isSubjectAbsenActive ? bobotKehadiran : 0;
  const effBobotPerilaku = isSubjectAbsenActive ? bobotPerilaku : 0;
  const effBobotKerapihan = isSubjectAbsenActive ? bobotKerapihan : 0;
  const effBobotTp = isSubjectAbsenActive
    ? bobotTp
    : bobotTp + bobotKehadiran + bobotPerilaku + bobotKerapihan;

  const filteredStudents = useMemo(() => {
    const q = search.trim().toLowerCase();
    return students.filter((st) => {
      const matchesQuery =
        !q ||
        st.nama.toLowerCase().includes(q) ||
        st.nis.toLowerCase().includes(q) ||
        st.nisn.toLowerCase().includes(q);
      if (!matchesQuery) return false;
      if (viewMode === 'per-tp') {
        const hasBelowTp =
          activeTps.some((tp) => (st.tpGrades[selectedSubject]?.[tp.id] ?? 0) < kktp) ||
          (st.psasGrades?.[selectedSubject] ?? 0) < kktp;
        if (statusFilter === 'tuntas') return !hasBelowTp;
        if (statusFilter === 'remedial') return hasBelowTp;
        return true;
      }
      if (viewMode === 'ketercapaian') {
        const hasR = activeTps.some((tp) => (st.tpGrades[selectedSubject]?.[tp.id] ?? 0) < kktp);
        if (statusFilter === 'tuntas') return !hasR;
        if (statusFilter === 'remedial') return hasR;
        return true;
      }
      const hasBelowKktp = SUBJECTS.some((s) => st.grades[s.key] < kktp);
      if (statusFilter === 'tuntas') return !hasBelowKktp;
      if (statusFilter === 'remedial') return hasBelowKktp;
      return true;
    });
  }, [students, search, statusFilter, kktp, viewMode, activeTps, selectedSubject]);

  const classAverage = useMemo(() => {
    if (students.length === 0) return 0;
    const sum = students.reduce((acc, st) => acc + calculateAverageScore(st), 0);
    return sum / students.length;
  }, [students]);

  const belowKktpCount = useMemo(() => {
    if (viewMode === 'per-tp') {
      return students.filter(
        (st) =>
          activeTps.some((tp) => (st.tpGrades[selectedSubject]?.[tp.id] ?? 0) < kktp) ||
          (st.psasGrades?.[selectedSubject] ?? 0) < kktp
      ).length;
    }
    if (viewMode === 'ketercapaian') {
      return students.filter((st) =>
        activeTps.some((tp) => (st.tpGrades[selectedSubject]?.[tp.id] ?? 0) < kktp)
      ).length;
    }
    return students.filter((st) => SUBJECTS.some((s) => st.grades[s.key] < kktp)).length;
  }, [students, kktp, viewMode, activeTps, selectedSubject]);

  const totalTpCount = useMemo(() => {
    return SUBJECTS.reduce((sum, s) => sum + (tpConfig[s.key]?.length || 0), 0);
  }, [tpConfig]);

  const classPsasAverage = useMemo(() => {
    if (students.length === 0) return 0;
    const sum = students.reduce(
      (acc, st) => acc + (st.psasGrades?.[selectedSubject] ?? st.grades[selectedSubject] ?? 0),
      0
    );
    return sum / students.length;
  }, [students, selectedSubject]);

  const classTpOnlyAverage = useMemo(() => {
    if (students.length === 0) return 0;
    const sum = students.reduce(
      (acc, st) =>
        acc +
        computeTpAverage(
          st.tpGrades[selectedSubject],
          activeTps,
          st.grades[selectedSubject]
        ),
      0
    );
    return sum / students.length;
  }, [students, selectedSubject, activeTps]);

  const classAttendanceAverage = useMemo(() => {
    if (students.length === 0) return 0;
    const sum = students.reduce(
      (acc, st) => acc + calculateAttendanceRate(st, hariEfektif),
      0
    );
    return sum / students.length;
  }, [students, hariEfektif]);

  const handleCreateStudent = (e: React.FormEvent) => {
    e.preventDefault();
    const nama = newNama.trim();
    if (!nama) {
      setFormError('Nama lengkap siswa wajib diisi.');
      return;
    }
    const nextNumber = students.length + 1;
    const { tpGrades, psasGrades, grades } = createInitialTpGrades(
      tpConfig,
      80,
      bobotPsas,
      bobotKehadiran,
      100,
      bobotPerilaku,
      getAttitudeScore(newPerilaku),
      bobotKerapihan,
      getAttitudeScore(newKerapihan),
      absenIntegratedSubjects
    );

    onAddStudent({
      nis: newNis.trim() || `242501${String(nextNumber).padStart(3, '0')}`,
      nisn: newNisn.trim() || `0154829${String(100 + nextNumber)}`,
      nama,
      jenisKelamin: newJk,
      grades,
      tpGrades,
      psasGrades,
      attendance: { sakit: 0, izin: 0, alpa: 0 },
      perilaku: newPerilaku,
      kerapihan: newKerapihan,
      ekstrakurikuler: newEkskul.trim() || 'Pramuka',
      predikatEkskul: 'Baik',
      catatanWali: 'Menunjukkan sikap belajar yang baik dan terus berusaha meningkatkan prestasi.',
    });
    setNewNama('');
    setNewNis('');
    setNewNisn('');
    setNewEkskul('Pramuka');
    setNewPerilaku('Baik');
    setNewKerapihan('Baik');
    setFormError('');
    setIsAddOpen(false);
  };

  const detailStudent = detailTarget
    ? students.find((s) => s.id === detailTarget.studentId)
    : undefined;
  const detailSubjectDef = detailTarget
    ? SUBJECTS.find((s) => s.key === detailTarget.subject)
    : undefined;
  const detailTps = detailTarget ? tpConfig[detailTarget.subject] || [] : [];

  return (
    <div className="space-y-5">
      {/* Ringkasan Metrik Kelas */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-lg px-5 py-4">
          <div className="text-xs font-medium text-slate-500">Jumlah Peserta Didik</div>
          <div className="mt-1 text-2xl font-semibold text-slate-900 tabular-nums font-mono">
            {students.length}
          </div>
          <div className="mt-0.5 text-xs text-slate-500">
            10 mapel · {totalTpCount} TP + PSAS
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-lg px-5 py-4">
          <div className="text-xs font-medium text-slate-500">
            {viewMode !== 'rekap'
              ? `Rata-rata ${activeSubjectDef.shortLabel}`
              : 'Rata-rata Semua Mapel'}
          </div>
          <div className="mt-1 text-2xl font-semibold text-teal-700 tabular-nums font-mono">
            {viewMode !== 'rekap'
              ? getSubjectClassAverage(students, selectedSubject).toFixed(1)
              : classAverage.toFixed(1)}
          </div>
          <div className="mt-0.5 text-xs text-slate-500">
            {viewMode !== 'rekap'
              ? `TP ${effBobotTp}% + PSAS ${bobotPsas}% + Hadir ${effBobotKehadiran}% + Sikap ${
                  effBobotPerilaku + effBobotKerapihan
                }%`
              : `Predikat ${getPredikat(classAverage, kktp).huruf} · ${getPredikat(classAverage, kktp).label}`}
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-lg px-5 py-4">
          <div className="text-xs font-medium text-slate-500">Batas Ketuntasan (KKTP)</div>
          <div className="mt-1 text-2xl font-semibold text-slate-900 tabular-nums font-mono">
            {kktp}
          </div>
          <div className="mt-0.5 text-xs text-slate-500">
            {bobotTp}% TP · {bobotPsas}% PSAS · {bobotKehadiran}% Hadir · {bobotPerilaku}% Perilaku · {bobotKerapihan}% Kerapihan
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-lg px-5 py-4">
          <div className="text-xs font-medium text-slate-500">Perlu Pendampingan</div>
          <div className="mt-1 text-2xl font-semibold text-amber-700 tabular-nums font-mono">
            {belowKktpCount}
          </div>
          <div className="mt-0.5 text-xs text-slate-500">
            {viewMode === 'ketercapaian'
              ? `Memiliki TP berstatus R (< ${kktp}) di ${activeSubjectDef.shortLabel}`
              : viewMode === 'per-tp'
              ? `Ada nilai TP/PSAS < ${kktp} di ${activeSubjectDef.shortLabel}`
              : `Siswa memiliki mapel < ${kktp}`}
          </div>
        </div>
      </div>

      {/* Kontainer Utama Daftar Nilai */}
      <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        {/* Toolbar Atas */}
        <div className="p-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
              <button
                type="button"
                onClick={() => setViewMode('per-tp')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  viewMode === 'per-tp'
                    ? 'bg-teal-700 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Input TP &amp; PSAS
              </button>
              <button
                type="button"
                onClick={() => setViewMode('ketercapaian')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  viewMode === 'ketercapaian'
                    ? 'bg-teal-700 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Ketercapaian TP (T/R)
              </button>
              <button
                type="button"
                onClick={() => setViewMode('rekap')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  viewMode === 'rekap'
                    ? 'bg-teal-700 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Rekap 10 Mapel
              </button>
            </div>

            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari nama atau NIS..."
                className="pl-9 pr-3 py-2 text-sm border border-slate-200 rounded-lg w-52 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-700"
              />
            </div>

            <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
              <button
                type="button"
                onClick={() => setStatusFilter('all')}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  statusFilter === 'all'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Semua ({students.length})
              </button>
              <button
                type="button"
                onClick={() => setStatusFilter('tuntas')}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  statusFilter === 'tuntas'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Tuntas
              </button>
              <button
                type="button"
                onClick={() => setStatusFilter('remedial')}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  statusFilter === 'remedial'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Di Bawah KKTP ({belowKktpCount})
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onResetSample}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
              title="Kembalikan data contoh awal"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset Contoh
            </button>
            <button
              type="button"
              onClick={() => setIsImportOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-teal-700 bg-teal-50 border border-teal-200 rounded-lg hover:bg-teal-100 transition-colors whitespace-nowrap shrink-0"
            >
              <Upload className="w-3.5 h-3.5" />
              Import Siswa
            </button>
            <button
              type="button"
              onClick={() => setIsAddOpen(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-teal-700 rounded-lg hover:bg-teal-800 transition-colors whitespace-nowrap shrink-0"
            >
              <Plus className="w-4 h-4" />
              Tambah Siswa
            </button>
          </div>
        </div>

        {/* MODE 1: INPUT NILAI PER TP & PSAS PER MATA PELAJARAN */}
        {viewMode === 'per-tp' && (
          <div>
            {/* Pemilih Mata Pelajaran & Bobot PSAS */}
            <div className="px-4 py-3 bg-slate-50/70 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-1.5">
                {SUBJECTS.map((sub) => {
                  const isActive = sub.key === selectedSubject;
                  const countTp = tpConfig[sub.key]?.length || 0;
                  return (
                    <button
                      key={sub.key}
                      type="button"
                      onClick={() => setSelectedSubject(sub.key)}
                      className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                        isActive
                          ? 'bg-teal-700 border-teal-700 text-white font-semibold'
                          : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300 hover:bg-slate-50'
                      }`}
                    >
                      {sub.shortLabel} ({countTp})
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <div className="inline-flex flex-wrap items-center gap-2 text-xs text-slate-600 bg-white border border-slate-200 rounded-lg px-2.5 py-1">
                  <label className="inline-flex items-center gap-1">
                    <span>PSAS:</span>
                    <input
                      type="number"
                      min={0}
                      max={100}
                      aria-label="Bobot nilai PSAS (%)"
                      value={bobotPsas}
                      onChange={(e) => onUpdateBobotPsas(Number(e.target.value) || 0)}
                      className="w-11 py-0.5 px-1 text-center font-mono font-semibold text-teal-700 bg-slate-50 border border-slate-200 rounded focus:outline-none focus:border-teal-700"
                    />
                    <span>%</span>
                  </label>
                  <span className="text-slate-300">|</span>
                  <label className="inline-flex items-center gap-1">
                    <span>Hadir:</span>
                    <input
                      type="number"
                      min={0}
                      max={100}
                      aria-label="Bobot kehadiran (%)"
                      value={bobotKehadiran}
                      onChange={(e) => onUpdateBobotKehadiran(Number(e.target.value) || 0)}
                      className="w-11 py-0.5 px-1 text-center font-mono font-semibold text-teal-700 bg-slate-50 border border-slate-200 rounded focus:outline-none focus:border-teal-700"
                    />
                    <span>%</span>
                  </label>
                  <span className="text-slate-300">|</span>
                  <label className="inline-flex items-center gap-1">
                    <span>Perilaku:</span>
                    <input
                      type="number"
                      min={0}
                      max={100}
                      aria-label="Bobot perilaku (%)"
                      value={bobotPerilaku}
                      onChange={(e) => onUpdateBobotPerilaku(Number(e.target.value) || 0)}
                      className="w-11 py-0.5 px-1 text-center font-mono font-semibold text-teal-700 bg-slate-50 border border-slate-200 rounded focus:outline-none focus:border-teal-700"
                    />
                    <span>%</span>
                  </label>
                  <span className="text-slate-300">|</span>
                  <label className="inline-flex items-center gap-1">
                    <span>Kerapihan:</span>
                    <input
                      type="number"
                      min={0}
                      max={100}
                      aria-label="Bobot kerapihan (%)"
                      value={bobotKerapihan}
                      onChange={(e) => onUpdateBobotKerapihan(Number(e.target.value) || 0)}
                      className="w-11 py-0.5 px-1 text-center font-mono font-semibold text-teal-700 bg-slate-50 border border-slate-200 rounded focus:outline-none focus:border-teal-700"
                    />
                    <span>%</span>
                  </label>
                  <span className="text-slate-300">|</span>
                  <span className="font-mono text-slate-700">
                    TP: <strong>{bobotTp}%</strong>
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => setShowTpEditor((v) => !v)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 whitespace-nowrap shrink-0"
                >
                  <SlidersHorizontal className="w-3.5 h-3.5" />
                  {showTpEditor ? 'Sembunyikan Daftar TP' : 'Kelola Deskripsi TP'}
                </button>
              </div>
            </div>

            {/* Daftar Tujuan Pembelajaran (TP) yang bisa diedit & ditambah */}
            {showTpEditor && (
              <div className="p-4 bg-slate-50/40 border-b border-slate-200 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 flex-wrap">
                    <BookMarked className="w-4 h-4 text-teal-700 shrink-0" />
                    <span className="text-xs font-semibold text-slate-900">
                      Tujuan Pembelajaran (TP) — {activeSubjectDef.fullName}
                    </span>
                    <span
                      className={`text-[11px] font-medium px-2 py-0.5 rounded border ${
                        isSubjectAbsenActive
                          ? 'bg-teal-50 border-teal-200 text-teal-800'
                          : 'bg-slate-100 border-slate-200 text-slate-600'
                      }`}
                    >
                      {isSubjectAbsenActive
                        ? `Integrasi Absen & Sikap: Aktif (Hadir ${bobotKehadiran}% · Sikap ${
                            bobotPerilaku + bobotKerapihan
                          }%)`
                        : `Integrasi Absen & Sikap: Nonaktif (dialihkan ke TP ${effBobotTp}%)`}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => onAddTp(selectedSubject)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-teal-700 bg-white border border-teal-200 rounded-lg hover:bg-teal-50 whitespace-nowrap shrink-0"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Tambah TP {activeTps.length + 1}
                  </button>
                </div>

                <div className="grid grid-cols-1 gap-2">
                  {activeTps.map((tp) => (
                    <div key={tp.id} className="flex items-center gap-2">
                      <input
                        type="text"
                        value={tp.kode}
                        onChange={(e) =>
                          onUpdateTpCode(selectedSubject, tp.id, e.target.value)
                        }
                        aria-label={`Kode ${tp.kode}`}
                        placeholder="TP 1"
                        className="w-20 shrink-0 font-mono text-xs font-semibold text-teal-700 text-center py-1.5 px-1.5 bg-white border border-slate-200 rounded-md focus:outline-none focus:border-teal-700"
                      />
                      <input
                        type="text"
                        value={tp.deskripsi}
                        onChange={(e) =>
                          onUpdateTpDescription(selectedSubject, tp.id, e.target.value)
                        }
                        aria-label={`Deskripsi ${tp.kode} ${activeSubjectDef.fullName}`}
                        placeholder="Tulis deskripsi Tujuan Pembelajaran..."
                        className="flex-1 px-3 py-1.5 text-xs bg-white border border-slate-200 rounded-md focus:outline-none focus:border-teal-700"
                      />
                      {activeTps.length > 1 && (
                        <button
                          type="button"
                          onClick={() => onDeleteTp(selectedSubject, tp.id)}
                          aria-label={`Hapus ${tp.kode}`}
                          className="p-1.5 text-slate-400 hover:text-red-600 rounded hover:bg-red-50 transition-colors shrink-0"
                          title={`Hapus ${tp.kode}`}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Tabel Input Nilai per TP + PSAS */}
            <div className="overflow-x-auto">
              <table className="w-full text-sm border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                    <th className="py-3 px-3 text-left w-10">No</th>
                    <th className="py-3 px-3 text-left">NIS</th>
                    <th className="py-3 px-3 text-left min-w-[200px]">Nama Siswa</th>
                    <th className="py-3 px-2 text-center">L/P</th>
                    {activeTps.map((tp) => (
                      <th
                        key={tp.id}
                        className="py-3 px-2 text-center whitespace-nowrap"
                        title={tp.deskripsi}
                      >
                        {tp.kode}
                      </th>
                    ))}
                    <th className="py-3 px-3 text-right whitespace-nowrap">Rata TP</th>
                    <th
                      className="py-3 px-2 text-center whitespace-nowrap bg-teal-50/70 text-teal-900"
                      title="Penilaian Sumatif Akhir Semester"
                    >
                      PSAS
                    </th>
                    <th className="py-3 px-3 text-right whitespace-nowrap">Nilai Akhir</th>
                    <th className="py-3 px-3 text-left whitespace-nowrap">Predikat</th>
                    <th className="py-3 px-3 text-right whitespace-nowrap">Kehadiran</th>
                    <th className="py-3 px-2 text-left whitespace-nowrap">Perilaku</th>
                    <th className="py-3 px-2 text-left whitespace-nowrap">Kerapihan</th>
                    <th className="py-3 px-3 text-center">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredStudents.length === 0 ? (
                    <tr>
                      <td
                        colSpan={12 + activeTps.length}
                        className="py-12 px-4 text-center text-slate-500"
                      >
                        Tidak ada siswa yang sesuai pencarian.
                      </td>
                    </tr>
                  ) : (
                    filteredStudents.map((student, idx) => {
                      const subjectScore = student.grades[selectedSubject] ?? 0;
                      const rataTp = computeTpAverage(
                        student.tpGrades[selectedSubject],
                        activeTps,
                        subjectScore
                      );
                      const psasVal =
                        student.psasGrades?.[selectedSubject] ?? subjectScore;
                      const pred = getPredikat(subjectScore, kktp);

                      return (
                        <tr key={student.id} className="hover:bg-slate-50/80 transition-colors">
                          <td className="py-2 px-3 text-slate-500 font-mono tabular-nums text-xs">
                            {idx + 1}
                          </td>
                          <td className="py-2 px-3 text-slate-600 font-mono tabular-nums text-xs whitespace-nowrap">
                            {student.nis}
                          </td>
                          <td className="py-2 px-3 font-medium text-slate-900 whitespace-nowrap">
                            {student.nama}
                          </td>
                          <td className="py-2 px-2 text-center text-slate-600 text-xs">
                            {student.jenisKelamin}
                          </td>

                          {activeTps.map((tp) => {
                            const val = student.tpGrades[selectedSubject]?.[tp.id] ?? 0;
                            const isLow = val < kktp;
                            return (
                              <td key={tp.id} className="py-1.5 px-2 text-center">
                                <ScoreInput
                                  value={val}
                                  ariaLabel={`${tp.kode} ${activeSubjectDef.shortLabel} untuk ${student.nama}`}
                                  onCommit={(parsed) =>
                                    onUpdateTpGrade(student.id, selectedSubject, tp.id, parsed)
                                  }
                                  className={`w-14 py-1 px-1 text-center font-mono tabular-nums text-xs rounded border transition-colors focus:outline-none focus:ring-2 focus:ring-teal-500/30 ${
                                    isLow
                                      ? 'bg-red-50 border-red-200 text-red-700 font-semibold'
                                      : 'bg-slate-50 border-transparent hover:border-slate-300 text-slate-900 focus:bg-white focus:border-teal-700'
                                  }`}
                                />
                              </td>
                            );
                          })}

                          <td className="py-2 px-3 text-right font-mono tabular-nums text-slate-600 text-xs">
                            {rataTp.toFixed(1)}
                          </td>

                          <td className="py-1.5 px-2 text-center bg-teal-50/30">
                            <ScoreInput
                              value={psasVal}
                              ariaLabel={`Nilai PSAS ${activeSubjectDef.shortLabel} untuk ${student.nama}`}
                              onCommit={(parsed) =>
                                onUpdatePsasGrade(student.id, selectedSubject, parsed)
                              }
                              className={`w-14 py-1 px-1 text-center font-mono tabular-nums text-xs rounded border transition-colors focus:outline-none focus:ring-2 focus:ring-teal-500/30 ${
                                psasVal < kktp
                                  ? 'bg-red-50 border-red-200 text-red-700 font-semibold'
                                  : 'bg-white border-teal-200 hover:border-teal-400 text-slate-900 focus:border-teal-700'
                              }`}
                            />
                          </td>

                          <td className="py-2 px-3 text-right font-mono tabular-nums font-bold text-teal-700">
                            {subjectScore}
                          </td>
                          <td className="py-2 px-3 whitespace-nowrap text-xs">
                            <span className="inline-flex items-center gap-1 font-medium text-slate-700">
                              {subjectScore < kktp && (
                                <AlertTriangle className="w-3.5 h-3.5 text-red-600 shrink-0" />
                              )}
                              {pred.huruf} · {pred.label}
                            </span>
                          </td>
                          <td
                            className={`py-2 px-3 text-right font-mono tabular-nums text-xs font-semibold whitespace-nowrap ${
                              calculateAttendanceRate(student, hariEfektif) < 85
                                ? 'text-amber-700'
                                : 'text-teal-700'
                            }`}
                            title={`${calculatePresentDays(student, hariEfektif)}/${hariEfektif} hari efektif`}
                          >
                            {calculateAttendanceRate(student, hariEfektif).toFixed(1)}%
                          </td>
                          <td className="py-1.5 px-2">
                            <select
                              aria-label={`Perilaku ${student.nama}`}
                              value={normalizeAttitudeRating(student.perilaku)}
                              onChange={(e) =>
                                onUpdateAttitude(
                                  student.id,
                                  'perilaku',
                                  e.target.value as AttitudeRating
                                )
                              }
                              title={`Bobot ${bobotPerilaku}% · Nilai konversi ${getAttitudeScore(
                                student.perilaku
                              )}`}
                              className={`px-1.5 py-1 text-[11px] font-semibold border rounded focus:outline-none focus:border-teal-700 ${attitudeBadgeClass(
                                normalizeAttitudeRating(student.perilaku)
                              )}`}
                            >
                              {ATTITUDE_OPTIONS.map((opt) => (
                                <option key={opt} value={opt}>
                                  {opt}
                                </option>
                              ))}
                            </select>
                          </td>
                          <td className="py-1.5 px-2">
                            <select
                              aria-label={`Kerapihan ${student.nama}`}
                              value={normalizeAttitudeRating(student.kerapihan)}
                              onChange={(e) =>
                                onUpdateAttitude(
                                  student.id,
                                  'kerapihan',
                                  e.target.value as AttitudeRating
                                )
                              }
                              title={`Bobot ${bobotKerapihan}% · Nilai konversi ${getAttitudeScore(
                                student.kerapihan
                              )}`}
                              className={`px-1.5 py-1 text-[11px] font-semibold border rounded focus:outline-none focus:border-teal-700 ${attitudeBadgeClass(
                                normalizeAttitudeRating(student.kerapihan)
                              )}`}
                            >
                              {ATTITUDE_OPTIONS.map((opt) => (
                                <option key={opt} value={opt}>
                                  {opt}
                                </option>
                              ))}
                            </select>
                          </td>
                          <td className="py-2 px-3 text-center">
                            <button
                              type="button"
                              onClick={() => onDeleteStudent(student.id)}
                              aria-label={`Hapus ${student.nama}`}
                              className="p-1.5 text-slate-400 hover:text-red-600 rounded hover:bg-red-50 transition-colors"
                              title="Hapus siswa"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
                {students.length > 0 && (
                  <tfoot>
                    <tr className="bg-slate-50 border-t border-slate-200 text-xs font-semibold text-slate-700">
                      <td colSpan={4} className="py-3 px-3">
                        Rata-rata Kelas ({activeSubjectDef.shortLabel})
                      </td>
                      {activeTps.map((tp) => {
                        const avgTp =
                          students.reduce(
                            (acc, st) => acc + (st.tpGrades[selectedSubject]?.[tp.id] ?? 0),
                            0
                          ) / students.length;
                        return (
                          <td key={tp.id} className="py-3 px-2 text-center font-mono tabular-nums">
                            {avgTp.toFixed(1)}
                          </td>
                        );
                      })}
                      <td className="py-3 px-3 text-right font-mono tabular-nums text-slate-600">
                        {classTpOnlyAverage.toFixed(1)}
                      </td>
                      <td className="py-3 px-2 text-center font-mono tabular-nums text-teal-900 bg-teal-50/40">
                        {classPsasAverage.toFixed(1)}
                      </td>
                      <td className="py-3 px-3 text-right font-mono tabular-nums text-teal-700">
                        {getSubjectClassAverage(students, selectedSubject).toFixed(1)}
                      </td>
                      <td className="py-3 px-3 text-slate-500 font-normal whitespace-nowrap">
                        {effBobotTp}% TP + {bobotPsas}% PSAS + {effBobotKehadiran}% Hadir
                      </td>
                      <td className="py-3 px-3 text-right font-mono tabular-nums text-teal-700 whitespace-nowrap">
                        {classAttendanceAverage.toFixed(1)}%
                      </td>
                      <td className="py-3 px-2 text-slate-500 font-normal whitespace-nowrap text-[11px]">
                        {effBobotPerilaku}%
                      </td>
                      <td className="py-3 px-2 text-slate-500 font-normal whitespace-nowrap text-[11px]">
                        {effBobotKerapihan}%
                      </td>
                      <td className="py-3 px-3" />
                    </tr>
                  </tfoot>
                )}
              </table>
            </div>
          </div>
        )}

        {/* MODE 2: REKAP KETERCAPAIAN TP (FORMAT e-RAPOR: T / R) */}
        {viewMode === 'ketercapaian' && (
          <div>
            <div className="px-4 py-3 bg-slate-50/70 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-1.5">
                {SUBJECTS.map((sub) => {
                  const isActive = sub.key === selectedSubject;
                  const countTp = tpConfig[sub.key]?.length || 0;
                  return (
                    <button
                      key={sub.key}
                      type="button"
                      onClick={() => setSelectedSubject(sub.key)}
                      className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                        isActive
                          ? 'bg-teal-700 border-teal-700 text-white font-semibold'
                          : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300 hover:bg-slate-50'
                      }`}
                    >
                      {sub.shortLabel} ({countTp})
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <div className="inline-flex items-center gap-2 px-3 py-1.5 text-xs bg-white border border-slate-200 rounded-lg text-slate-600">
                  <span className="inline-flex items-center gap-1 font-semibold text-emerald-700">
                    <span className="px-1.5 py-0.5 rounded bg-emerald-50 border border-emerald-200 font-mono">T</span>
                    Lulus (&ge; {kktp})
                  </span>
                  <span className="text-slate-300">|</span>
                  <span className="inline-flex items-center gap-1 font-semibold text-red-700">
                    <span className="px-1.5 py-0.5 rounded bg-red-50 border border-red-200 font-mono">R</span>
                    Tidak Lulus (&lt; {kktp})
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    exportERaporFormatExcel(students, settings, tpConfig, selectedSubject)
                  }
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-teal-700 rounded-lg hover:bg-teal-800 transition-colors whitespace-nowrap shrink-0"
                >
                  <FileSpreadsheet className="w-3.5 h-3.5" />
                  Unduh Format e-Rapor ({activeSubjectDef.shortLabel})
                </button>
              </div>
            </div>

            <div className="px-4 py-2.5 bg-slate-100/70 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-700">
              <span className="font-semibold uppercase tracking-wide">
                Format Import Nilai Rapor {activeSubjectDef.fullName} — Kelas {settings.kelas}
              </span>
              <span className="text-slate-500">
                Kode TP dapat diubah di tab <strong>Input TP &amp; PSAS</strong>
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-sm border-collapse">
                <thead>
                  <tr className="bg-slate-800 text-white text-xs font-semibold">
                    <th rowSpan={2} className="py-2.5 px-3 text-center border-r border-slate-700 w-10">
                      NO
                    </th>
                    <th rowSpan={2} className="py-2.5 px-3 text-left border-r border-slate-700">
                      NISN
                    </th>
                    <th rowSpan={2} className="py-2.5 px-3 text-left border-r border-slate-700 min-w-[220px]">
                      NAMA SISWA
                    </th>
                    <th rowSpan={2} className="py-2.5 px-3 text-center border-r border-slate-700 whitespace-nowrap">
                      NILAI RAPOR
                    </th>
                    <th
                      colSpan={Math.max(1, activeTps.length)}
                      className="py-2 px-3 text-center border-b border-r border-slate-700"
                    >
                      TINGKAT KETERCAPAIAN TP
                    </th>
                    <th rowSpan={2} className="py-2.5 px-3 text-center whitespace-nowrap">
                      VALIDASI NILAI
                    </th>
                  </tr>
                  <tr className="bg-slate-700 text-slate-100 text-xs font-semibold">
                    {activeTps.map((tp) => (
                      <th
                        key={tp.id}
                        className="py-2 px-2.5 text-center border-r border-slate-600 whitespace-nowrap font-mono"
                        title={tp.deskripsi}
                      >
                        {tp.kode}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {filteredStudents.length === 0 ? (
                    <tr>
                      <td
                        colSpan={5 + activeTps.length}
                        className="py-12 px-4 text-center text-slate-500"
                      >
                        Tidak ada siswa yang sesuai pencarian.
                      </td>
                    </tr>
                  ) : (
                    filteredStudents.map((student, idx) => {
                      const nilaiRapor = student.grades[selectedSubject] ?? 0;
                      const isValid =
                        nilaiRapor >= 0 &&
                        nilaiRapor <= 100 &&
                        activeTps.every((tp) => {
                          const v = student.tpGrades[selectedSubject]?.[tp.id] ?? nilaiRapor;
                          return v >= 0 && v <= 100;
                        });

                      return (
                        <tr key={student.id} className="hover:bg-slate-50/80 transition-colors">
                          <td className="py-2 px-3 text-center text-slate-500 font-mono tabular-nums text-xs border-r border-slate-100">
                            {idx + 1}
                          </td>
                          <td className="py-2 px-3 text-slate-600 font-mono tabular-nums text-xs whitespace-nowrap border-r border-slate-100">
                            {student.nisn}
                          </td>
                          <td className="py-2 px-3 font-medium text-slate-900 whitespace-nowrap border-r border-slate-100">
                            {student.nama}
                          </td>
                          <td
                            className={`py-2 px-3 text-center font-mono tabular-nums font-bold border-r border-slate-100 ${
                              nilaiRapor < kktp ? 'text-red-700 bg-red-50/60' : 'text-teal-700'
                            }`}
                          >
                            {nilaiRapor}
                          </td>

                          {activeTps.map((tp) => {
                            const val = student.tpGrades[selectedSubject]?.[tp.id] ?? nilaiRapor;
                            const isPassed = val >= kktp;
                            return (
                              <td
                                key={tp.id}
                                className="py-2 px-2 text-center border-r border-slate-100"
                                title={`${tp.kode}: ${val} (${isPassed ? 'Lulus / Tuntas' : 'Tidak Lulus / Remedial'})`}
                              >
                                <span
                                  className={`inline-flex items-center justify-center w-7 h-6 rounded font-mono text-xs font-bold border ${
                                    isPassed
                                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                      : 'bg-red-50 text-red-700 border-red-200'
                                  }`}
                                >
                                  {isPassed ? 'T' : 'R'}
                                </span>
                              </td>
                            );
                          })}

                          <td className="py-2 px-3 text-center whitespace-nowrap">
                            <span
                              className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold ${
                                isValid
                                  ? 'bg-emerald-50 text-emerald-700'
                                  : 'bg-amber-50 text-amber-700'
                              }`}
                            >
                              {isValid ? 'Valid' : 'Cek Nilai'}
                            </span>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
                {students.length > 0 && (
                  <tfoot>
                    <tr className="bg-slate-50 border-t border-slate-200 text-xs font-semibold text-slate-700">
                      <td colSpan={3} className="py-3 px-3">
                        Rekap Ketercapaian ({activeSubjectDef.shortLabel})
                      </td>
                      <td className="py-3 px-3 text-center font-mono tabular-nums text-teal-700">
                        {getSubjectClassAverage(students, selectedSubject).toFixed(1)}
                      </td>
                      {activeTps.map((tp) => {
                        const tCount = students.filter(
                          (st) =>
                            (st.tpGrades[selectedSubject]?.[tp.id] ??
                              st.grades[selectedSubject] ??
                              0) >= kktp
                        ).length;
                        const rCount = students.length - tCount;
                        return (
                          <td
                            key={tp.id}
                            className="py-3 px-2 text-center font-mono text-[11px] whitespace-nowrap"
                          >
                            <span className="text-emerald-700">{tCount}T</span>
                            <span className="text-slate-300 mx-0.5">/</span>
                            <span className={rCount > 0 ? 'text-red-700' : 'text-slate-400'}>
                              {rCount}R
                            </span>
                          </td>
                        );
                      })}
                      <td className="py-3 px-3 text-center text-slate-500 font-normal">
                        {students.length} siswa
                      </td>
                    </tr>
                  </tfoot>
                )}
              </table>
            </div>
          </div>
        )}

        {/* MODE 3: REKAP 10 MATA PELAJARAN */}
        {viewMode === 'rekap' && (
          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                  <th className="py-3 px-3 text-left w-10">No</th>
                  <th className="py-3 px-3 text-left">NIS</th>
                  <th className="py-3 px-3 text-left min-w-[200px]">Nama Siswa</th>
                  <th className="py-3 px-2 text-center">L/P</th>
                  {SUBJECTS.map((sub) => (
                    <th key={sub.key} className="py-3 px-1.5 text-center whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedSubject(sub.key);
                          setViewMode('per-tp');
                        }}
                        title={`Klik untuk input nilai TP & PSAS ${sub.fullName}`}
                        className="hover:text-teal-700 underline decoration-dotted underline-offset-4"
                      >
                        {sub.shortLabel}
                      </button>
                    </th>
                  ))}
                  <th className="py-3 px-3 text-right whitespace-nowrap">Jumlah</th>
                  <th className="py-3 px-3 text-right whitespace-nowrap">Rata-rata</th>
                  <th className="py-3 px-3 text-left whitespace-nowrap">Predikat</th>
                  <th className="py-3 px-3 text-right whitespace-nowrap">Kehadiran</th>
                  <th className="py-3 px-2 text-left whitespace-nowrap">Perilaku</th>
                  <th className="py-3 px-2 text-left whitespace-nowrap">Kerapihan</th>
                  <th className="py-3 px-3 text-center">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredStudents.length === 0 ? (
                  <tr>
                    <td colSpan={21} className="py-12 px-4 text-center text-slate-500">
                      Tidak ada data siswa yang cocok.
                    </td>
                  </tr>
                ) : (
                  filteredStudents.map((student, idx) => {
                    const total = calculateTotalScore(student);
                    const avg = calculateAverageScore(student);
                    const pred = getPredikat(avg, kktp);

                    return (
                      <tr key={student.id} className="hover:bg-slate-50/80 transition-colors">
                        <td className="py-2 px-3 text-slate-500 font-mono tabular-nums text-xs">
                          {idx + 1}
                        </td>
                        <td className="py-2 px-3 text-slate-600 font-mono tabular-nums text-xs whitespace-nowrap">
                          {student.nis}
                        </td>
                        <td className="py-2 px-3 font-medium text-slate-900 whitespace-nowrap">
                          {student.nama}
                        </td>
                        <td className="py-2 px-2 text-center text-slate-600 text-xs">
                          {student.jenisKelamin}
                        </td>

                        {SUBJECTS.map((sub) => {
                          const score = student.grades[sub.key];
                          const isLow = score < kktp;
                          return (
                            <td key={sub.key} className="py-1.5 px-1 text-center">
                              <button
                                type="button"
                                onClick={() =>
                                  setDetailTarget({ studentId: student.id, subject: sub.key })
                                }
                                title={`Klik untuk melihat & ubah nilai TP & PSAS (${sub.fullName})`}
                                className={`w-12 py-1 px-1 text-center font-mono tabular-nums text-xs rounded border transition-colors ${
                                  isLow
                                    ? 'bg-red-50 border-red-200 text-red-700 font-semibold hover:bg-red-100'
                                    : 'bg-slate-50 border-slate-200/60 hover:border-teal-600 text-slate-900 hover:bg-teal-50/50'
                                }`}
                              >
                                {score}
                              </button>
                            </td>
                          );
                        })}

                        <td className="py-2 px-3 text-right font-mono tabular-nums font-semibold text-slate-800">
                          {total}
                        </td>
                        <td className="py-2 px-3 text-right font-mono tabular-nums font-bold text-teal-700">
                          {avg.toFixed(1)}
                        </td>
                        <td className="py-2 px-3 whitespace-nowrap text-xs">
                          <span className="inline-flex items-center gap-1 font-medium text-slate-700">
                            {avg < kktp && (
                              <AlertTriangle className="w-3.5 h-3.5 text-red-600 shrink-0" />
                            )}
                            {pred.huruf} · {pred.label}
                          </span>
                        </td>
                        <td
                          className={`py-2 px-3 text-right font-mono tabular-nums text-xs font-semibold whitespace-nowrap ${
                            calculateAttendanceRate(student, hariEfektif) < 85
                              ? 'text-amber-700'
                              : 'text-teal-700'
                          }`}
                          title={`${calculatePresentDays(student, hariEfektif)}/${hariEfektif} hari efektif`}
                        >
                          {calculateAttendanceRate(student, hariEfektif).toFixed(1)}%
                        </td>
                        <td className="py-1.5 px-2">
                          <select
                            aria-label={`Perilaku ${student.nama}`}
                            value={normalizeAttitudeRating(student.perilaku)}
                            onChange={(e) =>
                              onUpdateAttitude(
                                student.id,
                                'perilaku',
                                e.target.value as AttitudeRating
                              )
                            }
                            className={`px-1.5 py-1 text-[11px] font-semibold border rounded focus:outline-none focus:border-teal-700 ${attitudeBadgeClass(
                              normalizeAttitudeRating(student.perilaku)
                            )}`}
                          >
                            {ATTITUDE_OPTIONS.map((opt) => (
                              <option key={opt} value={opt}>
                                {opt}
                              </option>
                            ))}
                          </select>
                        </td>
                        <td className="py-1.5 px-2">
                          <select
                            aria-label={`Kerapihan ${student.nama}`}
                            value={normalizeAttitudeRating(student.kerapihan)}
                            onChange={(e) =>
                              onUpdateAttitude(
                                student.id,
                                'kerapihan',
                                e.target.value as AttitudeRating
                              )
                            }
                            className={`px-1.5 py-1 text-[11px] font-semibold border rounded focus:outline-none focus:border-teal-700 ${attitudeBadgeClass(
                              normalizeAttitudeRating(student.kerapihan)
                            )}`}
                          >
                            {ATTITUDE_OPTIONS.map((opt) => (
                              <option key={opt} value={opt}>
                                {opt}
                              </option>
                            ))}
                          </select>
                        </td>
                        <td className="py-2 px-3 text-center">
                          <button
                            type="button"
                            onClick={() => onDeleteStudent(student.id)}
                            aria-label={`Hapus ${student.nama}`}
                            className="p-1.5 text-slate-400 hover:text-red-600 rounded hover:bg-red-50 transition-colors"
                            title="Hapus siswa"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
              {students.length > 0 && (
                <tfoot>
                  <tr className="bg-slate-50 border-t border-slate-200 text-xs font-semibold text-slate-700">
                    <td colSpan={4} className="py-3 px-3">
                      Rata-rata Kelas (Klik angka untuk edit TP &amp; PSAS)
                    </td>
                    {SUBJECTS.map((sub) => (
                      <td key={sub.key} className="py-3 px-1 text-center font-mono tabular-nums">
                        {getSubjectClassAverage(students, sub.key).toFixed(1)}
                      </td>
                    ))}
                    <td className="py-3 px-3 text-right font-mono tabular-nums">
                      {(
                        students.reduce((acc, s) => acc + calculateTotalScore(s), 0) /
                        students.length
                      ).toFixed(0)}
                    </td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums text-teal-700">
                      {classAverage.toFixed(1)}
                    </td>
                    <td className="py-3 px-3 text-slate-500 font-normal whitespace-nowrap">
                      {bobotTp}% TP + {bobotPsas}% PSAS + {bobotKehadiran}% Hadir
                    </td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums text-teal-700 whitespace-nowrap">
                      {classAttendanceAverage.toFixed(1)}%
                    </td>
                    <td className="py-3 px-2 text-slate-500 font-normal whitespace-nowrap text-[11px]">
                      {bobotPerilaku}%
                    </td>
                    <td className="py-3 px-2 text-slate-500 font-normal whitespace-nowrap text-[11px]">
                      {bobotKerapihan}%
                    </td>
                    <td className="py-3 px-3" />
                  </tr>
                </tfoot>
              )}
            </table>
          </div>
        )}
      </div>

      {/* Modal Detail & Edit Nilai TP + PSAS dari Mode Rekap */}
      {detailTarget && detailStudent && detailSubjectDef && (
        <div className="fixed inset-0 z-50 bg-slate-900/45 flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-xl w-full max-w-lg overflow-hidden shadow-xl">
            <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-slate-900">
                  Rincian TP &amp; PSAS — {detailSubjectDef.fullName}
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  {detailStudent.nama} ({detailStudent.nis})
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDetailTarget(null)}
                className="p-1 text-slate-400 hover:text-slate-700 rounded"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 space-y-3 max-h-[70vh] overflow-y-auto">
              {detailTps.map((tp) => {
                const val = detailStudent.tpGrades[detailTarget.subject]?.[tp.id] ?? 0;
                const isLow = val < kktp;
                return (
                  <div
                    key={tp.id}
                    className="flex items-center justify-between gap-3 p-3 bg-slate-50 border border-slate-200 rounded-lg"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-teal-700 font-mono">{tp.kode}</div>
                      <div className="text-xs text-slate-700 mt-0.5 leading-snug">
                        {tp.deskripsi}
                      </div>
                    </div>
                    <ScoreInput
                      value={val}
                      ariaLabel={`${tp.kode} ${detailSubjectDef.shortLabel} untuk ${detailStudent.nama}`}
                      onCommit={(parsed) =>
                        onUpdateTpGrade(
                          detailStudent.id,
                          detailTarget.subject,
                          tp.id,
                          parsed
                        )
                      }
                      className={`w-16 py-1.5 px-2 text-center font-mono tabular-nums text-sm font-semibold rounded-md border shrink-0 focus:outline-none focus:ring-2 focus:ring-teal-500/20 ${
                        isLow
                          ? 'bg-red-50 border-red-300 text-red-700'
                          : 'bg-white border-slate-300 text-slate-900 focus:border-teal-700'
                      }`}
                    />
                  </div>
                );
              })}

              {/* Baris Input PSAS */}
              <div className="flex items-center justify-between gap-3 p-3 bg-teal-50/50 border border-teal-200 rounded-lg">
                <div>
                  <div className="text-xs font-bold text-teal-900 font-mono">
                    PSAS ({bobotPsas}%)
                  </div>
                  <div className="text-xs text-slate-700 mt-0.5">
                    Penilaian Sumatif Akhir Semester
                  </div>
                </div>
                <ScoreInput
                  value={
                    detailStudent.psasGrades?.[detailTarget.subject] ??
                    detailStudent.grades[detailTarget.subject]
                  }
                  ariaLabel={`PSAS ${detailSubjectDef.shortLabel} untuk ${detailStudent.nama}`}
                  onCommit={(parsed) =>
                    onUpdatePsasGrade(detailStudent.id, detailTarget.subject, parsed)
                  }
                  className="w-16 py-1.5 px-2 text-center font-mono tabular-nums text-sm font-semibold rounded-md border border-teal-300 bg-white text-slate-900 focus:outline-none focus:border-teal-700"
                />
              </div>

              {(() => {
                const detailAbsenActive = isSubjectIntegratedWithAbsen(
                  detailTarget.subject,
                  absenIntegratedSubjects
                );
                const detailEffHadir = detailAbsenActive ? bobotKehadiran : 0;
                const detailEffPr = detailAbsenActive ? bobotPerilaku : 0;
                const detailEffKr = detailAbsenActive ? bobotKerapihan : 0;
                const detailEffTp = detailAbsenActive
                  ? bobotTp
                  : bobotTp + bobotKehadiran + bobotPerilaku + bobotKerapihan;
                return (
                  <div className="pt-2 space-y-1 border-t border-slate-200 text-xs">
                    <div className="flex items-center justify-between text-slate-600">
                      <span>Rata-rata TP ({detailEffTp}%):</span>
                      <span className="font-mono tabular-nums font-semibold">
                        {computeTpAverage(
                          detailStudent.tpGrades[detailTarget.subject],
                          detailTps,
                          detailStudent.grades[detailTarget.subject]
                        ).toFixed(1)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-slate-600">
                      <span>
                        Kehadiran ({detailEffHadir}%
                        {!detailAbsenActive ? ' · Nonaktif di mapel ini' : ''}):
                      </span>
                      <span className="font-mono tabular-nums font-semibold">
                        {calculateAttendanceRate(detailStudent, hariEfektif).toFixed(1)}%
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-slate-600">
                      <span>
                        Perilaku ({detailEffPr}%
                        {!detailAbsenActive ? ' · Nonaktif di mapel ini' : ''}):
                      </span>
                      <span className="font-semibold">
                        {normalizeAttitudeRating(detailStudent.perilaku)} (
                        {getAttitudeScore(detailStudent.perilaku)})
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-slate-600">
                      <span>
                        Kerapihan ({detailEffKr}%
                        {!detailAbsenActive ? ' · Nonaktif di mapel ini' : ''}):
                      </span>
                      <span className="font-semibold">
                        {normalizeAttitudeRating(detailStudent.kerapihan)} (
                        {getAttitudeScore(detailStudent.kerapihan)})
                      </span>
                    </div>
                    <div className="flex items-center justify-between pt-1">
                      <span className="text-slate-700 font-semibold">
                        Nilai Akhir ({detailEffTp}% TP + {bobotPsas}% PSAS + {detailEffHadir}% Hadir
                        + {detailEffPr}% Perilaku + {detailEffKr}% Kerapihan):
                      </span>
                      <span className="font-mono tabular-nums text-base font-bold text-teal-700">
                        {detailStudent.grades[detailTarget.subject]} (
                        {getPredikat(detailStudent.grades[detailTarget.subject], kktp).huruf})
                      </span>
                    </div>
                  </div>
                );
              })()}
            </div>

            <div className="px-5 py-3 bg-slate-50 border-t border-slate-200 flex items-center justify-between">
              <button
                type="button"
                onClick={() => {
                  setSelectedSubject(detailTarget.subject);
                  setViewMode('per-tp');
                  setDetailTarget(null);
                }}
                className="text-xs font-semibold text-teal-700 hover:underline"
              >
                Buka Tabel Lengkap {detailSubjectDef.shortLabel}
              </button>
              <button
                type="button"
                onClick={() => setDetailTarget(null)}
                className="px-4 py-2 text-xs font-semibold text-white bg-teal-700 rounded-lg hover:bg-teal-800"
              >
                Selesai
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Tambah Siswa */}
      {isAddOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/45 flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-xl w-full max-w-lg overflow-hidden shadow-xl">
            <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
              <h3 className="text-base font-semibold text-slate-900">Tambah Peserta Didik Baru</h3>
              <button
                type="button"
                onClick={() => setIsAddOpen(false)}
                className="p-1 text-slate-400 hover:text-slate-700 rounded"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleCreateStudent} className="p-5 space-y-4">
              {formError && (
                <div className="p-3 text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg">
                  {formError}
                </div>
              )}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Nama Lengkap Siswa
                </label>
                <input
                  type="text"
                  value={newNama}
                  onChange={(e) => setNewNama(e.target.value)}
                  placeholder="Contoh: Muhammad Rizky Pratama"
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-teal-700"
                  autoFocus
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">NIS</label>
                  <input
                    type="text"
                    value={newNis}
                    onChange={(e) => setNewNis(e.target.value)}
                    placeholder="Otomatis jika kosong"
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg font-mono focus:outline-none focus:border-teal-700"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">NISN</label>
                  <input
                    type="text"
                    value={newNisn}
                    onChange={(e) => setNewNisn(e.target.value)}
                    placeholder="Otomatis jika kosong"
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg font-mono focus:outline-none focus:border-teal-700"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Jenis Kelamin
                  </label>
                  <select
                    value={newJk}
                    onChange={(e) => setNewJk(e.target.value as 'L' | 'P')}
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white focus:outline-none focus:border-teal-700"
                  >
                    <option value="L">Laki-laki (L)</option>
                    <option value="P">Perempuan (P)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Ekstrakurikuler
                  </label>
                  <input
                    type="text"
                    value={newEkskul}
                    onChange={(e) => setNewEkskul(e.target.value)}
                    placeholder="Pramuka"
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-teal-700"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Perilaku Awal
                  </label>
                  <select
                    value={newPerilaku}
                    onChange={(e) => setNewPerilaku(e.target.value as AttitudeRating)}
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white focus:outline-none focus:border-teal-700"
                  >
                    {ATTITUDE_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Kerapihan Awal
                  </label>
                  <select
                    value={newKerapihan}
                    onChange={(e) => setNewKerapihan(e.target.value as AttitudeRating)}
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white focus:outline-none focus:border-teal-700"
                  >
                    {ATTITUDE_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsAddOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-semibold text-white bg-teal-700 rounded-lg hover:bg-teal-800"
                >
                  Simpan Siswa
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Import Siswa */}
      <ImportStudentModal
        isOpen={isImportOpen}
        onClose={() => setIsImportOpen(false)}
        existingCount={students.length}
        onImport={onImportStudents}
      />
    </div>
  );
};
