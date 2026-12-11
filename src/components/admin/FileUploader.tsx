import React, { useState } from 'react';
import { Upload, X, AlertTriangle } from 'lucide-react';
import { resolveImageUrl, parseMediaSource } from '../../lib/media';

export interface FileUploaderProps {
  label: string;
  accept: string;
  value?: string;
  onChange: (url: string, fileName?: string, fileSize?: string) => void;
  placeholder?: string;
  type?: 'image' | 'audio' | 'video' | 'pdf';
}

function compressImageFile(file: File): Promise<{ dataUrl: string; sizeText: string }> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read image file'));
    reader.onload = () => {
      const originalDataUrl = typeof reader.result === 'string' ? reader.result : '';
      if (!originalDataUrl || file.type === 'image/gif' || file.type === 'image/svg+xml') {
        resolve({
          dataUrl: originalDataUrl,
          sizeText: (file.size / (1024 * 1024)).toFixed(2) + ' MB',
        });
        return;
      }

      const img = new Image();
      img.onerror = () => {
        resolve({
          dataUrl: originalDataUrl,
          sizeText: (file.size / (1024 * 1024)).toFixed(2) + ' MB',
        });
      };
      img.onload = () => {
        const maxDim = 1600;
        const needsResize = img.width > maxDim || img.height > maxDim || file.size > 450 * 1024;
        if (!needsResize) {
          resolve({
            dataUrl: originalDataUrl,
            sizeText: (file.size / (1024 * 1024)).toFixed(2) + ' MB',
          });
          return;
        }

        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const targetW = Math.max(1, Math.round(img.width * scale));
        const targetH = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = targetW;
        canvas.height = targetH;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve({
            dataUrl: originalDataUrl,
            sizeText: (file.size / (1024 * 1024)).toFixed(2) + ' MB',
          });
          return;
        }

        ctx.drawImage(img, 0, 0, targetW, targetH);
        const compressed = canvas.toDataURL('image/jpeg', 0.84);
        const approxBytes = Math.round((compressed.length * 3) / 4);
        const sizeLabel =
          approxBytes < 1024 * 1024
            ? Math.max(1, Math.round(approxBytes / 1024)) + ' KB'
            : (approxBytes / (1024 * 1024)).toFixed(2) + ' MB';

        resolve({ dataUrl: compressed, sizeText: sizeLabel });
      };
      img.src = originalDataUrl;
    };
    reader.readAsDataURL(file);
  });
}

export const FileUploader: React.FC<FileUploaderProps> = ({
  label,
  accept,
  value,
  onChange,
  placeholder,
  type = 'image',
}) => {
  const [dragActive, setDragActive] = useState(false);
  const [fileDetails, setFileDetails] = useState('');
  const [sizeWarning, setSizeWarning] = useState('');
  const [imgError, setImgError] = useState(false);

  const effectivePlaceholder =
    placeholder ||
    (type === 'image'
      ? 'Upload image or paste ImgBB / direct image URL (https://i.ibb.co/...)'
      : type === 'video'
      ? 'Paste Google Drive share link or upload video from gallery...'
      : type === 'audio'
      ? 'Paste Google Drive link or upload audio MP3...'
      : 'Upload document file or paste download link...');

  const browseButtonLabel =
    type === 'video'
      ? 'Upload from Gallery'
      : type === 'image'
      ? 'Upload Image'
      : type === 'audio'
      ? 'Upload Audio'
      : 'Browse File';

  const handleFile = async (file: File) => {
    if (!file) return;
    setImgError(false);

    if (type === 'image') {
      try {
        const { dataUrl, sizeText } = await compressImageFile(file);
        setFileDetails(`${file.name} (${sizeText})`);
        setSizeWarning('');
        onChange(dataUrl, file.name, sizeText);
        return;
      } catch {
        // Fallback to raw FileReader below
      }
    }

    const mbValue = file.size / (1024 * 1024);
    const sizeMB = mbValue.toFixed(2) + ' MB';
    setFileDetails(`${file.name} (${sizeMB})`);

    if (mbValue > 3.5) {
      setSizeWarning(
        `Large file selected (${sizeMB}). On Vercel hosting, files over 3.5 MB may fail to save — ${
          type === 'image'
            ? 'an ImgBB URL link is recommended for large photos.'
            : 'a Google Drive share link is recommended for large media files.'
        }`
      );
    } else {
      setSizeWarning('');
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onChange(reader.result, file.name, sizeMB);
      }
    };
    reader.readAsDataURL(file);
  };

  const resolvedImg = type === 'image' ? resolveImageUrl(value) : '';
  const parsedMedia =
    value && (type === 'audio' || type === 'video')
      ? parseMediaSource(value, type === 'video' ? 'Video Message' : 'Audio Sermon')
      : null;

  return (
    <div className="space-y-1.5 text-xs">
      <div className="flex flex-wrap justify-between items-center gap-2 text-[#6B635B] font-semibold">
        <span>{label}</span>
        {fileDetails && (
          <span className="text-[11px] text-[#A68B67] font-sans tabular-nums">
            {fileDetails}
          </span>
        )}
      </div>

      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragActive(true);
        }}
        onDragLeave={() => setDragActive(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragActive(false);
          if (e.dataTransfer.files?.[0]) handleFile(e.dataTransfer.files[0]);
        }}
        className={`p-2.5 rounded-xl border-2 border-dashed transition-colors bg-white flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 ${
          dragActive
            ? 'border-[#5A5A40] bg-[#F1ECE7]'
            : 'border-[#E6E2DE] hover:border-[#A68B67]'
        }`}
      >
        <label className="min-h-[38px] px-3 py-1.5 rounded-lg bg-[#F1ECE7] hover:bg-[#E6E2DE] text-[#5A5A40] text-xs font-bold cursor-pointer shrink-0 flex items-center justify-center gap-1.5 border border-[#DED4C7] transition-colors">
          <Upload className="w-3.5 h-3.5 text-[#A68B67]" />
          <span>{browseButtonLabel}</span>
          <input
            type="file"
            accept={accept}
            className="hidden"
            onChange={(e) => {
              if (e.target.files?.[0]) handleFile(e.target.files[0]);
            }}
          />
        </label>

        <span className="text-[#8C8279] text-[11px] hidden sm:inline shrink-0">
          {type === 'image'
            ? 'or ImgBB / URL:'
            : type === 'video'
            ? 'or Drive / URL:'
            : 'or URL:'}
        </span>

        <input
          type="text"
          placeholder={effectivePlaceholder}
          value={value || ''}
          onChange={(e) => {
            setImgError(false);
            setSizeWarning('');
            onChange(e.target.value);
          }}
          className="flex-1 w-full min-h-[38px] bg-[#F8F5F2] border border-[#E6E2DE] rounded-lg px-3 py-1.5 text-xs text-[#2D2D2D] focus:outline-none focus:border-[#5A5A40]"
        />
      </div>

      {type === 'image' && (
        <p className="text-[11px] text-[#8C8279]">
          Upload an image directly from your device (auto-optimized) or paste an ImgBB image URL (https://i.ibb.co/...).
        </p>
      )}
      {type === 'video' && (
        <p className="text-[11px] text-[#8C8279]">
          Paste a Google Drive video link or upload directly from your device gallery.
        </p>
      )}

      {sizeWarning && (
        <div className="p-2.5 rounded-lg bg-amber-50 border border-amber-200 text-amber-800 text-[11px] flex items-start gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0 text-amber-600 mt-0.5" />
          <span>{sizeWarning}</span>
        </div>
      )}

      {resolvedImg && type === 'image' && !imgError && (
        <div className="mt-1.5 w-20 h-20 rounded-lg overflow-hidden border border-[#E6E2DE] bg-stone-100 relative">
          <img
            src={resolvedImg}
            alt="Upload preview"
            className="w-full h-full object-cover object-top"
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
          />
          <button
            type="button"
            onClick={() => {
              setSizeWarning('');
              onChange('');
            }}
            aria-label="Remove image"
            className="absolute top-1 right-1 p-0.5 bg-stone-900/80 text-white rounded-full w-5 h-5 flex items-center justify-center hover:bg-stone-900"
          >
            <X className="w-3 h-3" />
          </button>
        </div>
      )}

      {parsedMedia && parsedMedia.isPlayable && (
        <div className="mt-1.5">
          {parsedMedia.embedUrl ? (
            <div className="aspect-video w-full max-w-xs rounded-lg overflow-hidden border border-[#E6E2DE] bg-black">
              <iframe
                src={parsedMedia.embedUrl}
                allow="autoplay; fullscreen"
                allowFullScreen
                className="w-full h-full border-0"
                title="Media preview"
              />
            </div>
          ) : parsedMedia.kind === 'audio' ? (
            <audio controls src={parsedMedia.playableUrl} className="w-full h-8 accent-[#5A5A40]" />
          ) : (
            <video
              controls
              src={parsedMedia.playableUrl}
              className="w-full max-w-xs max-h-36 rounded-lg border border-[#E6E2DE]"
            />
          )}
        </div>
      )}
    </div>
  );
};
