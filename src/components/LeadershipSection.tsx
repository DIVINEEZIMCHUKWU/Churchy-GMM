import React, { useState, useEffect } from 'react';
import { LeaderProfile, Language } from '../types';
import { fullTivTranslations } from '../lib/localize';
import { resolveImageUrl } from '../lib/media';
import { Award, User, ZoomIn, X, ChevronLeft, ChevronRight } from 'lucide-react';

interface LeadershipSectionProps {
  leaders: LeaderProfile[];
  currentLanguage?: Language;
}

export const LeadershipSection: React.FC<LeadershipSectionProps> = ({
  leaders,
  currentLanguage = 'English',
}) => {
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

  const isTiv = currentLanguage === 'Tiv';
  const tv = fullTivTranslations;
  const sortedLeaders = [...leaders].sort((a, b) => a.order - b.order);

  useEffect(() => {
    if (selectedIndex === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectedIndex(null);
      } else if (e.key === 'ArrowLeft' && sortedLeaders.length > 1) {
        setSelectedIndex((prev) =>
          prev === null ? null : (prev - 1 + sortedLeaders.length) % sortedLeaders.length
        );
      } else if (e.key === 'ArrowRight' && sortedLeaders.length > 1) {
        setSelectedIndex((prev) =>
          prev === null ? null : (prev + 1) % sortedLeaders.length
        );
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedIndex, sortedLeaders.length]);

  if (sortedLeaders.length === 0) return null;

  const activeLeader =
    selectedIndex !== null && sortedLeaders[selectedIndex]
      ? sortedLeaders[selectedIndex]
      : null;

  return (
    <section
      id="leadership"
      className="py-14 sm:py-20 bg-[#F8F5F2] text-[#2D2D2D] border-b border-[#E6E2DE] font-sans"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        {/* Header */}
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <h2 className="text-2xl sm:text-4xl lg:text-[42px] font-extrabold text-[#2D2D2D] tracking-tight">
            {isTiv ? tv.leadershipHeading : 'Leadership & Board of Trustees'}
          </h2>
          <p className="text-[#6B635B] text-sm sm:text-base">
            {isTiv
              ? tv.leadershipSub
              : 'Dedicated trustees and stewards guiding GGMI in truth, vision, and integrity.'}
          </p>
        </div>

        {/* Leaders Grid (3-col balanced layout for 6 Trustees) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
          {sortedLeaders.map((leader, idx) => {
            const imgSrc = resolveImageUrl(leader.imageUrl);
            const hasImage = Boolean(imgSrc && !failedImages[leader.id]);

            return (
              <button
                key={leader.id}
                type="button"
                onClick={() => setSelectedIndex(idx)}
                className="text-left bg-white/85 backdrop-blur-md rounded-2xl border border-[#E6E2DE] hover:border-[#A68B67] transition-all overflow-hidden group flex flex-col justify-between shadow-sm hover:shadow-xl h-full cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#A68B67]/50"
              >
                <div className="w-full">
                  <div className="h-64 sm:h-72 overflow-hidden relative bg-[#F1ECE7] flex items-center justify-center">
                    {hasImage ? (
                      <img
                        src={imgSrc}
                        alt={leader.name}
                        onError={() =>
                          setFailedImages((prev) => ({ ...prev, [leader.id]: true }))
                        }
                        className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-300"
                        referrerPolicy="no-referrer"
                      />
                    ) : (
                      <div className="flex flex-col items-center justify-center text-[#8C8279] gap-2">
                        <User className="w-12 h-12 text-[#A68B67]" />
                      </div>
                    )}

                    <div className="absolute inset-0 bg-gradient-to-t from-[#1A1916]/65 via-transparent to-transparent pointer-events-none" />

                    {/* Frosted Glass Role Chip + Full Preview Cue */}
                    <div className="absolute bottom-3 left-3 right-3 flex items-end justify-between gap-2">
                      <span className="px-3 py-1 rounded-xl bg-white/20 backdrop-blur-md border border-white/30 text-white text-[10px] font-bold uppercase tracking-wider shadow-sm truncate">
                        {leader.role}
                      </span>
                      <span className="w-8 h-8 rounded-xl bg-white/20 backdrop-blur-md border border-white/35 text-white flex items-center justify-center opacity-85 group-hover:opacity-100 group-hover:scale-105 transition-all shrink-0 shadow-sm">
                        <ZoomIn className="w-4 h-4" />
                      </span>
                    </div>
                  </div>

                  <div className="p-5 space-y-2">
                    <h3 className="text-base sm:text-lg font-bold text-[#2D2D2D] group-hover:text-[#5A5A40] transition-colors">
                      {leader.name}
                    </h3>
                    {leader.bio && (
                      <p className="text-xs text-[#6B635B] leading-relaxed line-clamp-3">
                        {leader.bio}
                      </p>
                    )}
                  </div>
                </div>

                <div className="w-full px-5 py-3 border-t border-[#E6E2DE]/80 bg-[#F8F5F2]/60 flex items-center justify-between text-[11px]">
                  <span className="font-semibold text-[#5A5A40] inline-flex items-center gap-1.5">
                    <Award className="w-3.5 h-3.5 text-[#A68B67]" />
                    {isTiv ? tv.trusteeBadge : 'GGMI Trustee'}
                  </span>
                  <span className="text-[#8C8279] font-medium group-hover:text-[#A68B67] transition-colors">
                    {isTiv ? 'Nenge Foto' : 'View Photo'}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Full Image Glassmorphism Preview Modal */}
      {activeLeader && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-stone-950/75 backdrop-blur-xl"
          onClick={() => setSelectedIndex(null)}
        >
          <div
            className="relative w-full max-w-3xl rounded-3xl overflow-hidden bg-white/[0.12] backdrop-blur-2xl border border-white/25 shadow-[0_24px_64px_rgba(0,0,0,0.55),inset_0_1px_0_rgba(255,255,255,0.28)] text-white"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Top Glass Header */}
            <div className="flex items-center justify-between gap-3 px-4 sm:px-6 py-3.5 bg-black/25 backdrop-blur-md border-b border-white/15">
              <div className="min-w-0">
                <span className="inline-block px-2.5 py-0.5 rounded-lg bg-[#C8AD86]/25 border border-[#C8AD86]/40 text-[#F5EEE4] text-[10px] font-bold uppercase tracking-wider mb-1">
                  {activeLeader.role}
                </span>
                <h3 className="text-base sm:text-lg font-bold text-white truncate">
                  {activeLeader.name}
                </h3>
              </div>

              <button
                type="button"
                onClick={() => setSelectedIndex(null)}
                aria-label="Close leadership portrait preview"
                className="min-h-[40px] min-w-[40px] rounded-xl bg-white/15 hover:bg-white/25 border border-white/25 text-white flex items-center justify-center transition-colors shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Full Portrait Frame */}
            <div className="relative bg-black/35 flex items-center justify-center min-h-[280px] sm:min-h-[380px] max-h-[65vh] p-2 sm:p-4">
              {activeLeader.imageUrl && !failedImages[activeLeader.id] ? (
                <img
                  src={resolveImageUrl(activeLeader.imageUrl)}
                  alt={activeLeader.name}
                  referrerPolicy="no-referrer"
                  className="max-h-[60vh] w-auto max-w-full rounded-2xl object-contain shadow-2xl border border-white/15"
                />
              ) : (
                <div className="flex flex-col items-center justify-center py-16 text-white/70 gap-2">
                  <User className="w-16 h-16 text-[#C8AD86]" />
                  <span className="text-xs">{activeLeader.name}</span>
                </div>
              )}

              {sortedLeaders.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      setSelectedIndex((prev) =>
                        prev === null
                          ? 0
                          : (prev - 1 + sortedLeaders.length) % sortedLeaders.length
                      )
                    }
                    aria-label="Previous leader"
                    className="absolute left-2 sm:left-4 top-1/2 -translate-y-1/2 min-h-[44px] min-w-[44px] rounded-full bg-white/20 hover:bg-white/35 backdrop-blur-md border border-white/30 text-white flex items-center justify-center transition-all shadow-lg"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setSelectedIndex((prev) =>
                        prev === null ? 0 : (prev + 1) % sortedLeaders.length
                      )
                    }
                    aria-label="Next leader"
                    className="absolute right-2 sm:right-4 top-1/2 -translate-y-1/2 min-h-[44px] min-w-[44px] rounded-full bg-white/20 hover:bg-white/35 backdrop-blur-md border border-white/30 text-white flex items-center justify-center transition-all shadow-lg"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </>
              )}
            </div>

            {/* Bio Footer */}
            {activeLeader.bio && (
              <div className="px-4 sm:px-6 py-4 bg-black/30 backdrop-blur-md border-t border-white/15 text-xs sm:text-sm text-[#F1ECE7] leading-relaxed">
                {activeLeader.bio}
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
};
