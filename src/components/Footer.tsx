import React from 'react';
import { Language } from '../types';
import { fullTivTranslations } from '../lib/localize';
import { GGMILogo } from './GGMILogo';
import { PhoneCall, Mail } from 'lucide-react';

interface FooterProps {
  currentLanguage?: Language;
  onNavigate: (section: string) => void;
  onOpenDonationModal: () => void;
  onOpenMemberModal: () => void;
  onOpenConferenceModal: () => void;
}

export const Footer: React.FC<FooterProps> = ({
  currentLanguage = 'English',
  onNavigate,
  onOpenDonationModal,
  onOpenMemberModal,
  onOpenConferenceModal,
}) => {
  const isTiv = currentLanguage === 'Tiv';
  const tv = fullTivTranslations;

  return (
    <footer className="bg-[#2D2D2D] text-[#F1ECE7] pt-14 pb-8 border-t border-[#484833] font-sans">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-8 lg:gap-10">
          {/* Col 1: Brand & Identity */}
          <div className="lg:col-span-4 space-y-4">
            <GGMILogo size="md" variant="light" currentLanguage={currentLanguage} />
            <p className="text-xs text-[#DED4C7] leading-relaxed">
              {isTiv
                ? tv.footerDescription
                : 'Global Gospel Missions Initiative (GGMI) is an interdenominational missionary ministry dedicated to total world evangelization, publishing gospel literature in Tiv & English, rural medical relief, and training laborers for the end-time harvest.'}
            </p>
            <div className="pt-1 text-xs italic text-[#C8AD86]">
              {isTiv
                ? tv.footerVerse
                : '"Go into all the world and preach the gospel to every creature." — Mark 16:15'}
            </div>
          </div>

          {/* Col 2: Quick Links */}
          <div className="lg:col-span-2 space-y-3 text-xs">
            <h4 className="font-bold text-white text-sm tracking-tight">
              {isTiv ? tv.footerQuickLinks : 'Quick Links'}
            </h4>
            <ul className="space-y-2.5 text-[#DED4C7]">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('hero')}
                  className="hover:text-[#C8AD86] transition-colors text-left"
                >
                  {isTiv ? 'Ya (Home)' : 'Home'}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('about')}
                  className="hover:text-[#C8AD86] transition-colors text-left"
                >
                  {isTiv ? tv.footerAboutLink : 'About GGMI'}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('devotionals')}
                  className="hover:text-[#C8AD86] transition-colors text-left"
                >
                  {isTiv ? tv.footerDevotionalsLink : 'Daily Devotionals'}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('repository')}
                  className="hover:text-[#C8AD86] transition-colors text-left"
                >
                  {isTiv ? tv.footerRepoLink : 'Gospel Repository'}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('gallery')}
                  className="hover:text-[#C8AD86] transition-colors text-left"
                >
                  {isTiv ? tv.galleryHeading : 'Mission Gallery'}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('leadership')}
                  className="hover:text-[#C8AD86] transition-colors text-left"
                >
                  {isTiv ? tv.footerTrusteesLink : 'Board of Trustees'}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('contact')}
                  className="hover:text-[#C8AD86] transition-colors text-left"
                >
                  {isTiv ? tv.contactHeading : 'Contact GGMI'}
                </button>
              </li>
            </ul>
          </div>

          {/* Col 3: Portals & Actions (Public Only) */}
          <div className="lg:col-span-3 space-y-3 text-xs">
            <h4 className="font-bold text-white text-sm tracking-tight">
              {isTiv ? tv.footerPortalsTitle : 'Ministry Portals'}
            </h4>
            <ul className="space-y-2.5">
              <li>
                <button
                  type="button"
                  onClick={onOpenMemberModal}
                  className="text-[#C8AD86] hover:text-white hover:underline font-semibold text-left transition-colors"
                >
                  {isTiv ? tv.footerMemberPortal : 'Membership Registration'}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onOpenConferenceModal}
                  className="text-[#C8AD86] hover:text-white hover:underline font-semibold text-left transition-colors"
                >
                  {isTiv ? tv.footerConferencePortal : 'Annual Conference Registration'}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onOpenDonationModal}
                  className="text-[#C8AD86] hover:text-white hover:underline font-semibold text-left transition-colors"
                >
                  {isTiv ? tv.footerDonatePortal : 'Partner & Donate to GGMI'}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('faq')}
                  className="text-[#DED4C7] hover:text-white hover:underline font-medium inline-block text-left transition-colors"
                >
                  {isTiv ? tv.footerFaqPortal : 'Frequently Asked Questions'}
                </button>
              </li>
            </ul>
          </div>

          {/* Col 4: Contact & Social Media Icons + Labels */}
          <div className="lg:col-span-3 space-y-3.5 text-xs">
            <h4 className="font-bold text-white text-sm tracking-tight">
              {isTiv ? tv.footerConnectTitle : 'Connect & Social Media'}
            </h4>
            <div className="space-y-2 text-[#F1ECE7]">
              <a href="tel:+2348066246499" className="flex items-center gap-2 hover:text-[#C8AD86] tabular-nums">
                <PhoneCall className="w-3.5 h-3.5 text-[#C8AD86] shrink-0" /> +234 806 624 6499
              </a>
              <a href="tel:+2348060899922" className="flex items-center gap-2 hover:text-[#C8AD86] tabular-nums">
                <PhoneCall className="w-3.5 h-3.5 text-[#C8AD86] shrink-0" /> +234 806 089 9922
              </a>
              <a
                href="mailto:globalgospelmissionsinitiative@gmail.com"
                className="flex items-start gap-2 hover:text-[#C8AD86] break-all pt-0.5"
              >
                <Mail className="w-3.5 h-3.5 text-[#C8AD86] shrink-0 mt-0.5" />
                <span>globalgospelmissionsinitiative@gmail.com</span>
              </a>
            </div>

            {/* Social Media SVG Icons + Text */}
            <div className="pt-2 grid grid-cols-2 gap-2">
              <a
                href="https://facebook.com/GGMI.Missions"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 px-3 py-2.5 rounded-xl bg-[#383827] hover:bg-[#1877F2] text-[#F1ECE7] hover:text-white border border-[#484833] transition-colors font-semibold text-xs"
                title="GGMI Facebook Page"
              >
                <svg className="w-4 h-4 fill-current shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                </svg>
                <span className="truncate">Facebook</span>
              </a>

              <a
                href="https://www.youtube.com/@globalgospelmission1"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 px-3 py-2.5 rounded-xl bg-[#383827] hover:bg-[#FF0000] text-[#F1ECE7] hover:text-white border border-[#484833] transition-colors font-semibold text-xs"
                title="GGMI YouTube Channel (@globalgospelmission1)"
              >
                <svg className="w-4 h-4 fill-current shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
                </svg>
                <span className="truncate">YouTube</span>
              </a>

              <a
                href="https://instagram.com/GGMI_Missions"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 px-3 py-2.5 rounded-xl bg-[#383827] hover:bg-[#E1306C] text-[#F1ECE7] hover:text-white border border-[#484833] transition-colors font-semibold text-xs"
                title="GGMI Instagram (@GGMI_Missions)"
              >
                <svg className="w-4 h-4 fill-current shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
                </svg>
                <span className="truncate">Instagram</span>
              </a>

              <a
                href="https://wa.me/2348066246499"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 px-3 py-2.5 rounded-xl bg-[#5A5A40] hover:bg-[#25D366] text-white border border-[#484833] transition-colors font-semibold text-xs"
                title="GGMI WhatsApp Hotline"
              >
                <svg className="w-4 h-4 fill-current shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l.999 1.596-1.036 3.785 3.78-1.014 1.054.671z" />
                </svg>
                <span className="truncate">WhatsApp</span>
              </a>
            </div>
          </div>
        </div>

        {/* Bottom Copyright Bar */}
        <div className="pt-8 border-t border-[#383827] flex flex-col sm:flex-row items-center justify-between text-xs text-[#A39A90] gap-3 text-center sm:text-left">
          <div>
            © {new Date().getFullYear()}{' '}
            {isTiv
              ? tv.footerRights
              : 'Global Gospel Missions Initiative (GGMI). All Rights Reserved.'}
          </div>
          <div>{isTiv ? tv.footerPlace : 'Makurdi, Benue State • Nigeria'}</div>
        </div>
      </div>
    </footer>
  );
};
