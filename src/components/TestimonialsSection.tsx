import React, { useState } from 'react';
import { Testimonial, Language } from '../types';
import { fullTivTranslations } from '../lib/localize';
import { Quote, Play, X, User } from 'lucide-react';

interface TestimonialsSectionProps {
  testimonials: Testimonial[];
  currentLanguage?: Language;
}

export const TestimonialsSection: React.FC<TestimonialsSectionProps> = ({
  testimonials,
  currentLanguage = 'English',
}) => {
  const [filterType, setFilterType] = useState<'all' | 'text' | 'photo' | 'video'>('all');
  const [activeVideoModal, setActiveVideoModal] = useState<Testimonial | null>(null);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const isTiv = currentLanguage === 'Tiv';
  const tv = fullTivTranslations;

  const filtered =
    filterType === 'all' ? testimonials : testimonials.filter((t) => t.type === filterType);

  return (
    <section
      id="testimonials"
      className="py-14 sm:py-20 bg-[#F1ECE7] text-[#2D2D2D] border-b border-[#E6E2DE] font-sans"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto space-y-2.5">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#A68B67]">
            {isTiv ? tv.testimonialsEyebrow : 'Testimonies of Transformation'}
          </p>
          <h2 className="text-2xl sm:text-4xl lg:text-[42px] font-extrabold text-[#2D2D2D] tracking-tight">
            {isTiv ? tv.testimonialsHeading : 'Lives Transformed by the Gospel'}
          </h2>
          <p className="text-[#6B635B] text-sm sm:text-base">
            {isTiv
              ? tv.testimonialsSub
              : 'Read and watch real stories of salvation, divine healing during medical outreach, and spiritual growth from GGMI mission fields.'}
          </p>
        </div>

        {/* Filter Controls */}
        <div className="flex flex-wrap items-center justify-center gap-2 text-xs font-semibold">
          {(
            [
              { id: 'all', label: isTiv ? tv.filterAllTestimonies : 'All Testimonies' },
              { id: 'text', label: isTiv ? tv.filterTextTestimonies : 'Text Testimonies' },
              { id: 'photo', label: isTiv ? tv.filterPhotoStories : 'Photo Stories' },
              { id: 'video', label: isTiv ? tv.filterVideoTestimonies : 'Video Testimonials' },
            ] as const
          ).map((btn) => (
            <button
              type="button"
              key={btn.id}
              onClick={() => setFilterType(btn.id)}
              className={`min-h-[40px] px-4 py-2 rounded-xl transition-colors ${
                filterType === btn.id
                  ? 'bg-[#5A5A40] text-white shadow-xs'
                  : 'bg-white text-[#6B635B] border border-[#E6E2DE] hover:text-[#2D2D2D]'
              }`}
            >
              {btn.label}
            </button>
          ))}
        </div>

        {/* Testimonials Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
          {filtered.map((t) => (
            <div
              key={t.id}
              className="bg-white p-5 sm:p-6 rounded-2xl border border-[#E6E2DE] hover:border-[#A68B67] transition-colors flex flex-col justify-between space-y-4 group shadow-xs h-full"
            >
              <div className="space-y-3">
                {t.imageUrl && !failedImages[t.id] ? (
                  <div className="h-44 rounded-xl overflow-hidden relative mb-2 border border-[#E6E2DE] bg-[#F8F5F2]">
                    <img
                      src={t.imageUrl}
                      alt={t.name}
                      referrerPolicy="no-referrer"
                      onError={() => setFailedImages((prev) => ({ ...prev, [t.id]: true }))}
                      className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-300"
                    />
                  </div>
                ) : t.imageUrl ? (
                  <div className="h-28 rounded-xl bg-[#F8F5F2] border border-[#E6E2DE] flex items-center justify-center text-[#A68B67]">
                    <User className="w-8 h-8" />
                  </div>
                ) : null}

                {t.type === 'video' && (
                  <button
                    type="button"
                    onClick={() => setActiveVideoModal(t)}
                    className="w-full bg-[#F8F5F2] p-4 rounded-xl border border-[#E6E2DE] text-center space-y-2 cursor-pointer hover:border-[#A68B67] transition-colors"
                  >
                    <div className="w-10 h-10 rounded-full bg-[#A68B67] text-white flex items-center justify-center mx-auto shadow-xs">
                      <Play className="w-5 h-5 fill-current ml-0.5" />
                    </div>
                    <span className="text-xs font-semibold text-[#5A5A40] block">
                      {isTiv ? tv.watchVideoTestimony : 'Watch Video Testimony'}
                    </span>
                  </button>
                )}

                <Quote className="w-6 h-6 text-[#A68B67]" />
                <p className="text-xs text-[#6B635B] leading-relaxed italic">"{t.content}"</p>
              </div>

              <div className="pt-4 border-t border-[#E6E2DE] space-y-0.5">
                <h4 className="text-sm font-bold text-[#2D2D2D]">{t.name}</h4>
                <span className="text-[11px] text-[#A68B67] font-medium block">{t.roleLocation}</span>
              </div>
            </div>
          ))}
        </div>

        {/* Video Player Modal */}
        {activeVideoModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#2D2D2D]/80 backdrop-blur-xs">
            <div className="bg-white border border-[#E6E2DE] rounded-2xl max-w-2xl w-full p-5 space-y-4 shadow-2xl">
              <div className="flex justify-between items-center pb-3 border-b border-[#E6E2DE]">
                <h4 className="text-base font-bold text-[#2D2D2D]">
                  {activeVideoModal.name} —{' '}
                  {isTiv ? tv.videoTestimonySuffix : 'Video Testimony'}
                </h4>
                <button
                  type="button"
                  onClick={() => setActiveVideoModal(null)}
                  className="p-1.5 rounded-lg text-[#8C8279] hover:text-[#2D2D2D] hover:bg-[#F1ECE7]"
                  aria-label="Close video modal"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="aspect-video w-full rounded-xl overflow-hidden bg-[#2D2D2D]">
                <iframe
                  src={activeVideoModal.videoUrl}
                  title="Video Testimony"
                  className="w-full h-full"
                  allowFullScreen
                />
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
