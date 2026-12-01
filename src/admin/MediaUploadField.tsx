import React, { useRef, useState } from 'react';
import { Upload, Trash2, FileText, Film, ExternalLink } from 'lucide-react';
import { uploadMediaFile, type MediaFolder } from '../lib/mediaUpload';
import { FieldLabel } from './AdminFields';

interface MediaUploadFieldProps {
  label: string;
  hint?: string;
  value?: string;
  onChange: (nextUrl: string) => void;
  folder: MediaFolder;
  accept?: string;
  aspect?: '16/9' | '3/4' | 'logo' | 'file';
  placeholder?: string;
}

export const MediaUploadField: React.FC<MediaUploadFieldProps> = ({
  label,
  hint,
  value = '',
  onChange,
  folder,
  accept = 'image/*',
  aspect = '16/9',
  placeholder = 'https://... veya ./images/...',
}) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [progress, setProgress] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [localBadge, setLocalBadge] = useState(false);

  const isVideoValue =
    accept.includes('video') ||
    /\.(mp4|webm|ogg)(\?.*)?$/i.test(value) ||
    value.startsWith('data:video/');
  const isPdfValue =
    accept.includes('pdf') ||
    /\.pdf(\?.*)?$/i.test(value) ||
    value.startsWith('data:application/pdf');

  const handleFile = async (file: File | undefined) => {
    if (!file) return;
    setError(null);
    setProgress(8);
    try {
      const result = await uploadMediaFile(file, folder, (pct) => setProgress(pct));
      onChange(result.url);
      setLocalBadge(result.isLocalPreview);
      window.setTimeout(() => setProgress(null), 500);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Dosya yüklenemedi.');
      setProgress(null);
    }
  };

  const previewHeightClass =
    aspect === '3/4'
      ? 'aspect-[3/4] max-w-[180px]'
      : aspect === 'logo'
        ? 'h-24'
        : aspect === 'file'
          ? 'min-h-[68px]'
          : 'aspect-[16/9]';

  return (
    <div className="min-w-0 space-y-2.5">
      <FieldLabel label={label} hint={hint} />

      {/* Dropzone & Preview Box */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          const file = e.dataTransfer.files?.[0];
          void handleFile(file);
        }}
        className={`relative overflow-hidden border transition-colors ${
          dragging
            ? 'border-[#ece6db] bg-[#d9d0bf]/10'
            : 'border-[#d9d0bf]/20 bg-[#050505]'
        } ${previewHeightClass}`}
      >
        {value.trim() ? (
          isPdfValue || aspect === 'file' ? (
            <div className="flex h-full items-center justify-between gap-3 px-4 py-3">
              <div className="flex min-w-0 items-center gap-3">
                <FileText className="h-5 w-5 shrink-0 text-[#d9d0bf]" />
                <div className="min-w-0">
                  <p className="truncate font-mono text-xs text-[#ece6db]">
                    {value.startsWith('data:') ? 'Yüklü PDF Dosyası (Yerel Önizleme)' : value}
                  </p>
                  <p className="text-[10px] uppercase tracking-[0.16em] text-[#d9d0bf]/50">
                    Dosya bağlı
                  </p>
                </div>
              </div>
              <a
                href={value}
                target="_blank"
                rel="noreferrer"
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center border border-[#d9d0bf]/25 text-[#d9d0bf] hover:bg-[#d9d0bf] hover:text-[#000000]"
                aria-label="Dosyayı Aç"
              >
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          ) : isVideoValue ? (
            <div className="relative h-full w-full bg-[#000000]">
              <video
                src={value}
                muted
                controls
                playsInline
                className="h-full w-full object-cover"
              />
              <span className="pointer-events-none absolute left-2 top-2 inline-flex items-center gap-1 bg-[#000000]/80 px-2 py-0.5 font-mono text-[10px] uppercase text-[#d9d0bf]">
                <Film className="h-3 w-3" /> Video
              </span>
            </div>
          ) : aspect === 'logo' ? (
            <div className="flex h-full w-full items-center justify-center p-4">
              <img
                src={value}
                alt={label}
                className="sponsor-logo-mono max-h-14 max-w-[200px] object-contain"
              />
            </div>
          ) : (
            <img
              src={value}
              alt={label}
              className="media-editorial h-full w-full object-cover"
            />
          )
        ) : (
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="flex h-full w-full flex-col items-center justify-center gap-2 px-4 py-5 text-center text-[#d9d0bf]/50 transition-colors hover:text-[#ece6db] cursor-pointer"
          >
            <Upload className="h-4 w-4" />
            <span className="text-[11px] uppercase tracking-[0.16em]">
              Dosya Sürükle veya Seç
            </span>
            <span className="font-mono text-[10px] text-[#d9d0bf]/35">
              {accept.includes('pdf')
                ? 'PDF'
                : accept.includes('video')
                  ? 'MP4 / WebM'
                  : 'PNG · JPG · WebP · SVG (Oto. sıkıştırma)'}
            </span>
          </button>
        )}

        {/* Upload Progress Overlay */}
        {progress !== null && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#000000]/85 px-6">
            <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#ece6db]">
              YÜKLENİYOR %{progress}
            </span>
            <div className="mt-2 h-[2px] w-full max-w-[200px] bg-[#d9d0bf]/20">
              <div
                className="h-full bg-[#d9d0bf] transition-all duration-200"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        )}
      </div>

      {/* Controls: Pick File + Direct URL + Clear */}
      <div className="flex flex-wrap items-center gap-2">
        <input
          ref={inputRef}
          type="file"
          accept={accept}
          className="hidden"
          onChange={(e) => {
            void handleFile(e.target.files?.[0]);
            e.target.value = '';
          }}
        />
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="inline-flex min-h-[40px] items-center gap-1.5 border border-[#d9d0bf]/25 px-3 py-2 text-[10.5px] font-medium uppercase tracking-[0.16em] text-[#ece6db] transition-colors hover:bg-[#d9d0bf] hover:text-[#000000] cursor-pointer touch-manipulation"
        >
          <Upload className="h-3.5 w-3.5" />
          <span>{value ? 'Değiştir' : 'Yükle'}</span>
        </button>

        <input
          type="text"
          value={value}
          onChange={(e) => {
            setLocalBadge(false);
            onChange(e.target.value);
          }}
          placeholder={placeholder}
          className="min-h-[40px] min-w-0 flex-1 rounded-none border border-[#d9d0bf]/20 bg-[#050505] px-3 py-2 font-mono text-xs text-[#ece6db] placeholder-[#d9d0bf]/30 focus:border-[#d9d0bf] focus:outline-none"
        />

        {value.trim() && (
          <button
            type="button"
            onClick={() => {
              setLocalBadge(false);
              onChange('');
            }}
            aria-label="Görseli Kaldır"
            className="inline-flex h-[40px] w-[40px] shrink-0 items-center justify-center border border-[#d9d0bf]/20 text-[#d9d0bf]/60 transition-colors hover:border-[#ece6db] hover:text-[#ece6db] cursor-pointer touch-manipulation"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      {localBadge && (
        <p className="font-mono text-[10px] text-[#d9d0bf]/55">
          YEREL ÖNİZLEME: Supabase bağlandığında bu alan otomatik Storage URL&apos;si üretir.
        </p>
      )}
      {error && (
        <p className="border border-[#d9d0bf]/35 px-3 py-2 text-xs text-[#ece6db]">{error}</p>
      )}
    </div>
  );
};
