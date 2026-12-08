import React, { useState, useEffect, useCallback } from 'react';
import {
  AppStateData,
  AdminUser,
  GospelMaterial,
  OutreachReport,
  GalleryPhoto,
  NewsItem,
  Devotional,
  LeaderProfile,
  Testimonial,
  EventItem,
  FAQItem,
} from '../../types';
import { loginAdmin, resetToDefaultSeed, fetchAppState } from '../../lib/api';
import { AdminTabType, ToastMessage, ConfirmAction } from './adminTypes';
import { AdminOverview } from './AdminOverview';
import { AdminContentTabs } from './AdminContentTabs';
import { AdminDatabaseTabs } from './AdminDatabaseTabs';
import { GGMILogo } from '../GGMILogo';
import {
  LayoutDashboard,
  MessageSquare,
  BookOpen,
  Volume2,
  FileText,
  Users,
  Image as ImageIcon,
  Radio,
  Quote,
  Award,
  CalendarCheck,
  HelpCircle,
  Tv,
  HeartHandshake,
  ShieldCheck,
  Lock,
  LogOut,
  RefreshCw,
  ArrowLeft,
  Menu,
  X,
  CheckCircle2,
  AlertCircle,
  Info,
} from 'lucide-react';

interface AdminPortalProps {
  appState: AppStateData;
  onStateUpdated: (newState: AppStateData) => void;
  onExitAdmin: () => void;
}

const SESSION_KEY = 'ggmi_admin_session';

const CONTENT_TABS: AdminTabType[] = [
  'audioVideo',
  'literature',
  'outreach',
  'gallery',
  'news',
  'devotionals',
  'testimonials',
  'leadership',
  'events',
  'faqs',
];

const DATABASE_TABS: AdminTabType[] = [
  'messages',
  'members',
  'conference',
  'virtualLinks',
  'donations',
  'admins',
];

export const AdminPortal: React.FC<AdminPortalProps> = ({
  appState,
  onStateUpdated,
  onExitAdmin,
}) => {
  // Restore session across reloads on /admin
  const [currentUser, setCurrentUser] = useState<AdminUser | null>(() => {
    try {
      const saved = sessionStorage.getItem(SESSION_KEY);
      return saved ? (JSON.parse(saved) as AdminUser) : null;
    } catch {
      return null;
    }
  });

  // Login form state
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [loginLoading, setLoginLoading] = useState(false);

  // Navigation & mobile drawer
  const [activeTab, setActiveTab] = useState<AdminTabType>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Feedback & confirmation state
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [confirmAction, setConfirmAction] = useState<ConfirmAction | null>(null);
  const [confirmBusy, setConfirmBusy] = useState(false);

  // Editing form states shared with AdminContentTabs
  const [editingMaterial, setEditingMaterial] = useState<Partial<GospelMaterial> | null>(null);
  const [editingOutreach, setEditingOutreach] = useState<Partial<OutreachReport> | null>(null);
  const [editingGallery, setEditingGallery] = useState<Partial<GalleryPhoto> | null>(null);
  const [editingNews, setEditingNews] = useState<Partial<NewsItem> | null>(null);
  const [editingDevotional, setEditingDevotional] = useState<Partial<Devotional> | null>(null);
  const [editingLeader, setEditingLeader] = useState<Partial<LeaderProfile> | null>(null);
  const [editingTestimonial, setEditingTestimonial] = useState<Partial<Testimonial> | null>(null);
  const [editingEvent, setEditingEvent] = useState<Partial<EventItem> | null>(null);
  const [editingFAQ, setEditingFAQ] = useState<Partial<FAQItem> | null>(null);

  const showToast = useCallback((type: 'success' | 'error' | 'info', text: string) => {
    const id = Date.now() + Math.floor(Math.random() * 1000);
    setToasts((prev) => [...prev, { id, type, text }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  }, []);

  const requestConfirm = useCallback((action: ConfirmAction) => {
    setConfirmAction(action);
  }, []);

  const hasPermission = useCallback(
    (perm: string) => {
      if (!currentUser) return false;
      if (currentUser.role === 'Super Admin') return true;
      return Array.isArray(currentUser.permissions) && currentUser.permissions.includes(perm);
    },
    [currentUser]
  );

  // Refresh app state when entering admin dashboard
  useEffect(() => {
    if (!currentUser) return;
    fetchAppState()
      .then((fresh) => {
        if (fresh) onStateUpdated(fresh);
      })
      .catch(() => {
        // Keep current loaded state on transient network failure
      });
  }, [currentUser, onStateUpdated]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    setLoginLoading(true);
    try {
      const res = await loginAdmin(username.trim(), password);
      if (res.success && res.user) {
        setCurrentUser(res.user);
        try {
          sessionStorage.setItem(SESSION_KEY, JSON.stringify(res.user));
        } catch {
          // Ignore storage quota errors
        }
        showToast('success', `Welcome back, ${res.user.username}.`);
      } else {
        setLoginError('Invalid administrator credentials.');
      }
    } catch (err) {
      setLoginError(
        err instanceof Error
          ? err.message
          : 'Unable to verify credentials right now. Please try again.'
      );
    } finally {
      setLoginLoading(false);
    }
  };

  const handleLogout = () => {
    setCurrentUser(null);
    try {
      sessionStorage.removeItem(SESSION_KEY);
    } catch {
      // Ignore
    }
    setUsername('');
    setPassword('');
    setActiveTab('dashboard');
  };

  const handleResetSeed = () => {
    requestConfirm({
      title: 'Reset Portal Seed Data',
      message:
        'This restores devotionals, materials, reports, leadership, and directories back to default seed values. Are you sure?',
      confirmLabel: 'Reset Data',
      onConfirm: async () => {
        const fresh = await resetToDefaultSeed();
        onStateUpdated(fresh);
        showToast('info', 'Portal records reset to default seed data.');
      },
    });
  };

  const handleSelectTab = (tab: AdminTabType, openNew?: boolean) => {
    setActiveTab(tab);
    setMobileMenuOpen(false);
    if (openNew) {
      if (tab === 'devotionals') setEditingDevotional({});
      if (tab === 'audioVideo') setEditingMaterial({ category: 'Audio Sermon' });
      if (tab === 'literature') setEditingMaterial({ category: 'Tract' });
      if (tab === 'outreach') setEditingOutreach({});
      if (tab === 'gallery') setEditingGallery({});
      if (tab === 'news') setEditingNews({});
      if (tab === 'leadership') setEditingLeader({});
      if (tab === 'testimonials') setEditingTestimonial({});
      if (tab === 'events') setEditingEvent({});
      if (tab === 'faqs') setEditingFAQ({});
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const exportToCSV = useCallback((filename: string, rows: Record<string, unknown>[]) => {
    if (!rows || rows.length === 0) {
      showToast('info', 'There are no records to export.');
      return;
    }
    const headers = Array.from(
      rows.reduce<Set<string>>((set, row) => {
        Object.keys(row).forEach((k) => set.add(k));
        return set;
      }, new Set())
    );
    const escapeCell = (val: unknown) => {
      const str = val === null || val === undefined ? '' : String(val);
      return `"${str.replace(/"/g, '""')}"`;
    };
    const csvLines = [
      headers.map(escapeCell).join(','),
      ...rows.map((row) => headers.map((h) => escapeCell(row[h])).join(',')),
    ];
    const blob = new Blob([csvLines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast('success', `Exported ${rows.length} records to ${filename}`);
  }, [showToast]);

  const unreadMessages = (appState.contactMessages || []).filter(
    (m) => m.status === 'Unread'
  ).length;

  const navGroups: {
    group: string;
    items: {
      id: AdminTabType;
      label: string;
      icon: React.FC<{ className?: string }>;
      badge?: number;
      highlight?: boolean;
      visible?: boolean;
    }[];
  }[] = [
    {
      group: 'Overview',
      items: [
        { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, visible: true },
        {
          id: 'messages',
          label: 'Inbox Messages',
          icon: MessageSquare,
          badge: unreadMessages > 0 ? unreadMessages : appState.contactMessages?.length || 0,
          highlight: unreadMessages > 0,
          visible: true,
        },
      ],
    },
    {
      group: 'Ministry Publishing',
      items: [
        { id: 'devotionals', label: 'Devotionals', icon: BookOpen, badge: appState.devotionals.length, visible: true },
        { id: 'audioVideo', label: 'Audio & Video', icon: Volume2, visible: true },
        { id: 'literature', label: 'Gospel Literature', icon: FileText, visible: true },
        { id: 'outreach', label: 'Outreach Reports', icon: Users, badge: appState.outreachReports.length, visible: true },
        { id: 'gallery', label: 'Mission Gallery', icon: ImageIcon, badge: (appState.galleryPhotos || []).length, visible: true },
        { id: 'news', label: 'News & Ticker', icon: Radio, badge: appState.newsItems.length, visible: true },
        { id: 'testimonials', label: 'Testimonials', icon: Quote, badge: appState.testimonials.length, visible: true },
        { id: 'leadership', label: 'Leadership', icon: Award, badge: appState.leaders.length, visible: true },
        { id: 'events', label: 'Events', icon: CalendarCheck, badge: appState.events.length, visible: true },
        { id: 'faqs', label: 'FAQs', icon: HelpCircle, badge: appState.faqs.length, visible: true },
      ],
    },
    {
      group: 'Directories & Settings',
      items: [
        { id: 'virtualLinks', label: 'Stream & Zoom Links', icon: Tv, visible: true },
        {
          id: 'members',
          label: 'Members Directory',
          icon: Users,
          badge: appState.members.length,
          visible: hasPermission('view_database'),
        },
        {
          id: 'conference',
          label: 'Conference Delegates',
          icon: CalendarCheck,
          badge: appState.conferenceRegistrations.length,
          visible: hasPermission('view_database'),
        },
        {
          id: 'donations',
          label: 'Donations Ledger',
          icon: HeartHandshake,
          badge: appState.donations.length,
          visible: hasPermission('view_database'),
        },
        {
          id: 'admins',
          label: 'Admin Accounts',
          icon: ShieldCheck,
          badge: appState.admins.length,
          visible: currentUser?.role === 'Super Admin',
        },
      ],
    },
  ];

  const activeNavLabel =
    navGroups.flatMap((g) => g.items).find((i) => i.id === activeTab)?.label || 'Dashboard';

  // ==================== LOGIN SCREEN ====================
  if (!currentUser) {
    return (
      <div className="min-h-screen bg-[#F8F5F2] text-[#2D2D2D] font-sans flex flex-col justify-center items-center p-4 sm:p-6">
        <div className="w-full max-w-md bg-white rounded-2xl border border-[#E6E2DE] shadow-xl overflow-hidden">
          <div className="bg-[#2C2C22] text-white px-6 py-6 flex flex-col items-center text-center gap-3">
            <GGMILogo size="md" theme="dark" />
            <div>
              <h1 className="text-lg sm:text-xl font-bold tracking-tight">
                GGMI Admin & Content Portal
              </h1>
              <p className="text-xs text-[#DED4C7] mt-1">
                Authorized ministry leadership and media management
              </p>
            </div>
          </div>

          <form onSubmit={handleLogin} className="p-6 sm:p-7 space-y-4">
            {loginError && (
              <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-medium flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{loginError}</span>
              </div>
            )}

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-[#6B635B]">
                Administrator Username
              </label>
              <input
                type="text"
                required
                autoComplete="username"
                placeholder="Enter username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full min-h-[44px] bg-[#F8F5F2] border border-[#E6E2DE] rounded-xl px-4 py-2.5 text-sm text-[#2D2D2D] focus:outline-none focus:border-[#5A5A40]"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-[#6B635B]">
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#A68B67] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  required
                  autoComplete="current-password"
                  placeholder="Enter password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full min-h-[44px] bg-[#F8F5F2] border border-[#E6E2DE] rounded-xl pl-10 pr-4 py-2.5 text-sm text-[#2D2D2D] focus:outline-none focus:border-[#5A5A40]"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loginLoading}
              className="w-full min-h-[46px] bg-[#5A5A40] hover:bg-[#494933] disabled:opacity-60 text-white rounded-xl font-bold text-sm transition-colors flex items-center justify-center gap-2"
            >
              <ShieldCheck className="w-4 h-4 text-[#A68B67]" />
              <span>{loginLoading ? 'Verifying Access...' : 'Sign In to Dashboard'}</span>
            </button>

            <div className="pt-3 border-t border-[#E6E2DE] flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={onExitAdmin}
                className="min-h-[44px] inline-flex items-center gap-1.5 text-xs font-semibold text-[#5A5A40] hover:text-[#2D2D2D] transition-colors"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Return to GGMI Website</span>
              </button>
              <span className="text-[11px] text-[#8C8279]">
                Default: admin / admin123
              </span>
            </div>
          </form>
        </div>
      </div>
    );
  }

  // ==================== DASHBOARD SHELL ====================
  const renderNavList = () => (
    <div className="space-y-5">
      {navGroups.map((grp) => {
        const visibleItems = grp.items.filter((i) => i.visible !== false);
        if (visibleItems.length === 0) return null;
        return (
          <div key={grp.group} className="space-y-1.5">
            <div className="px-3 text-[10px] font-bold uppercase tracking-wider text-[#8C8279]">
              {grp.group}
            </div>
            <div className="space-y-1">
              {visibleItems.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelectTab(item.id)}
                    className={`w-full min-h-[44px] px-3 py-2 rounded-xl text-xs font-semibold flex items-center justify-between gap-2 transition-colors ${
                      isActive
                        ? 'bg-[#5A5A40] text-white shadow-xs'
                        : 'text-[#2D2D2D] hover:bg-[#F1ECE7]'
                    }`}
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      <Icon
                        className={`w-4 h-4 shrink-0 ${
                          isActive ? 'text-[#DED4C7]' : 'text-[#A68B67]'
                        }`}
                      />
                      <span className="truncate">{item.label}</span>
                    </span>
                    {typeof item.badge === 'number' && (
                      <span
                        className={`px-2 py-0.5 rounded-md text-[10px] font-bold tabular-nums shrink-0 ${
                          isActive
                            ? 'bg-white/20 text-white'
                            : item.highlight
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-[#F1ECE7] text-[#5A5A40]'
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F8F5F2] text-[#2D2D2D] font-sans flex flex-col">
      {/* Sticky Admin Header */}
      <header className="sticky top-0 z-30 bg-[#2C2C22] text-white border-b border-white/10">
        <div className="max-w-[1440px] mx-auto px-3 sm:px-5 lg:px-6 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open admin navigation"
              className="lg:hidden min-h-[44px] min-w-[44px] rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors shrink-0"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="hidden sm:block shrink-0">
              <GGMILogo size="xs" theme="dark" />
            </div>
            <div className="min-w-0">
              <div className="text-xs sm:text-sm font-bold truncate">
                GGMI Admin Dashboard
              </div>
              <div className="text-[11px] text-[#DED4C7] truncate">
                {activeNavLabel}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <span className="hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 text-xs font-medium text-[#F8F5F2]">
              <ShieldCheck className="w-3.5 h-3.5 text-[#A68B67]" />
              <span>{currentUser.username}</span>
              <span className="text-[#DED4C7]">· {currentUser.role}</span>
            </span>

            {currentUser.role === 'Super Admin' && (
              <button
                type="button"
                onClick={handleResetSeed}
                title="Restore default seed data"
                className="min-h-[40px] px-2.5 sm:px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-semibold flex items-center gap-1.5 transition-colors"
              >
                <RefreshCw className="w-3.5 h-3.5 text-[#DED4C7]" />
                <span className="hidden sm:inline">Reset Seed</span>
              </button>
            )}

            <button
              type="button"
              onClick={onExitAdmin}
              className="min-h-[40px] px-2.5 sm:px-3.5 py-1.5 rounded-lg bg-[#A68B67] hover:bg-[#937956] text-white text-xs font-bold flex items-center gap-1.5 transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span className="hidden xs:inline">Live Site</span>
            </button>

            <button
              type="button"
              onClick={handleLogout}
              title="Sign Out"
              className="min-h-[40px] px-2.5 sm:px-3 py-1.5 rounded-lg bg-red-500/20 hover:bg-red-500/30 text-red-100 text-xs font-semibold flex items-center gap-1.5 transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-stone-950/60 backdrop-blur-xs"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative w-72 max-w-[85vw] bg-white h-full overflow-y-auto p-4 shadow-2xl flex flex-col gap-4 z-10">
            <div className="flex items-center justify-between pb-3 border-b border-[#E6E2DE]">
              <GGMILogo size="xs" theme="light" />
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close admin navigation"
                className="min-h-[44px] min-w-[44px] rounded-xl bg-[#F8F5F2] flex items-center justify-center text-[#2D2D2D]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {renderNavList()}
          </aside>
        </div>
      )}

      {/* Main Container */}
      <div className="max-w-[1440px] w-full mx-auto flex-1 flex flex-col lg:flex-row gap-5 p-3 sm:p-5 lg:p-6">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:block lg:w-64 shrink-0">
          <div className="bg-white rounded-2xl border border-[#E6E2DE] p-4 sticky top-22 max-h-[calc(100vh-7rem)] overflow-y-auto">
            {renderNavList()}
          </div>
        </aside>

        {/* Active View Panel */}
        <main className="flex-1 min-w-0 bg-white rounded-2xl border border-[#E6E2DE] p-4 sm:p-6 shadow-xs">
          {activeTab === 'dashboard' && (
            <AdminOverview appState={appState} onSelectTab={handleSelectTab} />
          )}

          {CONTENT_TABS.includes(activeTab) && (
            <AdminContentTabs
              activeTab={activeTab}
              appState={appState}
              hasPermission={hasPermission}
              onStateUpdated={onStateUpdated}
              showToast={showToast}
              requestConfirm={requestConfirm}
              editingMaterial={editingMaterial}
              setEditingMaterial={setEditingMaterial}
              editingOutreach={editingOutreach}
              setEditingOutreach={setEditingOutreach}
              editingGallery={editingGallery}
              setEditingGallery={setEditingGallery}
              editingNews={editingNews}
              setEditingNews={setEditingNews}
              editingDevotional={editingDevotional}
              setEditingDevotional={setEditingDevotional}
              editingLeader={editingLeader}
              setEditingLeader={setEditingLeader}
              editingTestimonial={editingTestimonial}
              setEditingTestimonial={setEditingTestimonial}
              editingEvent={editingEvent}
              setEditingEvent={setEditingEvent}
              editingFAQ={editingFAQ}
              setEditingFAQ={setEditingFAQ}
            />
          )}

          {DATABASE_TABS.includes(activeTab) && (
            <AdminDatabaseTabs
              activeTab={activeTab}
              appState={appState}
              currentUser={currentUser}
              hasPermission={hasPermission}
              onStateUpdated={onStateUpdated}
              showToast={showToast}
              requestConfirm={requestConfirm}
              exportToCSV={exportToCSV}
            />
          )}
        </main>
      </div>

      {/* Confirmation Modal */}
      {confirmAction && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-stone-950/70 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-md w-full p-5 sm:p-6 space-y-4 border border-[#E6E2DE] shadow-2xl">
            <h4 className="font-bold text-base text-[#2D2D2D]">{confirmAction.title}</h4>
            <p className="text-xs sm:text-sm text-[#6B635B] leading-relaxed">
              {confirmAction.message}
            </p>
            <div className="flex flex-col-reverse sm:flex-row justify-end gap-2.5 pt-2">
              <button
                type="button"
                disabled={confirmBusy}
                onClick={() => setConfirmAction(null)}
                className="min-h-[44px] px-4 py-2 rounded-xl border border-[#E6E2DE] text-xs font-bold text-[#6B635B] hover:bg-[#F8F5F2]"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={confirmBusy}
                onClick={async () => {
                  setConfirmBusy(true);
                  try {
                    await confirmAction.onConfirm();
                    setConfirmAction(null);
                  } catch {
                    showToast('error', 'Action could not be completed. Please try again.');
                  } finally {
                    setConfirmBusy(false);
                  }
                }}
                className="min-h-[44px] px-5 py-2 rounded-xl bg-red-600 hover:bg-red-700 disabled:opacity-60 text-white text-xs font-bold"
              >
                {confirmBusy ? 'Processing...' : confirmAction.confirmLabel || 'Confirm'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toast Notifications */}
      {toasts.length > 0 && (
        <div className="fixed bottom-4 right-4 z-[80] space-y-2 max-w-sm w-[calc(100vw-2rem)]">
          {toasts.map((t) => (
            <div
              key={t.id}
              className={`px-4 py-3 rounded-xl shadow-lg border text-xs font-semibold flex items-center gap-2.5 ${
                t.type === 'success'
                  ? 'bg-emerald-950 text-emerald-50 border-emerald-700'
                  : t.type === 'error'
                  ? 'bg-red-950 text-red-50 border-red-700'
                  : 'bg-[#2C2C22] text-white border-[#A68B67]'
              }`}
            >
              {t.type === 'success' && <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />}
              {t.type === 'error' && <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />}
              {t.type === 'info' && <Info className="w-4 h-4 text-[#A68B67] shrink-0" />}
              <span className="flex-1">{t.text}</span>
              <button
                type="button"
                onClick={() => setToasts((prev) => prev.filter((item) => item.id !== t.id))}
                aria-label="Dismiss notification"
                className="opacity-70 hover:opacity-100"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
