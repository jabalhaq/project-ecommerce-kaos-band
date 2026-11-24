'use client';

import React, { useState, useRef } from 'react';
import {
  UploadCloud,
  Image as ImageIcon,
  Link as LinkIcon,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Trash2,
  RefreshCw,
  Sparkles,
} from 'lucide-react';

export interface ProductImageUploaderProps {
  value: string;
  onChange: (url: string) => void;
  label?: string;
  presets?: { label: string; url: string }[];
}

const DEFAULT_PRESETS = [
  { label: 'Midnight Ravens Tee', url: '/images/merch/midnight-ravens-tee.jpg' },
  { label: 'Black Velvet Vinyl', url: '/images/merch/black-velvet-vinyl.jpg' },
  { label: 'Static Wraith Tee', url: '/images/merch/static-wraith-tee.jpg' },
  { label: 'Prism Mystic Tour', url: '/images/merch/prism-tour-tee.jpg' },
];

export default function ProductImageUploader({
  value,
  onChange,
  label = 'Foto / Gambar Merchandise Kaos',
  presets = DEFAULT_PRESETS,
}: ProductImageUploaderProps) {
  const [mode, setMode] = useState<'upload' | 'manual'>('upload');
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [previewName, setPreviewName] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleUploadFile = async (file: File) => {
    setError(null);

    // Validate type
    if (!file.type.startsWith('image/')) {
      setError('File harus berformat gambar (PNG, JPG, WEBP, AVIF).');
      return;
    }

    // Validate size (max 10MB)
    if (file.size > 10 * 1024 * 1024) {
      setError('Ukuran file maksimal 10MB.');
      return;
    }

    setUploading(true);
    setPreviewName(file.name);

    try {
      const formData = new FormData();
      formData.append('file', file);

      const res = await fetch('/api/admin/upload', {
        method: 'POST',
        body: formData,
      });

      const data = await res.json();
      if (!res.ok || data.error) {
        throw new Error(data.error || 'Gagal mengupload gambar.');
      }

      onChange(data.url);
      setPreviewName(data.fileName || file.name);
    } catch (err: any) {
      setError(err?.message || 'Terjadi kesalahan saat upload gambar.');
    } finally {
      setUploading(false);
    }
  };

  const onFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      handleUploadFile(file);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      handleUploadFile(file);
    }
  };

  return (
    <div className="space-y-3">
      {/* Header & Mode Tabs */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <label className="block text-xs font-mono uppercase tracking-wider text-[#F4EBD9]/80 font-bold">
          {label}
        </label>
        <div className="flex items-center gap-1 bg-black/60 p-1 rounded-lg border border-white/10 w-fit">
          <button
            type="button"
            onClick={() => setMode('upload')}
            className={`flex items-center gap-1.5 px-3 py-1 rounded text-[11px] font-mono transition-all ${
              mode === 'upload'
                ? 'bg-[#D97706] text-black font-bold shadow-md'
                : 'text-[#F4EBD9]/60 hover:text-[#F4EBD9]'
            }`}
          >
            <UploadCloud className="w-3.5 h-3.5" />
            <span>Upload File Kaos</span>
          </button>
          <button
            type="button"
            onClick={() => setMode('manual')}
            className={`flex items-center gap-1.5 px-3 py-1 rounded text-[11px] font-mono transition-all ${
              mode === 'manual'
                ? 'bg-[#D97706] text-black font-bold shadow-md'
                : 'text-[#F4EBD9]/60 hover:text-[#F4EBD9]'
            }`}
          >
            <LinkIcon className="w-3.5 h-3.5" />
            <span>URL / Preset</span>
          </button>
        </div>
      </div>

      {/* Mode 1: Drag & Drop File Upload */}
      {mode === 'upload' && (
        <div className="space-y-3">
          <input
            type="file"
            ref={fileInputRef}
            onChange={onFileChange}
            accept="image/png,image/jpeg,image/webp,image/avif,image/gif"
            className="hidden"
          />

          <div
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            onClick={() => !uploading && fileInputRef.current?.click()}
            className={`relative border-2 border-dashed rounded-xl p-6 transition-all cursor-pointer flex flex-col items-center justify-center text-center group ${
              isDragging
                ? 'border-[#D97706] bg-[#D97706]/10 scale-[1.01]'
                : 'border-white/15 bg-black/40 hover:border-[#D97706]/60 hover:bg-black/60'
            }`}
          >
            {uploading ? (
              <div className="py-6 flex flex-col items-center gap-3">
                <Loader2 className="w-8 h-8 text-[#D97706] animate-spin" />
                <p className="text-xs font-mono uppercase tracking-wider text-[#F4EBD9]">
                  Mengupload gambar kaos ke server...
                </p>
                <span className="text-[10px] text-[#F4EBD9]/50 font-mono">
                  Menyimpan file dan mengoptimasi resolusi
                </span>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-3 py-2">
                <div className="w-12 h-12 rounded-full bg-white/[0.04] border border-white/10 flex items-center justify-center text-[#D97706] group-hover:scale-110 group-hover:bg-[#D97706]/20 transition-all">
                  <UploadCloud className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-sm font-bold text-[#F4EBD9]">
                    Klik untuk pilih gambar atau tarik file ke sini
                  </p>
                  <p className="text-[11px] text-[#F4EBD9]/60 font-mono mt-1">
                    Format: JPG, PNG, WEBP, AVIF • Maksimal 10MB
                  </p>
                </div>
                <button
                  type="button"
                  className="mt-1 px-4 py-1.5 rounded-lg bg-white/10 hover:bg-[#D97706] hover:text-black text-[#F4EBD9] text-xs font-mono font-bold transition-all border border-white/15"
                >
                  Pilih Foto Kaos Dari Komputer
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Mode 2: Manual URL & Presets */}
      {mode === 'manual' && (
        <div className="space-y-3">
          <div className="flex gap-3 items-center">
            <input
              type="text"
              value={value}
              onChange={(e) => onChange(e.target.value)}
              placeholder="/images/merch/... atau URL eksternal (https://...)"
              className="flex-1 bg-black/50 border border-white/10 hover:border-white/20 focus:border-[#D97706] focus:ring-1 focus:ring-[#D97706]/40 text-[#F4EBD9] p-3 text-xs font-mono rounded-lg outline-none transition-all"
            />
          </div>

          {presets && presets.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <span className="text-[10px] text-[#F4EBD9]/50 font-mono">Preset Koleksi:</span>
              {presets.map((item) => (
                <button
                  key={item.url}
                  type="button"
                  onClick={() => onChange(item.url)}
                  className={`text-[10px] font-mono px-2.5 py-1 rounded-md border transition-all cursor-pointer ${
                    value === item.url
                      ? 'bg-[#D97706]/20 border-[#D97706] text-[#D97706] font-bold'
                      : 'bg-white/[0.04] border-white/10 text-[#F4EBD9]/70 hover:bg-white/10 hover:text-[#F4EBD9]'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Error alert */}
      {error && (
        <div className="flex items-center gap-2 p-3 bg-red-950/40 border border-red-500/30 rounded-lg text-red-300 text-xs font-mono">
          <AlertCircle className="w-4 h-4 shrink-0 text-red-400" />
          <span>{error}</span>
        </div>
      )}

      {/* Live Preview Card */}
      {value && (
        <div className="p-3 rounded-xl bg-zinc-950/80 border border-white/10 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="w-16 h-16 rounded-lg bg-black border border-white/15 overflow-hidden shrink-0 flex items-center justify-center relative shadow-inner">
              <img
                src={value}
                alt="Kaos Preview"
                className="w-full h-full object-cover"
                onError={(e) => {
                  (e.target as HTMLElement).style.display = 'none';
                }}
              />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 text-[#D97706] text-xs font-mono font-bold">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                <span>Gambar Kaos Aktif</span>
              </div>
              <p className="text-[11px] font-mono text-[#F4EBD9]/70 truncate max-w-[280px] sm:max-w-md mt-0.5" title={value}>
                {previewName || value}
              </p>
              <p className="text-[10px] font-mono text-[#F4EBD9]/40 mt-0.5">
                Path: {value.startsWith('/') ? 'Lokal / Server' : 'Cloud / Storage'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="p-2 rounded-lg bg-white/05 hover:bg-white/10 text-[#F4EBD9]/80 hover:text-[#D97706] border border-white/10 text-xs font-mono flex items-center gap-1 transition-all"
              title="Ganti gambar"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Ganti</span>
            </button>
            <button
              type="button"
              onClick={() => {
                onChange('');
                setPreviewName(null);
              }}
              className="p-2 rounded-lg bg-red-950/30 hover:bg-red-900/40 text-red-400 border border-red-500/20 text-xs font-mono transition-all"
              title="Hapus gambar"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
