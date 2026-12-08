import React, { useState } from 'react';
import { OutreachReport, Language } from '../types';
import { fullTivTranslations } from '../lib/localize';
import {
  Users,
  Stethoscope,
  BookOpen,
  MapPin,
  Calendar,
  Quote,
  Image as ImageIcon,
  CheckCircle2,
} from 'lucide-react';

interface OutreachReportsProps {
  reports: OutreachReport[];
  currentLanguage?: Language;
}

export const OutreachReports: React.FC<OutreachReportsProps> = ({
  reports,
  currentLanguage = 'English',
}) => {
  const [selectedReportId, setSelectedReportId] = useState<string>(reports[0]?.id || '');
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  if (reports.length === 0) return null;

  const isTiv = currentLanguage === 'Tiv';
  const tv = fullTivTranslations;

  const activeReport =
    reports.find((r) => r.id === selectedReportId) || reports[0];

  const totalSouls = reports.reduce((acc, r) => acc + (r.soulsReached || 0), 0);
  const totalConversions = reports.reduce((acc, r) => acc + (r.conversions || 0), 0);
  const totalMedical = reports.reduce((acc, r) => acc + (r.medicalSupportProvided || 0), 0);
  const totalBibles = reports.reduce((acc, r) => acc + (r.biblesDistributed || 0), 0);

  return (
    <section
      id="reports"
      className="py-14 sm:py-20 bg-[#F1ECE7] text-[#2D2D2D] border-b border-[#E6E2DE] font-sans"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto space-y-2.5">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#A68B67]">
            {isTiv ? tv.reportsEyebrow : 'Mission Impact & Field Reports'}
          </p>
          <h2 className="text-2xl sm:text-4xl lg:text-[42px] font-extrabold text-[#2D2D2D] tracking-tight">
            {isTiv ? tv.reportsHeading : 'Field Outreach Impact Statistics'}
          </h2>
          <p className="text-[#6B635B] text-sm sm:text-base">
            {isTiv
              ? tv.reportsSub
              : 'Detailed reports of souls won, medical surgeries executed, Bibles distributed, and rural communities transformed.'}
          </p>
        </div>

        {/* Impact Counter Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
          <div className="bg-white p-4 sm:p-6 rounded-2xl border border-[#E6E2DE] text-center space-y-2 shadow-xs">
            <div className="p-2.5 sm:p-3 rounded-xl bg-[#F1ECE7] text-[#5A5A40] border border-[#DED4C7] w-fit mx-auto">
              <Users className="w-5 h-5 sm:w-6 sm:h-6" />
            </div>
            <div className="text-xl sm:text-3xl font-extrabold text-[#5A5A40] tabular-nums">
              {totalSouls.toLocaleString()}+
            </div>
            <div className="text-[11px] sm:text-xs text-[#6B635B] font-semibold uppercase tracking-wider">
              {isTiv ? tv.statSouls : 'Souls Reached'}
            </div>
          </div>

          <div className="bg-white p-4 sm:p-6 rounded-2xl border border-[#E6E2DE] text-center space-y-2 shadow-xs">
            <div className="p-2.5 sm:p-3 rounded-xl bg-[#F1ECE7] text-[#5A5A40] border border-[#DED4C7] w-fit mx-auto">
              <CheckCircle2 className="w-5 h-5 sm:w-6 sm:h-6" />
            </div>
            <div className="text-xl sm:text-3xl font-extrabold text-[#5A5A40] tabular-nums">
              {totalConversions.toLocaleString()}+
            </div>
            <div className="text-[11px] sm:text-xs text-[#6B635B] font-semibold uppercase tracking-wider">
              {isTiv ? tv.statConversions : 'Conversions'}
            </div>
          </div>

          <div className="bg-white p-4 sm:p-6 rounded-2xl border border-[#E6E2DE] text-center space-y-2 shadow-xs">
            <div className="p-2.5 sm:p-3 rounded-xl bg-[#F1ECE7] text-[#5A5A40] border border-[#DED4C7] w-fit mx-auto">
              <Stethoscope className="w-5 h-5 sm:w-6 sm:h-6" />
            </div>
            <div className="text-xl sm:text-3xl font-extrabold text-[#5A5A40] tabular-nums">
              {totalMedical.toLocaleString()}+
            </div>
            <div className="text-[11px] sm:text-xs text-[#6B635B] font-semibold uppercase tracking-wider">
              {isTiv ? tv.statMedical : 'Medical Care'}
            </div>
          </div>

          <div className="bg-white p-4 sm:p-6 rounded-2xl border border-[#E6E2DE] text-center space-y-2 shadow-xs">
            <div className="p-2.5 sm:p-3 rounded-xl bg-[#F1ECE7] text-[#5A5A40] border border-[#DED4C7] w-fit mx-auto">
              <BookOpen className="w-5 h-5 sm:w-6 sm:h-6" />
            </div>
            <div className="text-xl sm:text-3xl font-extrabold text-[#5A5A40] tabular-nums">
              {totalBibles.toLocaleString()}+
            </div>
            <div className="text-[11px] sm:text-xs text-[#6B635B] font-semibold uppercase tracking-wider">
              {isTiv ? tv.statBibles : 'Bibles & Tracts'}
            </div>
          </div>
        </div>

        {/* Selected Detailed Report */}
        {activeReport && (
          <div className="bg-white rounded-3xl border border-[#E6E2DE] overflow-hidden shadow-xl">
            <div className="bg-[#5A5A40] p-5 sm:p-8 text-white border-b border-[#484833]">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div className="space-y-2 min-w-0">
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#F1ECE7] font-semibold">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-[#C8AD86] shrink-0" /> {activeReport.location}
                    </span>
                    <span className="hidden sm:inline text-white/40">•</span>
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5 text-[#C8AD86] shrink-0" /> {activeReport.period}
                    </span>
                  </div>
                  <h3 className="text-xl sm:text-3xl font-bold text-white leading-snug">
                    {activeReport.title}
                  </h3>
                  <div className="text-xs text-[#DED4C7]">
                    {isTiv ? tv.coverageAreaLabel : 'Coverage Area:'}{' '}
                    <span className="font-semibold text-white">{activeReport.coverageArea}</span>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  {reports.map((rep) => (
                    <button
                      type="button"
                      key={rep.id}
                      onClick={() => setSelectedReportId(rep.id)}
                      className={`min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors ${
                        activeReport.id === rep.id
                          ? 'bg-[#A68B67] text-white'
                          : 'bg-[#484833] text-[#F1ECE7] hover:bg-[#383827]'
                      }`}
                    >
                      {rep.location.split(' ')[0]} {isTiv ? tv.crusadeTabSuffix : 'Crusade'}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="p-5 sm:p-8 space-y-8">
              <div className="space-y-2.5">
                <h4 className="text-base sm:text-lg font-bold text-[#5A5A40]">
                  {isTiv ? tv.outreachSummaryTitle : 'Outreach Summary'}
                </h4>
                <p className="text-[#6B635B] text-xs sm:text-sm leading-relaxed">{activeReport.summary}</p>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 bg-[#F8F5F2] p-4 rounded-2xl border border-[#E6E2DE] text-center text-xs">
                <div>
                  <span className="text-[#8C8279] block">{isTiv ? tv.statSouls : 'Souls Reached'}</span>
                  <span className="text-lg font-bold text-[#2D2D2D] tabular-nums">
                    {activeReport.soulsReached.toLocaleString()}
                  </span>
                </div>
                <div>
                  <span className="text-[#8C8279] block">{isTiv ? tv.statConversions : 'Conversions'}</span>
                  <span className="text-lg font-bold text-[#5A5A40] tabular-nums">
                    {activeReport.conversions.toLocaleString()}
                  </span>
                </div>
                <div>
                  <span className="text-[#8C8279] block">{isTiv ? tv.statMedicalPatients : 'Medical Patients'}</span>
                  <span className="text-lg font-bold text-[#A68B67] tabular-nums">
                    {activeReport.medicalSupportProvided.toLocaleString()}
                  </span>
                </div>
                <div>
                  <span className="text-[#8C8279] block">{isTiv ? tv.statBaptisms : 'Water Baptisms'}</span>
                  <span className="text-lg font-bold text-[#5A5A40] tabular-nums">
                    {activeReport.baptisms.toLocaleString()}
                  </span>
                </div>
              </div>

              {activeReport.fieldTestimonials && activeReport.fieldTestimonials.length > 0 && (
                <div className="space-y-3">
                  <h4 className="text-xs sm:text-sm font-bold text-[#5A5A40] uppercase tracking-wider">
                    {isTiv ? tv.fieldTestimonialsTitle : 'Field Testimonials'}
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {activeReport.fieldTestimonials.map((t, i) => (
                      <div key={i} className="bg-[#F8F5F2] p-5 rounded-2xl border border-[#E6E2DE] space-y-2">
                        <Quote className="w-5 h-5 text-[#A68B67]" />
                        <p className="text-xs text-[#6B635B] italic leading-relaxed">"{t.testimony}"</p>
                        <div className="text-[11px] font-bold text-[#5A5A40] pt-2 border-t border-[#E6E2DE]">
                          — {t.author}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeReport.galleryImages && activeReport.galleryImages.length > 0 && (
                <div className="space-y-3">
                  <h4 className="text-xs sm:text-sm font-bold text-[#5A5A40] uppercase tracking-wider flex items-center gap-2">
                    <ImageIcon className="w-4 h-4 text-[#A68B67]" />{' '}
                    {isTiv ? tv.fieldGalleryTitle : 'Field Photo Gallery'}
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    {activeReport.galleryImages.map((imgUrl, idx) => {
                      const imgKey = `${activeReport.id}-${idx}`;
                      return (
                        <div
                          key={idx}
                          className="rounded-2xl overflow-hidden border border-[#E6E2DE] h-48 bg-[#F8F5F2] group flex items-center justify-center"
                        >
                          {!failedImages[imgKey] ? (
                            <img
                              src={imgUrl}
                              alt={`Field photo ${idx + 1}`}
                              referrerPolicy="no-referrer"
                              onError={() => setFailedImages((prev) => ({ ...prev, [imgKey]: true }))}
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                            />
                          ) : (
                            <div className="text-center p-4 text-xs text-[#8C8279] space-y-1">
                              <ImageIcon className="w-6 h-6 mx-auto text-[#A68B67]" />
                              <span>{isTiv ? tv.fieldHighlightFallback : 'Field Outreach Highlight'}</span>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
