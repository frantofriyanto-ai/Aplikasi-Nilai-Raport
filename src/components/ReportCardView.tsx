import React, { useState } from 'react';
import { Printer, Settings2, ChevronDown, ChevronUp } from 'lucide-react';
import {
  ATTITUDE_OPTIONS,
  SUBJECTS,
  calculateAttendanceRate,
  calculateAverageScore,
  calculatePresentDays,
  calculateTotalScore,
  getCompetencyDescription,
  getPredikat,
  normalizeAttitudeRating,
} from '../data/defaultData';
import { AttitudeRating, SchoolSettings, StudentRecord, TpConfigMap } from '../types/school';

import { DEFAULT_SCHOOL_YEARS, SEMESTER_OPTIONS } from '../lib/termService';

interface ReportCardViewProps {
  students: StudentRecord[];
  tpConfig: TpConfigMap;
  settings: SchoolSettings;
  availableYears?: string[];
  onUpdateSettings: (next: SchoolSettings) => void;
  onUpdateStudentMeta: (
    studentId: string,
    patch: Partial<
      Pick<
        StudentRecord,
        'ekstrakurikuler' | 'predikatEkskul' | 'catatanWali' | 'perilaku' | 'kerapihan'
      >
    >
  ) => void;
}

export const ReportCardView: React.FC<ReportCardViewProps> = ({
  students,
  tpConfig,
  settings,
  availableYears,
  onUpdateSettings,
  onUpdateStudentMeta,
}) => {
  const yearOptions =
    availableYears && availableYears.length > 0 ? availableYears : DEFAULT_SCHOOL_YEARS;
  const [selectedId, setSelectedId] = useState<string>(students[0]?.id || '');
  const [printAll, setPrintAll] = useState(false);
  const [showTpInRapor, setShowTpInRapor] = useState(true);
  const [showSchoolConfig, setShowSchoolConfig] = useState(false);

  const activeStudent = students.find((s) => s.id === selectedId) || students[0];
  const targets = printAll ? students : activeStudent ? [activeStudent] : [];

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-5">
      {/* Toolbar Kontrol Rapor (disembunyikan saat print) */}
      <div className="no-print bg-white border border-slate-200 rounded-lg p-4 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3">
            <label htmlFor="studentSelect" className="text-xs font-semibold text-slate-700">
              Pilih Siswa:
            </label>
            <select
              id="studentSelect"
              value={activeStudent?.id || ''}
              onChange={(e) => setSelectedId(e.target.value)}
              disabled={printAll}
              className="px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white min-w-[250px] focus:outline-none focus:border-teal-700 disabled:bg-slate-100 disabled:text-slate-500"
            >
              {students.map((st, idx) => (
                <option key={st.id} value={st.id}>
                  {idx + 1}. {st.nama} ({st.nis})
                </option>
              ))}
            </select>

            <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={showTpInRapor}
                onChange={(e) => setShowTpInRapor(e.target.checked)}
                className="w-4 h-4 accent-teal-700 rounded"
              />
              Tampilkan Rincian TP &amp; PSAS
            </label>

            <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={printAll}
                onChange={(e) => setPrintAll(e.target.checked)}
                className="w-4 h-4 accent-teal-700 rounded"
              />
              Cetak Semua ({students.length} Rapor)
            </label>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowSchoolConfig((v) => !v)}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 whitespace-nowrap shrink-0"
            >
              <Settings2 className="w-4 h-4" />
              Identitas Sekolah
              {showSchoolConfig ? (
                <ChevronUp className="w-3.5 h-3.5" />
              ) : (
                <ChevronDown className="w-3.5 h-3.5" />
              )}
            </button>
            <button
              type="button"
              onClick={handlePrint}
              disabled={targets.length === 0}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-teal-700 rounded-lg hover:bg-teal-800 disabled:opacity-50 whitespace-nowrap shrink-0"
            >
              <Printer className="w-4 h-4" />
              {printAll ? `Cetak Semua (${students.length} Rapor)` : 'Cetak Rapor / Simpan PDF'}
            </button>
          </div>
        </div>

        {/* Editor Cepat Catatan Wali, Sikap & Ekskul untuk Siswa Terpilih */}
        {!printAll && activeStudent && (
          <div className="pt-3 border-t border-slate-200 grid grid-cols-1 md:grid-cols-6 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Perilaku
              </label>
              <select
                value={normalizeAttitudeRating(activeStudent.perilaku)}
                onChange={(e) =>
                  onUpdateStudentMeta(activeStudent.id, {
                    perilaku: e.target.value as AttitudeRating,
                  })
                }
                className="w-full px-3 py-1.5 text-xs border border-slate-200 rounded-lg bg-white focus:outline-none focus:border-teal-700"
              >
                {ATTITUDE_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Kerapihan
              </label>
              <select
                value={normalizeAttitudeRating(activeStudent.kerapihan)}
                onChange={(e) =>
                  onUpdateStudentMeta(activeStudent.id, {
                    kerapihan: e.target.value as AttitudeRating,
                  })
                }
                className="w-full px-3 py-1.5 text-xs border border-slate-200 rounded-lg bg-white focus:outline-none focus:border-teal-700"
              >
                {ATTITUDE_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Ekstrakurikuler ({activeStudent.nama.split(' ')[0]})
              </label>
              <input
                type="text"
                value={activeStudent.ekstrakurikuler}
                onChange={(e) =>
                  onUpdateStudentMeta(activeStudent.id, { ekstrakurikuler: e.target.value })
                }
                className="w-full px-3 py-1.5 text-xs border border-slate-200 rounded-lg focus:outline-none focus:border-teal-700"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Predikat Ekskul
              </label>
              <select
                value={activeStudent.predikatEkskul}
                onChange={(e) =>
                  onUpdateStudentMeta(activeStudent.id, { predikatEkskul: e.target.value })
                }
                className="w-full px-3 py-1.5 text-xs border border-slate-200 rounded-lg bg-white focus:outline-none focus:border-teal-700"
              >
                <option value="Sangat Baik">Sangat Baik</option>
                <option value="Baik">Baik</option>
                <option value="Cukup">Cukup</option>
              </select>
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Catatan Wali Kelas di Rapor
              </label>
              <input
                type="text"
                value={activeStudent.catatanWali}
                onChange={(e) =>
                  onUpdateStudentMeta(activeStudent.id, { catatanWali: e.target.value })
                }
                className="w-full px-3 py-1.5 text-xs border border-slate-200 rounded-lg focus:outline-none focus:border-teal-700"
              />
            </div>
          </div>
        )}

        {/* Panel Pengaturan Sekolah (Collapsible) */}
        {showSchoolConfig && (
          <div className="pt-4 border-t border-slate-200 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {[
              { key: 'namaSekolah', label: 'Nama Sekolah' },
              { key: 'npsn', label: 'NPSN' },
              { key: 'alamatSekolah', label: 'Alamat Sekolah' },
              { key: 'kelas', label: 'Kelas' },
              { key: 'fase', label: 'Fase Kurikulum' },
              { key: 'kota', label: 'Kota / Kabupaten' },
              { key: 'tanggalRapor', label: 'Tanggal Rapor' },
              { key: 'waliKelas', label: 'Nama Wali Kelas' },
              { key: 'nipWaliKelas', label: 'NIP Wali Kelas' },
              { key: 'kepalaSekolah', label: 'Nama Kepala Sekolah' },
              { key: 'nipKepalaSekolah', label: 'NIP Kepala Sekolah' },
            ].map((field) => (
              <div key={field.key}>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  {field.label}
                </label>
                <input
                  type="text"
                  value={String(settings[field.key as keyof SchoolSettings])}
                  onChange={(e) =>
                    onUpdateSettings({
                      ...settings,
                      [field.key]: e.target.value,
                    })
                  }
                  className="w-full px-3 py-1.5 text-xs border border-slate-200 rounded-lg focus:outline-none focus:border-teal-700"
                />
              </div>
            ))}
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Semester
              </label>
              <select
                value={settings.semester}
                onChange={(e) =>
                  onUpdateSettings({
                    ...settings,
                    semester: e.target.value,
                  })
                }
                className="w-full px-3 py-1.5 text-xs border border-slate-200 rounded-lg bg-white focus:outline-none focus:border-teal-700"
              >
                {SEMESTER_OPTIONS.map((sem) => (
                  <option key={sem} value={sem}>
                    {sem}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Tahun Pelajaran
              </label>
              <select
                value={settings.tahunAjaran}
                onChange={(e) =>
                  onUpdateSettings({
                    ...settings,
                    tahunAjaran: e.target.value,
                  })
                }
                className="w-full px-3 py-1.5 text-xs font-mono tabular-nums border border-slate-200 rounded-lg bg-white focus:outline-none focus:border-teal-700"
              >
                {yearOptions.map((yr) => (
                  <option key={yr} value={yr}>
                    {yr}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                KKTP (Batas Tuntas)
              </label>
              <input
                type="number"
                min={0}
                max={100}
                value={settings.kktp}
                onChange={(e) =>
                  onUpdateSettings({
                    ...settings,
                    kktp: Math.max(0, Math.min(100, Number(e.target.value) || 75)),
                  })
                }
                className="w-full px-3 py-1.5 text-xs font-mono border border-slate-200 rounded-lg focus:outline-none focus:border-teal-700"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Bobot PSAS (%)
              </label>
              <input
                type="number"
                min={0}
                max={100}
                value={settings.bobotPsas}
                onChange={(e) =>
                  onUpdateSettings({
                    ...settings,
                    bobotPsas: Math.max(0, Math.min(100, Number(e.target.value) || 0)),
                  })
                }
                className="w-full px-3 py-1.5 text-xs font-mono border border-slate-200 rounded-lg focus:outline-none focus:border-teal-700"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Bobot Kehadiran (%)
              </label>
              <input
                type="number"
                min={0}
                max={100}
                value={settings.bobotKehadiran}
                onChange={(e) =>
                  onUpdateSettings({
                    ...settings,
                    bobotKehadiran: Math.max(0, Math.min(100, Number(e.target.value) || 0)),
                  })
                }
                className="w-full px-3 py-1.5 text-xs font-mono border border-slate-200 rounded-lg focus:outline-none focus:border-teal-700"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Bobot Perilaku (%)
              </label>
              <input
                type="number"
                min={0}
                max={100}
                value={settings.bobotPerilaku}
                onChange={(e) =>
                  onUpdateSettings({
                    ...settings,
                    bobotPerilaku: Math.max(0, Math.min(100, Number(e.target.value) || 0)),
                  })
                }
                className="w-full px-3 py-1.5 text-xs font-mono border border-slate-200 rounded-lg focus:outline-none focus:border-teal-700"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Bobot Kerapihan (%)
              </label>
              <input
                type="number"
                min={0}
                max={100}
                value={settings.bobotKerapihan}
                onChange={(e) =>
                  onUpdateSettings({
                    ...settings,
                    bobotKerapihan: Math.max(0, Math.min(100, Number(e.target.value) || 0)),
                  })
                }
                className="w-full px-3 py-1.5 text-xs font-mono border border-slate-200 rounded-lg focus:outline-none focus:border-teal-700"
              />
            </div>
          </div>
        )}
      </div>

      {/* Area Lembar Rapor A4 */}
      {targets.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-lg p-12 text-center text-slate-500">
          Belum ada data siswa untuk dicetak. Silakan tambahkan siswa pada tab Daftar Nilai.
        </div>
      ) : (
        <div className="space-y-8">
          {targets.map((student) => {
            const total = calculateTotalScore(student);
            const avg = calculateAverageScore(student);
            const firstName = student.nama.split(' ')[0];

            return (
              <article
                key={student.id}
                className="rapor-page bg-white border border-slate-200 rounded-lg max-w-[820px] mx-auto p-8 sm:p-10 text-slate-900"
              >
                {/* Kop Rapor */}
                <header className="text-center border-b-[3px] border-double border-slate-900 pb-3 mb-5">
                  <h2 className="text-base sm:text-lg font-bold tracking-wide uppercase">
                    Laporan Hasil Belajar (Rapor) Peserta Didik Sekolah Dasar
                  </h2>
                  <div className="text-sm font-semibold mt-1">
                    {settings.namaSekolah} · NPSN {settings.npsn}
                  </div>
                  <div className="text-xs text-slate-600 mt-0.5">{settings.alamatSekolah}</div>
                </header>

                {/* Identitas Siswa */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-1.5 text-xs mb-5">
                  <div className="grid grid-cols-[120px_10px_1fr]">
                    <span className="text-slate-600">Nama Peserta Didik</span>
                    <span>:</span>
                    <span className="font-bold">{student.nama}</span>
                  </div>
                  <div className="grid grid-cols-[110px_10px_1fr]">
                    <span className="text-slate-600">Kelas / Fase</span>
                    <span>:</span>
                    <span>
                      {settings.kelas} / {settings.fase}
                    </span>
                  </div>
                  <div className="grid grid-cols-[120px_10px_1fr]">
                    <span className="text-slate-600">NIS / NISN</span>
                    <span>:</span>
                    <span className="font-mono tabular-nums">
                      {student.nis} / {student.nisn}
                    </span>
                  </div>
                  <div className="grid grid-cols-[110px_10px_1fr]">
                    <span className="text-slate-600">Semester</span>
                    <span>:</span>
                    <span>{settings.semester}</span>
                  </div>
                  <div className="grid grid-cols-[120px_10px_1fr]">
                    <span className="text-slate-600">Jenis Kelamin</span>
                    <span>:</span>
                    <span>{student.jenisKelamin === 'P' ? 'Perempuan' : 'Laki-laki'}</span>
                  </div>
                  <div className="grid grid-cols-[110px_10px_1fr]">
                    <span className="text-slate-600">Tahun Ajaran</span>
                    <span>:</span>
                    <span className="font-mono tabular-nums">{settings.tahunAjaran}</span>
                  </div>
                </div>

                {/* Tabel Nilai 10 Mata Pelajaran */}
                <table className="w-full border-collapse text-xs mb-4">
                  <thead>
                    <tr className="bg-slate-100 text-slate-900">
                      <th className="border border-slate-700 py-2 px-2 w-8 text-center">No</th>
                      <th className="border border-slate-700 py-2 px-2.5 text-left w-52">
                        Mata Pelajaran
                      </th>
                      <th className="border border-slate-700 py-2 px-2 w-16 text-center">
                        Nilai Akhir
                      </th>
                      <th className="border border-slate-700 py-2 px-2 w-28 text-center">
                        Predikat
                      </th>
                      <th className="border border-slate-700 py-2 px-2.5 text-left">
                        Capaian Kompetensi
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {SUBJECTS.map((sub, i) => {
                      const val = student.grades[sub.key];
                      const pred = getPredikat(val, settings.kktp);
                      const tps = tpConfig[sub.key] || [];
                      const tpScores = student.tpGrades?.[sub.key];
                      const desc = getCompetencyDescription(
                        sub.fullName,
                        val,
                        firstName,
                        settings.kktp,
                        tps,
                        tpScores
                      );
                      return (
                        <tr key={sub.key}>
                          <td className="border border-slate-700 py-1.5 px-2 text-center font-mono tabular-nums">
                            {i + 1}
                          </td>
                          <td className="border border-slate-700 py-1.5 px-2.5 font-medium">
                            <div>{sub.fullName}</div>
                            {sub.group !== 'Intrakurikuler' && (
                              <span className="block text-[10px] text-slate-500 font-normal">
                                {sub.group}
                              </span>
                            )}
                            {showTpInRapor && tps.length > 0 && (
                              <div className="mt-1 text-[10px] font-mono tabular-nums text-slate-600 font-normal">
                                {tps
                                  .map((tp) => `${tp.kode}: ${tpScores?.[tp.id] ?? val}`)
                                  .join(' · ')}{' '}
                                · PSAS: {student.psasGrades?.[sub.key] ?? val}
                              </div>
                            )}
                          </td>
                          <td className="border border-slate-700 py-1.5 px-2 text-center font-mono tabular-nums font-bold">
                            {val}
                          </td>
                          <td className="border border-slate-700 py-1.5 px-2 text-center">
                            {pred.huruf} ({pred.label})
                          </td>
                          <td className="border border-slate-700 py-1.5 px-2.5 leading-relaxed text-slate-700">
                            {desc}
                          </td>
                        </tr>
                      );
                    })}
                    <tr className="bg-slate-50 font-semibold">
                      <td colSpan={2} className="border border-slate-700 py-1.5 px-2.5 text-right">
                        Total Nilai / Rata-rata
                      </td>
                      <td className="border border-slate-700 py-1.5 px-2 text-center font-mono tabular-nums">
                        {total}
                      </td>
                      <td colSpan={2} className="border border-slate-700 py-1.5 px-2.5 font-mono tabular-nums">
                        Rata-rata: {avg.toFixed(2)} (Predikat {getPredikat(avg, settings.kktp).huruf} ·{' '}
                        {getPredikat(avg, settings.kktp).label})
                      </td>
                    </tr>
                  </tbody>
                </table>

                {/* Ketidakhadiran, Sikap & Ekstrakurikuler */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-4 text-xs">
                  <table className="w-full border-collapse">
                    <thead>
                      <tr className="bg-slate-100">
                        <th colSpan={2} className="border border-slate-700 py-1.5 px-2.5 text-left">
                          Ketidakhadiran
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td className="border border-slate-700 py-1.5 px-2.5">Sakit</td>
                        <td className="border border-slate-700 py-1.5 px-2.5 w-20 text-center font-mono tabular-nums">
                          {student.attendance.sakit} hari
                        </td>
                      </tr>
                      <tr>
                        <td className="border border-slate-700 py-1.5 px-2.5">Izin</td>
                        <td className="border border-slate-700 py-1.5 px-2.5 text-center font-mono tabular-nums">
                          {student.attendance.izin} hari
                        </td>
                      </tr>
                      <tr>
                        <td className="border border-slate-700 py-1.5 px-2.5">
                          Tanpa Ket.
                        </td>
                        <td className="border border-slate-700 py-1.5 px-2.5 text-center font-mono tabular-nums">
                          {student.attendance.alpa} hari
                        </td>
                      </tr>
                      <tr className="bg-slate-50 font-semibold">
                        <td className="border border-slate-700 py-1.5 px-2.5">
                          Hadir ({calculatePresentDays(student, settings.hariEfektif)}/{settings.hariEfektif})
                        </td>
                        <td className="border border-slate-700 py-1.5 px-2.5 text-center font-mono tabular-nums">
                          {calculateAttendanceRate(student, settings.hariEfektif).toFixed(1)}%
                        </td>
                      </tr>
                    </tbody>
                  </table>

                  <table className="w-full border-collapse">
                    <thead>
                      <tr className="bg-slate-100">
                        <th colSpan={2} className="border border-slate-700 py-1.5 px-2.5 text-left">
                          Penilaian Sikap &amp; Kebiasaan
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td className="border border-slate-700 py-1.5 px-2.5">Perilaku</td>
                        <td className="border border-slate-700 py-1.5 px-2.5 text-center font-semibold">
                          {normalizeAttitudeRating(student.perilaku)}
                        </td>
                      </tr>
                      <tr>
                        <td className="border border-slate-700 py-1.5 px-2.5">Kerapihan</td>
                        <td className="border border-slate-700 py-1.5 px-2.5 text-center font-semibold">
                          {normalizeAttitudeRating(student.kerapihan)}
                        </td>
                      </tr>
                    </tbody>
                  </table>

                  <table className="w-full border-collapse">
                    <thead>
                      <tr className="bg-slate-100">
                        <th className="border border-slate-700 py-1.5 px-2.5 text-left">
                          Ekstrakurikuler
                        </th>
                        <th className="border border-slate-700 py-1.5 px-2.5 w-24 text-center">
                          Predikat
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td className="border border-slate-700 py-2 px-2.5 align-top">
                          {student.ekstrakurikuler || 'Pramuka'}
                        </td>
                        <td className="border border-slate-700 py-2 px-2.5 text-center align-top font-medium">
                          {student.predikatEkskul || 'Baik'}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                {/* Catatan Wali Kelas */}
                <table className="w-full border-collapse text-xs mb-6">
                  <thead>
                    <tr className="bg-slate-100">
                      <th className="border border-slate-700 py-1.5 px-2.5 text-left">
                        Catatan Wali Kelas
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td className="border border-slate-700 py-2.5 px-3 leading-relaxed">
                        {student.catatanWali || '-'}
                      </td>
                    </tr>
                  </tbody>
                </table>

                {/* Tanda Tangan */}
                <div className="grid grid-cols-2 gap-8 text-xs text-center mt-6">
                  <div>
                    <div>Mengetahui,</div>
                    <div>Orang Tua / Wali Murid</div>
                    <div className="h-16" />
                    <div className="font-medium">( ................................................ )</div>
                  </div>
                  <div>
                    <div>
                      {settings.kota}, {settings.tanggalRapor}
                    </div>
                    <div>Wali Kelas {settings.kelas}</div>
                    <div className="h-16" />
                    <div className="font-bold underline">{settings.waliKelas}</div>
                    <div className="font-mono text-[11px]">NIP. {settings.nipWaliKelas}</div>
                  </div>
                </div>

                <div className="text-center text-xs mt-5">
                  <div>Mengetahui,</div>
                  <div>Kepala Sekolah</div>
                  <div className="h-16" />
                  <div className="font-bold underline">{settings.kepalaSekolah}</div>
                  <div className="font-mono text-[11px]">NIP. {settings.nipKepalaSekolah}</div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
