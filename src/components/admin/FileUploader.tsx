import React, { useState } from 'react';
import { Upload, X } from 'lucide-react';

export interface FileUploaderProps {
  label: string;
  accept: string;
  value?: string;
  onChange: (url: string, fileName?: string, fileSize?: string) => void;
  placeholder?: string;
  type?: 'image' | 'audio' | 'video' | 'pdf';
}

export const FileUploader: React.FC<FileUploaderProps> = ({
  label,
  accept,
  value,
  onChange,
  placeholder = 'Upload file or enter URL...',
  type = 'image',
}) => {
  const [dragActive, setDragActive] = useState(false);
  const [fileDetails, setFileDetails] = useState('');
  const [imgError, setImgError] = useState(false);

  const handleFile = (file: File) => {
    if (!file) return;
    const sizeMB = (file.size / (1024 * 1024)).toFixed(2) + ' MB';
    setFileDetails(`${file.name} (${sizeMB})`);
    setImgError(false);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onChange(reader.result, file.name, sizeMB);
      }
    };
    reader.readAsDataURL(file);
  };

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
          <span>Browse File</span>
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
          or URL:
        </span>

        <input
          type="text"
          placeholder={placeholder}
          value={value || ''}
          onChange={(e) => {
            setImgError(false);
            onChange(e.target.value);
          }}
          className="flex-1 w-full min-h-[38px] bg-[#F8F5F2] border border-[#E6E2DE] rounded-lg px-3 py-1.5 text-xs text-[#2D2D2D] focus:outline-none focus:border-[#5A5A40]"
        />
      </div>

      {value && type === 'image' && !imgError && (
        <div className="mt-1.5 w-20 h-20 rounded-lg overflow-hidden border border-[#E6E2DE] bg-stone-100 relative">
          <img
            src={value}
            alt="Upload preview"
            className="w-full h-full object-cover object-top"
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
          />
          <button
            type="button"
            onClick={() => onChange('')}
            aria-label="Remove image"
            className="absolute top-1 right-1 p-0.5 bg-stone-900/80 text-white rounded-full w-5 h-5 flex items-center justify-center hover:bg-stone-900"
          >
            <X className="w-3 h-3" />
          </button>
        </div>
      )}

      {value && type === 'audio' && (
        <div className="mt-1.5">
          <audio controls src={value} className="w-full h-8 accent-[#5A5A40]" />
        </div>
      )}

      {value && type === 'video' && (
        <div className="mt-1.5">
          {value.includes('youtube.com') || value.includes('youtu.be') ? (
            <div className="aspect-video w-full max-w-xs rounded-lg overflow-hidden border border-[#E6E2DE]">
              <iframe
                src={value.replace('watch?v=', 'embed/')}
                className="w-full h-full"
                title="Video preview"
              />
            </div>
          ) : (
            <video
              controls
              src={value}
              className="w-full max-w-xs max-h-36 rounded-lg border border-[#E6E2DE]"
            />
          )}
        </div>
      )}
    </div>
  );
};
