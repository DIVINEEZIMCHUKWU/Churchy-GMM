import React, { useState, useEffect } from 'react';
import { EventItem, Language } from '../types';
import { fullTivTranslations } from '../lib/localize';
import { Video, Clock, ExternalLink, Tv, Users } from 'lucide-react';

interface VirtualEventsSectionProps {
  events: EventItem[];
  zoomLink: string;
  teamsLink: string;
  youtubeLive: string;
  facebookLive: string;
  currentLanguage?: Language;
  onOpenConferenceModal: () => void;
}

export const VirtualEventsSection: React.FC<VirtualEventsSectionProps> = ({
  events,
  zoomLink,
  teamsLink,
  youtubeLive,
  facebookLive,
  currentLanguage = 'English',
  onOpenConferenceModal,
}) => {
  const [activeStreamTab, setActiveStreamTab] = useState<'YouTube' | 'Facebook'>('YouTube');
  const upcomingEvent = events[0];
  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });

  const isTiv = currentLanguage === 'Tiv';
  const tv = fullTivTranslations;

  useEffect(() => {
    if (!upcomingEvent?.date) return;

    const targetDate = new Date(upcomingEvent.date).getTime();

    const interval = setInterval(() => {
      const now = new Date().getTime();
      const difference = targetDate - now;

      if (difference <= 0) {
        clearInterval(interval);
        setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0 });
      } else {
        const days = Math.floor(difference / (1000 * 60 * 60 * 24));
        const hours = Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const minutes = Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((difference % (1000 * 60)) / 1000);
        setTimeLeft({ days, hours, minutes, seconds });
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [upcomingEvent]);

  return (
    <section
      id="events"
      className="py-14 sm:py-20 bg-[#F8F5F2] text-[#2D2D2D] border-b border-[#E6E2DE] font-sans"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto space-y-2.5">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#A68B67]">
            {isTiv ? tv.eventsEyebrow : 'Virtual Events & Live Broadcasts'}
          </p>
          <h2 className="text-2xl sm:text-4xl lg:text-[42px] font-extrabold text-[#2D2D2D] tracking-tight">
            {isTiv ? tv.eventsHeading : 'Connect Live with GGMI'}
          </h2>
          <p className="text-[#6B635B] text-sm sm:text-base">
            {isTiv
              ? tv.eventsSub
              : 'Participate in live streams, virtual prayer vigils, and upcoming global conferences via Zoom, Microsoft Teams, YouTube, and Facebook.'}
          </p>
        </div>

        {/* Live Stream & Meeting Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
          {/* Left 5 Cols */}
          <div className="lg:col-span-5 flex flex-col justify-between gap-6">
            {upcomingEvent && (
              <div className="bg-[#5A5A40] text-white p-5 sm:p-6 rounded-3xl border border-[#484833] shadow-xl space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#484833]">
                  <span className="text-xs font-bold uppercase text-[#F1ECE7] flex items-center gap-1.5">
                    <Clock className="w-4 h-4 text-[#C8AD86]" />{' '}
                    {isTiv ? tv.upcomingEventLabel : 'Upcoming Event'}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-md text-[10px] font-bold bg-[#A68B67] text-white uppercase">
                    {isTiv ? tv.countdownBadge : 'Countdown'}
                  </span>
                </div>

                <div>
                  <h3 className="text-lg sm:text-xl font-bold text-white leading-snug">
                    {upcomingEvent.title}
                  </h3>
                  <p className="text-xs text-[#F1ECE7] mt-1">
                    {isTiv ? tv.themeLabel : 'Theme:'} "{upcomingEvent.theme}"
                  </p>
                </div>

                <div className="grid grid-cols-4 gap-2 text-center py-1">
                  <div className="bg-[#484833] p-2.5 rounded-xl border border-[#383827]">
                    <div className="text-xl sm:text-2xl font-extrabold text-[#C8AD86] tabular-nums">
                      {timeLeft.days}
                    </div>
                    <div className="text-[10px] text-[#DED4C7] font-semibold uppercase">
                      {isTiv ? tv.daysLabel : 'Days'}
                    </div>
                  </div>
                  <div className="bg-[#484833] p-2.5 rounded-xl border border-[#383827]">
                    <div className="text-xl sm:text-2xl font-extrabold text-[#C8AD86] tabular-nums">
                      {timeLeft.hours}
                    </div>
                    <div className="text-[10px] text-[#DED4C7] font-semibold uppercase">
                      {isTiv ? tv.hoursLabel : 'Hours'}
                    </div>
                  </div>
                  <div className="bg-[#484833] p-2.5 rounded-xl border border-[#383827]">
                    <div className="text-xl sm:text-2xl font-extrabold text-[#C8AD86] tabular-nums">
                      {timeLeft.minutes}
                    </div>
                    <div className="text-[10px] text-[#DED4C7] font-semibold uppercase">
                      {isTiv ? tv.minsLabel : 'Mins'}
                    </div>
                  </div>
                  <div className="bg-[#484833] p-2.5 rounded-xl border border-[#383827]">
                    <div className="text-xl sm:text-2xl font-extrabold text-[#C8AD86] tabular-nums">
                      {timeLeft.seconds}
                    </div>
                    <div className="text-[10px] text-[#DED4C7] font-semibold uppercase">
                      {isTiv ? tv.secsLabel : 'Secs'}
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={onOpenConferenceModal}
                  className="w-full min-h-[44px] py-3 rounded-xl bg-[#A68B67] hover:bg-[#8E7657] text-white font-semibold text-xs shadow-md transition-colors"
                >
                  {isTiv ? tv.registerEventBtn : 'Register for This Conference Now'}
                </button>
              </div>
            )}

            <div className="bg-white p-5 sm:p-6 rounded-2xl border border-[#E6E2DE] shadow-xs space-y-4">
              <h4 className="text-sm font-bold text-[#5A5A40] uppercase tracking-wider">
                {isTiv ? tv.virtualLinksTitle : 'Virtual Event Links'}
              </h4>
              <p className="text-xs text-[#6B635B]">
                {isTiv
                  ? tv.virtualLinksSub
                  : 'Join our ongoing virtual prayer vigils and Bible study meetings directly:'}
              </p>

              <div className="space-y-2.5">
                <a
                  href={zoomLink}
                  target="_blank"
                  rel="noreferrer"
                  className="w-full min-h-[44px] p-3.5 rounded-xl bg-[#F8F5F2] hover:bg-[#F1ECE7] text-[#5A5A40] border border-[#E6E2DE] font-semibold text-xs flex items-center justify-between transition-colors"
                >
                  <span className="flex items-center gap-2">
                    <Video className="w-4 h-4 text-[#A68B67]" />{' '}
                    {isTiv ? tv.joinZoomBtn : 'Join Zoom Meeting'}
                  </span>
                  <ExternalLink className="w-4 h-4 text-[#8C8279]" />
                </a>

                <a
                  href={teamsLink}
                  target="_blank"
                  rel="noreferrer"
                  className="w-full min-h-[44px] p-3.5 rounded-xl bg-[#F8F5F2] hover:bg-[#F1ECE7] text-[#5A5A40] border border-[#E6E2DE] font-semibold text-xs flex items-center justify-between transition-colors"
                >
                  <span className="flex items-center gap-2">
                    <Users className="w-4 h-4 text-[#A68B67]" />{' '}
                    {isTiv ? tv.joinTeamsBtn : 'Join Microsoft Teams'}
                  </span>
                  <ExternalLink className="w-4 h-4 text-[#8C8279]" />
                </a>
              </div>
            </div>
          </div>

          {/* Right 7 Cols: Embedded Broadcast Player */}
          <div className="lg:col-span-7 bg-white p-5 sm:p-6 rounded-2xl border border-[#E6E2DE] shadow-xs flex flex-col justify-between space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Tv className="w-5 h-5 text-[#A68B67]" />
                <h4 className="text-base font-bold text-[#2D2D2D]">
                  {isTiv ? tv.livePlayerTitle : 'Live Broadcast Player'}
                </h4>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setActiveStreamTab('YouTube')}
                  className={`min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors ${
                    activeStreamTab === 'YouTube'
                      ? 'bg-[#5A5A40] text-white'
                      : 'bg-[#F1ECE7] text-[#6B635B] hover:text-[#2D2D2D]'
                  }`}
                >
                  {tv.youtubeLiveBtn}
                </button>
                <button
                  type="button"
                  onClick={() => setActiveStreamTab('Facebook')}
                  className={`min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors ${
                    activeStreamTab === 'Facebook'
                      ? 'bg-[#5A5A40] text-white'
                      : 'bg-[#F1ECE7] text-[#6B635B] hover:text-[#2D2D2D]'
                  }`}
                >
                  {tv.facebookLiveBtn}
                </button>
              </div>
            </div>

            <div className="relative w-full aspect-video rounded-2xl overflow-hidden bg-[#2D2D2D] border border-[#E6E2DE] flex items-center justify-center">
              {activeStreamTab === 'YouTube' ? (
                <iframe
                  src={youtubeLive}
                  title="GGMI YouTube Live Stream"
                  className="w-full h-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              ) : (
                <iframe
                  src={facebookLive}
                  title="GGMI Facebook Live Stream"
                  className="w-full h-full"
                  allowFullScreen
                />
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#6B635B] pt-1">
              <span>{isTiv ? tv.officialBroadcastLabel : 'Official GGMI Broadcast Stream'}</span>
              <a
                href={
                  activeStreamTab === 'YouTube'
                    ? 'https://www.youtube.com/@globalgospelmission1'
                    : 'https://facebook.com/GGMI.Missions'
                }
                target="_blank"
                rel="noreferrer"
                className="text-[#5A5A40] font-semibold hover:underline inline-flex items-center gap-1"
              >
                {isTiv ? `${tv.watchOnPrefix} ${activeStreamTab}` : `Watch on ${activeStreamTab}`}{' '}
                <ExternalLink className="w-3 h-3 text-[#A68B67]" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
