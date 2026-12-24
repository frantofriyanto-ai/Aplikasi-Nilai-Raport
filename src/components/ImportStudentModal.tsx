import React, { useState } from 'react';
import { ClipboardPaste, Download, FileSpreadsheet, Upload, X } from 'lucide-react';
import {
  ImportedStudentDraft,
  downloadStudentImportTemplate,
  parseStudentExcelOrCsv,
  parseStudentPastedText,
} from '../utils/studentImport';

interface ImportStudentModalProps {
  isOpen: boolean;
  onClose: () => void;
  existingCount: number;
  onImport: (drafts: ImportedStudentDraft[], mode: 'append' | 'replace') => void;
}

export const ImportStudentModal: React.FC<ImportStudentModalProps> = ({
  isOpen,
  onClose,
  existingCount,
  onImport,
}) => {
  const [sourceTab, setSourceTab] = useState<'file' | 'paste'>('file');
  const [importMode, setImportMode] = useState<'append' | 'replace'>('append');
  const [pasteText, setPasteText] = useState('');
  const [fileName, setFileName] = useState('');
  const [drafts, setDrafts] = useState<ImportedStudentDraft[]>([]);
  const [errorMsg, setErrorMsg] = useState('');

  if (!isOpen) return null;

  const resetState = () => {
    setPasteText('');
    setFileName('');
    setDrafts([]);
    setErrorMsg('');
  };

  const handleClose = () => {
    resetState();
    onClose();
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setErrorMsg('');
    setFileName(file.name);
    try {
      const parsed = await parseStudentExcelOrCsv(file);
      if (parsed.length === 0) {
        setDrafts([]);
        setErrorMsg('Tidak ditemukan baris nama siswa yang valid pada file tersebut.');
      } else {
        setDrafts(parsed);
      }
    } catch {
      setDrafts([]);
      setErrorMsg('Gagal membaca file. Pastikan formatnya .xlsx, .xls, atau .csv yang valid.');
    }
  };

  const handlePasteChange = (val: string) => {
    setPasteText(val);
    setErrorMsg('');
    if (!val.trim()) {
      setDrafts([]);
      return;
    }
    const parsed = parseStudentPastedText(val);
    setDrafts(parsed);
    if (parsed.length === 0) {
      setErrorMsg('Format teks belum terbaca. Masukkan minimal satu nama siswa per baris.');
    }
  };

  const handleSubmit = () => {
    if (drafts.length === 0) {
      setErrorMsg('Silakan pilih file atau tempel daftar siswa terlebih dahulu.');
      return;
    }
    onImport(drafts, importMode);
    resetState();
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/45 flex items-center justify-center p-4">
      <div className="bg-white border border-slate-200 rounded-xl w-full max-w-2xl overflow-hidden shadow-xl flex flex-col max-h-[90vh]">
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between shrink-0">
          <div>
            <h3 className="text-base font-semibold text-slate-900">Import Daftar Siswa</h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Unggah file Excel/CSV atau salin-tempel langsung dari Excel &amp; Google Sheets
            </p>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Tutup modal import"
            className="p-1 text-slate-400 hover:text-slate-700 rounded"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-4 overflow-y-auto">
          {/* Pemilih Sumber Import */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
              <button
                type="button"
                onClick={() => {
                  setSourceTab('file');
                  setErrorMsg('');
                }}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                  sourceTab === 'file'
                    ? 'bg-teal-700 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <FileSpreadsheet className="w-3.5 h-3.5" />
                Upload Excel / CSV
              </button>
              <button
                type="button"
                onClick={() => {
                  setSourceTab('paste');
                  setErrorMsg('');
                }}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                  sourceTab === 'paste'
                    ? 'bg-teal-700 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <ClipboardPaste className="w-3.5 h-3.5" />
                Tempel dari Excel / Sheets
              </button>
            </div>

            <button
              type="button"
              onClick={downloadStudentImportTemplate}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-teal-700 bg-teal-50 border border-teal-200 rounded-lg hover:bg-teal-100 transition-colors whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5" />
              Unduh Template Excel
            </button>
          </div>

          {sourceTab === 'file' ? (
            <label className="block border-2 border-dashed border-slate-200 hover:border-teal-600 rounded-xl p-6 text-center cursor-pointer bg-slate-50/60 transition-colors">
              <input
                type="file"
                accept=".xlsx,.xls,.csv"
                onChange={handleFileChange}
                className="hidden"
              />
              <Upload className="w-7 h-7 text-teal-700 mx-auto mb-2" />
              <div className="text-sm font-semibold text-slate-800">
                {fileName ? `File dipilih: ${fileName}` : 'Klik untuk memilih file Excel (.xlsx / .xls) atau CSV'}
              </div>
              <p className="text-xs text-slate-500 mt-1">
                Kolom yang didukung: NIS, NISN, Nama Siswa, L/P, Ekstrakurikuler (atau cukup 1 kolom Nama)
              </p>
            </label>
          ) : (
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-700">
                Tempel data siswa dari Excel / Google Sheets (boleh disertai header kolom atau hanya daftar nama)
              </label>
              <textarea
                rows={5}
                value={pasteText}
                onChange={(e) => handlePasteChange(e.target.value)}
                placeholder={`Contoh:\nNIS\tNISN\tNama Siswa\tL/P\tEkstrakurikuler\n242501009\t0154829109\tKirana Larasati\tP\tPramuka & Tari\n242501010\t0154829110\tNaufal Azka Ramadhan\tL\tPramuka & Futsal`}
                className="w-full px-3 py-2.5 text-xs font-mono border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-700"
              />
            </div>
          )}

          {/* Mode Import */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <label
              className={`flex items-start gap-2.5 p-3 rounded-lg border cursor-pointer transition-colors ${
                importMode === 'append'
                  ? 'border-teal-700 bg-teal-50/50'
                  : 'border-slate-200 hover:bg-slate-50'
              }`}
            >
              <input
                type="radio"
                name="importMode"
                checked={importMode === 'append'}
                onChange={() => setImportMode('append')}
                className="mt-0.5 accent-teal-700"
              />
              <div>
                <div className="text-xs font-semibold text-slate-900">
                  Tambahkan ke daftar saat ini
                </div>
                <div className="text-xs text-slate-500">
                  Menambah siswa baru setelah {existingCount} siswa yang ada
                </div>
              </div>
            </label>

            <label
              className={`flex items-start gap-2.5 p-3 rounded-lg border cursor-pointer transition-colors ${
                importMode === 'replace'
                  ? 'border-teal-700 bg-teal-50/50'
                  : 'border-slate-200 hover:bg-slate-50'
              }`}
            >
              <input
                type="radio"
                name="importMode"
                checked={importMode === 'replace'}
                onChange={() => setImportMode('replace')}
                className="mt-0.5 accent-teal-700"
              />
              <div>
                <div className="text-xs font-semibold text-slate-900">
                  Ganti seluruh daftar siswa
                </div>
                <div className="text-xs text-slate-500">
                  Menghapus daftar lama dan memakai hasil import saja
                </div>
              </div>
            </label>
          </div>

          {errorMsg && (
            <div className="p-3 text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg">
              {errorMsg}
            </div>
          )}

          {/* Pratinjau Data Siswa */}
          {drafts.length > 0 && (
            <div className="border border-slate-200 rounded-lg overflow-hidden">
              <div className="px-3.5 py-2 bg-slate-50 border-b border-slate-200 flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-800">
                  Pratinjau Data Terbaca ({drafts.length} siswa)
                </span>
                <span className="text-slate-500">
                  Nilai awal TP &amp; PSAS diset 80 (bisa diedit setelah import)
                </span>
              </div>
              <div className="max-h-48 overflow-y-auto">
                <table className="w-full text-xs border-collapse">
                  <thead>
                    <tr className="bg-slate-50/70 border-b border-slate-200 text-slate-600">
                      <th className="py-2 px-3 text-left w-10">No</th>
                      <th className="py-2 px-3 text-left">NIS</th>
                      <th className="py-2 px-3 text-left">NISN</th>
                      <th className="py-2 px-3 text-left">Nama Siswa</th>
                      <th className="py-2 px-2 text-center">L/P</th>
                      <th className="py-2 px-3 text-left">Ekstrakurikuler</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {drafts.map((d, idx) => (
                      <tr key={`${d.nis}-${idx}`}>
                        <td className="py-1.5 px-3 font-mono tabular-nums text-slate-500">
                          {idx + 1}
                        </td>
                        <td className="py-1.5 px-3 font-mono tabular-nums text-slate-700">
                          {d.nis}
                        </td>
                        <td className="py-1.5 px-3 font-mono tabular-nums text-slate-500">
                          {d.nisn}
                        </td>
                        <td className="py-1.5 px-3 font-medium text-slate-900">{d.nama}</td>
                        <td className="py-1.5 px-2 text-center text-slate-600">
                          {d.jenisKelamin}
                        </td>
                        <td className="py-1.5 px-3 text-slate-600">{d.ekstrakurikuler}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>

        <div className="px-5 py-3.5 bg-slate-50 border-t border-slate-200 flex items-center justify-end gap-2 shrink-0">
          <button
            type="button"
            onClick={handleClose}
            className="px-4 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={handleSubmit}
            disabled={drafts.length === 0}
            className="px-4 py-2 text-xs font-semibold text-white bg-teal-700 rounded-lg hover:bg-teal-800 disabled:opacity-45 disabled:cursor-not-allowed"
          >
            Import {drafts.length > 0 ? `${drafts.length} Siswa` : 'Siswa'}
          </button>
        </div>
      </div>
    </div>
  );
};
