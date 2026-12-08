import React, { useState } from 'react';
import { GGMILogo } from './GGMILogo';
import { Language } from '../types';
import { uiTranslations } from '../lib/localize';
import {
  UserPlus,
  CalendarCheck,
  HeartHandshake,
  Menu,
  X,
  BookOpen,
  FolderArchive,
  PhoneCall,
  Globe2,
  Video,
  Users,
  Languages,
  FileText,
  HelpCircle,
} from 'lucide-react';

interface NavbarProps {
  activeSection: string;
  setActiveSection: (section: string) => void;
  currentLanguage: Language;
  onLanguageChange: (lang: Language) => void;
  onOpenMemberModal: () => void;
  onOpenConferenceModal: () => void;
  onOpenDonationModal: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeSection,
  setActiveSection,
  currentLanguage,
  onLanguageChange,
  onOpenMemberModal,
  onOpenConferenceModal,
  onOpenDonationModal,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const t = uiTranslations[currentLanguage];

  const navLinks = [
    { id: 'about', label: t.aboutUs, icon: Globe2 },
    { id: 'devotionals', label: t.devotionals, icon: BookOpen },
    { id: 'repository', label: t.gospelRepository, icon: FolderArchive },
    { id: 'reports', label: t.reports, icon: FileText },
    { id: 'leadership', label: t.leadership, icon: Users },
    { id: 'events', label: t.events, icon: Video },
    { id: 'contact', label: t.contactUs, icon: PhoneCall },
  ];

  const mobileAllLinks = [
    ...navLinks.slice(0, 6),
    { id: 'faq', label: t.faq, icon: HelpCircle },
    navLinks[6],
  ];

  const handleNavClick = (id: string) => {
    setActiveSection(id);
    setMobileMenuOpen(false);
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-[#F8F5F2]/95 backdrop-blur-md border-b border-[#E6E2DE] text-[#2D2D2D] shadow-xs font-sans">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 lg:h-[74px] gap-2 sm:gap-4">
          {/* Brand Signature */}
          <button
            type="button"
            onClick={() => handleNavClick('hero')}
            className="text-left cursor-pointer shrink-0 min-w-0 max-w-[65%] sm:max-w-none focus:outline-none"
          >
            <div className="sm:hidden">
              <GGMILogo size="xs" currentLanguage={currentLanguage} />
            </div>
            <div className="hidden sm:block">
              <GGMILogo size="sm" currentLanguage={currentLanguage} />
            </div>
          </button>

          {/* Desktop Navigation Links */}
          <nav className="hidden lg:flex items-center gap-0.5 xl:gap-1" aria-label="Primary navigation">
            {navLinks.map((link) => {
              const isActive = activeSection === link.id;
              return (
                <button
                  key={link.id}
                  type="button"
                  onClick={() => handleNavClick(link.id)}
                  className={`px-2.5 xl:px-3 py-2 rounded-lg text-[13px] font-medium whitespace-nowrap shrink-0 transition-colors ${
                    isActive
                      ? 'bg-[#5A5A40] text-white font-semibold'
                      : 'text-[#4A4640] hover:text-[#2D2D2D] hover:bg-[#EFEAE4]'
                  }`}
                >
                  {link.label}
                </button>
              );
            })}
          </nav>

          {/* Desktop Right Utilities: Language + Actions */}
          <div className="hidden lg:flex items-center gap-2 shrink-0">
            <div className="flex items-center bg-[#EFEAE4] border border-[#DED4C7] rounded-lg p-0.5 text-[11px] font-semibold">
              <button
                type="button"
                onClick={() => onLanguageChange('English')}
                className={`px-2 py-1 rounded-md transition-colors ${
                  currentLanguage === 'English' ? 'bg-[#5A5A40] text-white' : 'text-[#555555] hover:text-[#2D2D2D]'
                }`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => onLanguageChange('Tiv')}
                className={`px-2 py-1 rounded-md transition-colors ${
                  currentLanguage === 'Tiv' ? 'bg-[#5A5A40] text-white' : 'text-[#555555] hover:text-[#2D2D2D]'
                }`}
              >
                TIV
              </button>
            </div>

            <button
              type="button"
              onClick={onOpenMemberModal}
              className="hidden xl:inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold bg-[#EFEAE4] hover:bg-[#E6E2DE] text-[#2D2D2D] border border-[#DED4C7] whitespace-nowrap transition-colors"
            >
              <UserPlus className="w-3.5 h-3.5 text-[#5A5A40]" />
              {t.joinGGMI}
            </button>

            <button
              type="button"
              onClick={onOpenDonationModal}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-[#5A5A40] hover:bg-[#484833] text-white shadow-xs whitespace-nowrap transition-colors"
            >
              <HeartHandshake className="w-3.5 h-3.5" />
              {t.donatePartner}
            </button>
          </div>

          {/* Mobile Right Controls */}
          <div className="lg:hidden flex items-center gap-2 shrink-0">
            <div className="flex items-center bg-[#EFEAE4] rounded-lg p-0.5 text-[11px] font-semibold border border-[#DED4C7]">
              <button
                type="button"
                onClick={() => onLanguageChange('English')}
                className={`px-2 py-1.5 rounded-md transition-colors ${
                  currentLanguage === 'English' ? 'bg-[#5A5A40] text-white' : 'text-[#555555]'
                }`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => onLanguageChange('Tiv')}
                className={`px-2 py-1.5 rounded-md transition-colors ${
                  currentLanguage === 'Tiv' ? 'bg-[#5A5A40] text-white' : 'text-[#555555]'
                }`}
              >
                TIV
              </button>
            </div>

            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="w-11 h-11 inline-flex items-center justify-center rounded-xl text-[#5A5A40] hover:text-[#2D2D2D] hover:bg-[#EFEAE4] border border-transparent hover:border-[#DED4C7] transition-colors"
              aria-label="Toggle navigation menu"
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer Navigation */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-[#F8F5F2] border-t border-[#E6E2DE] px-4 pt-3 pb-6 space-y-4 max-h-[calc(100vh-4rem)] overflow-y-auto shadow-xl">
          {/* Action CTAs */}
          <div className="grid grid-cols-1 xs:grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenMemberModal();
              }}
              className="min-h-[44px] flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-xs font-semibold bg-[#EFEAE4] text-[#2D2D2D] border border-[#DED4C7]"
            >
              <UserPlus className="w-4 h-4 text-[#5A5A40]" /> {t.joinGGMI}
            </button>

            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenConferenceModal();
              }}
              className="min-h-[44px] flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-xs font-semibold bg-[#A68B67] text-white"
            >
              <CalendarCheck className="w-4 h-4" /> {t.conferenceReg}
            </button>

            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenDonationModal();
              }}
              className="xs:col-span-2 min-h-[44px] flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-xs font-semibold bg-[#5A5A40] text-white shadow-sm"
            >
              <HeartHandshake className="w-4 h-4" /> {t.donatePartner}
            </button>
          </div>

          {/* Section Links */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-1 pt-2 border-t border-[#E6E2DE]">
            {mobileAllLinks.map((link) => {
              const Icon = link.icon;
              const isActive = activeSection === link.id;
              return (
                <button
                  key={link.id}
                  type="button"
                  onClick={() => handleNavClick(link.id)}
                  className={`min-h-[44px] w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-left transition-colors ${
                    isActive
                      ? 'bg-[#5A5A40] text-white font-semibold'
                      : 'text-[#2D2D2D] hover:bg-[#EFEAE4] hover:text-[#5A5A40]'
                  }`}
                >
                  <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-white' : 'text-[#A68B67]'}`} />
                  <span className="truncate">{link.label}</span>
                </button>
              );
            })}
          </div>

          {/* Language & Direct Phone */}
          <div className="pt-3 border-t border-[#E6E2DE] flex flex-wrap items-center justify-between gap-3 text-xs text-[#6B635B]">
            <div className="flex items-center gap-2">
              <Languages className="w-4 h-4 text-[#A68B67]" />
              <span className="font-medium text-[#5A5A40]">{t.languageSwitcherLabel}</span>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <a href="tel:+2348066246499" className="inline-flex items-center gap-1.5 text-[#5A5A40] font-semibold">
                <PhoneCall className="w-3.5 h-3.5" /> +234 806 624 6499
              </a>
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
