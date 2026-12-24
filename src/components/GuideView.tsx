import React from 'react';
import { ArrowRight, BookOpen, CheckCircle2, FileSpreadsheet, Printer, ShieldAlert } from 'lucide-react';

interface GuideViewProps {
  onGoToCode: () => void;
}

export const GuideView: React.FC<GuideViewProps> = ({ onGoToCode }) => {
  const steps = [
    {
      num: '01',
      title: 'Buat Google Spreadsheet Baru',
      desc: 'Buka Google Drive atau Google Sheets (sheets.google.com), buat spreadsheet kosong baru, lalu beri nama misalnya "Daftar Nilai & Rapor Kelas V".',
      tip: 'Aplikasi ini menggunakan Google Sheets sebagai database otomatis. Anda tidak perlu membuat kolom tabel secara manual karena skrip akan membuatnya otomatis.',
    },
    {
      num: '02',
      title: 'Buka Editor Google Apps Script',
      desc: 'Di halaman Google Sheets Anda, klik menu Ekstensi (Extensions) di bagian atas, lalu pilih Apps Script. Tab editor Apps Script akan terbuka.',
      tip: 'Pastikan Anda login dengan satu akun Google saja di browser agar tidak terjadi bentrok otorisasi saat membuka Web App.',
    },
    {
      num: '03',
      title: 'Salin dan Tempel Kode Code.gs',
      desc: 'Pada panel kiri editor Apps Script, klik file Code.gs. Hapus seluruh isi bawaan (function myFunction() {}), lalu buka tab "Kode Apps Script" di aplikasi ini, klik "Salin Code.gs", dan tempelkan ke editor tersebut.',
      tip: 'Tekan Ctrl+S (atau Cmd+S di Mac) untuk menyimpan file Code.gs.',
    },
    {
      num: '04',
      title: 'Buat File index.html di Apps Script',
      desc: 'Klik ikon tanda tambah (+) di samping tulisan "Files" pada panel kiri Apps Script, lalu pilih HTML. Beri nama tepat "index" (tanpa menulis .html lagi karena otomatis ditambahkan sistem). Hapus kode bawaan, lalu salin dan tempel seluruh kode dari tab "index.html".',
      tip: 'Nama file harus persis "index" (huruf kecil semua) agar perintah HtmlService.createTemplateFromFile("index") pada Code.gs dapat menemukannya.',
    },
    {
      num: '05',
      title: 'Jalankan Inisialisasi & Beri Izin Akses',
      desc: 'Simpan semua file (Ctrl+S). Di bilah atas editor Apps Script, pilih fungsi "setupAwal" pada dropdown di sebelah tombol Run/Jalankan, lalu klik Jalankan (Run). Saat muncul jendela otorisasi, klik Tinjau Izin -> pilih akun Google Anda -> klik Lanjutan (Advanced) -> klik Buka proyek (tidak aman) -> klik Izinkan (Allow).',
      tip: 'Peringatan "Google hasn\'t verified this app" adalah hal normal untuk skrip pribadi yang Anda buat sendiri di akun Google Anda.',
    },
    {
      num: '06',
      title: 'Deploy Sebagai Aplikasi Web (Web App)',
      desc: 'Klik tombol biru Terapkan (Deploy) di pojok kanan atas -> Deployment baru (New deployment). Klik ikon roda gigi di samping "Pilih jenis" -> pilih Aplikasi web (Web app). Pada "Jalankan sebagai" pilih Saya (Me), dan pada "Yang memiliki akses" pilih Hanya saya (Only myself) atau Siapa saja dengan akun Google. Klik Terapkan, lalu salin URL Web App.',
      tip: 'Anda juga bisa langsung membuka aplikasi di dalam Google Sheets melalui menu baru "RaporKu SD" -> "Buka Aplikasi di Google Sheets" setelah me-refresh halaman Spreadsheet.',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header Panduan */}
      <div className="bg-white border border-slate-200 rounded-lg p-6 flex flex-wrap items-center justify-between gap-4">
        <div className="max-w-2xl">
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-teal-700 mb-1">
            <BookOpen className="w-4 h-4" />
            Panduan Pemasangan &amp; Pemakaian Lengkap
          </div>
          <h2 className="text-xl font-bold text-slate-900">
            Cara Memasang RaporKu SD ke Google Apps Script
          </h2>
          <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
            Ikuti 6 langkah di bawah ini untuk menjalankan aplikasi daftar nilai 10 mata pelajaran,
            absensi siswa, cetak rapor A4, dan ekspor Excel langsung di Google Sheets Anda.
          </p>
        </div>

        <button
          type="button"
          onClick={onGoToCode}
          className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-teal-700 rounded-lg hover:bg-teal-800 whitespace-nowrap shrink-0"
        >
          Buka Kode Code.gs &amp; index.html
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      {/* 6 Langkah Instalasi */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {steps.map((step) => (
          <div key={step.num} className="bg-white border border-slate-200 rounded-lg p-5 space-y-2.5">
            <div className="flex items-center gap-2.5">
              <span className="font-mono text-xs font-bold text-teal-700 bg-teal-50 px-2 py-0.5 rounded">
                Langkah {step.num}
              </span>
              <h3 className="text-sm font-semibold text-slate-900">{step.title}</h3>
            </div>
            <p className="text-xs text-slate-700 leading-relaxed">{step.desc}</p>
            <div className="pt-2 border-t border-slate-100 text-xs text-slate-500 leading-relaxed">
              <strong className="text-slate-700">Catatan:</strong> {step.tip}
            </div>
          </div>
        ))}
      </div>

      {/* Panduan Pemakaian Fitur Utama */}
      <div className="bg-white border border-slate-200 rounded-lg p-6 space-y-5">
        <h3 className="text-base font-bold text-slate-900">
          Panduan Penggunaan Fitur Sehari-hari
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
              <CheckCircle2 className="w-4 h-4 text-teal-700 shrink-0" />
              1. Input Nilai 10 Mapel &amp; Absensi
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Klik langsung sel angka nilai per TP, PSAS, maupun mata pelajaran <strong>Agama, PKN, Bahasa Indonesia, Matematika, IPAS, Seni, PJOK, Bahasa Inggris, Bahasa Sunda, dan Kokurikuler</strong>. Jumlah, rata-rata, persentase kehadiran, dan predikat dihitung otomatis, lalu pada Web App Apps Script perubahan nilai otomatis tersimpan realtime ke Google Sheets (indikator status tersimpan di bilah atas). Anda juga dapat mengedit nilai langsung di Google Spreadsheet (<span className="font-mono">onEdit</span> otomatis menghitung ulang), lalu klik <strong>Muat Ulang dari Sheet</strong> di Apps Script untuk menampilkan perubahan terbaru.
            </p>
          </div>

          <div className="space-y-2">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
              <Printer className="w-4 h-4 text-teal-700 shrink-0" />
              2. Cetak Rapor Individu / Massal
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Buka tab <strong>Cetak Rapor</strong>. Lengkapi identitas sekolah, nama wali kelas, kepala sekolah, dan catatan wali kelas. Pilih satu siswa atau centang opsi <em>Cetak Semua Siswa</em>, lalu klik <strong>Cetak Rapor / Simpan PDF</strong>. Atur ukuran kertas ke <strong>A4</strong> pada dialog print browser.
            </p>
          </div>

          <div className="space-y-2">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
              <FileSpreadsheet className="w-4 h-4 text-teal-700 shrink-0" />
              3. Ekspor ke Excel (.xlsx)
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Klik tombol <strong>Ekspor Excel</strong> di kanan atas kapan saja untuk mengunduh file workbook <span className="font-mono">.xlsx</span> yang sudah terpisah rapi menjadi sheet <strong>Daftar Nilai</strong>, <strong>Absensi Siswa</strong>, dan <strong>Catatan Rapor</strong> untuk arsip sekolah maupun dinas.
            </p>
          </div>
        </div>

        {/* Kendala Umum */}
        <div className="pt-4 border-t border-slate-200">
          <div className="flex items-center gap-2 text-xs font-semibold text-amber-800 mb-2">
            <ShieldAlert className="w-4 h-4 shrink-0" />
            Solusi Jika Mengalami Kendala di Google Apps Script
          </div>
          <ul className="space-y-1.5 text-xs text-slate-600 list-disc pl-5">
            <li>
              <strong>Perubahan kode belum muncul di link Web App:</strong> Setiap kali mengedit <span className="font-mono">Code.gs</span> atau <span className="font-mono">index.html</span>, klik <em>Terapkan &rarr; Kelola deployment &rarr; ikon pensil &rarr; Versi baru &rarr; Terapkan</em>.
            </li>
            <li>
              <strong>Muncul error "Tidak dapat membuka file index":</strong> Pastikan nama file HTML di Apps Script adalah <span className="font-mono">index</span> (bukan <span className="font-mono">Index</span> atau <span className="font-mono">halaman</span>).
            </li>
            <li>
              <strong>Sheet belum terbentuk otomatis:</strong> Jalankan fungsi <span className="font-mono">setupAwal</span> sekali dari editor Apps Script atau pilih menu <em>RaporKu SD &rarr; Inisialisasi / Perbaiki Sheet Per Mapel</em> di Google Sheets.
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
};
