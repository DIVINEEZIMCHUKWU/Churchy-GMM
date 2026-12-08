import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Devotional, NewsItem, Language } from '../types';
import { fullTivTranslations, getTranslatedCategory } from '../lib/localize';
import {
  BookOpen,
  UserPlus,
  CalendarCheck,
  Download,
  ArrowRight,
  Heart,
  MapPin,
  Play,
  PhoneCall,
  Megaphone,
  Calendar,
  Bell,
  AlertCircle,
  Radio,
  ChevronLeft,
  ChevronRight,
  X,
  MessageSquare,
} from 'lucide-react';

interface HeroSectionProps {
  todayDevotional?: Devotional;
  newsItems?: NewsItem[];
  currentLanguage?: Language;
  onReadDevotional: (dev: Devotional) => void;
  onSelectNews?: (item: NewsItem) => void;
  onOpenMemberModal: () => void;
  onOpenConferenceModal: () => void;
  onOpenRepository: () => void;
  onOpenDonationModal: () => void;
}

const DEFAULT_CONFERENCE_ADVERT_EN: NewsItem = {
  id: 'news-conf-2026',
  title: 'GGMI Conference 2026',
  theme: 'For me to live is Christ',
  eventDate: 'Wed 30th Dec, 2026 – Sun 3rd Jan, 2027',
  venue: "Mont St Gabriel's Secondary School, Makurdi",
  snippet:
    "Theme: For me to live is Christ | Date: Wed 30th Dec, 2026 – Sun 3rd Jan, 2027 | Venue: Mont St Gabriel's Secondary School, Makurdi",
  content:
    "GGMI Conference 2026\n\nTheme: For me to live is Christ\nDate: Wed 30th Dec, 2026 – Sun 3rd Jan, 2027\nVenue: Mont St Gabriel's Secondary School, Makurdi\n\nJoin believers, ministers, and mission partners for five days of intensive Word, prayer, and missions mobilization.",
  date: '2026-12-30',
  isTicker: true,
  category: 'Advert',
};

const DEFAULT_CONFERENCE_ADVERT_TIV: NewsItem = {
  ...DEFAULT_CONFERENCE_ADVERT_EN,
  title: 'M-ziam u GGMI Conference 2026',
  theme: 'Er mo m lu uma ka Kristu',
  snippet:
    "Itinekwagh: Er mo m lu uma ka Kristu | Ayange: Wed 30th Dec, 2026 – Sun 3rd Jan, 2027 | Ijiir: Mont St Gabriel's Secondary School, Makurdi",
  content:
    "M-ziam u GGMI Conference 2026\n\nItinekwagh: Er mo m lu uma ka Kristu\nAyange: Wed 30th Dec, 2026 – Sun 3rd Jan, 2027\nIjiir: Mont St Gabriel's Secondary School, Makurdi\n\nVa kohol a uder mba jighjigh cii sha ci u loho u dedoo, msen, man tom u mission.",
};

export const HeroSection: React.FC<HeroSectionProps> = ({
  todayDevotional,
  newsItems = [],
  currentLanguage = 'English',
  onReadDevotional,
  onSelectNews,
  onOpenMemberModal,
  onOpenConferenceModal,
  onOpenRepository,
  onOpenDonationModal,
}) => {
  const isTiv = currentLanguage === 'Tiv';
  const tv = fullTivTranslations;

  const advertItems = newsItems.filter((item) => item.category === 'Advert');
  const fallbackAdvert = isTiv ? DEFAULT_CONFERENCE_ADVERT_TIV : DEFAULT_CONFERENCE_ADVERT_EN;
  const advertsToDisplay = advertItems.length > 0 ? advertItems : [fallbackAdvert];
  const [activeAdvertIdx, setActiveAdvertIdx] = useState(0);
  const [callDrawerOpen, setCallDrawerOpen] = useState(false);

  const currentAdvert = advertsToDisplay[activeAdvertIdx % advertsToDisplay.length];
  const infoUpdates = newsItems.filter((item) => item.id !== currentAdvert.id).slice(0, 3);

  return (
    <section
      id="hero"
      className="relative bg-[#2A2925] text-[#F8F5F2] overflow-hidden border-b border-[#383827] font-sans"
    >
      {/* Subtle Ambient Background */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-[#5A5A40]/30 via-[#2A2925]/92 to-[#1A1916] pointer-events-none" />
      <div className="absolute -top-24 -left-24 w-80 h-80 bg-[#A68B67]/12 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute top-1/2 -right-24 w-80 h-80 bg-[#5A5A40]/15 rounded-full blur-3xl pointer-events-none" />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 lg:py-16 space-y-10">
        {/* Primary 12-Col Hero Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
          {/* Left 7 Cols */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
            className="lg:col-span-7 flex flex-col justify-between space-y-6 text-left"
          >
            <div className="space-y-5">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#CBB598]">
                {isTiv ? tv.heroEyebrow : 'Global Gospel Missions Initiative'}
              </p>

              <h1 className="text-3xl sm:text-4xl lg:text-[46px] font-extrabold tracking-tight text-white leading-[1.15]">
                {isTiv ? tv.heroTitleStart : 'Preaching Christ,'}{' '}
                <span className="text-[#C8AD86]">
                  {isTiv ? tv.heroTitleHighlight : 'Transforming Lives'}
                </span>
                {isTiv ? ` ${tv.heroTitleEnd}` : ', Reaching Frontier Nations.'}
              </h1>

              <p className="text-[#DED4C7] text-sm sm:text-base lg:text-[17px] leading-relaxed max-w-2xl">
                {isTiv
                  ? tv.heroSubtitle
                  : 'An interdenominational missionary ministry dedicated to world evangelization through rural gospel crusades, free medical relief, Tiv & English literature publishing, and discipleship for the kingdom harvest.'}
              </p>
            </div>

            {/* Key Impact Metrics */}
            <div className="grid grid-cols-3 gap-3 sm:gap-6 py-4 border-y border-[#3D3B35] max-w-xl">
              <div className="min-w-0">
                <div className="text-lg sm:text-2xl font-extrabold text-[#C8AD86] tabular-nums">15,000+</div>
                <div className="text-[11px] sm:text-xs text-[#A39A90] font-medium leading-snug">
                  {isTiv ? tv.metricSoulsLabel : 'Souls Reached'}
                </div>
              </div>
              <div className="border-l border-[#3D3B35] pl-3 sm:pl-5 min-w-0">
                <div className="text-lg sm:text-2xl font-extrabold text-[#C8AD86] tabular-nums">40+</div>
                <div className="text-[11px] sm:text-xs text-[#A39A90] font-medium leading-snug">
                  {isTiv ? tv.metricVillagesLabel : 'Rural Villages'}
                </div>
              </div>
              <div className="border-l border-[#3D3B35] pl-3 sm:pl-5 min-w-0">
                <div className="text-lg sm:text-2xl font-extrabold text-[#C8AD86] tabular-nums">
                  {isTiv ? tv.metricFreeValue : '100% Free'}
                </div>
                <div className="text-[11px] sm:text-xs text-[#A39A90] font-medium leading-snug">
                  {isTiv ? tv.metricFreeLabel : 'Tracts & Medical Aid'}
                </div>
              </div>
            </div>

            {/* Primary CTAs */}
            <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3">
              <button
                type="button"
                onClick={onOpenConferenceModal}
                className="min-h-[46px] inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl font-semibold text-xs sm:text-sm bg-[#A68B67] hover:bg-[#8E7657] text-white shadow-lg transition-all"
              >
                <CalendarCheck className="w-4 h-4 shrink-0" />
                {isTiv ? tv.ctaConference : 'Register for Conference'}
              </button>

              <button
                type="button"
                onClick={onOpenMemberModal}
                className="min-h-[46px] inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl font-semibold text-xs sm:text-sm bg-[#5A5A40] hover:bg-[#484833] text-white border border-[#A68B67]/35 transition-all"
              >
                <UserPlus className="w-4 h-4 text-[#DED4C7] shrink-0" />
                {isTiv ? tv.ctaMember : 'Become a Member'}
              </button>

              <button
                type="button"
                onClick={onOpenDonationModal}
                className="min-h-[46px] inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl font-semibold text-xs sm:text-sm bg-[#34322C] hover:bg-[#3F3C34] text-[#F5EEE4] border border-[#5A5A40] transition-all"
              >
                <Heart className="w-4 h-4 text-[#C8AD86] shrink-0" />
                {isTiv ? tv.ctaDonate : 'Support Missions'}
              </button>
            </div>

            {/* Glassmorphism Direct Call Strip on Homepage */}
            <div className="relative">
              <div className="inline-flex flex-wrap items-center gap-3 p-2.5 sm:p-3 pr-4 rounded-2xl bg-white/[0.08] backdrop-blur-xl border border-white/20 shadow-[0_10px_32px_rgba(0,0,0,0.28),inset_0_1px_0_rgba(255,255,255,0.22)] max-w-full">
                <a
                  href="tel:+2348066246499"
                  aria-label="Call GGMI Secretariat +234 806 624 6499"
                  className="w-11 h-11 rounded-xl bg-gradient-to-br from-[#C8AD86]/80 to-[#5A5A40]/80 backdrop-blur-md border border-white/35 shadow-[inset_0_1px_1px_rgba(255,255,255,0.45)] flex items-center justify-center text-white hover:scale-105 transition-transform shrink-0"
                >
                  <PhoneCall className="w-5 h-5" />
                </a>

                <div className="min-w-0 pr-1">
                  <div className="text-[10px] font-semibold uppercase tracking-wider text-[#CBB598]">
                    {isTiv ? tv.hotlineLabel : '24/7 Prayer & Missions Hotline'}
                  </div>
                  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-xs sm:text-sm font-semibold text-white">
                    <a href="tel:+2348066246499" className="hover:text-[#DED4C7] transition-colors tabular-nums">
                      +234 806 624 6499
                    </a>
                    <span className="text-white/30 hidden xs:inline">/</span>
                    <a href="tel:+2348060899922" className="hover:text-[#DED4C7] transition-colors tabular-nums">
                      +234 806 089 9922
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Right 5 Cols: Devotional + Repository Access */}
          <div className="lg:col-span-5 flex flex-col justify-between gap-5">
            {todayDevotional && (
              <div className="bg-[#34322C] p-5 sm:p-6 rounded-2xl border border-[#5A5A40]/60 hover:border-[#A68B67] shadow-2xl relative overflow-hidden group transition-colors flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#484833] mb-4">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="p-2 rounded-xl bg-[#5A5A40]/60 text-[#C8AD86] border border-[#A68B67]/30 shrink-0">
                        <BookOpen className="w-4 h-4" />
                      </span>
                      <div className="min-w-0">
                        <h3 className="text-xs font-bold uppercase tracking-wider text-[#C8AD86]">
                          {isTiv ? tv.heroDailyDevotional : 'Daily Devotional'}
                        </h3>
                        <p className="text-[11px] text-[#A39A90] tabular-nums">{todayDevotional.date}</p>
                      </div>
                    </div>
                    {todayDevotional.audioUrl && (
                      <span className="px-2.5 py-1 rounded-lg bg-[#A68B67]/20 text-[#F5EEE4] text-[10px] font-semibold flex items-center gap-1 border border-[#A68B67]/30 shrink-0">
                        <Play className="w-3 h-3 fill-current text-[#C8AD86]" /> {tv.audioTag}
                      </span>
                    )}
                  </div>

                  <h4 className="text-base sm:text-lg font-bold text-[#F8F5F2] mb-3 leading-snug line-clamp-2">
                    {todayDevotional.title}
                  </h4>

                  <div className="bg-[#2A2925] p-3.5 rounded-xl border border-[#484833] mb-3 text-xs text-[#F1ECE7] leading-relaxed">
                    <span className="font-semibold text-[#C8AD86] mr-1.5">[{todayDevotional.scriptureRef}]:</span>
                    <span className="italic">"{todayDevotional.scriptureText}"</span>
                  </div>

                  <p className="text-[#DED4C7] text-xs leading-relaxed line-clamp-3 mb-4">
                    {todayDevotional.bodyText}
                  </p>
                </div>

                <div className="flex items-center justify-between gap-3 pt-3 border-t border-[#484833]">
                  <span className="text-[11px] text-[#C8AD86] font-medium truncate">
                    {isTiv ? tv.byAuthorPrefix : 'By:'} {todayDevotional.author}
                  </span>
                  <button
                    type="button"
                    onClick={() => onReadDevotional(todayDevotional)}
                    className="shrink-0 inline-flex items-center gap-1 px-3.5 py-2 rounded-xl bg-[#A68B67] hover:bg-[#8E7657] text-white text-xs font-semibold shadow-xs transition-colors"
                  >
                    {isTiv ? tv.readWordBtn : 'Read Word'} <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )}

            {/* Quick Gospel Repository Card */}
            <div className="bg-[#34322C] p-4 sm:p-5 rounded-2xl border border-[#484833] hover:border-[#A68B67] flex flex-col xs:flex-row items-start xs:items-center justify-between gap-4 shadow-lg transition-colors">
              <div className="flex items-center gap-3 min-w-0">
                <div className="p-2.5 rounded-xl bg-[#5A5A40]/50 text-[#C8AD86] border border-[#A68B67]/30 shrink-0">
                  <Download className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <h4 className="text-sm font-bold text-white">
                    {isTiv ? tv.quickRepoTitle : 'Gospel Literature & Media'}
                  </h4>
                  <p className="text-xs text-[#A39A90]">
                    {isTiv ? tv.quickRepoSub : 'Free Tiv & English Tracts, Books, Sermons'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onOpenRepository}
                className="w-full xs:w-auto shrink-0 min-h-[40px] px-4 py-2 rounded-xl bg-[#5A5A40] hover:bg-[#484833] text-[#F5EEE4] text-xs font-semibold border border-[#A68B67]/30 transition-colors"
              >
                {isTiv ? tv.browseHubBtn : 'Browse Hub'}
              </button>
            </div>
          </div>
        </div>

        {/* Balanced Conference Spotlight + Information Feed Row */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Featured Advert Spotlight (7 Cols) */}
          <div className="lg:col-span-7 bg-gradient-to-br from-[#34322C] via-[#2F2D27] to-[#24221D] rounded-2xl border border-[#A68B67]/50 shadow-2xl p-5 sm:p-6 relative overflow-hidden flex flex-col justify-between">
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#484833]">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-[#A68B67] text-white text-[11px] font-bold uppercase tracking-wider">
                  <Megaphone className="w-3.5 h-3.5" />
                  {isTiv ? tv.featuredNoticeBadge : 'Featured Notice'}
                </span>

                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-medium text-[#DED4C7]">
                    {isTiv ? tv.officialInvitation : 'Official Invitation'}
                  </span>
                  {advertsToDisplay.length > 1 && (
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() =>
                          setActiveAdvertIdx((prev) => (prev - 1 + advertsToDisplay.length) % advertsToDisplay.length)
                        }
                        className="p-1.5 rounded-lg bg-[#2A2925] hover:bg-[#5A5A40] border border-[#484833] text-[#F8F5F2] transition-colors"
                        aria-label="Previous advert"
                      >
                        <ChevronLeft className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setActiveAdvertIdx((prev) => (prev + 1) % advertsToDisplay.length)}
                        className="p-1.5 rounded-lg bg-[#2A2925] hover:bg-[#5A5A40] border border-[#484833] text-[#F8F5F2] transition-colors"
                        aria-label="Next advert"
                      >
                        <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                </div>
              </div>

              <div className="space-y-2.5">
                <h2 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight">
                  {currentAdvert.title}
                </h2>

                {currentAdvert.theme ? (
                  <div className="inline-flex flex-wrap items-center gap-2 px-3.5 py-2 rounded-xl bg-[#2A2925]/90 border border-[#A68B67]/35 text-xs sm:text-sm">
                    <span className="font-bold text-[#C8AD86] uppercase text-[11px] tracking-wider">
                      {isTiv ? tv.themeLabel : 'Theme:'}
                    </span>
                    <span className="italic font-semibold text-[#F8F5F2]">"{currentAdvert.theme}"</span>
                  </div>
                ) : (
                  <p className="text-sm text-[#DED4C7] leading-relaxed">{currentAdvert.snippet}</p>
                )}
              </div>

              {(currentAdvert.eventDate || currentAdvert.venue) && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {currentAdvert.eventDate && (
                    <div className="flex items-start gap-2.5 p-3 rounded-xl bg-[#2A2925]/80 border border-[#484833]">
                      <Calendar className="w-4 h-4 text-[#C8AD86] shrink-0 mt-0.5" />
                      <div className="min-w-0">
                        <div className="text-[10px] font-bold uppercase tracking-wider text-[#C8AD86]">
                          {isTiv ? tv.dateLabel : 'Date'}
                        </div>
                        <div className="text-xs sm:text-sm font-medium text-[#F8F5F2] mt-0.5">
                          {currentAdvert.eventDate}
                        </div>
                      </div>
                    </div>
                  )}

                  {currentAdvert.venue && (
                    <div className="flex items-start gap-2.5 p-3 rounded-xl bg-[#2A2925]/80 border border-[#484833]">
                      <MapPin className="w-4 h-4 text-[#C8AD86] shrink-0 mt-0.5" />
                      <div className="min-w-0">
                        <div className="text-[10px] font-bold uppercase tracking-wider text-[#C8AD86]">
                          {isTiv ? tv.venueLabel : 'Venue'}
                        </div>
                        <div className="text-xs sm:text-sm font-medium text-[#F8F5F2] mt-0.5">
                          {currentAdvert.venue}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2.5 pt-4 mt-5 border-t border-[#484833]/80">
              <button
                type="button"
                onClick={onOpenConferenceModal}
                className="min-h-[42px] inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#A68B67] hover:bg-[#8E7657] text-white text-xs font-semibold shadow-md transition-colors"
              >
                <CalendarCheck className="w-3.5 h-3.5" />
                {isTiv ? tv.ctaConference : 'Register for Conference'}
              </button>
              {onSelectNews && (
                <button
                  type="button"
                  onClick={() => onSelectNews(currentAdvert)}
                  className="min-h-[42px] inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#383827] hover:bg-[#5A5A40] text-[#F5EEE4] text-xs font-semibold border border-[#5A5A40] transition-colors"
                >
                  {isTiv ? tv.readFullNoticeBtn : 'Read Full Notice'} <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Information & Updates Feed (5 Cols) */}
          <div className="lg:col-span-5 bg-[#34322C] rounded-2xl border border-[#5A5A40]/50 shadow-xl p-5 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-2 pb-3 mb-3 border-b border-[#484833]">
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="p-1.5 rounded-lg bg-[#5A5A40]/60 text-[#C8AD86] border border-[#A68B67]/30 shrink-0">
                    <Bell className="w-4 h-4" />
                  </span>
                  <div className="min-w-0">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-[#C8AD86]">
                      {isTiv ? tv.infoUpdatesTitle : 'Information & Updates'}
                    </h3>
                    <p className="text-[11px] text-[#A39A90] truncate">
                      {isTiv ? tv.infoUpdatesSub : 'Latest announcements & field alerts'}
                    </p>
                  </div>
                </div>
                <span className="px-2 py-0.5 rounded-md bg-[#2A2925] border border-[#484833] text-[10px] font-semibold text-[#DED4C7] tabular-nums shrink-0">
                  {infoUpdates.length} {isTiv ? tv.updatesCountSuffix : 'Updates'}
                </span>
              </div>

              <div className="space-y-2.5">
                {infoUpdates.length > 0 ? (
                  infoUpdates.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => onSelectNews && onSelectNews(item)}
                      className="w-full text-left p-3 rounded-xl bg-[#2A2925]/85 hover:bg-[#2A2925] border border-[#484833] hover:border-[#A68B67] transition-colors group"
                    >
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-[#C8AD86]">
                          {item.category === 'Urgent Prayer' ? (
                            <AlertCircle className="w-3 h-3 text-amber-300" />
                          ) : (
                            <Radio className="w-3 h-3 text-[#C8AD86]" />
                          )}
                          {getTranslatedCategory(item.category, currentLanguage)}
                        </span>
                        <span className="text-[10px] text-[#A39A90] tabular-nums">{item.date}</span>
                      </div>
                      <div className="text-xs font-semibold text-[#F8F5F2] group-hover:text-white line-clamp-1">
                        {item.title}
                      </div>
                      <p className="text-[11px] text-[#DED4C7]/85 line-clamp-2 mt-0.5 leading-snug">
                        {item.snippet}
                      </p>
                    </button>
                  ))
                ) : (
                  <div className="p-4 rounded-xl bg-[#2A2925]/70 border border-[#484833] text-xs text-[#DED4C7]">
                    {isTiv
                      ? tv.noUpdatesFallback
                      : 'Stay tuned for upcoming GGMI announcements, prayer alerts, and mission field updates.'}
                  </div>
                )}
              </div>
            </div>

            <div className="pt-3 mt-3 border-t border-[#484833]/80 flex items-center justify-between text-[11px] text-[#A39A90]">
              <span>{isTiv ? tv.secretariatUpdates : 'GGMI Secretariat Updates'}</span>
              <button
                type="button"
                onClick={() => {
                  const el = document.getElementById('events');
                  if (el) el.scrollIntoView({ behavior: 'smooth' });
                }}
                className="font-semibold text-[#C8AD86] hover:underline inline-flex items-center gap-1"
              >
                {isTiv ? tv.allEventsBtn : 'All Events'} <ArrowRight className="w-3 h-3" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Floating Glassmorphism Call Action Orb on Homepage */}
      <div className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-30 flex flex-col items-end gap-2.5">
        {callDrawerOpen && (
          <div className="w-72 rounded-2xl bg-[#2A2925]/85 backdrop-blur-2xl border border-white/20 shadow-[0_20px_50px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(255,255,255,0.22)] p-4 text-white space-y-3">
            <div className="flex items-center justify-between border-b border-white/15 pb-2.5">
              <div className="flex items-center gap-2">
                <span className="w-7 h-7 rounded-lg bg-white/15 border border-white/25 flex items-center justify-center">
                  <PhoneCall className="w-3.5 h-3.5 text-[#C8AD86]" />
                </span>
                <span className="text-xs font-bold tracking-wide">
                  {isTiv ? tv.callDeskTitle : 'Call GGMI Desk'}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setCallDrawerOpen(false)}
                className="p-1 rounded-lg hover:bg-white/10 text-white/75 hover:text-white"
                aria-label="Close call menu"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2 text-xs">
              <a
                href="tel:+2348066246499"
                className="flex items-center justify-between p-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 transition-colors"
              >
                <div>
                  <div className="text-[10px] text-[#DED4C7]">
                    {isTiv ? tv.primaryMissionsLine : 'Primary Missions Line'}
                  </div>
                  <div className="font-semibold tabular-nums">+234 806 624 6499</div>
                </div>
                <PhoneCall className="w-4 h-4 text-[#C8AD86]" />
              </a>

              <a
                href="tel:+2348060899922"
                className="flex items-center justify-between p-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 transition-colors"
              >
                <div>
                  <div className="text-[10px] text-[#DED4C7]">
                    {isTiv ? tv.prayerCounselingLine : 'Prayer & Counseling Line'}
                  </div>
                  <div className="font-semibold tabular-nums">+234 806 089 9922</div>
                </div>
                <PhoneCall className="w-4 h-4 text-[#C8AD86]" />
              </a>

              <a
                href="https://wa.me/2348066246499"
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-between p-2.5 rounded-xl bg-[#5A5A40]/80 hover:bg-[#5A5A40] border border-white/20 transition-colors"
              >
                <span className="font-semibold">
                  {isTiv ? tv.chatWhatsapp : 'Chat on WhatsApp'}
                </span>
                <MessageSquare className="w-4 h-4 text-[#DED4C7]" />
              </a>
            </div>
          </div>
        )}

        <button
          type="button"
          onClick={() => setCallDrawerOpen((prev) => !prev)}
          aria-label={isTiv ? tv.callDeskTitle : 'Call GGMI Missions Hotline'}
          className="group h-13 w-13 sm:h-14 sm:w-14 rounded-2xl bg-[#2A2925]/70 hover:bg-[#5A5A40]/85 backdrop-blur-xl border border-white/30 shadow-[0_12px_32px_rgba(0,0,0,0.35),inset_0_1px_1px_rgba(255,255,255,0.35)] flex items-center justify-center text-white transition-all hover:scale-105 active:scale-95"
        >
          {callDrawerOpen ? (
            <X className="w-5 h-5 text-white" />
          ) : (
            <PhoneCall className="w-5 h-5 sm:w-6 sm:h-6 text-[#F5EEE4] group-hover:text-white transition-colors" />
          )}
        </button>
      </div>
    </section>
  );
};
