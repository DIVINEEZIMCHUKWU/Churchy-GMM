import React, { useState } from 'react';
import { LeaderProfile, Language } from '../types';
import { fullTivTranslations } from '../lib/localize';
import { Award, User } from 'lucide-react';

interface LeadershipSectionProps {
  leaders: LeaderProfile[];
  currentLanguage?: Language;
}

export const LeadershipSection: React.FC<LeadershipSectionProps> = ({
  leaders,
  currentLanguage = 'English',
}) => {
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  if (leaders.length === 0) return null;

  const isTiv = currentLanguage === 'Tiv';
  const tv = fullTivTranslations;
  const sortedLeaders = [...leaders].sort((a, b) => a.order - b.order);

  return (
    <section
      id="leadership"
      className="py-14 sm:py-20 bg-[#F8F5F2] text-[#2D2D2D] border-b border-[#E6E2DE] font-sans"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto space-y-2.5">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#A68B67]">
            {isTiv ? tv.leadershipEyebrow : 'GGMI Executive Board & Trustees'}
          </p>
          <h2 className="text-2xl sm:text-4xl lg:text-[42px] font-extrabold text-[#2D2D2D] tracking-tight">
            {isTiv ? tv.leadershipHeading : 'Leadership & Board of Trustees'}
          </h2>
          <p className="text-[#6B635B] text-sm sm:text-base">
            {isTiv
              ? tv.leadershipSub
              : 'God-fearing ministers, apostolic leaders, and trustees guiding Global Gospel Missions Initiative in truth, vision, and integrity.'}
          </p>
        </div>

        {/* Leaders Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 items-stretch">
          {sortedLeaders.map((leader) => (
            <div
              key={leader.id}
              className="bg-white rounded-2xl border border-[#E6E2DE] hover:border-[#A68B67] transition-colors overflow-hidden group flex flex-col justify-between shadow-xs h-full"
            >
              <div>
                <div className="h-60 sm:h-64 overflow-hidden relative bg-[#F1ECE7] flex items-center justify-center">
                  {leader.imageUrl && !failedImages[leader.id] ? (
                    <img
                      src={leader.imageUrl}
                      alt={leader.name}
                      onError={() => setFailedImages((prev) => ({ ...prev, [leader.id]: true }))}
                      className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-300"
                      referrerPolicy="no-referrer"
                    />
                  ) : (
                    <div className="flex flex-col items-center justify-center text-[#8C8279] gap-2">
                      <User className="w-12 h-12 text-[#A68B67]" />
                    </div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#2D2D2D]/35 via-transparent to-transparent opacity-60 pointer-events-none" />
                </div>

                <div className="p-5 space-y-2">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#A68B67] leading-snug">
                    {leader.role}
                  </p>
                  <h3 className="text-base sm:text-lg font-bold text-[#2D2D2D] group-hover:text-[#5A5A40] transition-colors">
                    {leader.name}
                  </h3>
                  <p className="text-xs text-[#6B635B] leading-relaxed line-clamp-4 pt-0.5">
                    {leader.bio}
                  </p>
                </div>
              </div>

              <div className="px-5 py-3.5 border-t border-[#E6E2DE] mt-auto">
                <span className="text-[11px] font-semibold text-[#5A5A40] inline-flex items-center gap-1.5">
                  <Award className="w-3.5 h-3.5 text-[#A68B67]" />{' '}
                  {isTiv ? tv.trusteeBadge : 'GGMI Trustee'}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
