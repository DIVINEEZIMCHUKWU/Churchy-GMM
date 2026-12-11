import React, { useState, useEffect, useCallback } from 'react';
import {
  AppStateData,
  AdminUser,
  GospelMaterial,
  GalleryPhoto,
  Devotional,
  LeaderProfile,
  Testimonial,
  FAQItem,
} from '../../types';
import { loginAdmin, fetchAppState } from '../../lib/api';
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
  Quote,
  Award,
  CalendarCheck,
  HelpCircle,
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
  Eye,
  EyeOff,
  KeyRound,
  FileSpreadsheet,
  Copy,
  ExternalLink,
  Download,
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
  'gallery',
  'devotionals',
  'testimonials',
  'leadership',
  'faqs',
];

const DATABASE_TABS: AdminTabType[] = [
  'messages',
  'members',
  'conference',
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

  // Login form state (password-only)
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loginError, setLoginError] = useState('');
  const [loginLoading, setLoginLoading] = useState(false);

  // Navigation & mobile drawer
  const [activeTab, setActiveTab] = useState<AdminTabType>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Feedback & confirmation state
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [confirmAction, setConfirmAction] = useState<ConfirmAction | null>(null);
  const [confirmBusy, setConfirmBusy] = useState(false);
  const [sheetsExportModal, setSheetsExportModal] = useState<{
    title: string;
    filename: string;
    rowCount: number;
    tsvContent: string;
    csvContent: string;
    clipboardCopied: boolean;
  } | null>(null);

  // Editing form states shared with AdminContentTabs
  const [editingMaterial, setEditingMaterial] = useState<Partial<GospelMaterial> | null>(null);
  const [editingGallery, setEditingGallery] = useState<Partial<GalleryPhoto> | null>(null);
  const [editingDevotional, setEditingDevotional] = useState<Partial<Devotional> | null>(null);
  const [editingLeader, setEditingLeader] = useState<Partial<LeaderProfile> | null>(null);
  const [editingTestimonial, setEditingTestimonial] = useState<Partial<Testimonial> | null>(null);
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

  // Refresh live state from Supabase / backend
  const [refreshing, setRefreshing] = useState(false);

  const handleRefreshRecords = useCallback(
    async (silent = false) => {
      if (!currentUser) return;
      if (!silent) setRefreshing(true);
      try {
        const fresh = await fetchAppState();
        if (fresh) {
          onStateUpdated(fresh);
          if (!silent) showToast('success', 'Admin records synced with backend.');
        }
      } catch {
        if (!silent) showToast('error', 'Unable to refresh records right now.');
      } finally {
        if (!silent) setRefreshing(false);
      }
    },
    [currentUser, onStateUpdated, showToast]
  );

  // Refresh app state when entering admin dashboard or switching to tracking tabs
  useEffect(() => {
    if (!currentUser) return;
    if (
      activeTab === 'dashboard' ||
      activeTab === 'members' ||
      activeTab === 'conference' ||
      activeTab === 'messages' ||
      activeTab === 'donations'
    ) {
      handleRefreshRecords(true);
    }
  }, [currentUser, activeTab, handleRefreshRecords]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    setLoginLoading(true);
    try {
      const res = await loginAdmin(password);
      if (res.success && res.user) {
        setCurrentUser(res.user);
        try {
          sessionStorage.setItem(SESSION_KEY, JSON.stringify(res.user));
        } catch {
          // Ignore storage quota errors
        }
        showToast('success', 'Welcome to the GGMI Admin Dashboard.');
      } else {
        setLoginError('Invalid admin password.');
      }
    } catch (err) {
      setLoginError(
        err instanceof Error
          ? err.message
          : 'Unable to verify admin password right now. Please try again.'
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
    setPassword('');
    setShowPassword(false);
    setActiveTab('dashboard');
  };

  const handleSelectTab = (tab: AdminTabType, openNew?: boolean) => {
    setActiveTab(tab);
    setMobileMenuOpen(false);
    if (openNew) {
      if (tab === 'devotionals') setEditingDevotional({});
      if (tab === 'audioVideo') setEditingMaterial({ category: 'Audio Sermon' });
      if (tab === 'literature') setEditingMaterial({ category: 'Tract' });
      if (tab === 'gallery') setEditingGallery({});
      if (tab === 'leadership') setEditingLeader({});
      if (tab === 'testimonials') setEditingTestimonial({});
      if (tab === 'faqs') setEditingFAQ({});
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const downloadCsvBlob = useCallback((filename: string, csvContent: string) => {
    const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }, []);

  const exportToGoogleSheets = useCallback(
    async ({
      title,
      filenameBase,
      rows,
    }: {
      title: string;
      filenameBase: string;
      rows: Record<string, unknown>[];
    }) => {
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

      const sanitizeCell = (val: unknown) => {
        const raw = val === null || val === undefined ? '' : String(val);
        return /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw;
      };

      const escapeCsvCell = (val: unknown) => `"${sanitizeCell(val).replace(/"/g, '""')}"`;
      const escapeTsvCell = (val: unknown) =>
        sanitizeCell(val).replace(/\t/g, ' ').replace(/\r?\n/g, ' ');

      const csvContent = [
        headers.map(escapeCsvCell).join(','),
        ...rows.map((row) => headers.map((h) => escapeCsvCell(row[h])).join(',')),
      ].join('\n');

      const tsvContent = [
        headers.map(escapeTsvCell).join('\t'),
        ...rows.map((row) => headers.map((h) => escapeTsvCell(row[h])).join('\t')),
      ].join('\n');

      const dateStamp = new Date().toISOString().split('T')[0];
      const safeBase = filenameBase.replace(/\.csv$/i, '');
      const filename = `${safeBase}_${dateStamp}.csv`;

      downloadCsvBlob(filename, csvContent);

      let clipboardCopied = false;
      try {
        if (navigator?.clipboard?.writeText) {
          await navigator.clipboard.writeText(tsvContent);
          clipboardCopied = true;
        }
      } catch {
        clipboardCopied = false;
      }

      setSheetsExportModal({
        title,
        filename,
        rowCount: rows.length,
        tsvContent,
        csvContent,
        clipboardCopied,
      });

      showToast(
        'success',
        `Prepared ${rows.length} records (${filename}) for Google Sheets.`
      );
    },
    [downloadCsvBlob, showToast]
  );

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
        { id: 'gallery', label: 'Mission Gallery', icon: ImageIcon, badge: (appState.galleryPhotos || []).length, visible: true },
        { id: 'testimonials', label: 'Testimonials', icon: Quote, badge: appState.testimonials.length, visible: true },
        { id: 'leadership', label: 'Leadership', icon: Award, badge: appState.leaders.length, visible: true },
        { id: 'faqs', label: 'FAQs', icon: HelpCircle, badge: appState.faqs.length, visible: true },
      ],
    },
    {
      group: 'Directories & Security',
      items: [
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
          label: 'Admin Password',
          icon: KeyRound,
          visible: true,
        },
      ],
    },
  ];

  const activeNavLabel =
    navGroups.flatMap((g) => g.items).find((i) => i.id === activeTab)?.label || 'Dashboard';

  // ==================== LOGIN SCREEN (PASSWORD-ONLY) ====================
  if (!currentUser) {
    return (
      <div className="min-h-screen bg-[#F8F5F2] text-[#2D2D2D] font-sans flex flex-col justify-center items-center p-4 sm:p-6">
        <div className="w-full max-w-md bg-white rounded-2xl border border-[#E6E2DE] shadow-xl overflow-hidden">
          <div className="bg-[#2C2C22] text-white px-6 py-6 flex flex-col items-center text-center gap-3">
            <GGMILogo size="md" variant="light" />
            <div>
              <h1 className="text-lg sm:text-xl font-bold tracking-tight">
                GGMI Admin & Content Portal
              </h1>
              <p className="text-xs text-[#DED4C7] mt-1">
                Enter your admin password to access the dashboard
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
              <label htmlFor="admin-login-password" className="block text-xs font-semibold text-[#6B635B]">
                Admin Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#A68B67] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="admin-login-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoFocus
                  autoComplete="current-password"
                  placeholder="Enter admin password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full min-h-[44px] bg-[#F8F5F2] border border-[#E6E2DE] rounded-xl pl-10 pr-11 py-2.5 text-sm text-[#2D2D2D] focus:outline-none focus:border-[#5A5A40]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 text-[#8C8279] hover:text-[#2D2D2D]"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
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

            <div className="pt-3 border-t border-[#E6E2DE] flex items-center justify-center">
              <button
                type="button"
                onClick={onExitAdmin}
                className="min-h-[44px] inline-flex items-center gap-1.5 text-xs font-semibold text-[#5A5A40] hover:text-[#2D2D2D] transition-colors"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Return to GGMI Website</span>
              </button>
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

  const mobileQuickTabs: {
    id: AdminTabType;
    label: string;
    count?: number;
    visible: boolean;
  }[] = [
    { id: 'dashboard', label: 'Overview', visible: true },
    {
      id: 'members',
      label: 'Members',
      count: appState.members.length,
      visible: hasPermission('view_database'),
    },
    {
      id: 'conference',
      label: 'Conference',
      count: appState.conferenceRegistrations.length,
      visible: hasPermission('view_database'),
    },
    {
      id: 'messages',
      label: 'Inbox',
      count: unreadMessages > 0 ? unreadMessages : contactCountFallback(appState.contactMessages?.length),
      visible: true,
    },
    {
      id: 'donations',
      label: 'Donations',
      count: appState.donations.length,
      visible: hasPermission('view_database'),
    },
  ];

  function contactCountFallback(len?: number) {
    return len || 0;
  }

  return (
    <div className="min-h-screen bg-[#F8F5F2] text-[#2D2D2D] font-sans flex flex-col overflow-x-clip">
      {/* Sticky Admin Header */}
      <header className="sticky top-0 z-30 bg-[#2C2C22] text-white border-b border-white/10">
        <div className="max-w-[1440px] mx-auto px-3 sm:px-5 lg:px-6 h-16 flex items-center justify-between gap-2 sm:gap-3">
          <div className="flex items-center gap-2 sm:gap-2.5 min-w-0 flex-1">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open admin navigation"
              className="lg:hidden min-h-[44px] min-w-[44px] rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors shrink-0"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="hidden sm:block shrink-0">
              <GGMILogo size="xs" variant="light" />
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

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <span className="hidden xl:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 text-xs font-medium text-[#F8F5F2]">
              <ShieldCheck className="w-3.5 h-3.5 text-[#A68B67]" />
              <span>GGMI Admin</span>
            </span>

            <button
              type="button"
              onClick={() => handleRefreshRecords(false)}
              disabled={refreshing}
              title="Sync latest registrations & records"
              aria-label="Refresh records"
              className="min-h-[40px] min-w-[40px] px-2.5 sm:px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 text-[#DED4C7] ${refreshing ? 'animate-spin' : ''}`}
              />
              <span className="hidden md:inline">Sync</span>
            </button>

            <button
              type="button"
              onClick={onExitAdmin}
              className="min-h-[40px] px-2.5 sm:px-3.5 py-1.5 rounded-lg bg-[#A68B67] hover:bg-[#937956] text-white text-xs font-bold flex items-center gap-1.5 transition-colors whitespace-nowrap"
            >
              <ArrowLeft className="w-3.5 h-3.5 shrink-0" />
              <span className="hidden min-[420px]:inline">Live Site</span>
            </button>

            <button
              type="button"
              onClick={handleLogout}
              title="Sign Out"
              aria-label="Sign Out"
              className="min-h-[40px] min-w-[40px] px-2.5 sm:px-3 py-1.5 rounded-lg bg-red-500/20 hover:bg-red-500/30 text-red-100 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
            >
              <LogOut className="w-3.5 h-3.5 shrink-0" />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </div>

        {/* Mobile / Tablet Quick-Switch Navigation Strip */}
        <div className="lg:hidden border-t border-white/10 bg-[#25251C] px-3 py-2">
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            {mobileQuickTabs
              .filter((t) => t.visible)
              .map((tab) => {
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => handleSelectTab(tab.id)}
                    className={`min-h-[36px] px-3 py-1 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 flex items-center gap-1.5 transition-colors ${
                      isActive
                        ? 'bg-[#A68B67] text-white'
                        : 'bg-white/10 text-[#DED4C7] hover:bg-white/15'
                    }`}
                  >
                    <span>{tab.label}</span>
                    {typeof tab.count === 'number' && (
                      <span
                        className={`px-1.5 py-0.5 rounded text-[10px] font-bold tabular-nums ${
                          isActive ? 'bg-black/20 text-white' : 'bg-black/25 text-[#F8F5F2]'
                        }`}
                      >
                        {tab.count}
                      </span>
                    )}
                  </button>
                );
              })}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="min-h-[36px] px-3 py-1 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 bg-white/10 text-[#DED4C7] hover:bg-white/15"
            >
              All Tools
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
              <GGMILogo size="xs" variant="dark" />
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
              editingGallery={editingGallery}
              setEditingGallery={setEditingGallery}
              editingDevotional={editingDevotional}
              setEditingDevotional={setEditingDevotional}
              editingLeader={editingLeader}
              setEditingLeader={setEditingLeader}
              editingTestimonial={editingTestimonial}
              setEditingTestimonial={setEditingTestimonial}
              editingFAQ={editingFAQ}
              setEditingFAQ={setEditingFAQ}
            />
          )}

          {DATABASE_TABS.includes(activeTab) && (
            <AdminDatabaseTabs
              activeTab={activeTab}
              appState={appState}
              hasPermission={hasPermission}
              onStateUpdated={onStateUpdated}
              showToast={showToast}
              requestConfirm={requestConfirm}
              exportToGoogleSheets={exportToGoogleSheets}
            />
          )}
        </main>
      </div>

      {/* Google Sheets Export Ready Modal */}
      {sheetsExportModal && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-stone-950/70 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-lg w-full p-5 sm:p-6 space-y-4 border border-[#E6E2DE] shadow-2xl">
            <div className="flex items-start justify-between gap-3 border-b border-[#E6E2DE] pb-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-center shrink-0">
                  <FileSpreadsheet className="w-4 h-4 text-emerald-700" />
                </div>
                <div className="min-w-0">
                  <h4 className="font-bold text-sm sm:text-base text-[#2D2D2D] truncate">
                    Export to Google Sheets
                  </h4>
                  <p className="text-[11px] text-[#6B635B] truncate">
                    {sheetsExportModal.title} · {sheetsExportModal.rowCount} records
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSheetsExportModal(null)}
                aria-label="Close export modal"
                className="min-h-[38px] min-w-[38px] rounded-xl bg-[#F8F5F2] flex items-center justify-center text-[#6B635B] hover:text-[#2D2D2D] shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-3.5 rounded-xl bg-[#F8F5F2] border border-[#E6E2DE] space-y-2 text-xs text-[#2D2D2D]">
              <p className="font-semibold text-emerald-800 flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                <span>Downloaded {sheetsExportModal.filename}</span>
              </p>
              <p className="text-[#6B635B] leading-relaxed">
                {sheetsExportModal.clipboardCopied
                  ? 'All formatted rows are also copied to your clipboard. Open Google Sheets below and press Ctrl+V (or Cmd+V) in cell A1, or upload the downloaded CSV via File > Import.'
                  : 'Click "Copy Rows for Google Sheets" below and paste into cell A1, or upload the downloaded CSV via File > Import in Google Sheets.'}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <a
                href="https://sheets.new"
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[44px] px-4 py-2.5 rounded-xl bg-[#5A5A40] hover:bg-[#484833] text-white text-xs font-bold flex items-center justify-center gap-2 transition-colors"
              >
                <ExternalLink className="w-4 h-4 text-[#A68B67]" />
                <span>Open Google Sheet</span>
              </a>

              <button
                type="button"
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(sheetsExportModal.tsvContent);
                    setSheetsExportModal((prev) =>
                      prev ? { ...prev, clipboardCopied: true } : null
                    );
                    showToast('success', 'Spreadsheet rows copied for Google Sheets.');
                  } catch {
                    showToast('error', 'Clipboard copy was blocked. Use the downloaded CSV file.');
                  }
                }}
                className="min-h-[44px] px-4 py-2.5 rounded-xl bg-[#F1ECE7] hover:bg-[#E6E2DE] text-[#5A5A40] text-xs font-bold flex items-center justify-center gap-2 transition-colors border border-[#DED4C7]"
              >
                <Copy className="w-4 h-4" />
                <span>
                  {sheetsExportModal.clipboardCopied ? 'Rows Copied' : 'Copy Rows'}
                </span>
              </button>
            </div>

            <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#E6E2DE]">
              <button
                type="button"
                onClick={() =>
                  downloadCsvBlob(sheetsExportModal.filename, sheetsExportModal.csvContent)
                }
                className="min-h-[40px] px-3 py-2 rounded-xl text-xs font-semibold text-[#5A5A40] hover:bg-[#F8F5F2] flex items-center gap-1.5"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download CSV Again</span>
              </button>

              <button
                type="button"
                onClick={() => setSheetsExportModal(null)}
                className="min-h-[40px] px-4 py-2 rounded-xl border border-[#E6E2DE] text-xs font-bold text-[#6B635B] hover:bg-[#F8F5F2]"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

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
