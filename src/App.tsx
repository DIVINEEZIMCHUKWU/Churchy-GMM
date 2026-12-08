import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  AppStateData,
  Devotional,
  NewsItem,
  Member,
  ConferenceRegistration,
  DonationRecord,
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
  getLocalizedOutreachList,
  getLocalizedLeaderList,
  getLocalizedEventList,
  getLocalizedTestimonialList,
  getLocalizedFAQList,
} from './lib/localize';

// Components
import { Navbar } from './components/Navbar';
import { NewsTicker } from './components/NewsTicker';
import { HeroSection } from './components/HeroSection';
import { AboutSection } from './components/AboutSection';
import { DevotionalSection } from './components/DevotionalSection';
import { DevotionalModal } from './components/DevotionalModal';
import { NewsModal } from './components/NewsModal';
import { RepositorySection } from './components/RepositorySection';
import { OutreachReports } from './components/OutreachReports';
import { LeadershipSection } from './components/LeadershipSection';
import { VirtualEventsSection } from './components/VirtualEventsSection';
import { TestimonialsSection } from './components/TestimonialsSection';
import { FAQSection } from './components/FAQSection';
import { ContactSection } from './components/ContactSection';
import { Footer } from './components/Footer';

// Modals & Admin Route
import { MembershipModal } from './components/MembershipModal';
import { ConferenceModal } from './components/ConferenceModal';
import { DonationModal } from './components/DonationModal';
import { AdminPortal } from './components/admin/AdminPortal';

function checkIsAdminPath(): boolean {
  if (typeof window === 'undefined') return false;
  const pathname = window.location.pathname.replace(/\/+$/, '').toLowerCase();
  const hash = window.location.hash.toLowerCase();
  return pathname === '/admin' || pathname.endsWith('/admin') || hash === '#admin';
}

export default function App() {
  const [appState, setAppState] = useState<AppStateData>(initialAppData);
  const [activeSection, setActiveSection] = useState<string>('hero');
  const [isAdminRoute, setIsAdminRoute] = useState<boolean>(() => checkIsAdminPath());
  const [currentLanguage, setCurrentLanguage] = useState<Language>(() => {
    const saved = localStorage.getItem('ggmi_language');
    return saved === 'Tiv' || saved === 'English' ? saved : 'English';
  });

  useEffect(() => {
    const syncRoute = () => setIsAdminRoute(checkIsAdminPath());
    window.addEventListener('popstate', syncRoute);
    window.addEventListener('hashchange', syncRoute);
    return () => {
      window.removeEventListener('popstate', syncRoute);
      window.removeEventListener('hashchange', syncRoute);
    };
  }, []);

  const handleExitAdmin = useCallback(() => {
    if (window.location.hash.toLowerCase() === '#admin') {
      window.history.pushState({}, '', '/');
    } else if (window.location.pathname.toLowerCase().includes('/admin')) {
      window.history.pushState({}, '', '/');
    }
    setIsAdminRoute(false);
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

  const localizedOutreachReports = useMemo(() => {
    return getLocalizedOutreachList(appState.outreachReports, currentLanguage);
  }, [appState.outreachReports, currentLanguage]);

  const localizedLeaders = useMemo(() => {
    return getLocalizedLeaderList(appState.leaders, currentLanguage);
  }, [appState.leaders, currentLanguage]);

  const localizedEvents = useMemo(() => {
    return getLocalizedEventList(appState.events, currentLanguage);
  }, [appState.events, currentLanguage]);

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
      members: [newMember, ...prev.members],
    }));
  };

  const handleConferenceRegistrationAdded = (newReg: ConferenceRegistration) => {
    setAppState((prev) => ({
      ...prev,
      conferenceRegistrations: [newReg, ...prev.conferenceRegistrations],
    }));
  };

  const handleDonationAdded = (newDonation: DonationRecord) => {
    setAppState((prev) => ({
      ...prev,
      donations: [newDonation, ...prev.donations],
    }));
  };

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
    <div className="min-h-screen bg-[#F8F5F2] text-[#2D2D2D] font-sans selection:bg-[#A68B67]/25 selection:text-[#2D2D2D] overflow-x-clip">
      {/* News & Urgent Prayer Ticker */}
      <NewsTicker
        newsItems={localizedNewsItems}
        currentLanguage={currentLanguage}
        onSelectNews={(item) => setSelectedNews(item)}
      />

      {/* Primary Sticky Navbar */}
      <Navbar
        activeSection={activeSection}
        setActiveSection={setActiveSection}
        currentLanguage={currentLanguage}
        onLanguageChange={handleLanguageChange}
        onOpenMemberModal={() => setIsMemberModalOpen(true)}
        onOpenConferenceModal={() => setIsConferenceModalOpen(true)}
        onOpenDonationModal={() => setIsDonationModalOpen(true)}
      />

      {/* Main Page Layout Sections */}
      <main>
        {/* Hero Section */}
        <HeroSection
          todayDevotional={localizedDevotionals[0]}
          newsItems={localizedNewsItems}
          currentLanguage={currentLanguage}
          onReadDevotional={(dev) => setSelectedDevotional(dev)}
          onSelectNews={(item) => setSelectedNews(item)}
          onOpenMemberModal={() => setIsMemberModalOpen(true)}
          onOpenConferenceModal={() => setIsConferenceModalOpen(true)}
          onOpenRepository={() => {
            const el = document.getElementById('repository');
            if (el) el.scrollIntoView({ behavior: 'smooth' });
          }}
          onOpenDonationModal={() => setIsDonationModalOpen(true)}
        />

        {/* About Section */}
        <AboutSection currentLanguage={currentLanguage} />

        {/* Daily Devotionals Section */}
        <DevotionalSection
          devotionals={localizedDevotionals}
          currentLanguage={currentLanguage}
          onSelectDevotional={(dev) => setSelectedDevotional(dev)}
        />

        {/* Gospel Materials & Documents Repository */}
        <RepositorySection materials={localizedMaterials} currentLanguage={currentLanguage} />

        {/* Outreach & Mission Impact Reports */}
        <OutreachReports reports={localizedOutreachReports} currentLanguage={currentLanguage} />

        {/* Executive Board & Leadership Section */}
        <LeadershipSection leaders={localizedLeaders} currentLanguage={currentLanguage} />

        {/* Virtual Events & Live Stream Section */}
        <VirtualEventsSection
          events={localizedEvents}
          zoomLink={appState.zoomLink}
          teamsLink={appState.teamsLink}
          youtubeLive={appState.youtubeLive}
          facebookLive={appState.facebookLive}
          currentLanguage={currentLanguage}
          onOpenConferenceModal={() => setIsConferenceModalOpen(true)}
        />

        {/* Testimonials Section */}
        <TestimonialsSection
          testimonials={localizedTestimonials}
          currentLanguage={currentLanguage}
        />

        {/* FAQ Section */}
        <FAQSection faqs={localizedFaqs} currentLanguage={currentLanguage} />

        {/* Contact Section */}
        <ContactSection currentLanguage={currentLanguage} />
      </main>

      {/* Footer */}
      <Footer
        currentLanguage={currentLanguage}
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
