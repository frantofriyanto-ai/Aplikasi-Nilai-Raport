import React, { useState } from 'react';
import { LogOut, Plus } from 'lucide-react';
import {
  SEMESTER_OPTIONS,
  SemesterOption,
  TermSummary,
  buildTermId,
  isValidSchoolYear,
} from '../lib/termService';

interface TermSelectorBarProps {
  schoolName: string;
  kelas: string;
  fase: string;
  waliKelas: string;
  semester: SemesterOption;
  tahunAjaran: string;
  availableYears: string[];
  savedTerms: TermSummary[];
  userDisplayName: string;
  userEmail: string;
  userPhotoURL?: string | null;
  syncLabel: string;
  syncTone: 'idle' | 'saving' | 'saved' | 'error';
  onChangeSemester: (semester: SemesterOption) => void;
  onChangeSchoolYear: (tahunAjaran: string) => void;
  onAddSchoolYear: (tahunAjaran: string) => void;
  onSignOut: () => void;
}

export const TermSelectorBar: React.FC<TermSelectorBarProps> = ({
  schoolName,
  kelas,
  fase,
  waliKelas,
  semester,
  tahunAjaran,
  availableYears,
  savedTerms,
  userDisplayName,
  userEmail,
  userPhotoURL,
  syncLabel,
  syncTone,
  onChangeSemester,
  onChangeSchoolYear,
  onAddSchoolYear,
  onSignOut,
}) => {
  const [addingYear, setAddingYear] = useState(false);
  const [yearDraft, setYearDraft] = useState('');
  const [yearError, setYearError] = useState<string | null>(null);

  const savedSet = new Set(savedTerms.map((t) => t.termId));
  const activeTermSaved = savedSet.has(buildTermId(tahunAjaran, semester));

  const handleAddYearSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = yearDraft.trim();
    if (!isValidSchoolYear(trimmed)) {
      setYearError('Gunakan format YYYY/YYYY, contoh 2029/2030');
      return;
    }
    setYearError(null);
    onAddSchoolYear(trimmed);
    setYearDraft('');
    setAddingYear(false);
  };

  const syncTextClass =
    syncTone === 'error'
      ? 'text-red-700'
      : syncTone === 'saving'
        ? 'text-teal-700'
        : 'text-slate-500';

  return (
    <section className="no-print space-y-4 pb-5 border-b border-slate-200">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="min-w-0">
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 truncate">
            {schoolName}
          </h1>
          <div className="mt-1 flex flex-wrap items-center gap-2 text-xs sm:text-sm text-slate-500">
            <span>Kelas {kelas}</span>
            <span aria-hidden="true">·</span>
            <span>{fase}</span>
            <span aria-hidden="true">·</span>
            <span>Wali Kelas: {waliKelas}</span>
          </div>
        </div>

        {/* Akun Pengguna Aktif */}
        <div className="flex items-center gap-3 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            {userPhotoURL ? (
              <img
                src={userPhotoURL}
                alt={userDisplayName}
                referrerPolicy="no-referrer"
                className="w-8 h-8 rounded-full object-cover border border-slate-200 shrink-0"
              />
            ) : (
              <div className="w-8 h-8 rounded-full bg-teal-700 text-white text-xs font-bold flex items-center justify-center shrink-0">
                {(userDisplayName || 'G').charAt(0).toUpperCase()}
              </div>
            )}
            <div className="min-w-0 text-right hidden sm:block">
              <div className="text-xs font-semibold text-slate-900 truncate max-w-[180px]">
                {userDisplayName}
              </div>
              <div className="text-xs text-slate-500 truncate max-w-[180px]">{userEmail}</div>
            </div>
          </div>

          <button
            type="button"
            onClick={onSignOut}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            Keluar
          </button>
        </div>
      </div>

      {/* Bar Pilihan Semester & Tahun Pelajaran */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-slate-600 whitespace-nowrap">
              Semester:
            </span>
            <div className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
              {SEMESTER_OPTIONS.map((sem) => {
                const isActive = semester === sem;
                const hasSaved = savedSet.has(buildTermId(tahunAjaran, sem));
                return (
                  <button
                    key={sem}
                    type="button"
                    onClick={() => onChangeSemester(sem)}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      isActive
                        ? 'bg-teal-700 text-white'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {sem}
                    {hasSaved ? '' : ''}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <label
              htmlFor="schoolYearSelect"
              className="text-xs font-medium text-slate-600 whitespace-nowrap"
            >
              Tahun Pelajaran:
            </label>
            <select
              id="schoolYearSelect"
              value={tahunAjaran}
              onChange={(e) => onChangeSchoolYear(e.target.value)}
              className="px-3 py-1.5 text-xs font-semibold font-mono tabular-nums text-slate-900 bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-teal-700 cursor-pointer"
            >
              {availableYears.map((yr) => {
                const hasAny =
                  savedSet.has(buildTermId(yr, '1 (Ganjil)')) ||
                  savedSet.has(buildTermId(yr, '2 (Genap)'));
                return (
                  <option key={yr} value={yr}>
                    {yr}
                    {hasAny ? ' (tersimpan)' : ''}
                  </option>
                );
              })}
            </select>

            {!addingYear ? (
              <button
                type="button"
                onClick={() => {
                  setAddingYear(true);
                  setYearError(null);
                }}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                Tahun Baru
              </button>
            ) : (
              <form onSubmit={handleAddYearSubmit} className="flex items-center gap-1.5">
                <input
                  type="text"
                  value={yearDraft}
                  onChange={(e) => setYearDraft(e.target.value)}
                  placeholder="2029/2030"
                  maxLength={9}
                  className="w-28 px-2.5 py-1.5 text-xs font-mono tabular-nums bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-teal-700"
                  autoFocus
                />
                <button
                  type="submit"
                  className="px-2.5 py-1.5 text-xs font-semibold text-white bg-teal-700 rounded-lg hover:bg-teal-800 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Pakai
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAddingYear(false);
                    setYearError(null);
                    setYearDraft('');
                  }}
                  className="px-2 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Batal
                </button>
              </form>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="text-slate-500">
            {activeTermSaved ? 'Data periode tersimpan' : 'Periode belum berisi data'}
          </span>
          <span aria-hidden="true" className="text-slate-300">
            ·
          </span>
          <span className={`font-medium ${syncTextClass}`}>{syncLabel}</span>
        </div>
      </div>

      {yearError && (
        <div role="alert" className="text-xs text-red-700">
          {yearError}
        </div>
      )}
    </section>
  );
};
