import React, { useMemo, useState } from 'react';
import { AlertCircle, CheckCircle2, Minus, Plus, Search } from 'lucide-react';
import {
  ALL_SUBJECT_KEYS,
  ATTITUDE_OPTIONS,
  SUBJECTS,
  calculateAttendanceRate,
  calculatePresentDays,
  getAttitudeScore,
  normalizeAttitudeRating,
} from '../data/defaultData';
import { AttendanceRecord, AttitudeRating, StudentRecord, SubjectKey } from '../types/school';

interface AttendanceViewProps {
  students: StudentRecord[];
  hariEfektif: number;
  bobotKehadiran: number;
  bobotPerilaku: number;
  bobotKerapihan: number;
  absenIntegratedSubjects: SubjectKey[];
  onToggleAbsenSubject: (subjectKey: SubjectKey) => void;
  onSetAbsenSubjects: (subjects: SubjectKey[]) => void;
  onUpdateAttendance: (studentId: string, field: keyof AttendanceRecord, value: number) => void;
  onUpdateAttitude: (
    studentId: string,
    field: 'perilaku' | 'kerapihan',
    value: AttitudeRating
  ) => void;
  onUpdateHariEfektif: (days: number) => void;
}

const attitudeSelectClass = (rating: AttitudeRating): string => {
  if (rating === 'Sangat Baik') {
    return 'bg-emerald-50 border-emerald-200 text-emerald-800';
  }
  if (rating === 'Baik') {
    return 'bg-teal-50 border-teal-200 text-teal-800';
  }
  if (rating === 'Cukup') {
    return 'bg-amber-50 border-amber-200 text-amber-800';
  }
  return 'bg-red-50 border-red-200 text-red-700';
};

export const AttendanceView: React.FC<AttendanceViewProps> = ({
  students,
  hariEfektif,
  bobotKehadiran,
  bobotPerilaku,
  bobotKerapihan,
  absenIntegratedSubjects,
  onToggleAbsenSubject,
  onSetAbsenSubjects,
  onUpdateAttendance,
  onUpdateAttitude,
  onUpdateHariEfektif,
}) => {
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return students.filter(
      (s) => !q || s.nama.toLowerCase().includes(q) || s.nis.toLowerCase().includes(q)
    );
  }, [students, search]);

  const totals = useMemo(() => {
    const sakit = students.reduce((acc, s) => acc + s.attendance.sakit, 0);
    const izin = students.reduce((acc, s) => acc + s.attendance.izin, 0);
    const alpa = students.reduce((acc, s) => acc + s.attendance.alpa, 0);
    const avgRate =
      students.length > 0
        ? students.reduce((acc, s) => acc + calculateAttendanceRate(s, hariEfektif), 0) /
          students.length
        : 100;
    const needGuidance = students.filter(
      (s) =>
        normalizeAttitudeRating(s.perilaku) === 'Perlu Bimbingan' ||
        normalizeAttitudeRating(s.kerapihan) === 'Perlu Bimbingan'
    ).length;
    return { sakit, izin, alpa, avgRate, needGuidance };
  }, [students, hariEfektif]);

  const StepperInput = ({
    value,
    onChange,
    label,
    warn,
  }: {
    value: number;
    onChange: (next: number) => void;
    label: string;
    warn?: boolean;
  }) => (
    <div className="inline-flex items-center border border-slate-200 rounded-lg overflow-hidden bg-white">
      <button
        type="button"
        onClick={() => onChange(Math.max(0, value - 1))}
        aria-label={`Kurangi ${label}`}
        className="px-2 py-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900 transition-colors"
      >
        <Minus className="w-3 h-3" />
      </button>
      <input
        type="number"
        min={0}
        max={hariEfektif}
        aria-label={label}
        value={value}
        onChange={(e) => onChange(Math.max(0, Math.min(hariEfektif, Number(e.target.value) || 0)))}
        className={`w-11 py-1 text-center font-mono tabular-nums text-xs font-semibold focus:outline-none ${
          warn && value > 0 ? 'bg-red-50 text-red-700' : 'text-slate-900'
        }`}
      />
      <button
        type="button"
        onClick={() => onChange(Math.min(hariEfektif, value + 1))}
        aria-label={`Tambah ${label}`}
        className="px-2 py-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900 transition-colors"
      >
        <Plus className="w-3 h-3" />
      </button>
    </div>
  );

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-lg px-5 py-4">
          <div className="text-xs font-medium text-slate-500">Rata-rata Kehadiran Kelas</div>
          <div className="mt-1 text-2xl font-semibold text-teal-700 tabular-nums font-mono">
            {totals.avgRate.toFixed(1)}%
          </div>
          <div className="mt-0.5 text-xs text-slate-500">Dari {hariEfektif} hari efektif</div>
        </div>
        <div className="bg-white border border-slate-200 rounded-lg px-5 py-4">
          <div className="text-xs font-medium text-slate-500">Total Sakit / Izin</div>
          <div className="mt-1 text-2xl font-semibold text-slate-900 tabular-nums font-mono">
            {totals.sakit} / {totals.izin}
          </div>
          <div className="mt-0.5 text-xs text-slate-500">Sakit (S) &amp; Izin (I) hari akumulasi</div>
        </div>
        <div className="bg-white border border-slate-200 rounded-lg px-5 py-4">
          <div className="text-xs font-medium text-slate-500">Tanpa Keterangan (A)</div>
          <div className="mt-1 text-2xl font-semibold text-red-700 tabular-nums font-mono">
            {totals.alpa}
          </div>
          <div className="mt-0.5 text-xs text-slate-500">Perlu perhatian kehadiran</div>
        </div>
        <div className="bg-white border border-slate-200 rounded-lg px-5 py-4">
          <div className="text-xs font-medium text-slate-500">Perlu Bimbingan Sikap</div>
          <div className="mt-1 text-2xl font-semibold text-amber-700 tabular-nums font-mono">
            {totals.needGuidance}
          </div>
          <div className="mt-0.5 text-xs text-slate-500">
            Bobot Perilaku {bobotPerilaku}% · Kerapihan {bobotKerapihan}%
          </div>
        </div>
      </div>

      <div className="bg-teal-50/60 border border-teal-200 rounded-lg px-4 py-2.5 text-xs text-teal-900 flex flex-wrap items-center justify-between gap-2">
        <span>
          <strong>Konversi Nilai Sikap ke Nilai Akhir Rapor:</strong> Sangat Baik = 95 · Baik = 85
          · Cukup = 75 · Perlu Bimbingan = 60
        </span>
        <span className="font-mono text-teal-800">
          Pengaruh aktif: Hadir {bobotKehadiran}% + Perilaku {bobotPerilaku}% + Kerapihan{' '}
          {bobotKerapihan}%
        </span>
      </div>

      {/* Pilihan Mata Pelajaran yang Terintegrasi dengan Absensi */}
      <div className="bg-white border border-slate-200 rounded-lg p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-semibold text-slate-900">
              Mata Pelajaran yang Terintegrasi dengan Absensi &amp; Sikap (
              {absenIntegratedSubjects.length}/{SUBJECTS.length} Mapel Aktif)
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Seluruh 10 mapel dapat terintegrasi dengan kehadiran ({bobotKehadiran}%), perilaku (
              {bobotPerilaku}%), dan kerapihan ({bobotKerapihan}%). Untuk mapel yang tidak
              dicentang, ketiga bobot tersebut (0%) dialihkan ke TP sehingga Nilai Akhir murni dari
              TP + PSAS.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => onSetAbsenSubjects([...ALL_SUBJECT_KEYS])}
              className="px-2.5 py-1 text-xs font-medium text-teal-700 bg-teal-50 border border-teal-200 rounded-md hover:bg-teal-100"
            >
              Semua 10 Mapel
            </button>
            <button
              type="button"
              onClick={() =>
                onSetAbsenSubjects(
                  SUBJECTS.filter((s) => s.group === 'Intrakurikuler').map((s) => s.key)
                )
              }
              className="px-2.5 py-1 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-md hover:bg-slate-50"
            >
              Hanya Intrakurikuler (8)
            </button>
            <button
              type="button"
              onClick={() => onSetAbsenSubjects([])}
              className="px-2.5 py-1 text-xs font-medium text-slate-600 bg-white border border-slate-200 rounded-md hover:bg-slate-50"
            >
              Nonaktifkan Semua
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2">
          {SUBJECTS.map((sub) => {
            const checked = absenIntegratedSubjects.includes(sub.key);
            return (
              <label
                key={sub.key}
                className={`flex items-center gap-2 px-3 py-2 rounded-lg border text-xs cursor-pointer transition-colors ${
                  checked
                    ? 'bg-teal-50/70 border-teal-300 text-teal-900 font-semibold'
                    : 'bg-slate-50 border-slate-200 text-slate-500'
                }`}
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => onToggleAbsenSubject(sub.key)}
                  className="w-3.5 h-3.5 accent-teal-700 rounded shrink-0"
                />
                <span className="truncate" title={sub.fullName}>
                  {sub.shortLabel}
                </span>
              </label>
            );
          })}
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        <div className="p-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari nama atau NIS siswa..."
              className="pl-9 pr-3 py-2 text-sm border border-slate-200 rounded-lg w-64 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-700"
            />
          </div>

          <div className="flex items-center gap-3">
            <label htmlFor="hariEfektifInput" className="text-xs font-semibold text-slate-700">
              Jumlah Hari Efektif Semester:
            </label>
            <input
              id="hariEfektifInput"
              type="number"
              min={1}
              max={365}
              value={hariEfektif}
              onChange={(e) => onUpdateHariEfektif(Math.max(1, Number(e.target.value) || 1))}
              className="w-20 px-3 py-1.5 text-sm text-center font-mono tabular-nums border border-slate-200 rounded-lg focus:outline-none focus:border-teal-700"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                <th className="py-3 px-3 text-left w-10">No</th>
                <th className="py-3 px-3 text-left">NIS</th>
                <th className="py-3 px-3 text-left min-w-[200px]">Nama Siswa</th>
                <th className="py-3 px-2 text-center">L/P</th>
                <th className="py-3 px-3 text-center">Sakit (S)</th>
                <th className="py-3 px-3 text-center">Izin (I)</th>
                <th className="py-3 px-3 text-center">Alpa (A)</th>
                <th className="py-3 px-3 text-right whitespace-nowrap">Total Hadir</th>
                <th className="py-3 px-3 text-right whitespace-nowrap">Kehadiran</th>
                <th className="py-3 px-3 text-left whitespace-nowrap">Perilaku</th>
                <th className="py-3 px-3 text-left whitespace-nowrap">Kerapihan</th>
                <th className="py-3 px-3 text-left whitespace-nowrap">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={12} className="py-12 px-4 text-center text-slate-500">
                    Tidak ada siswa yang sesuai pencarian.
                  </td>
                </tr>
              ) : (
                filtered.map((st, idx) => {
                  const presentDays = calculatePresentDays(st, hariEfektif);
                  const rate = calculateAttendanceRate(st, hariEfektif);
                  const perilaku = normalizeAttitudeRating(st.perilaku);
                  const kerapihan = normalizeAttitudeRating(st.kerapihan);
                  const isGood =
                    rate >= 95 &&
                    st.attendance.alpa === 0 &&
                    perilaku !== 'Perlu Bimbingan' &&
                    kerapihan !== 'Perlu Bimbingan';

                  return (
                    <tr key={st.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-2.5 px-3 text-slate-500 font-mono tabular-nums text-xs">
                        {idx + 1}
                      </td>
                      <td className="py-2.5 px-3 text-slate-600 font-mono tabular-nums text-xs">
                        {st.nis}
                      </td>
                      <td className="py-2.5 px-3 font-medium text-slate-900 whitespace-nowrap">
                        {st.nama}
                      </td>
                      <td className="py-2.5 px-2 text-center text-slate-600 text-xs">
                        {st.jenisKelamin}
                      </td>
                      <td className="py-2 px-3 text-center">
                        <StepperInput
                          value={st.attendance.sakit}
                          label={`Sakit ${st.nama}`}
                          onChange={(val) => onUpdateAttendance(st.id, 'sakit', val)}
                        />
                      </td>
                      <td className="py-2 px-3 text-center">
                        <StepperInput
                          value={st.attendance.izin}
                          label={`Izin ${st.nama}`}
                          onChange={(val) => onUpdateAttendance(st.id, 'izin', val)}
                        />
                      </td>
                      <td className="py-2 px-3 text-center">
                        <StepperInput
                          value={st.attendance.alpa}
                          label={`Alpa ${st.nama}`}
                          warn
                          onChange={(val) => onUpdateAttendance(st.id, 'alpa', val)}
                        />
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono tabular-nums font-semibold text-slate-900 whitespace-nowrap">
                        {presentDays} hari
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono tabular-nums font-bold text-teal-700">
                        {rate.toFixed(1)}%
                      </td>
                      <td className="py-2 px-3">
                        <select
                          aria-label={`Perilaku ${st.nama}`}
                          value={perilaku}
                          onChange={(e) =>
                            onUpdateAttitude(
                              st.id,
                              'perilaku',
                              e.target.value as AttitudeRating
                            )
                          }
                          title={`Nilai konversi: ${getAttitudeScore(perilaku)}`}
                          className={`px-2 py-1 text-xs font-semibold border rounded-md focus:outline-none focus:border-teal-700 ${attitudeSelectClass(
                            perilaku
                          )}`}
                        >
                          {ATTITUDE_OPTIONS.map((opt) => (
                            <option key={opt} value={opt}>
                              {opt}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="py-2 px-3">
                        <select
                          aria-label={`Kerapihan ${st.nama}`}
                          value={kerapihan}
                          onChange={(e) =>
                            onUpdateAttitude(
                              st.id,
                              'kerapihan',
                              e.target.value as AttitudeRating
                            )
                          }
                          title={`Nilai konversi: ${getAttitudeScore(kerapihan)}`}
                          className={`px-2 py-1 text-xs font-semibold border rounded-md focus:outline-none focus:border-teal-700 ${attitudeSelectClass(
                            kerapihan
                          )}`}
                        >
                          {ATTITUDE_OPTIONS.map((opt) => (
                            <option key={opt} value={opt}>
                              {opt}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="py-2.5 px-3 whitespace-nowrap text-xs">
                        {isGood ? (
                          <span className="inline-flex items-center gap-1.5 text-teal-700 font-medium">
                            <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                            Disiplin Baik
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 text-amber-700 font-medium">
                            <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                            Perlu Pembinaan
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
      </div>
    </div>
  );
};
