import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  AppStateData,
  Devotional,
  NewsItem,
  Member,
  ConferenceRegistration,
  DonationRecord,
  ContactMessage,
  Language,
} from './types';
import { initialAppData } from './data/initialData';
import { fetchAppState } from './lib/api';
import {
  getLocalizedDevotional,
  getLocalizedDevotionalList,
  getLocalizedNews,
  getLocalizedNewsList,
  getLocalizedMaterialList,
  getLocalizedLeaderList,
  getLocalizedTestimonialList,
  getLocalizedFAQList,
  uiTranslations,
  fullTivTranslations,
} from './lib/localize';
import {
  ArrowLeft,
  ArrowRight,
  FolderArchive,
  Image as ImageIcon,
  HelpCircle,
} from 'lucide-react';

// Components
import { Navbar } from './components/Navbar';
import { NewsTicker } from './components/NewsTicker';
import { HeroSection } from './components/HeroSection';
import { AboutSection } from './components/AboutSection';
import { DevotionalSection } from './components/DevotionalSection';
import { DevotionalModal } from './components/DevotionalModal';
import { NewsModal } from './components/NewsModal';
import { RepositorySection } from './components/RepositorySection';
import { GallerySection } from './components/GallerySection';
import { LeadershipSection } from './components/LeadershipSection';
import { TestimonialsSection } from './components/TestimonialsSection';
import { FAQSection } from './components/FAQSection';
import { ContactSection } from './components/ContactSection';
import { Footer } from './components/Footer';

// Modals & Admin Route
import { MembershipModal } from './components/MembershipModal';
import { ConferenceModal } from './components/ConferenceModal';
import { DonationModal } from './components/DonationModal';
import { AdminPortal } from './components/admin/AdminPortal';

const PAGE_PATHS: Record<string, string> = {
  hero: '/',
  about: '/about',
  devotionals: '/devotionals',
  repository: '/repository',
  gallery: '/gallery',
  leadership: '/leadership',
  faq: '/faq',
  contact: '/contact',
};

function checkIsAdminPath(): boolean {
  if (typeof window === 'undefined') return false;
  const pathname = window.location.pathname.replace(/\/+$/, '').toLowerCase();
  const hash = window.location.hash.toLowerCase();
  return pathname === '/admin' || pathname.endsWith('/admin') || hash === '#admin';
}

function getPageFromLocation(): string {
  if (typeof window === 'undefined') return 'hero';
  const pathname = window.location.pathname.replace(/\/+$/, '').toLowerCase() || '/';
  const matched = Object.entries(PAGE_PATHS).find(([, route]) => route === pathname);
  if (matched) return matched[0];
  const hashPage = window.location.hash.replace(/^#/, '').toLowerCase();
  return hashPage && PAGE_PATHS[hashPage] ? hashPage : 'hero';
}

export default function App() {
  const [appState, setAppState] = useState<AppStateData>(initialAppData);
  const [activeSection, setActiveSection] = useState<string>(() => getPageFromLocation());
  const [isAdminRoute, setIsAdminRoute] = useState<boolean>(() => checkIsAdminPath());
  const [currentLanguage, setCurrentLanguage] = useState<Language>(() => {
    const saved = localStorage.getItem('ggmi_language');
    return saved === 'Tiv' || saved === 'English' ? saved : 'English';
  });

  useEffect(() => {
    const syncRoute = () => {
      setIsAdminRoute(checkIsAdminPath());
      setActiveSection(getPageFromLocation());
    };
    window.addEventListener('popstate', syncRoute);
    window.addEventListener('hashchange', syncRoute);
    return () => {
      window.removeEventListener('popstate', syncRoute);
      window.removeEventListener('hashchange', syncRoute);
    };
  }, []);

  const handleNavigate = useCallback((pageId: string) => {
    const target = PAGE_PATHS[pageId] ? pageId : 'hero';
    const nextPath = PAGE_PATHS[target] || '/';
    setActiveSection(target);
    if (typeof window !== 'undefined' && window.location.pathname !== nextPath) {
      window.history.pushState({}, '', nextPath);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleExitAdmin = useCallback(() => {
    if (window.location.hash.toLowerCase() === '#admin' || window.location.pathname.toLowerCase().includes('/admin')) {
      window.history.pushState({}, '', '/');
    }
    setIsAdminRoute(false);
    setActiveSection('hero');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleLanguageChange = (lang: Language) => {
    setCurrentLanguage(lang);
    localStorage.setItem('ggmi_language', lang);
  };

  // Detail view modals
  const [selectedDevotional, setSelectedDevotional] = useState<Devotional | null>(null);
  const [selectedNews, setSelectedNews] = useState<NewsItem | null>(null);

  // Localized lists based on active language selection
  const localizedDevotionals = useMemo(() => {
    return getLocalizedDevotionalList(appState.devotionals, currentLanguage);
  }, [appState.devotionals, currentLanguage]);

  const localizedNewsItems = useMemo(() => {
    return getLocalizedNewsList(appState.newsItems, currentLanguage);
  }, [appState.newsItems, currentLanguage]);

  const localizedSelectedDevotional = useMemo(() => {
    return getLocalizedDevotional(selectedDevotional, currentLanguage);
  }, [selectedDevotional, currentLanguage]);

  const localizedSelectedNews = useMemo(() => {
    return getLocalizedNews(selectedNews, currentLanguage);
  }, [selectedNews, currentLanguage]);

  const localizedMaterials = useMemo(() => {
    return getLocalizedMaterialList(appState.materials, currentLanguage);
  }, [appState.materials, currentLanguage]);

  const localizedLeaders = useMemo(() => {
    return getLocalizedLeaderList(appState.leaders, currentLanguage);
  }, [appState.leaders, currentLanguage]);

  const localizedTestimonials = useMemo(() => {
    return getLocalizedTestimonialList(appState.testimonials, currentLanguage);
  }, [appState.testimonials, currentLanguage]);

  const localizedFaqs = useMemo(() => {
    return getLocalizedFAQList(appState.faqs, currentLanguage);
  }, [appState.faqs, currentLanguage]);

  // Public Modals state
  const [isMemberModalOpen, setIsMemberModalOpen] = useState<boolean>(false);
  const [isConferenceModalOpen, setIsConferenceModalOpen] = useState<boolean>(false);
  const [isDonationModalOpen, setIsDonationModalOpen] = useState<boolean>(false);

  // Fetch initial app state from API / persisted local storage on mount
  useEffect(() => {
    async function loadData() {
      try {
        const data = await fetchAppState();
        if (data) {
          setAppState(data);
        }
      } catch {
        // Fallback already initialized via initialAppData
      }
    }
    loadData();
  }, []);

  // Handlers for state updates
  const handleMemberAdded = (newMember: Member) => {
    setAppState((prev) => ({
      ...prev,
      members: [newMember, ...prev.members.filter((m) => m.id !== newMember.id)],
    }));
  };

  const handleConferenceRegistrationAdded = (newReg: ConferenceRegistration) => {
    setAppState((prev) => ({
      ...prev,
      conferenceRegistrations: [
        newReg,
        ...prev.conferenceRegistrations.filter((c) => c.id !== newReg.id),
      ],
    }));
  };

  const handleDonationAdded = (newDonation: DonationRecord) => {
    setAppState((prev) => ({
      ...prev,
      donations: [newDonation, ...prev.donations.filter((d) => d.id !== newDonation.id)],
    }));
  };

  const handleMessageAdded = (newMessage: ContactMessage) => {
    setAppState((prev) => ({
      ...prev,
      contactMessages: [
        newMessage,
        ...(prev.contactMessages || []).filter((m) => m.id !== newMessage.id),
      ],
    }));
  };

  const t = uiTranslations[currentLanguage];
  const tv = fullTivTranslations;
  const isTiv = currentLanguage === 'Tiv';

  const pageLabels: Record<string, string> = {
    hero: t.home,
    about: t.aboutUs,
    devotionals: t.devotionals,
    repository: t.gospelRepository,
    gallery: t.gallery,
    leadership: t.leadership,
    faq: t.faq,
    contact: t.contactUs,
  };

  const exploreCards = [
    { id: 'repository', label: t.gospelRepository, desc: isTiv ? tv.repoSub : 'Audio sermons, gospel videos, tracts, books, and study journals.', icon: FolderArchive },
    { id: 'gallery', label: t.gallery, desc: isTiv ? tv.gallerySub : 'Photos from gospel crusades, medical relief, and conferences.', icon: ImageIcon },
    { id: 'faq', label: t.faq, desc: isTiv ? tv.faqSub : 'Answers on membership, annual conferences, and mission giving.', icon: HelpCircle },
  ];

  // Direct domain-path Admin Dashboard (/admin)
  if (isAdminRoute) {
    return (
      <AdminPortal
        appState={appState}
        onStateUpdated={setAppState}
        onExitAdmin={handleExitAdmin}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#F8F5F2] text-[#2D2D2D] font-sans selection:bg-[#A68B67]/25 selection:text-[#2D2D2D] overflow-x-clip flex flex-col">
      {/* News & Urgent Prayer Ticker */}
      <NewsTicker
        newsItems={localizedNewsItems}
        currentLanguage={currentLanguage}
        onSelectNews={(item) => setSelectedNews(item)}
      />

      {/* Primary Sticky Navbar */}
      <Navbar
        activeSection={activeSection}
        setActiveSection={handleNavigate}
        currentLanguage={currentLanguage}
        onLanguageChange={handleLanguageChange}
        onOpenMemberModal={() => setIsMemberModalOpen(true)}
        onOpenConferenceModal={() => setIsConferenceModalOpen(true)}
        onOpenDonationModal={() => setIsDonationModalOpen(true)}
      />

      {/* Page Content */}
      <main className="flex-1">
        {activeSection !== 'hero' && (
          <div className="bg-[#EFEAE4] border-b border-[#E6E2DE]">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex flex-wrap items-center justify-between gap-2 text-xs">
              <button
                type="button"
                onClick={() => handleNavigate('hero')}
                className="min-h-[36px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white hover:bg-[#F8F5F2] text-[#5A5A40] font-semibold border border-[#DED4C7] transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>{isTiv ? tv.backToHomeBtn : 'Back to Home'}</span>
              </button>
              <div className="text-[#6B635B] font-medium flex items-center gap-1.5">
                <span>{t.home}</span>
                <span aria-hidden="true">/</span>
                <span className="text-[#2D2D2D] font-bold">{pageLabels[activeSection] || t.home}</span>
              </div>
            </div>
          </div>
        )}

        {activeSection === 'hero' && (
          <>
            <HeroSection
              todayDevotional={localizedDevotionals[0]}
              newsItems={localizedNewsItems}
              currentLanguage={currentLanguage}
              onReadDevotional={(dev) => setSelectedDevotional(dev)}
              onSelectNews={(item) => setSelectedNews(item)}
              onOpenMemberModal={() => setIsMemberModalOpen(true)}
              onOpenConferenceModal={() => setIsConferenceModalOpen(true)}
              onOpenRepository={() => handleNavigate('repository')}
              onOpenDonationModal={() => setIsDonationModalOpen(true)}
              onNavigate={handleNavigate}
            />

            <AboutSection currentLanguage={currentLanguage} />

            <DevotionalSection
              devotionals={localizedDevotionals}
              currentLanguage={currentLanguage}
              onSelectDevotional={(dev) => setSelectedDevotional(dev)}
            />

            <LeadershipSection
              leaders={localizedLeaders}
              currentLanguage={currentLanguage}
            />

            <TestimonialsSection
              testimonials={localizedTestimonials}
              currentLanguage={currentLanguage}
            />

            {/* Quick Links to Repository, Gallery & FAQs Pages */}
            <section className="py-12 sm:py-14 bg-[#F8F5F2] border-b border-[#E6E2DE]">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
                <div className="text-center max-w-2xl mx-auto space-y-1.5">
                  <h2 className="text-xl sm:text-2xl font-extrabold text-[#2D2D2D] tracking-tight">
                    {isTiv ? tv.explorePagesTitle : 'Explore GGMI Resources & Pages'}
                  </h2>
                  <p className="text-xs sm:text-sm text-[#6B635B]">
                    {isTiv
                      ? tv.explorePagesSub
                      : 'Browse our gospel media archive, mission gallery, and frequently asked questions.'}
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {exploreCards.map((card) => {
                    const Icon = card.icon;
                    return (
                      <button
                        key={card.id}
                        type="button"
                        onClick={() => handleNavigate(card.id)}
                        className="text-left p-5 rounded-2xl bg-white hover:bg-[#F1ECE7]/60 border border-[#E6E2DE] hover:border-[#A68B67] shadow-xs transition-all flex flex-col justify-between gap-4 group"
                      >
                        <div className="space-y-2.5">
                          <div className="w-10 h-10 rounded-xl bg-[#F1ECE7] text-[#5A5A40] border border-[#DED4C7] flex items-center justify-center">
                            <Icon className="w-5 h-5" />
                          </div>
                          <h3 className="text-sm font-bold text-[#2D2D2D] group-hover:text-[#5A5A40]">
                            {card.label}
                          </h3>
                          <p className="text-xs text-[#6B635B] line-clamp-3 leading-relaxed">
                            {card.desc}
                          </p>
                        </div>
                        <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#5A5A40]">
                          <span>{isTiv ? tv.openPageLabel : 'Open Page'}</span>
                          <ArrowRight className="w-3.5 h-3.5 text-[#A68B67] group-hover:translate-x-0.5 transition-transform" />
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </section>

            <ContactSection
              currentLanguage={currentLanguage}
              onMessageAdded={handleMessageAdded}
            />
          </>
        )}

        {activeSection === 'about' && <AboutSection currentLanguage={currentLanguage} />}

        {activeSection === 'devotionals' && (
          <DevotionalSection
            devotionals={localizedDevotionals}
            currentLanguage={currentLanguage}
            onSelectDevotional={(dev) => setSelectedDevotional(dev)}
          />
        )}

        {activeSection === 'repository' && (
          <RepositorySection materials={localizedMaterials} currentLanguage={currentLanguage} />
        )}

        {activeSection === 'gallery' && (
          <GallerySection
            galleryPhotos={appState.galleryPhotos || []}
            currentLanguage={currentLanguage}
          />
        )}

        {activeSection === 'leadership' && (
          <LeadershipSection leaders={localizedLeaders} currentLanguage={currentLanguage} />
        )}

        {activeSection === 'faq' && <FAQSection faqs={localizedFaqs} currentLanguage={currentLanguage} />}

        {activeSection === 'contact' && (
          <ContactSection
            currentLanguage={currentLanguage}
            onMessageAdded={handleMessageAdded}
          />
        )}
      </main>

      {/* Footer */}
      <Footer
        currentLanguage={currentLanguage}
        onNavigate={handleNavigate}
        onOpenDonationModal={() => setIsDonationModalOpen(true)}
        onOpenMemberModal={() => setIsMemberModalOpen(true)}
        onOpenConferenceModal={() => setIsConferenceModalOpen(true)}
      />

      {/* MODALS */}
      <MembershipModal
        isOpen={isMemberModalOpen}
        onClose={() => setIsMemberModalOpen(false)}
        currentLanguage={currentLanguage}
        onMemberAdded={handleMemberAdded}
      />

      <ConferenceModal
        isOpen={isConferenceModalOpen}
        onClose={() => setIsConferenceModalOpen(false)}
        currentLanguage={currentLanguage}
        onRegistrationAdded={handleConferenceRegistrationAdded}
      />

      <DonationModal
        isOpen={isDonationModalOpen}
        onClose={() => setIsDonationModalOpen(false)}
        currentLanguage={currentLanguage}
        onDonationAdded={handleDonationAdded}
      />

      <DevotionalModal
        devotional={localizedSelectedDevotional}
        currentLanguage={currentLanguage}
        onClose={() => setSelectedDevotional(null)}
      />

      {/* News Modal */}
      <NewsModal
        news={localizedSelectedNews}
        currentLanguage={currentLanguage}
        onClose={() => setSelectedNews(null)}
      />
    </div>
  );
}
