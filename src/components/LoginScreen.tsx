import React from 'react';
import { BookOpen, CalendarRange, FileSpreadsheet, ShieldCheck } from 'lucide-react';

interface LoginScreenProps {
  onSignIn: () => void;
  isSigningIn: boolean;
  errorMessage: string | null;
}

export const LoginScreen: React.FC<LoginScreenProps> = ({
  onSignIn,
  isSigningIn,
  errorMessage,
}) => {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      <header className="bg-white border-b border-slate-200">
        <div className="max-w-[1200px] mx-auto px-6 h-16 flex items-center justify-between gap-8">
          <span className="text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0">
            RaporKu SD
          </span>
          <span className="text-xs text-slate-500 whitespace-nowrap shrink-0">
            Administrasi Nilai &amp; Rapor Sekolah Dasar
          </span>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-4xl grid grid-cols-1 lg:grid-cols-12 bg-white border border-slate-200 rounded-xl overflow-hidden">
          {/* Kolom Informasi Singkat */}
          <div className="lg:col-span-7 p-8 sm:p-10 lg:border-r border-b lg:border-b-0 border-slate-200 flex flex-col justify-between gap-8 bg-slate-50/60">
            <div className="space-y-4">
              <div className="text-xs font-semibold text-teal-700">
                Buku Nilai Digital Guru SD
              </div>
              <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 leading-tight text-balance">
                Kelola nilai, absensi, dan rapor per semester dengan rapi.
              </h1>
              <p className="text-sm text-slate-600 leading-relaxed max-w-lg">
                Masuk menggunakan akun Google untuk menyimpan daftar nilai 10 mata pelajaran,
                capaian TP, kehadiran, serta catatan rapor secara terpisah pada setiap
                semester dan tahun pelajaran.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-6 border-t border-slate-200 text-xs text-slate-600">
              <div className="flex items-start gap-2.5">
                <CalendarRange className="w-4 h-4 text-teal-700 shrink-0 mt-0.5" />
                <div>
                  <div className="font-semibold text-slate-900">Arsip Multi-Semester</div>
                  <div className="mt-0.5 leading-relaxed">
                    Data Ganjil, Genap, dan tiap tahun pelajaran tersimpan terpisah.
                  </div>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <ShieldCheck className="w-4 h-4 text-teal-700 shrink-0 mt-0.5" />
                <div>
                  <div className="font-semibold text-slate-900">Akses Akun Pribadi</div>
                  <div className="mt-0.5 leading-relaxed">
                    Hanya akun Anda yang dapat membuka dan mengubah data kelas.
                  </div>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <BookOpen className="w-4 h-4 text-teal-700 shrink-0 mt-0.5" />
                <div>
                  <div className="font-semibold text-slate-900">TP, PSAS &amp; Sikap</div>
                  <div className="mt-0.5 leading-relaxed">
                    Perhitungan nilai akhir, ketuntasan T/R, dan cetak rapor A4 otomatis.
                  </div>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <FileSpreadsheet className="w-4 h-4 text-teal-700 shrink-0 mt-0.5" />
                <div>
                  <div className="font-semibold text-slate-900">Excel &amp; Apps Script</div>
                  <div className="mt-0.5 leading-relaxed">
                    Ekspor workbook lengkap serta kode siap pasang ke Google Sheets.
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Kolom Masuk */}
          <div className="lg:col-span-5 p-8 sm:p-10 flex flex-col justify-center gap-6 bg-white">
            <div>
              <h2 className="text-xl font-bold text-slate-900">Masuk Pengguna</h2>
              <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
                Gunakan akun Google sekolah atau pribadi Anda untuk melanjutkan.
              </p>
            </div>

            {errorMessage && (
              <div
                role="alert"
                className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg px-3.5 py-2.5 leading-relaxed break-words"
              >
                {errorMessage}
              </div>
            )}

            <button
              type="button"
              onClick={onSignIn}
              disabled={isSigningIn}
              className="w-full inline-flex items-center justify-center gap-3 px-4 py-3 text-sm font-semibold text-white bg-teal-700 rounded-lg hover:bg-teal-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 disabled:opacity-60 transition-colors cursor-pointer"
            >
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                className="w-4 h-4 shrink-0 bg-white rounded-full p-0.5"
              >
                <path
                  fill="#4285F4"
                  d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
                />
                <path
                  fill="#34A853"
                  d="M12 24c3.3 0 6.08-1.09 8.1-2.96l-3.88-3.05c-1.1.74-2.51 1.18-4.22 1.18-3.25 0-6.01-2.2-6.99-5.15H1.01v3.14C3.05 21.2 7.21 24 12 24Z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.01 14.02c-.25-.74-.39-1.54-.39-2.37s.14-1.63.39-2.37V6.14H1.01C.37 7.42 0 8.86 0 11.65s.37 4.23 1.01 5.51l4-3.14Z"
                />
                <path
                  fill="#EA4335"
                  d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.21 0 3.05 2.8 1.01 6.86l4 3.14c.98-2.95 3.74-5.25 6.99-5.25Z"
                />
              </svg>
              <span>{isSigningIn ? 'Menghubungkan akun...' : 'Masuk dengan Google'}</span>
            </button>

            <p className="text-xs text-slate-500 leading-relaxed">
              Setelah masuk, Anda dapat langsung memilih Semester (Ganjil/Genap) dan Tahun
              Pelajaran yang ingin dikelola.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
};
