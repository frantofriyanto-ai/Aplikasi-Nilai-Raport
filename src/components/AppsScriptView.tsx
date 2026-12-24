import React, { useState } from 'react';
import { Check, Copy, Download, FileCode2, FileText } from 'lucide-react';
import { CODE_GS, INDEX_HTML } from '../data/gasTemplates';

interface AppsScriptViewProps {
  onGoToGuide: () => void;
}

export const AppsScriptView: React.FC<AppsScriptViewProps> = ({ onGoToGuide }) => {
  const [activeFile, setActiveFile] = useState<'Code.gs' | 'index.html'>('Code.gs');
  const [copiedFile, setCopiedFile] = useState<string | null>(null);

  const activeContent = activeFile === 'Code.gs' ? CODE_GS : INDEX_HTML;
  const lineCount = activeContent.split('\n').length;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(activeContent);
      setCopiedFile(activeFile);
      setTimeout(() => setCopiedFile(null), 2500);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = activeContent;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopiedFile(activeFile);
      setTimeout(() => setCopiedFile(null), 2500);
    }
  };

  const handleDownload = () => {
    const blob = new Blob([activeContent], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = activeFile;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-5">
      {/* Ringkasan 2 file Apps Script */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-white border border-slate-200 rounded-lg p-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h3 className="text-sm font-semibold text-slate-900">01. File Backend: Code.gs</h3>
              <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                Mengelola database Google Sheets secara otomatis (membuat sheet{' '}
                <span className="font-mono text-slate-800">Data_Nilai</span>, 10 sheet TP per
                mata pelajaran (<span className="font-mono text-slate-800">TP_Agama</span> s.d.{' '}
                <span className="font-mono text-slate-800">TP_Kokurikuler</span>),{' '}
                <span className="font-mono text-slate-800">Nilai_PSAS</span>,{' '}
                <span className="font-mono text-slate-800">Absensi</span>, dan{' '}
                <span className="font-mono text-slate-800">Pengaturan</span>), sinkronisasi otomatis{' '}
                <span className="font-mono text-slate-800">onEdit</span> saat sheet diedit langsung,
                serta menambahkan menu <strong>RaporKu SD</strong> di Google Sheets.
              </p>
            </div>
            <FileCode2 className="w-5 h-5 text-teal-700 shrink-0" />
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-lg p-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h3 className="text-sm font-semibold text-slate-900">02. File Antarmuka: index.html</h3>
              <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                Antarmuka Web App siap pakai di Google Apps Script untuk input nilai per TP, PSAS,
                rekap absensi &amp; sikap dengan <strong>simpan otomatis realtime ke Google Sheets</strong>,
                tombol <strong>Muat Ulang dari Sheet</strong>, cetak rapor A4 individu maupun massal,
                dan ekspor ke Excel (<span className="font-mono text-slate-800">.xlsx</span>).
              </p>
            </div>
            <FileText className="w-5 h-5 text-teal-700 shrink-0" />
          </div>
        </div>
      </div>

      {/* Editor / Penampil Kode Copy-Paste */}
      <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        <div className="p-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
              <button
                type="button"
                onClick={() => setActiveFile('Code.gs')}
                className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 font-mono ${
                  activeFile === 'Code.gs'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Code.gs
              </button>
              <button
                type="button"
                onClick={() => setActiveFile('index.html')}
                className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 font-mono ${
                  activeFile === 'index.html'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                index.html
              </button>
            </div>

            <span className="text-xs text-slate-500 font-mono tabular-nums">
              {lineCount} baris · Siap copy-paste
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onGoToGuide}
              className="px-3 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 whitespace-nowrap shrink-0"
            >
              Lihat Panduan Pasang
            </button>
            <button
              type="button"
              onClick={handleDownload}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 whitespace-nowrap shrink-0"
            >
              <Download className="w-3.5 h-3.5" />
              Unduh {activeFile}
            </button>
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-teal-700 rounded-lg hover:bg-teal-800 whitespace-nowrap shrink-0"
            >
              {copiedFile === activeFile ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  Kode {activeFile} Tersalin
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  Salin {activeFile}
                </>
              )}
            </button>
          </div>
        </div>

        <div className="bg-slate-900 text-slate-100 p-4 overflow-x-auto max-h-[600px] overflow-y-auto">
          <pre className="text-xs font-mono leading-relaxed whitespace-pre">
            <code>{activeContent}</code>
          </pre>
        </div>
      </div>
    </div>
  );
};
