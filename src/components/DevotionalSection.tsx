import React, { useState } from 'react';
import { Devotional, Language } from '../types';
import { uiTranslations } from '../lib/localize';
import { BookOpen, Calendar, Copy, Check, Volume2, Quote, ChevronRight } from 'lucide-react';

interface DevotionalSectionProps {
  devotionals: Devotional[];
  currentLanguage: Language;
  onSelectDevotional: (dev: Devotional) => void;
}

export const DevotionalSection: React.FC<DevotionalSectionProps> = ({
  devotionals,
  currentLanguage,
  onSelectDevotional,
}) => {
  const [copiedPrayer, setCopiedPrayer] = useState<string | null>(null);

  if (devotionals.length === 0) return null;

  const t = uiTranslations[currentLanguage];
  const latestDevotional = devotionals[0];

  const handleCopyPrayer = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedPrayer(id);
    setTimeout(() => setCopiedPrayer(null), 2500);
  };

  return (
    <section
      id="devotionals"
      className="py-14 sm:py-20 bg-[#F1ECE7] text-[#2D2D2D] border-b border-[#E6E2DE] font-sans"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto space-y-2.5">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#A68B67]">
            {t.todayDevotionalBadge}
          </p>
          <h2 className="text-2xl sm:text-4xl lg:text-[42px] font-extrabold text-[#2D2D2D] tracking-tight">
            {t.devotionalsHeading}
          </h2>
          <p className="text-[#6B635B] text-sm sm:text-base">{t.devotionalsSubheading}</p>
        </div>

        {/* Featured Today's Devotional */}
        {latestDevotional && (
          <div className="bg-[#5A5A40] text-white p-5 sm:p-8 rounded-3xl border border-[#484833] shadow-xl grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
            <div className="lg:col-span-8 flex flex-col justify-between space-y-5">
              <div className="space-y-4">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="px-3 py-1 rounded-lg bg-[#A68B67] text-white text-xs font-bold uppercase tracking-wide">
                    {t.todayDevotionalBadge}
                  </span>
                  <span className="text-xs text-[#F1ECE7] tabular-nums inline-flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5" /> {latestDevotional.date}
                  </span>
                  <span className="text-xs px-2.5 py-0.5 rounded-lg bg-[#484833] text-[#F5EEE4] border border-[#383827]">
                    {latestDevotional.theme}
                  </span>
                </div>

                <h3 className="text-xl sm:text-3xl font-bold text-white leading-snug">
                  {latestDevotional.title}
                </h3>

                <div className="bg-[#484833] p-4 rounded-2xl border border-[#6E6E52]/60 text-[#F5EEE4] text-xs sm:text-sm space-y-1">
                  <div className="font-bold text-[#C8AD86]">{latestDevotional.scriptureRef}</div>
                  <div className="italic leading-relaxed">"{latestDevotional.scriptureText}"</div>
                </div>

                <p className="text-[#F1ECE7] text-xs sm:text-sm leading-relaxed line-clamp-4">
                  {latestDevotional.bodyText}
                </p>
              </div>

              <div className="pt-2 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => onSelectDevotional(latestDevotional)}
                  className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#A68B67] hover:bg-[#8E7657] text-white text-xs font-semibold shadow-md inline-flex items-center gap-2 transition-colors"
                >
                  {t.readFullDevotional} <ChevronRight className="w-4 h-4" />
                </button>

                {latestDevotional.audioUrl && (
                  <button
                    type="button"
                    onClick={() => onSelectDevotional(latestDevotional)}
                    className="min-h-[44px] px-4 py-2.5 rounded-xl bg-[#484833] hover:bg-[#383827] text-[#F1ECE7] text-xs font-semibold border border-[#A68B67]/30 inline-flex items-center gap-2 transition-colors"
                  >
                    <Volume2 className="w-4 h-4 text-[#C8AD86]" /> {t.audioPlayer}
                  </button>
                )}
              </div>
            </div>

            {/* Author & Prayer Point Side Panel */}
            <div className="lg:col-span-4 bg-[#484833] p-5 sm:p-6 rounded-2xl border border-[#383827] flex flex-col justify-between space-y-4">
              <div className="flex items-center gap-3 pb-3 border-b border-[#5A5A40]">
                <Quote className="w-7 h-7 text-[#C8AD86] shrink-0 opacity-85" />
                <div className="min-w-0">
                  <div className="text-[10px] text-[#C8AD86] font-bold uppercase tracking-wider">
                    {t.authorLabel}
                  </div>
                  <div className="text-xs font-semibold text-white leading-snug">
                    {latestDevotional.author}
                  </div>
                </div>
              </div>

              <div>
                <div className="text-[10px] uppercase font-bold text-[#C8AD86] mb-1">
                  {t.keyTakeawayLabel}
                </div>
                <p className="text-xs text-[#F1ECE7] leading-relaxed italic">
                  "{latestDevotional.keyTakeaway}"
                </p>
              </div>

              <div className="pt-3 border-t border-[#5A5A40]">
                <div className="text-[10px] uppercase font-bold text-[#C8AD86] mb-1.5 flex items-center justify-between gap-2">
                  <span>{t.prayerPointLabel}</span>
                  <button
                    type="button"
                    onClick={() => handleCopyPrayer(latestDevotional.prayerPoint, latestDevotional.id)}
                    className="text-[#F1ECE7] hover:text-white inline-flex items-center gap-1 text-[10px] font-semibold"
                  >
                    {copiedPrayer === latestDevotional.id ? (
                      <Check className="w-3 h-3 text-emerald-300" />
                    ) : (
                      <Copy className="w-3 h-3" />
                    )}
                    {copiedPrayer === latestDevotional.id
                      ? currentLanguage === 'Tiv'
                        ? 'I Copy'
                        : 'Copied'
                      : currentLanguage === 'Tiv'
                      ? 'Copy'
                      : 'Copy'}
                  </button>
                </div>
                <p className="text-xs text-[#F5EEE4] font-medium leading-relaxed bg-[#383827] p-3 rounded-xl border border-[#5A5A40]">
                  {latestDevotional.prayerPoint}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Archive List */}
        {devotionals.length > 1 && (
          <div className="space-y-5 pt-4">
            <h3 className="text-lg sm:text-xl font-bold text-[#2D2D2D]">
              {currentLanguage === 'Tiv' ? 'M-nger u Aond Oron Mbagenev' : 'Devotional Archive'}
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 items-stretch">
              {devotionals.slice(1).map((dev) => (
                <button
                  type="button"
                  key={dev.id}
                  onClick={() => onSelectDevotional(dev)}
                  className="text-left bg-white p-5 sm:p-6 rounded-2xl border border-[#E6E2DE] hover:border-[#A68B67] cursor-pointer transition-colors flex flex-col justify-between space-y-3 group shadow-xs h-full"
                >
                  <div className="space-y-3 w-full">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#6B635B]">
                      <span className="text-[#5A5A40] font-bold tabular-nums">{dev.date}</span>
                      <span className="text-[10px] px-2 py-0.5 rounded-md bg-[#F1ECE7] text-[#5A5A40] font-medium">
                        {dev.theme}
                      </span>
                    </div>

                    <h4 className="text-base font-bold text-[#2D2D2D] group-hover:text-[#A68B67] transition-colors line-clamp-2">
                      {dev.title}
                    </h4>

                    <p className="text-xs text-[#6B635B] line-clamp-3 leading-relaxed">
                      {dev.bodyText}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-[#E6E2DE] flex items-center justify-between gap-2 text-xs font-bold text-[#5A5A40] w-full">
                    <span className="truncate">{dev.scriptureRef}</span>
                    <span className="inline-flex items-center gap-1 group-hover:translate-x-1 transition-transform text-[#A68B67] shrink-0">
                      {t.readMore} <ChevronRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
