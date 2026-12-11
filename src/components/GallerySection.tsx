import React, { useState, useMemo } from 'react';
import { GalleryPhoto, Language } from '../types';
import { fullTivTranslations, getTranslatedCategory } from '../lib/localize';
import { resolveImageUrl } from '../lib/media';
import { Image as ImageIcon, ZoomIn, X, ChevronLeft, ChevronRight, Calendar } from 'lucide-react';

interface GallerySectionProps {
  galleryPhotos: GalleryPhoto[];
  currentLanguage?: Language;
}

const GALLERY_CATEGORIES = [
  'All',
  'Outreach',
  'Conference',
  'Medical Mission',
  'Leadership',
  'Community',
  'General',
];

export const GallerySection: React.FC<GallerySectionProps> = ({
  galleryPhotos,
  currentLanguage = 'English',
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const isTiv = currentLanguage === 'Tiv';
  const tv = fullTivTranslations;

  const filteredPhotos = useMemo(() => {
    if (selectedCategory === 'All') return galleryPhotos;
    return galleryPhotos.filter((p) => p.category === selectedCategory);
  }, [galleryPhotos, selectedCategory]);

  const activePhoto =
    lightboxIndex !== null && filteredPhotos[lightboxIndex]
      ? filteredPhotos[lightboxIndex]
      : null;

  const handlePrev = () => {
    if (lightboxIndex === null || filteredPhotos.length === 0) return;
    setLightboxIndex((lightboxIndex - 1 + filteredPhotos.length) % filteredPhotos.length);
  };

  const handleNext = () => {
    if (lightboxIndex === null || filteredPhotos.length === 0) return;
    setLightboxIndex((lightboxIndex + 1) % filteredPhotos.length);
  };

  return (
    <section
      id="gallery"
      className="py-14 sm:py-20 bg-white text-[#2D2D2D] border-b border-[#E6E2DE] font-sans"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        {/* Header */}
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <h2 className="text-2xl sm:text-4xl lg:text-[42px] font-extrabold text-[#2D2D2D] tracking-tight">
            {isTiv ? tv.galleryHeading : 'GGMI Mission Gallery'}
          </h2>
          <p className="text-[#6B635B] text-sm sm:text-base">
            {isTiv
              ? tv.gallerySub
              : 'Highlights from field crusades, medical missions, and conferences.'}
          </p>
        </div>

        {/* Category Filter Bar */}
        <div className="flex items-center justify-start sm:justify-center gap-2 overflow-x-auto pb-1 text-xs">
          {GALLERY_CATEGORIES.map((cat) => {
            const isActive = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  setSelectedCategory(cat);
                  setLightboxIndex(null);
                }}
                className={`min-h-[38px] px-3.5 py-1.5 rounded-xl font-semibold shrink-0 transition-colors ${
                  isActive
                    ? 'bg-[#5A5A40] text-white shadow-xs'
                    : 'bg-[#F8F5F2] text-[#555555] hover:text-[#2D2D2D] hover:bg-[#EFEAE4] border border-[#E6E2DE]'
                }`}
              >
                {getTranslatedCategory(cat, currentLanguage)}
              </button>
            );
          })}
        </div>

        {/* Photo Grid */}
        {filteredPhotos.length === 0 ? (
          <div className="text-center py-12 px-4 bg-[#F8F5F2] rounded-2xl border border-[#E6E2DE] space-y-2.5">
            <ImageIcon className="w-10 h-10 text-[#A68B67] mx-auto" />
            <h3 className="text-base font-bold text-[#2D2D2D]">
              {isTiv ? tv.galleryEmptyTitle : 'No mission photos uploaded yet'}
            </h3>
            <p className="text-xs text-[#6B635B] max-w-md mx-auto">
              {isTiv
                ? tv.galleryEmptySub
                : 'New photos uploaded from the Admin Dashboard will appear here automatically.'}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5 items-stretch">
            {filteredPhotos.map((photo, index) => {
              const resolvedSrc = resolveImageUrl(photo.imageUrl);
              const isBroken = !resolvedSrc || failedImages[photo.id];
              return (
                <button
                  key={photo.id}
                  type="button"
                  onClick={() => setLightboxIndex(index)}
                  className="bg-[#F8F5F2] rounded-2xl border border-[#E6E2DE] hover:border-[#A68B67] transition-all overflow-hidden text-left flex flex-col justify-between group shadow-xs h-full"
                >
                  <div className="aspect-[4/3] w-full overflow-hidden relative bg-[#EFEAE4]">
                    {!isBroken ? (
                      <img
                        src={resolvedSrc}
                        alt={photo.title}
                        loading="lazy"
                        referrerPolicy="no-referrer"
                        onError={() =>
                          setFailedImages((prev) => ({ ...prev, [photo.id]: true }))
                        }
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center text-[#8C8279] gap-1.5 p-4">
                        <ImageIcon className="w-8 h-8 text-[#A68B67]" />
                        <span className="text-[11px] font-medium text-center line-clamp-1">
                          {photo.title}
                        </span>
                      </div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end justify-end p-3">
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/90 text-[#2D2D2D] text-[11px] font-semibold shadow-sm">
                        <ZoomIn className="w-3.5 h-3.5 text-[#5A5A40]" />
                        <span>{isTiv ? tv.galleryViewBtn : 'View'}</span>
                      </span>
                    </div>
                  </div>

                  <div className="p-4 space-y-1.5 flex-1 flex flex-col justify-between">
                    <div className="space-y-1">
                      <div className="flex items-center justify-between gap-2 text-[11px]">
                        <span className="font-bold uppercase tracking-wider text-[#A68B67] truncate">
                          {getTranslatedCategory(photo.category, currentLanguage)}
                        </span>
                        {photo.date && (
                          <span className="text-[#8C8279] tabular-nums shrink-0">
                            {photo.date}
                          </span>
                        )}
                      </div>
                      <h3 className="text-sm font-bold text-[#2D2D2D] group-hover:text-[#5A5A40] transition-colors line-clamp-2">
                        {photo.title}
                      </h3>
                    </div>
                    {photo.caption && (
                      <p className="text-xs text-[#6B635B] leading-relaxed line-clamp-2 pt-1">
                        {photo.caption}
                      </p>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Lightbox Modal */}
      {activePhoto && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-stone-950/85 backdrop-blur-xs"
          onClick={() => setLightboxIndex(null)}
        >
          <div
            className="bg-white rounded-2xl max-w-4xl w-full overflow-hidden border border-[#E6E2DE] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3 px-4 sm:px-6 py-3.5 border-b border-[#E6E2DE] bg-[#F8F5F2]">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2 text-[11px]">
                  <span className="font-bold uppercase tracking-wider text-[#A68B67]">
                    {getTranslatedCategory(activePhoto.category, currentLanguage)}
                  </span>
                  {activePhoto.date && (
                    <span className="inline-flex items-center gap-1 text-[#6B635B] tabular-nums">
                      <Calendar className="w-3 h-3" />
                      {activePhoto.date}
                    </span>
                  )}
                </div>
                <h3 className="text-sm sm:text-base font-bold text-[#2D2D2D] truncate">
                  {activePhoto.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setLightboxIndex(null)}
                aria-label="Close photo preview"
                className="min-h-[40px] min-w-[40px] rounded-xl bg-white border border-[#E6E2DE] hover:bg-[#EFEAE4] text-[#2D2D2D] flex items-center justify-center shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="relative bg-stone-900 flex items-center justify-center max-h-[68vh] min-h-[260px]">
              <img
                src={resolveImageUrl(activePhoto.imageUrl)}
                alt={activePhoto.title}
                referrerPolicy="no-referrer"
                className="max-h-[68vh] w-auto max-w-full object-contain"
              />

              {filteredPhotos.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={handlePrev}
                    aria-label="Previous photo"
                    className="absolute left-2 sm:left-4 top-1/2 -translate-y-1/2 min-h-[44px] min-w-[44px] rounded-full bg-black/55 hover:bg-black/75 text-white flex items-center justify-center transition-colors"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button
                    type="button"
                    onClick={handleNext}
                    aria-label="Next photo"
                    className="absolute right-2 sm:right-4 top-1/2 -translate-y-1/2 min-h-[44px] min-w-[44px] rounded-full bg-black/55 hover:bg-black/75 text-white flex items-center justify-center transition-colors"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </>
              )}
            </div>

            {activePhoto.caption && (
              <div className="px-4 sm:px-6 py-4 bg-white border-t border-[#E6E2DE] text-xs sm:text-sm text-[#4A4640] leading-relaxed">
                {activePhoto.caption}
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
};
