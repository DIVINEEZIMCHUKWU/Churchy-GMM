import React from 'react';
import { Language } from '../types';
import { fullTivTranslations } from '../lib/localize';
import {
  Globe2,
  Target,
  BookOpen,
  Stethoscope,
  Flame,
  CheckCircle2,
  Users,
  Film,
  GraduationCap,
  Briefcase,
  Smile,
  Sprout,
  HandHeart,
  Pencil,
} from 'lucide-react';

interface AboutSectionProps {
  currentLanguage?: Language;
}

export const AboutSection: React.FC<AboutSectionProps> = ({
  currentLanguage = 'English',
}) => {
  const isTiv = currentLanguage === 'Tiv';
  const tv = fullTivTranslations;

  const pillars = [
    {
      icon: BookOpen,
      title: isTiv ? tv.pillars[0].title : 'Multimedia Gospel Publishing',
      description: isTiv
        ? tv.pillars[0].description
        : 'Creating, printing, and distributing gospel tracts (including "Msen Sha Ci u Myom" in Tiv), journals, books, articles, audio sermons, and video documentaries across Nigeria and international frontiers.',
    },
    {
      icon: Stethoscope,
      title: isTiv ? tv.pillars[1].title : 'Rural Medical & Compassion Outreach',
      description: isTiv
        ? tv.pillars[1].description
        : 'Combining mobile surgical operations, free consultations, and medical welfare with rural open-air crusades to care for the whole person.',
    },
    {
      icon: Flame,
      title: isTiv ? tv.pillars[2].title : 'Discipleship & Conference Training',
      description: isTiv
        ? tv.pillars[2].description
        : 'Hosting annual global conferences with dual Tiv and English study classes, equipping believers, youth, and ministers for unshakeable kingdom living.',
    },
    {
      icon: Globe2,
      title: isTiv ? tv.pillars[3].title : 'Pioneer World Church Planting',
      description: isTiv
        ? tv.pillars[3].description
        : 'Deploying missionary teams into unreached territories, planting self-sustaining assemblies, and ordaining local field leaders.',
    },
  ];

  const activities = [
    {
      icon: Users,
      title: isTiv ? tv.activities[0].title : 'One-on-One Evangelism',
      description: isTiv
        ? tv.activities[0].description
        : 'Personal soul-winning, house-to-house visitations, and direct gospel witness.',
    },
    {
      icon: Film,
      title: isTiv ? tv.activities[1].title : 'Film Shows at Night',
      description: isTiv
        ? tv.activities[1].description
        : 'Open-air gospel film screenings in rural villages to draw crowds and preach Christ.',
    },
    {
      icon: GraduationCap,
      title: isTiv ? tv.activities[2].title : 'Discipleship & Follow-up Classes',
      description: isTiv
        ? tv.activities[2].description
        : 'Nurturing new converts in foundational Bible study, prayer, and Christian growth.',
    },
    {
      icon: Briefcase,
      title: isTiv ? tv.activities[3].title : 'Entrepreneur & Skill Training',
      description: isTiv
        ? tv.activities[3].description
        : 'Practical vocational empowerment, craft mastery, and financial self-reliance.',
    },
    {
      icon: Smile,
      title: isTiv ? tv.activities[4].title : 'Child Evangelism',
      description: isTiv
        ? tv.activities[4].description
        : 'Dedicated children Bible clubs, vacation Bible schools, and youth outreach.',
    },
    {
      icon: Stethoscope,
      title: isTiv ? tv.activities[5].title : 'Free Medical Services',
      description: isTiv
        ? tv.activities[5].description
        : 'Free consultations, mobile surgeries, diagnostic checks, and essential drugs.',
    },
    {
      icon: Sprout,
      title: isTiv ? tv.activities[6].title : 'Agriculture & Economic Empowerment',
      description: isTiv
        ? tv.activities[6].description
        : 'Sustainable farming support, seeds, modern techniques, and cooperative community growth.',
    },
    {
      icon: Pencil,
      title: isTiv ? tv.activities[7].title : 'Adult Literacy Program',
      description: isTiv
        ? tv.activities[7].description
        : 'Teaching adult converts to read and write in native Tiv and English languages to read Scripture.',
    },
    {
      icon: HandHeart,
      title: isTiv ? tv.activities[8].title : 'Charity & Welfare Works',
      description: isTiv
        ? tv.activities[8].description
        : 'Providing food relief, clothing, school materials, and emergency aid to rural families.',
    },
  ];

  return (
    <section
      id="about"
      className="py-14 sm:py-20 bg-[#F8F5F2] text-[#2D2D2D] border-b border-[#E6E2DE] relative font-sans"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#A68B67]">
            {isTiv ? tv.aboutEyebrow : 'About GGMI'}
          </p>
          <h2 className="text-2xl sm:text-4xl lg:text-[42px] font-extrabold text-[#2D2D2D] tracking-tight leading-tight">
            {isTiv ? tv.aboutHeading : 'Our Mission, Vision, and Identity'}
          </h2>
          <p className="text-[#6B635B] text-sm sm:text-base leading-relaxed">
            {isTiv
              ? tv.aboutSubtitle
              : 'Global Gospel Missions Initiative (GGMI) is a spirit-led, non-profit, interdenominational missionary ministry founded to proclaim the total gospel of Jesus Christ to all nations.'}
          </p>
        </div>

        {/* Mission & Vision Twin Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8 items-stretch">
          <div className="bg-white p-6 sm:p-8 rounded-2xl border border-[#E6E2DE] shadow-xs flex flex-col justify-between">
            <div>
              <div className="p-3 rounded-xl bg-[#5A5A40] text-white w-fit mb-5 shadow-xs">
                <Globe2 className="w-6 h-6" />
              </div>
              <h3 className="text-xl sm:text-2xl font-bold text-[#2D2D2D] mb-3">
                {isTiv ? tv.visionTitle : 'Our Vision'}
              </h3>
              <p className="text-[#6B635B] text-sm sm:text-base leading-relaxed">
                {isTiv
                  ? tv.visionBody
                  : 'To see every unreached community, tribe, and tongue saturated with the saving knowledge of Jesus Christ, established in biblical holiness, and empowered to make disciples until Christ returns.'}
              </p>
            </div>
            <div className="mt-6 pt-5 border-t border-[#E6E2DE] flex items-center gap-2 text-xs font-semibold text-[#5A5A40] uppercase tracking-wider">
              <CheckCircle2 className="w-4 h-4 text-[#A68B67] shrink-0" />
              <span>{isTiv ? tv.visionBadge : 'Uncompromised Gospel Saturation'}</span>
            </div>
          </div>

          <div className="bg-white p-6 sm:p-8 rounded-2xl border border-[#E6E2DE] shadow-xs flex flex-col justify-between">
            <div>
              <div className="p-3 rounded-xl bg-[#A68B67] text-white w-fit mb-5 shadow-xs">
                <Target className="w-6 h-6" />
              </div>
              <h3 className="text-xl sm:text-2xl font-bold text-[#2D2D2D] mb-3">
                {isTiv ? tv.missionTitle : 'Our Mission'}
              </h3>
              <p className="text-[#6B635B] text-sm sm:text-base leading-relaxed">
                {isTiv
                  ? tv.missionBody
                  : 'To aggressively preach the gospel through open-air crusades, publish and distribute free multimedia gospel materials, execute medical-humanitarian outreaches, and train laborers for frontier missions.'}
              </p>
            </div>
            <div className="mt-6 pt-5 border-t border-[#E6E2DE] flex items-center gap-2 text-xs font-semibold text-[#5A5A40] uppercase tracking-wider">
              <CheckCircle2 className="w-4 h-4 text-[#A68B67] shrink-0" />
              <span>{isTiv ? tv.missionBadge : 'Evangelism • Discipleship • Compassion'}</span>
            </div>
          </div>
        </div>

        {/* 4 Core Ministry Pillars */}
        <div className="space-y-6">
          <div className="text-center">
            <h3 className="text-xl sm:text-2xl font-bold text-[#2D2D2D]">
              {isTiv ? tv.pillarsHeading : 'Core Strategic Pillars'}
            </h3>
            <p className="text-[#6B635B] text-xs sm:text-sm mt-1">
              {isTiv ? tv.pillarsSub : 'How GGMI executes the Great Commission day by day'}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 items-stretch">
            {pillars.map((pillar, idx) => {
              const Icon = pillar.icon;
              return (
                <div
                  key={idx}
                  className="bg-white p-5 sm:p-6 rounded-2xl border border-[#E6E2DE] hover:border-[#A68B67] transition-colors space-y-3 shadow-xs h-full"
                >
                  <div className="p-2.5 rounded-xl bg-[#F1ECE7] text-[#5A5A40] border border-[#DED4C7] w-fit">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h4 className="text-base sm:text-lg font-bold text-[#2D2D2D] leading-snug">
                    {pillar.title}
                  </h4>
                  <p className="text-[#6B635B] text-xs leading-relaxed">{pillar.description}</p>
                </div>
              );
            })}
          </div>
        </div>

        {/* 9 Core Outreach Activities */}
        <div className="space-y-6 pt-8 border-t border-[#E6E2DE]">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#A68B67]">
              {isTiv ? tv.activitiesEyebrow : 'Evangelism & Empowerment Operations'}
            </p>
            <h3 className="text-xl sm:text-3xl font-bold text-[#2D2D2D]">
              {isTiv ? tv.activitiesHeading : 'Key Outreach Activities & Services'}
            </h3>
            <p className="text-[#6B635B] text-xs sm:text-sm">
              {isTiv
                ? tv.activitiesSub
                : 'Comprehensive holistic ministry touching souls, minds, health, and livelihoods across rural fields'}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5 items-stretch">
            {activities.map((act, idx) => {
              const Icon = act.icon;
              return (
                <div
                  key={idx}
                  className="bg-white p-5 rounded-2xl border border-[#E6E2DE] hover:border-[#5A5A40] hover:shadow-sm transition-all flex items-start gap-4 group h-full"
                >
                  <div className="p-2.5 rounded-xl bg-[#5A5A40]/10 text-[#5A5A40] group-hover:bg-[#5A5A40] group-hover:text-white transition-colors shrink-0">
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="space-y-1 min-w-0">
                    <h4 className="font-bold text-[#2D2D2D] text-sm group-hover:text-[#5A5A40] transition-colors">
                      {act.title}
                    </h4>
                    <p className="text-[#6B635B] text-xs leading-relaxed">{act.description}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
