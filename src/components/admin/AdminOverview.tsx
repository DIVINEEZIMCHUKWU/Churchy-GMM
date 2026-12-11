import React, { useMemo } from 'react';
import { AppStateData } from '../../types';
import { AdminTabType } from './adminTypes';
import {
  Users,
  CalendarCheck,
  MessageSquare,
  HeartHandshake,
  BookOpen,
  Volume2,
  FileText,
  Image as ImageIcon,
  Award,
  Quote,
  ArrowUpRight,
  Clock,
  HelpCircle,
} from 'lucide-react';

interface AdminOverviewProps {
  appState: AppStateData;
  onSelectTab: (tab: AdminTabType, openNew?: boolean) => void;
}

export const AdminOverview: React.FC<AdminOverviewProps> = ({
  appState,
  onSelectTab,
}) => {
  const contactMsgs = appState.contactMessages || [];
  const unreadCount = contactMsgs.filter((m) => m.status === 'Unread').length;
  const repliedCount = contactMsgs.filter((m) => m.status === 'Replied').length;

  const totalDonationsNaira = appState.donations
    .filter((d) => d.currency === 'NGN' || !d.currency)
    .reduce((acc, d) => acc + d.amount, 0);

  const tivCount = appState.conferenceRegistrations.filter(
    (c) => c.preferredStudyClass === 'Tiv'
  ).length;
  const englishCount = appState.conferenceRegistrations.filter(
    (c) => c.preferredStudyClass === 'English'
  ).length;
  const totalConf = appState.conferenceRegistrations.length || 1;

  // Build real recent activity feed from persisted records
  const recentActivity = useMemo(() => {
    const items: {
      id: string;
      type: string;
      title: string;
      subtitle: string;
      timestamp: string;
      tab: AdminTabType;
    }[] = [];

    contactMsgs.slice(0, 4).forEach((m) => {
      items.push({
        id: `msg-${m.id}`,
        type: m.status === 'Unread' ? 'Unread Inquiry' : 'Message',
        title: m.subject || 'General Inquiry',
        subtitle: `${m.name} · ${m.email}`,
        timestamp: m.createdAt,
        tab: 'messages',
      });
    });

    appState.members.slice(0, 4).forEach((m) => {
      items.push({
        id: `mbr-${m.id}`,
        type: 'New Member',
        title: `${m.firstName} ${m.lastName}`,
        subtitle: `${m.zone} · ${m.membershipId}`,
        timestamp: m.createdAt,
        tab: 'members',
      });
    });

    appState.conferenceRegistrations.slice(0, 4).forEach((c) => {
      items.push({
        id: `conf-${c.id}`,
        type: 'Conference Reg',
        title: c.fullName,
        subtitle: `${c.preferredStudyClass} Class · ${c.zone}`,
        timestamp: c.createdAt,
        tab: 'conference',
      });
    });

    appState.donations.slice(0, 4).forEach((d) => {
      items.push({
        id: `don-${d.id}`,
        type: 'Donation',
        title: `${d.currency === 'NGN' ? '₦' : '$'}${d.amount.toLocaleString()} — ${d.donorName}`,
        subtitle: `${d.designation} · ${d.paymentMethod}`,
        timestamp: d.date,
        tab: 'donations',
      });
    });

    return items
      .sort(
        (a, b) =>
          new Date(b.timestamp || 0).getTime() -
          new Date(a.timestamp || 0).getTime()
      )
      .slice(0, 7);
  }, [appState.members, appState.conferenceRegistrations, appState.donations, contactMsgs]);

  // Donation designation breakdown
  const designationBreakdown = useMemo(() => {
    const map = new Map<string, number>();
    appState.donations.forEach((d) => {
      map.set(d.designation, (map.get(d.designation) || 0) + d.amount);
    });
    return Array.from(map.entries()).sort((a, b) => b[1] - a[1]);
  }, [appState.donations]);

  const kpiCards: {
    label: string;
    value: string | number;
    meta: string;
    tab: AdminTabType;
    highlight?: boolean;
  }[] = [
    {
      label: 'Registered Members',
      value: appState.members.length,
      meta: 'View member directory',
      tab: 'members',
    },
    {
      label: 'Conference Delegates',
      value: appState.conferenceRegistrations.length,
      meta: `${englishCount} English · ${tivCount} Tiv`,
      tab: 'conference',
    },
    {
      label: 'Visitor Messages',
      value: contactMsgs.length,
      meta: unreadCount > 0 ? `${unreadCount} unread` : `${repliedCount} replied`,
      tab: 'messages',
      highlight: unreadCount > 0,
    },
    {
      label: 'Total Donations',
      value: `₦${totalDonationsNaira.toLocaleString()}`,
      meta: `${appState.donations.length} logged gifts`,
      tab: 'donations',
    },
    {
      label: 'Repository Resources',
      value: appState.materials.length,
      meta: `${appState.devotionals.length} devotionals`,
      tab: 'literature',
    },
  ];

  const quickActions: {
    label: string;
    tab: AdminTabType;
    openNew?: boolean;
    icon: React.FC<{ className?: string }>;
  }[] = [
    { label: 'Reply Messages', tab: 'messages', icon: MessageSquare },
    { label: 'Post Devotional', tab: 'devotionals', openNew: true, icon: BookOpen },
    { label: 'Upload Sermon', tab: 'audioVideo', openNew: true, icon: Volume2 },
    { label: 'Upload Literature', tab: 'literature', openNew: true, icon: FileText },
    { label: 'Upload Photo', tab: 'gallery', openNew: true, icon: ImageIcon },
    { label: 'Leadership', tab: 'leadership', openNew: true, icon: Award },
    { label: 'Add Testimonial', tab: 'testimonials', openNew: true, icon: Quote },
    { label: 'Manage FAQs', tab: 'faqs', openNew: true, icon: HelpCircle },
  ];

  const latestMembers = useMemo(
    () =>
      [...appState.members]
        .sort(
          (a, b) =>
            new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime()
        )
        .slice(0, 5),
    [appState.members]
  );

  const latestConferences = useMemo(
    () =>
      [...appState.conferenceRegistrations]
        .sort(
          (a, b) =>
            new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime()
        )
        .slice(0, 5),
    [appState.conferenceRegistrations]
  );

  return (
    <div className="space-y-6">
      {/* KPI Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-2.5 sm:gap-3">
        {kpiCards.map((kpi) => (
          <button
            key={kpi.label}
            type="button"
            onClick={() => onSelectTab(kpi.tab)}
            className={`text-left p-3.5 sm:p-4 rounded-xl border transition-colors flex flex-col justify-between gap-2 min-h-[96px] min-w-0 ${
              kpi.highlight
                ? 'bg-amber-50/70 border-amber-300 hover:bg-amber-50'
                : 'bg-[#F8F5F2] border-[#E6E2DE] hover:bg-[#F1ECE7] hover:border-[#A68B67]'
            }`}
          >
            <div className="flex items-center justify-between gap-1.5 w-full min-w-0">
              <span className="text-[11px] font-semibold text-[#6B635B] truncate">
                {kpi.label}
              </span>
              <ArrowUpRight className="w-3.5 h-3.5 text-[#A68B67] shrink-0" />
            </div>
            <div className="text-lg sm:text-2xl font-bold text-[#2D2D2D] font-sans tabular-nums truncate">
              {kpi.value}
            </div>
            <span
              className={`text-[11px] font-medium truncate w-full ${
                kpi.highlight ? 'text-amber-700 font-semibold' : 'text-[#8C8279]'
              }`}
            >
              {kpi.meta}
            </span>
          </button>
        ))}
      </div>

      {/* Live Registrations Tracking Panels */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-5">
        {/* Latest Member Registrations */}
        <div className="bg-white rounded-xl border border-[#E6E2DE] overflow-hidden min-w-0">
          <div className="px-4 py-3 border-b border-[#E6E2DE] bg-[#F8F5F2] flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-sans font-bold text-sm text-[#2D2D2D] flex items-center gap-2 min-w-0">
              <Users className="w-4 h-4 text-[#A68B67] shrink-0" />
              <span className="truncate">Latest Member Registrations</span>
            </h3>
            <button
              type="button"
              onClick={() => onSelectTab('members')}
              className="min-h-[34px] px-2.5 py-1 rounded-lg bg-white border border-[#E6E2DE] hover:border-[#A68B67] text-xs font-semibold text-[#5A5A40] flex items-center gap-1 shrink-0"
            >
              <span>View All ({appState.members.length})</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {latestMembers.length === 0 ? (
            <div className="p-6 text-center text-xs text-[#8C8279]">
              No member registrations recorded yet.
            </div>
          ) : (
            <div className="divide-y divide-[#E6E2DE]">
              {latestMembers.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => onSelectTab('members')}
                  className="w-full px-4 py-3 hover:bg-[#F8F5F2] transition-colors flex items-center justify-between gap-3 text-left"
                >
                  <div className="min-w-0 flex-1 space-y-0.5">
                    <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-[#6B635B]">
                      <span className="font-bold text-[#A68B67] tabular-nums">
                        {m.membershipId}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="truncate">{m.zone}</span>
                    </div>
                    <div className="text-xs sm:text-sm font-bold text-[#2D2D2D] truncate">
                      {m.firstName} {m.lastName}
                    </div>
                    <div className="text-[11px] text-[#6B635B] truncate tabular-nums">
                      {m.phone} · {m.bornAgainStatus}
                    </div>
                  </div>
                  <span className="text-[11px] text-[#8C8279] tabular-nums shrink-0">
                    {m.createdAt ? new Date(m.createdAt).toLocaleDateString() : 'New'}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Latest Conference Delegates */}
        <div className="bg-white rounded-xl border border-[#E6E2DE] overflow-hidden min-w-0">
          <div className="px-4 py-3 border-b border-[#E6E2DE] bg-[#F8F5F2] flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-sans font-bold text-sm text-[#2D2D2D] flex items-center gap-2 min-w-0">
              <CalendarCheck className="w-4 h-4 text-[#A68B67] shrink-0" />
              <span className="truncate">Latest Conference Delegates</span>
            </h3>
            <button
              type="button"
              onClick={() => onSelectTab('conference')}
              className="min-h-[34px] px-2.5 py-1 rounded-lg bg-white border border-[#E6E2DE] hover:border-[#A68B67] text-xs font-semibold text-[#5A5A40] flex items-center gap-1 shrink-0"
            >
              <span>View All ({appState.conferenceRegistrations.length})</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {latestConferences.length === 0 ? (
            <div className="p-6 text-center text-xs text-[#8C8279]">
              No conference registrations recorded yet.
            </div>
          ) : (
            <div className="divide-y divide-[#E6E2DE]">
              {latestConferences.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => onSelectTab('conference')}
                  className="w-full px-4 py-3 hover:bg-[#F8F5F2] transition-colors flex items-center justify-between gap-3 text-left"
                >
                  <div className="min-w-0 flex-1 space-y-0.5">
                    <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-[#6B635B]">
                      <span className="font-bold text-[#A68B67] tabular-nums">
                        {c.registrationCode}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-semibold text-[#5A5A40]">
                        {c.preferredStudyClass} Class
                      </span>
                    </div>
                    <div className="text-xs sm:text-sm font-bold text-[#2D2D2D] truncate">
                      {c.fullName}
                    </div>
                    <div className="text-[11px] text-[#6B635B] truncate tabular-nums">
                      {c.zone} · Accom: {c.accommodationNeeds} · {c.phone}
                    </div>
                  </div>
                  <span className="text-[11px] text-[#8C8279] tabular-nums shrink-0">
                    {c.createdAt ? new Date(c.createdAt).toLocaleDateString() : 'New'}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-[#F8F5F2] p-4 sm:p-5 rounded-xl border border-[#E6E2DE] space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-sans font-bold text-[#2D2D2D] text-sm sm:text-base">
            Quick Content & Management Actions
          </h3>
          <span className="text-xs text-[#6B635B]">
            Jump directly to publish, edit, or manage records
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-6 gap-2.5">
          {quickActions.map((action) => {
            const Icon = action.icon;
            return (
              <button
                key={action.label}
                type="button"
                onClick={() => onSelectTab(action.tab, action.openNew)}
                className="min-h-[44px] min-w-0 px-3 py-2.5 bg-white hover:bg-[#F1ECE7] border border-[#E6E2DE] hover:border-[#A68B67] rounded-xl text-[#2D2D2D] text-xs font-semibold flex items-center gap-2 transition-colors text-left"
              >
                <Icon className="w-4 h-4 text-[#A68B67] shrink-0" />
                <span className="truncate">{action.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 2-Column Live Feed & Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Recent Activity Feed */}
        <div className="lg:col-span-7 bg-white rounded-xl border border-[#E6E2DE] overflow-hidden">
          <div className="px-4 py-3.5 border-b border-[#E6E2DE] bg-[#F8F5F2] flex items-center justify-between">
            <h4 className="font-sans font-bold text-sm text-[#2D2D2D] flex items-center gap-2">
              <Clock className="w-4 h-4 text-[#A68B67]" />
              Recent Portal Activity
            </h4>
            <span className="text-[11px] text-[#6B635B] tabular-nums">
              Latest {recentActivity.length} updates
            </span>
          </div>

          {recentActivity.length === 0 ? (
            <div className="p-8 text-center text-xs text-[#8C8279]">
              No recent submissions or records found yet.
            </div>
          ) : (
            <div className="divide-y divide-[#E6E2DE]">
              {recentActivity.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectTab(item.tab)}
                  className="w-full px-4 py-3 hover:bg-[#F8F5F2] transition-colors flex items-center justify-between gap-3 text-left"
                >
                  <div className="min-w-0 space-y-0.5">
                    <div className="flex items-center gap-2 text-[11px] text-[#6B635B]">
                      <span className="font-semibold text-[#5A5A40]">
                        {item.type}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-sans tabular-nums truncate">
                        {item.timestamp
                          ? new Date(item.timestamp).toLocaleDateString()
                          : 'Recent'}
                      </span>
                    </div>
                    <div className="text-xs sm:text-sm font-bold text-[#2D2D2D] truncate">
                      {item.title}
                    </div>
                    <div className="text-xs text-[#6B635B] truncate">
                      {item.subtitle}
                    </div>
                  </div>
                  <ArrowUpRight className="w-4 h-4 text-[#A68B67] shrink-0" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Ministry Breakdown Summary */}
        <div className="lg:col-span-5 space-y-4">
          {/* Conference Study Class Breakdown */}
          <div className="bg-white rounded-xl border border-[#E6E2DE] p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="font-sans font-bold text-sm text-[#2D2D2D]">
                Conference Study Classes
              </h4>
              <button
                type="button"
                onClick={() => onSelectTab('conference')}
                className="text-xs font-semibold text-[#5A5A40] hover:underline"
              >
                Manage
              </button>
            </div>

            <div className="space-y-2.5 text-xs">
              <div>
                <div className="flex justify-between mb-1">
                  <span className="text-[#6B635B] font-medium">English Study Class</span>
                  <span className="font-sans font-bold text-[#2D2D2D] tabular-nums">
                    {englishCount} ({Math.round((englishCount / totalConf) * 100)}%)
                  </span>
                </div>
                <div className="h-2 bg-[#F1ECE7] rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[#5A5A40] rounded-full"
                    style={{ width: `${Math.round((englishCount / totalConf) * 100)}%` }}
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between mb-1">
                  <span className="text-[#6B635B] font-medium">Tiv Study Class</span>
                  <span className="font-sans font-bold text-[#2D2D2D] tabular-nums">
                    {tivCount} ({Math.round((tivCount / totalConf) * 100)}%)
                  </span>
                </div>
                <div className="h-2 bg-[#F1ECE7] rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[#A68B67] rounded-full"
                    style={{ width: `${Math.round((tivCount / totalConf) * 100)}%` }}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Donations by Designation */}
          <div className="bg-white rounded-xl border border-[#E6E2DE] p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="font-sans font-bold text-sm text-[#2D2D2D] flex items-center gap-1.5">
                <HeartHandshake className="w-4 h-4 text-[#A68B67]" />
                Giving by Designation
              </h4>
              <button
                type="button"
                onClick={() => onSelectTab('donations')}
                className="text-xs font-semibold text-[#5A5A40] hover:underline"
              >
                View Logs
              </button>
            </div>

            {designationBreakdown.length === 0 ? (
              <p className="text-xs text-[#8C8279]">No donations logged yet.</p>
            ) : (
              <div className="divide-y divide-[#E6E2DE] text-xs">
                {designationBreakdown.map(([designation, sum]) => (
                  <div
                    key={designation}
                    className="py-2 flex items-center justify-between gap-2"
                  >
                    <span className="text-[#2D2D2D] font-medium truncate">
                      {designation}
                    </span>
                    <span className="font-sans font-bold text-[#5A5A40] tabular-nums shrink-0">
                      ₦{sum.toLocaleString()}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
