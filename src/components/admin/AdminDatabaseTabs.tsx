import React, { useState } from 'react';
import {
  AppStateData,
  ContactMessage,
  Member,
  ConferenceRegistration,
  DonationRecord,
} from '../../types';
import { AdminTabType, ConfirmAction } from './adminTypes';
import {
  replyContactMessage,
  markMessageRead,
  deleteContactMessage,
  deleteMember,
  deleteConferenceRegistration,
  deleteDonation,
  changeAdminPassword,
} from '../../lib/api';
import {
  Search,
  Trash2,
  Reply,
  Send,
  Check,
  KeyRound,
  Lock,
  EyeOff,
  ShieldCheck,
  CheckCircle2,
  MessageSquare,
  CheckCheck,
  Users,
  CalendarCheck,
  HeartHandshake,
  Eye,
  Phone,
  Mail,
  MapPin,
  X,
  FileSpreadsheet,
} from 'lucide-react';

interface AdminDatabaseTabsProps {
  activeTab: AdminTabType;
  appState: AppStateData;
  hasPermission: (perm: string) => boolean;
  onStateUpdated: (newState: AppStateData) => void;
  showToast: (type: 'success' | 'error' | 'info', text: string) => void;
  requestConfirm: (action: ConfirmAction) => void;
  exportToGoogleSheets: (options: {
    title: string;
    filenameBase: string;
    rows: Record<string, unknown>[];
  }) => void;
}

export const AdminDatabaseTabs: React.FC<AdminDatabaseTabsProps> = ({
  activeTab,
  appState,
  hasPermission,
  onStateUpdated,
  showToast,
  requestConfirm,
  exportToGoogleSheets,
}) => {
  // Search & filters
  const [msgSearch, setMsgSearch] = useState('');
  const [msgFilter, setMsgFilter] = useState<'All' | 'Unread' | 'Read' | 'Replied'>('All');
  const [memberSearch, setMemberSearch] = useState('');
  const [memberZoneFilter, setMemberZoneFilter] = useState('All');
  const [confSearch, setConfSearch] = useState('');
  const [confClassFilter, setConfClassFilter] = useState<'All' | 'Tiv' | 'English'>('All');
  const [confAccomFilter, setConfAccomFilter] = useState<'All' | 'Yes' | 'No'>('All');
  const [donationSearch, setDonationSearch] = useState('');
  const [donationDesigFilter, setDonationDesigFilter] = useState('All');

  // Reply & Detail modal state
  const [replyingMessage, setReplyingMessage] = useState<ContactMessage | null>(null);
  const [replyText, setReplyText] = useState('');
  const [replyLoading, setReplyLoading] = useState(false);
  const [selectedMember, setSelectedMember] = useState<Member | null>(null);
  const [selectedDelegate, setSelectedDelegate] = useState<ConferenceRegistration | null>(null);
  const [selectedDonation, setSelectedDonation] = useState<DonationRecord | null>(null);

  // Change Admin Password state
  const [currentPwd, setCurrentPwd] = useState('');
  const [newPwd, setNewPwd] = useState('');
  const [confirmPwd, setConfirmPwd] = useState('');
  const [showCurrentPwd, setShowCurrentPwd] = useState(false);
  const [showNewPwd, setShowNewPwd] = useState(false);
  const [showConfirmPwd, setShowConfirmPwd] = useState(false);
  const [pwdUpdating, setPwdUpdating] = useState(false);
  const [pwdStatus, setPwdStatus] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const contactMsgs = appState.contactMessages || [];
  const unreadCount = contactMsgs.filter((m) => m.status === 'Unread').length;

  const handleMarkRead = async (msg: ContactMessage) => {
    try {
      await markMessageRead(msg.id);
      onStateUpdated({
        ...appState,
        contactMessages: contactMsgs.map((m) =>
          m.id === msg.id ? { ...m, status: 'Read' as const } : m
        ),
      });
      showToast('info', `Marked message from ${msg.name} as read.`);
    } catch {
      showToast('error', 'Failed to update message status.');
    }
  };

  const handleSendReply = async () => {
    if (!replyingMessage || !replyText.trim()) return;
    setReplyLoading(true);
    try {
      const ok = await replyContactMessage(replyingMessage.id, replyText.trim());
      if (!ok) throw new Error('Failed');
      const updatedMessages = contactMsgs.map((m) =>
        m.id === replyingMessage.id
          ? {
              ...m,
              status: 'Replied' as const,
              replyNotes: replyText.trim(),
              repliedAt: new Date().toISOString(),
            }
          : m
      );
      onStateUpdated({ ...appState, contactMessages: updatedMessages });
      showToast('success', `Reply recorded for ${replyingMessage.name}.`);
      setReplyingMessage(null);
      setReplyText('');
    } catch {
      showToast('error', 'Failed to send reply. Please try again.');
    } finally {
      setReplyLoading(false);
    }
  };

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwdStatus(null);
    if (!currentPwd.trim()) {
      setPwdStatus({ type: 'error', message: 'Please enter your current admin password.' });
      return;
    }
    if (newPwd.trim().length < 6) {
      setPwdStatus({ type: 'error', message: 'New password must be at least 6 characters.' });
      return;
    }
    if (newPwd !== confirmPwd) {
      setPwdStatus({ type: 'error', message: 'New password and confirmation do not match.' });
      return;
    }
    setPwdUpdating(true);
    try {
      await changeAdminPassword(currentPwd, newPwd.trim());
      setCurrentPwd('');
      setNewPwd('');
      setConfirmPwd('');
      setPwdStatus({
        type: 'success',
        message: 'Admin password updated successfully. Use your new password on your next sign-in.',
      });
      showToast('success', 'Admin password updated successfully.');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to update admin password.';
      setPwdStatus({ type: 'error', message: msg });
      showToast('error', msg);
    } finally {
      setPwdUpdating(false);
    }
  };

  // Filtered datasets
  const filteredMessages = contactMsgs
    .filter((m) => msgFilter === 'All' || m.status === msgFilter)
    .filter((m) =>
      `${m.name} ${m.email} ${m.subject} ${m.message}`
        .toLowerCase()
        .includes(msgSearch.toLowerCase())
    );

  const uniqueZones = ['All', ...Array.from(new Set(appState.members.map((m) => m.zone)))];
  const filteredMembers = appState.members
    .filter((m) => memberZoneFilter === 'All' || m.zone === memberZoneFilter)
    .filter((m) =>
      `${m.firstName} ${m.lastName} ${m.phone} ${m.zone} ${m.membershipId}`
        .toLowerCase()
        .includes(memberSearch.toLowerCase())
    );

  const filteredConfs = appState.conferenceRegistrations
    .filter((c) => confClassFilter === 'All' || c.preferredStudyClass === confClassFilter)
    .filter((c) => confAccomFilter === 'All' || c.accommodationNeeds === confAccomFilter)
    .filter((c) =>
      `${c.fullName} ${c.phone} ${c.zone} ${c.registrationCode}`
        .toLowerCase()
        .includes(confSearch.toLowerCase())
    );

  const uniqueDesignations = [
    'All',
    ...Array.from(new Set(appState.donations.map((d) => d.designation))),
  ];
  const filteredDonations = appState.donations
    .filter((d) => donationDesigFilter === 'All' || d.designation === donationDesigFilter)
    .filter((d) =>
      `${d.donorName} ${d.email || ''} ${d.phone || ''} ${d.reference} ${d.designation} ${d.paymentMethod}`
        .toLowerCase()
        .includes(donationSearch.toLowerCase())
    );

  if (activeTab === 'messages') {
    return (
      <div className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-lg font-sans font-bold text-[#2D2D2D]">
              Visitor Inquiries & Contact Messages
            </h3>
            <p className="text-xs text-[#6B635B]">
              Filter inquiries, mark messages read, send replies, or clean up old logs
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
            <div className="relative">
              <Search className="w-4 h-4 text-[#8C8279] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search messages..."
                value={msgSearch}
                onChange={(e) => setMsgSearch(e.target.value)}
                className="w-full sm:w-52 min-h-[40px] bg-[#F8F5F2] border border-[#E6E2DE] rounded-xl pl-9 pr-3 py-1.5 text-xs text-[#2D2D2D] focus:outline-none focus:border-[#5A5A40]"
              />
            </div>

            <select
              value={msgFilter}
              onChange={(e) => setMsgFilter(e.target.value as any)}
              className="min-h-[40px] bg-[#F8F5F2] border border-[#E6E2DE] rounded-xl px-3 py-1.5 text-xs text-[#5A5A40] font-bold"
            >
              <option value="All">All Messages ({contactMsgs.length})</option>
              <option value="Unread">Unread ({unreadCount})</option>
              <option value="Read">Read</option>
              <option value="Replied">Replied</option>
            </select>

            <button
              type="button"
              onClick={() =>
                exportToGoogleSheets({
                  title: 'Visitor Inbox Messages',
                  filenameBase: 'GGMI_Inbox_Messages',
                  rows: filteredMessages.map((m) => ({
                    Date: m.createdAt ? new Date(m.createdAt).toLocaleString() : '',
                    'Sender Name': m.name,
                    'Email Address': m.email,
                    'Phone Number': m.phone || '',
                    Subject: m.subject,
                    Message: m.message,
                    Status: m.status,
                    'Admin Reply': m.replyNotes || '',
                    'Replied At': m.repliedAt ? new Date(m.repliedAt).toLocaleString() : '',
                  })),
                })
              }
              className="min-h-[40px] px-3.5 py-1.5 rounded-xl bg-[#5A5A40] hover:bg-[#484833] text-white text-xs font-bold flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0"
            >
              <FileSpreadsheet className="w-4 h-4 text-[#A68B67]" />
              <span>Export to Google Sheets ({filteredMessages.length})</span>
            </button>
          </div>
        </div>

        {filteredMessages.length === 0 ? (
          <div className="p-8 text-center text-xs text-[#8C8279] bg-[#F8F5F2] rounded-xl border border-[#E6E2DE] space-y-2">
            <MessageSquare className="w-6 h-6 mx-auto text-[#A68B67]" />
            <p>No contact messages match the selected filter.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredMessages.map((msg) => (
              <div
                key={msg.id}
                className="bg-[#F8F5F2] p-4 sm:p-5 rounded-xl border border-[#E6E2DE] space-y-3"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#E6E2DE] pb-3">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#6B635B]">
                      <span
                        className={`font-bold ${
                          msg.status === 'Unread'
                            ? 'text-amber-700'
                            : msg.status === 'Replied'
                            ? 'text-emerald-700'
                            : 'text-[#5A5A40]'
                        }`}
                      >
                        {msg.status}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-sans tabular-nums">
                        {new Date(msg.createdAt).toLocaleString()}
                      </span>
                    </div>
                    <h4 className="font-bold text-[#2D2D2D] text-sm mt-0.5 break-words">
                      {msg.subject}
                    </h4>
                    <div className="text-xs text-[#6B635B] mt-0.5 break-words">
                      From: <strong className="text-[#2D2D2D]">{msg.name}</strong> (
                      <a
                        href={`mailto:${msg.email}`}
                        className="text-[#5A5A40] font-semibold hover:underline"
                      >
                        {msg.email}
                      </a>
                      )
                      {msg.phone && ` · ${msg.phone}`}
                    </div>
                  </div>
                </div>

                <p className="text-xs text-[#2D2D2D] bg-white p-3.5 rounded-xl border border-[#E6E2DE] leading-relaxed">
                  "{msg.message}"
                </p>

                {msg.status === 'Replied' && msg.replyNotes && (
                  <div className="bg-[#F1ECE7] p-3 rounded-xl border border-[#DED4C7] space-y-1">
                    <div className="text-[11px] font-bold text-[#5A5A40] flex items-center gap-1.5">
                      <Check className="w-3.5 h-3.5 text-emerald-700" />
                      <span>
                        Admin Reply Sent{' '}
                        {msg.repliedAt ? `(${new Date(msg.repliedAt).toLocaleDateString()})` : ''}
                      </span>
                    </div>
                    <p className="text-xs text-[#6B635B] italic">{msg.replyNotes}</p>
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
                  {msg.status === 'Unread' && (
                    <button
                      type="button"
                      onClick={() => handleMarkRead(msg)}
                      className="min-h-[38px] px-3 py-1.5 rounded-lg bg-white hover:bg-[#F1ECE7] text-[#5A5A40] border border-[#E6E2DE] text-xs font-semibold flex items-center gap-1.5"
                    >
                      <CheckCheck className="w-3.5 h-3.5" />
                      <span>Mark Read</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => {
                      setReplyingMessage(msg);
                      setReplyText(msg.replyNotes || '');
                    }}
                    className="min-h-[38px] px-3.5 py-1.5 rounded-lg bg-[#5A5A40] hover:bg-[#484833] text-white text-xs font-bold flex items-center gap-1.5"
                  >
                    <Reply className="w-3.5 h-3.5" />
                    <span>{msg.status === 'Replied' ? 'Edit Reply' : 'Reply'}</span>
                  </button>

                  {hasPermission('delete') && (
                    <button
                      type="button"
                      onClick={() =>
                        requestConfirm({
                          title: 'Delete Contact Message',
                          message: `Remove inquiry from ${msg.name} ("${msg.subject}")?`,
                          confirmLabel: 'Delete Message',
                          onConfirm: async () => {
                            await deleteContactMessage(msg.id);
                            onStateUpdated({
                              ...appState,
                              contactMessages: contactMsgs.filter((m) => m.id !== msg.id),
                            });
                            showToast('info', 'Message deleted.');
                          },
                        })
                      }
                      aria-label={`Delete message from ${msg.name}`}
                      className="min-h-[38px] min-w-[38px] p-2 rounded-lg bg-red-50 text-red-700 hover:bg-red-100 border border-red-200 flex items-center justify-center"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Reply Modal */}
        {replyingMessage && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-stone-950/70 backdrop-blur-xs">
            <div className="bg-white rounded-2xl max-w-md w-full p-5 sm:p-6 space-y-4 border border-[#E6E2DE] shadow-2xl">
              <div className="flex justify-between items-center border-b border-[#E6E2DE] pb-3">
                <h4 className="font-sans font-bold text-sm text-[#2D2D2D] flex items-center gap-2">
                  <Reply className="w-4 h-4 text-[#A68B67]" />
                  <span>Reply to {replyingMessage.name}</span>
                </h4>
                <button
                  type="button"
                  onClick={() => setReplyingMessage(null)}
                  className="p-1 text-[#8C8279] hover:text-[#2D2D2D]"
                  aria-label="Close reply modal"
                >
                  ✕
                </button>
              </div>

              <div className="text-xs text-[#6B635B] bg-[#F8F5F2] p-3 rounded-xl border border-[#E6E2DE] space-y-1">
                <div>
                  <strong>Recipient:</strong>{' '}
                  <a
                    href={`mailto:${replyingMessage.email}`}
                    className="text-[#5A5A40] font-semibold hover:underline break-all"
                  >
                    {replyingMessage.email}
                  </a>
                </div>
                <div>
                  <strong>Subject:</strong> RE: {replyingMessage.subject}
                </div>
              </div>

              <textarea
                rows={4}
                placeholder="Type official response message..."
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
                className="w-full bg-[#F8F5F2] border border-[#E6E2DE] rounded-xl p-3 text-xs text-[#2D2D2D] focus:outline-none focus:border-[#5A5A40]"
              />

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setReplyingMessage(null)}
                  className="min-h-[40px] px-4 py-2 rounded-xl bg-[#F8F5F2] text-[#6B635B] font-bold text-xs"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleSendReply}
                  disabled={replyLoading || !replyText.trim()}
                  className="min-h-[40px] px-5 py-2 rounded-xl bg-[#5A5A40] hover:bg-[#484833] disabled:opacity-50 text-white font-bold text-xs flex items-center gap-2"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>{replyLoading ? 'Saving...' : 'Save & Send Reply'}</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  if (activeTab === 'members') {
    const baptizedCount = appState.members.filter((m) => Boolean(m.baptized)).length;
    const seekingCount = appState.members.filter((m) => m.bornAgainStatus !== 'Yes').length;
    const activeZonesCount = Math.max(0, uniqueZones.length - 1);

    return (
      <div className="space-y-4">
        {/* Member Tracking Summary Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3">
          <div className="p-3.5 rounded-xl bg-[#F8F5F2] border border-[#E6E2DE]">
            <div className="text-[11px] font-semibold text-[#6B635B]">Total Members</div>
            <div className="text-lg sm:text-xl font-bold text-[#2D2D2D] tabular-nums mt-0.5">
              {appState.members.length}
            </div>
          </div>
          <div className="p-3.5 rounded-xl bg-[#F8F5F2] border border-[#E6E2DE]">
            <div className="text-[11px] font-semibold text-[#6B635B]">Active Zones</div>
            <div className="text-lg sm:text-xl font-bold text-[#5A5A40] tabular-nums mt-0.5">
              {activeZonesCount}
            </div>
          </div>
          <div className="p-3.5 rounded-xl bg-[#F8F5F2] border border-[#E6E2DE]">
            <div className="text-[11px] font-semibold text-[#6B635B]">Water Baptized</div>
            <div className="text-lg sm:text-xl font-bold text-[#5A5A40] tabular-nums mt-0.5">
              {baptizedCount}
            </div>
          </div>
          <div className="p-3.5 rounded-xl bg-[#F8F5F2] border border-[#E6E2DE]">
            <div className="text-[11px] font-semibold text-[#6B635B]">Seeking / Inquirers</div>
            <div className="text-lg sm:text-xl font-bold text-[#A68B67] tabular-nums mt-0.5">
              {seekingCount}
            </div>
          </div>
        </div>

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 flex-1 min-w-0">
            <div className="relative flex-1 min-w-0 sm:max-w-sm">
              <Search className="w-4 h-4 text-[#8C8279] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search by name, phone, ID, zone..."
                value={memberSearch}
                onChange={(e) => setMemberSearch(e.target.value)}
                className="w-full min-h-[42px] bg-[#F8F5F2] border border-[#E6E2DE] rounded-xl pl-9 pr-3 py-2 text-xs text-[#2D2D2D] focus:outline-none focus:border-[#5A5A40]"
              />
            </div>

            <select
              value={memberZoneFilter}
              onChange={(e) => setMemberZoneFilter(e.target.value)}
              className="w-full sm:w-auto min-h-[42px] bg-[#F8F5F2] border border-[#E6E2DE] rounded-xl px-3 py-2 text-xs text-[#5A5A40] font-bold"
            >
              {uniqueZones.map((zone) => (
                <option key={zone} value={zone}>
                  {zone === 'All' ? 'All Zones' : zone}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            onClick={() =>
              exportToGoogleSheets({
                title: 'Members Directory',
                filenameBase: 'GGMI_Registered_Members',
                rows: filteredMembers.map((m) => ({
                  'Membership ID': m.membershipId,
                  'First Name': m.firstName,
                  'Last Name': m.lastName,
                  Sex: m.sex,
                  Age: m.age,
                  'Marital Status': m.maritalStatus,
                  'Zone / Chapter': m.zone,
                  'Phone Number': m.phone,
                  'Email Address': m.email || '',
                  Occupation: m.occupation || '',
                  'Born-Again Status': m.bornAgainStatus,
                  'Born-Again Year': m.bornAgainYear || '',
                  'Water Baptized': m.baptized ? 'Yes' : 'No',
                  'Ministry Skills': m.skills || '',
                  'Notes / Prayer Request': m.notes || '',
                  'Registered At': m.createdAt ? new Date(m.createdAt).toLocaleString() : '',
                })),
              })
            }
            className="min-h-[42px] px-4 py-2 rounded-xl bg-[#5A5A40] hover:bg-[#484833] text-white text-xs font-bold flex items-center justify-center gap-2 whitespace-nowrap shrink-0"
          >
            <FileSpreadsheet className="w-4 h-4 text-[#A68B67]" />
            <span>Export to Google Sheets ({filteredMembers.length})</span>
          </button>
        </div>

        {filteredMembers.length === 0 ? (
          <div className="p-8 text-center text-xs text-[#8C8279] bg-[#F8F5F2] rounded-xl border border-[#E6E2DE] space-y-2">
            <Users className="w-6 h-6 mx-auto text-[#A68B67]" />
            <p>No members match your search or zone filter.</p>
          </div>
        ) : (
          <>
            {/* Mobile Cards */}
            <div className="grid grid-cols-1 gap-3 md:hidden">
              {filteredMembers.map((m) => (
                <div
                  key={m.id}
                  className="p-4 rounded-xl border border-[#E6E2DE] bg-[#F8F5F2] space-y-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="font-sans text-[11px] font-bold text-[#A68B67] tabular-nums">
                        {m.membershipId}
                      </div>
                      <div className="font-bold text-sm text-[#2D2D2D] break-words">
                        {m.firstName} {m.lastName}
                      </div>
                      {m.occupation && (
                        <div className="text-[11px] text-[#6B635B] truncate">{m.occupation}</div>
                      )}
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => setSelectedMember(m)}
                        className="min-h-[40px] px-2.5 py-1.5 rounded-lg bg-white text-[#5A5A40] border border-[#E6E2DE] text-xs font-semibold flex items-center gap-1"
                        aria-label={`View details for ${m.firstName} ${m.lastName}`}
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>Details</span>
                      </button>
                      {hasPermission('delete') && (
                        <button
                          type="button"
                          onClick={() =>
                            requestConfirm({
                              title: 'Delete Member Record',
                              message: `Remove ${m.firstName} ${m.lastName} (${m.membershipId})?`,
                              confirmLabel: 'Delete Member',
                              onConfirm: async () => {
                                await deleteMember(m.id);
                                onStateUpdated({
                                  ...appState,
                                  members: appState.members.filter((x) => x.id !== m.id),
                                });
                                showToast('info', 'Member record deleted.');
                              },
                            })
                          }
                          className="min-h-[40px] min-w-[40px] p-2 rounded-lg bg-red-50 text-red-700 border border-red-200 flex items-center justify-center"
                          aria-label={`Delete ${m.firstName}`}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                  <div className="text-xs text-[#6B635B] grid grid-cols-1 min-[380px]:grid-cols-2 gap-1.5 pt-2 border-t border-[#E6E2DE]">
                    <span className="truncate">Zone: {m.zone}</span>
                    <a
                      href={`tel:${m.phone}`}
                      className="tabular-nums text-[#5A5A40] font-semibold hover:underline truncate"
                    >
                      Tel: {m.phone}
                    </a>
                    <span>
                      {m.sex}, {m.age} yrs · {m.maritalStatus}
                    </span>
                    <span>
                      Faith: {m.bornAgainStatus} · Baptized: {m.baptized ? 'Yes' : 'No'}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            {/* Desktop Table */}
            <div className="hidden md:block overflow-x-auto rounded-xl border border-[#E6E2DE] bg-white">
              <table className="w-full text-left text-xs text-[#2D2D2D]">
                <thead className="bg-[#F1ECE7] text-[#5A5A40] font-bold text-[11px] border-b border-[#E6E2DE]">
                  <tr>
                    <th className="p-3">Member ID</th>
                    <th className="p-3">Full Name</th>
                    <th className="p-3">Sex / Age</th>
                    <th className="p-3">Zone / Chapter</th>
                    <th className="p-3">Phone</th>
                    <th className="p-3">Faith & Baptism</th>
                    <th className="p-3">Registered</th>
                    <th className="p-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E6E2DE]">
                  {filteredMembers.map((m) => (
                    <tr key={m.id} className="hover:bg-[#F8F5F2] transition-colors">
                      <td className="p-3 font-sans font-bold text-[#A68B67] tabular-nums whitespace-nowrap">
                        {m.membershipId}
                      </td>
                      <td className="p-3">
                        <div className="font-bold text-[#2D2D2D]">
                          {m.firstName} {m.lastName}
                        </div>
                        {m.email && (
                          <a
                            href={`mailto:${m.email}`}
                            className="block text-[11px] text-[#5A5A40] hover:underline truncate max-w-[180px]"
                          >
                            {m.email}
                          </a>
                        )}
                      </td>
                      <td className="p-3 tabular-nums whitespace-nowrap">
                        {m.sex}, {m.age} · {m.maritalStatus}
                      </td>
                      <td className="p-3">{m.zone}</td>
                      <td className="p-3 font-sans tabular-nums whitespace-nowrap">{m.phone}</td>
                      <td className="p-3 whitespace-nowrap">
                        {m.bornAgainStatus} · Bapt: {m.baptized ? 'Yes' : 'No'}
                      </td>
                      <td className="p-3 text-[11px] text-[#6B635B] tabular-nums whitespace-nowrap">
                        {m.createdAt ? new Date(m.createdAt).toLocaleDateString() : '—'}
                      </td>
                      <td className="p-3 text-right">
                        <div className="inline-flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => setSelectedMember(m)}
                            className="px-2.5 py-1.5 rounded-lg bg-[#F1ECE7] hover:bg-[#E6E2DE] text-[#5A5A40] font-semibold inline-flex items-center gap-1"
                            aria-label={`View details for ${m.firstName} ${m.lastName}`}
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>View</span>
                          </button>
                          {hasPermission('delete') && (
                            <button
                              type="button"
                              onClick={() =>
                                requestConfirm({
                                  title: 'Delete Member Record',
                                  message: `Remove ${m.firstName} ${m.lastName} (${m.membershipId})?`,
                                  confirmLabel: 'Delete Member',
                                  onConfirm: async () => {
                                    await deleteMember(m.id);
                                    onStateUpdated({
                                      ...appState,
                                      members: appState.members.filter((x) => x.id !== m.id),
                                    });
                                    showToast('info', 'Member record deleted.');
                                  },
                                })
                              }
                              aria-label={`Delete ${m.firstName}`}
                              className="p-1.5 rounded-lg bg-red-50 text-red-700 hover:bg-red-100 border border-red-200"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}

        {/* Member Full Details Modal */}
        {selectedMember && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-3 sm:p-4 bg-stone-950/70 backdrop-blur-xs">
            <div className="bg-white rounded-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-5 sm:p-6 space-y-4 border border-[#E6E2DE] shadow-2xl">
              <div className="flex items-start justify-between gap-3 border-b border-[#E6E2DE] pb-3">
                <div className="min-w-0">
                  <div className="text-xs font-bold text-[#A68B67] tabular-nums">
                    {selectedMember.membershipId}
                  </div>
                  <h4 className="font-sans font-bold text-base sm:text-lg text-[#2D2D2D] break-words">
                    {selectedMember.firstName} {selectedMember.lastName}
                  </h4>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedMember(null)}
                  aria-label="Close member details"
                  className="min-h-[40px] min-w-[40px] rounded-xl bg-[#F8F5F2] flex items-center justify-center text-[#6B635B] hover:text-[#2D2D2D] shrink-0"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="p-3 rounded-xl bg-[#F8F5F2] border border-[#E6E2DE] space-y-1">
                  <div className="text-[11px] font-semibold text-[#6B635B]">Phone Number</div>
                  <a
                    href={`tel:${selectedMember.phone}`}
                    className="font-bold text-[#5A5A40] flex items-center gap-1.5 hover:underline tabular-nums"
                  >
                    <Phone className="w-3.5 h-3.5 text-[#A68B67] shrink-0" />
                    <span>{selectedMember.phone}</span>
                  </a>
                </div>

                <div className="p-3 rounded-xl bg-[#F8F5F2] border border-[#E6E2DE] space-y-1">
                  <div className="text-[11px] font-semibold text-[#6B635B]">Email Address</div>
                  {selectedMember.email ? (
                    <a
                      href={`mailto:${selectedMember.email}`}
                      className="font-bold text-[#5A5A40] flex items-center gap-1.5 hover:underline break-all"
                    >
                      <Mail className="w-3.5 h-3.5 text-[#A68B67] shrink-0" />
                      <span>{selectedMember.email}</span>
                    </a>
                  ) : (
                    <span className="text-[#8C8279]">Not provided</span>
                  )}
                </div>

                <div className="p-3 rounded-xl bg-[#F8F5F2] border border-[#E6E2DE] space-y-1">
                  <div className="text-[11px] font-semibold text-[#6B635B]">Demographics</div>
                  <div className="font-semibold text-[#2D2D2D]">
                    {selectedMember.sex}, Age {selectedMember.age} · {selectedMember.maritalStatus}
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-[#F8F5F2] border border-[#E6E2DE] space-y-1">
                  <div className="text-[11px] font-semibold text-[#6B635B]">Zone / Chapter</div>
                  <div className="font-semibold text-[#2D2D2D] flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-[#A68B67] shrink-0" />
                    <span>{selectedMember.zone}</span>
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-[#F8F5F2] border border-[#E6E2DE] space-y-1">
                  <div className="text-[11px] font-semibold text-[#6B635B]">Occupation / Vocation</div>
                  <div className="font-semibold text-[#2D2D2D]">
                    {selectedMember.occupation || 'Not specified'}
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-[#F8F5F2] border border-[#E6E2DE] space-y-1">
                  <div className="text-[11px] font-semibold text-[#6B635B]">Spiritual Background</div>
                  <div className="font-semibold text-[#2D2D2D]">
                    Born-Again: {selectedMember.bornAgainStatus}
                    {selectedMember.bornAgainYear ? ` (${selectedMember.bornAgainYear})` : ''} · Water Baptized:{' '}
                    {selectedMember.baptized ? 'Yes' : 'No'}
                  </div>
                </div>
              </div>

              {selectedMember.skills && (
                <div className="p-3.5 rounded-xl bg-[#F8F5F2] border border-[#E6E2DE] text-xs space-y-1">
                  <div className="text-[11px] font-semibold text-[#6B635B]">Ministry Skills & Calling</div>
                  <p className="text-[#2D2D2D] leading-relaxed">{selectedMember.skills}</p>
                </div>
              )}

              {selectedMember.notes && (
                <div className="p-3.5 rounded-xl bg-[#F8F5F2] border border-[#E6E2DE] text-xs space-y-1">
                  <div className="text-[11px] font-semibold text-[#6B635B]">Notes & Prayer Request</div>
                  <p className="text-[#2D2D2D] leading-relaxed">{selectedMember.notes}</p>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#E6E2DE] text-xs">
                <span className="text-[#8C8279] tabular-nums">
                  Submitted:{' '}
                  {selectedMember.createdAt
                    ? new Date(selectedMember.createdAt).toLocaleString()
                    : '—'}
                </span>
                <button
                  type="button"
                  onClick={() => setSelectedMember(null)}
                  className="min-h-[40px] px-4 py-2 rounded-xl bg-[#5A5A40] text-white font-bold"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  if (activeTab === 'conference') {
    const englishTotal = appState.conferenceRegistrations.filter(
      (c) => c.preferredStudyClass === 'English'
    ).length;
    const tivTotal = appState.conferenceRegistrations.filter(
      (c) => c.preferredStudyClass === 'Tiv'
    ).length;
    const accomNeededTotal = appState.conferenceRegistrations.filter(
      (c) => c.accommodationNeeds === 'Yes'
    ).length;

    return (
      <div className="space-y-4">
        {/* Conference Tracking Summary Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3">
          <div className="p-3.5 rounded-xl bg-[#F8F5F2] border border-[#E6E2DE]">
            <div className="text-[11px] font-semibold text-[#6B635B]">Total Delegates</div>
            <div className="text-lg sm:text-xl font-bold text-[#2D2D2D] tabular-nums mt-0.5">
              {appState.conferenceRegistrations.length}
            </div>
          </div>
          <div className="p-3.5 rounded-xl bg-[#F8F5F2] border border-[#E6E2DE]">
            <div className="text-[11px] font-semibold text-[#6B635B]">English Study Class</div>
            <div className="text-lg sm:text-xl font-bold text-[#5A5A40] tabular-nums mt-0.5">
              {englishTotal}
            </div>
          </div>
          <div className="p-3.5 rounded-xl bg-[#F8F5F2] border border-[#E6E2DE]">
            <div className="text-[11px] font-semibold text-[#6B635B]">Tiv Study Class</div>
            <div className="text-lg sm:text-xl font-bold text-[#A68B67] tabular-nums mt-0.5">
              {tivTotal}
            </div>
          </div>
          <div className="p-3.5 rounded-xl bg-[#F8F5F2] border border-[#E6E2DE]">
            <div className="text-[11px] font-semibold text-[#6B635B]">Need Accommodation</div>
            <div className="text-lg sm:text-xl font-bold text-[#2D2D2D] tabular-nums mt-0.5">
              {accomNeededTotal}
            </div>
          </div>
        </div>

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-2.5 flex-1 min-w-0">
            <div className="relative flex-1 min-w-0 sm:max-w-xs">
              <Search className="w-4 h-4 text-[#8C8279] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search delegates..."
                value={confSearch}
                onChange={(e) => setConfSearch(e.target.value)}
                className="w-full min-h-[42px] bg-[#F8F5F2] border border-[#E6E2DE] rounded-xl pl-9 pr-3 py-2 text-xs text-[#2D2D2D] focus:outline-none focus:border-[#5A5A40]"
              />
            </div>

            <select
              value={confClassFilter}
              onChange={(e) => setConfClassFilter(e.target.value as any)}
              className="w-full sm:w-auto min-h-[42px] bg-[#F8F5F2] border border-[#E6E2DE] rounded-xl px-3 py-2 text-xs text-[#5A5A40] font-bold"
            >
              <option value="All">All Study Classes</option>
              <option value="Tiv">Tiv Study Class</option>
              <option value="English">English Study Class</option>
            </select>

            <select
              value={confAccomFilter}
              onChange={(e) => setConfAccomFilter(e.target.value as any)}
              className="w-full sm:w-auto min-h-[42px] bg-[#F8F5F2] border border-[#E6E2DE] rounded-xl px-3 py-2 text-xs text-[#5A5A40] font-bold"
            >
              <option value="All">Accommodation: All</option>
              <option value="Yes">Needs Accommodation</option>
              <option value="No">No Accommodation</option>
            </select>
          </div>

          <button
            type="button"
            onClick={() =>
              exportToGoogleSheets({
                title: 'Conference Delegates',
                filenameBase: 'GGMI_Conference_Delegates',
                rows: filteredConfs.map((c) => ({
                  'Pass Code': c.registrationCode,
                  'Full Name': c.fullName,
                  Sex: c.sex,
                  Age: c.age,
                  'Marital Status': c.maritalStatus,
                  'Zone / Assembly': c.zone,
                  'Phone Number': c.phone,
                  'Email Address': c.email || '',
                  'Residential Address': c.address || '',
                  'Preferred Study Class': c.preferredStudyClass,
                  'Accommodation Needed': c.accommodationNeeds,
                  'Special Accommodation Notes': c.specialAccommodationDetails || '',
                  'Emergency Contact': c.emergencyContact || '',
                  'Registered At': c.createdAt ? new Date(c.createdAt).toLocaleString() : '',
                })),
              })
            }
            className="min-h-[42px] px-4 py-2 rounded-xl bg-[#5A5A40] hover:bg-[#484833] text-white text-xs font-bold flex items-center justify-center gap-2 whitespace-nowrap shrink-0"
          >
            <FileSpreadsheet className="w-4 h-4 text-[#A68B67]" />
            <span>Export to Google Sheets ({filteredConfs.length})</span>
          </button>
        </div>

        {filteredConfs.length === 0 ? (
          <div className="p-8 text-center text-xs text-[#8C8279] bg-[#F8F5F2] rounded-xl border border-[#E6E2DE] space-y-2">
            <CalendarCheck className="w-6 h-6 mx-auto text-[#A68B67]" />
            <p>No conference delegates match your filters.</p>
          </div>
        ) : (
          <>
            {/* Mobile Cards */}
            <div className="grid grid-cols-1 gap-3 md:hidden">
              {filteredConfs.map((c) => (
                <div
                  key={c.id}
                  className="p-4 rounded-xl border border-[#E6E2DE] bg-[#F8F5F2] space-y-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="font-sans text-[11px] font-bold text-[#A68B67] tabular-nums">
                        {c.registrationCode}
                      </div>
                      <div className="font-bold text-sm text-[#2D2D2D] break-words">
                        {c.fullName}
                      </div>
                      <div className="text-[11px] font-semibold text-[#5A5A40]">
                        {c.preferredStudyClass} Study Class
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => setSelectedDelegate(c)}
                        className="min-h-[40px] px-2.5 py-1.5 rounded-lg bg-white text-[#5A5A40] border border-[#E6E2DE] text-xs font-semibold flex items-center gap-1"
                        aria-label={`View details for ${c.fullName}`}
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>Details</span>
                      </button>
                      {hasPermission('delete') && (
                        <button
                          type="button"
                          onClick={() =>
                            requestConfirm({
                              title: 'Delete Registration',
                              message: `Remove conference registration for ${c.fullName}?`,
                              confirmLabel: 'Delete Registration',
                              onConfirm: async () => {
                                await deleteConferenceRegistration(c.id);
                                onStateUpdated({
                                  ...appState,
                                  conferenceRegistrations: appState.conferenceRegistrations.filter(
                                    (x) => x.id !== c.id
                                  ),
                                });
                                showToast('info', 'Conference registration removed.');
                              },
                            })
                          }
                          className="min-h-[40px] min-w-[40px] p-2 rounded-lg bg-red-50 text-red-700 border border-red-200 flex items-center justify-center"
                          aria-label={`Delete ${c.fullName}`}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                  <div className="text-xs text-[#6B635B] grid grid-cols-1 min-[380px]:grid-cols-2 gap-1.5 pt-2 border-t border-[#E6E2DE]">
                    <span className="truncate">Zone: {c.zone}</span>
                    <a
                      href={`tel:${c.phone}`}
                      className="tabular-nums text-[#5A5A40] font-semibold hover:underline truncate"
                    >
                      Tel: {c.phone}
                    </a>
                    <span>Accommodation: {c.accommodationNeeds}</span>
                    <span>
                      {c.sex}, {c.age} yrs
                    </span>
                  </div>
                </div>
              ))}
            </div>

            {/* Desktop Table */}
            <div className="hidden md:block overflow-x-auto rounded-xl border border-[#E6E2DE] bg-white">
              <table className="w-full text-left text-xs text-[#2D2D2D]">
                <thead className="bg-[#F1ECE7] text-[#5A5A40] font-bold text-[11px] border-b border-[#E6E2DE]">
                  <tr>
                    <th className="p-3">Pass Code</th>
                    <th className="p-3">Full Name</th>
                    <th className="p-3">Study Class</th>
                    <th className="p-3">Accommodation</th>
                    <th className="p-3">Zone</th>
                    <th className="p-3">Phone</th>
                    <th className="p-3">Registered</th>
                    <th className="p-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E6E2DE]">
                  {filteredConfs.map((c) => (
                    <tr key={c.id} className="hover:bg-[#F8F5F2] transition-colors">
                      <td className="p-3 font-sans font-bold text-[#A68B67] tabular-nums whitespace-nowrap">
                        {c.registrationCode}
                      </td>
                      <td className="p-3">
                        <div className="font-bold text-[#2D2D2D]">{c.fullName}</div>
                        {c.email && (
                          <a
                            href={`mailto:${c.email}`}
                            className="block text-[11px] text-[#5A5A40] hover:underline truncate max-w-[180px]"
                          >
                            {c.email}
                          </a>
                        )}
                      </td>
                      <td className="p-3 font-semibold text-[#5A5A40] whitespace-nowrap">
                        {c.preferredStudyClass} Class
                      </td>
                      <td className="p-3">{c.accommodationNeeds}</td>
                      <td className="p-3">{c.zone}</td>
                      <td className="p-3 font-sans tabular-nums whitespace-nowrap">{c.phone}</td>
                      <td className="p-3 text-[11px] text-[#6B635B] tabular-nums whitespace-nowrap">
                        {c.createdAt ? new Date(c.createdAt).toLocaleDateString() : '—'}
                      </td>
                      <td className="p-3 text-right">
                        <div className="inline-flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => setSelectedDelegate(c)}
                            className="px-2.5 py-1.5 rounded-lg bg-[#F1ECE7] hover:bg-[#E6E2DE] text-[#5A5A40] font-semibold inline-flex items-center gap-1"
                            aria-label={`View details for ${c.fullName}`}
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>View</span>
                          </button>
                          {hasPermission('delete') && (
                            <button
                              type="button"
                              onClick={() =>
                                requestConfirm({
                                  title: 'Delete Registration',
                                  message: `Remove conference registration for ${c.fullName}?`,
                                  confirmLabel: 'Delete Registration',
                                  onConfirm: async () => {
                                    await deleteConferenceRegistration(c.id);
                                    onStateUpdated({
                                      ...appState,
                                      conferenceRegistrations:
                                        appState.conferenceRegistrations.filter(
                                          (x) => x.id !== c.id
                                        ),
                                    });
                                    showToast('info', 'Conference registration removed.');
                                  },
                                })
                              }
                              aria-label={`Delete ${c.fullName}`}
                              className="p-1.5 rounded-lg bg-red-50 text-red-700 hover:bg-red-100 border border-red-200"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}

        {/* Conference Delegate Full Details Modal */}
        {selectedDelegate && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-3 sm:p-4 bg-stone-950/70 backdrop-blur-xs">
            <div className="bg-white rounded-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-5 sm:p-6 space-y-4 border border-[#E6E2DE] shadow-2xl">
              <div className="flex items-start justify-between gap-3 border-b border-[#E6E2DE] pb-3">
                <div className="min-w-0">
                  <div className="text-xs font-bold text-[#A68B67] tabular-nums">
                    {selectedDelegate.registrationCode}
                  </div>
                  <h4 className="font-sans font-bold text-base sm:text-lg text-[#2D2D2D] break-words">
                    {selectedDelegate.fullName}
                  </h4>
                  <div className="text-xs font-semibold text-[#5A5A40]">
                    {selectedDelegate.preferredStudyClass} Study Class Delegate
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedDelegate(null)}
                  aria-label="Close delegate details"
                  className="min-h-[40px] min-w-[40px] rounded-xl bg-[#F8F5F2] flex items-center justify-center text-[#6B635B] hover:text-[#2D2D2D] shrink-0"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="p-3 rounded-xl bg-[#F8F5F2] border border-[#E6E2DE] space-y-1">
                  <div className="text-[11px] font-semibold text-[#6B635B]">Phone Number</div>
                  <a
                    href={`tel:${selectedDelegate.phone}`}
                    className="font-bold text-[#5A5A40] flex items-center gap-1.5 hover:underline tabular-nums"
                  >
                    <Phone className="w-3.5 h-3.5 text-[#A68B67] shrink-0" />
                    <span>{selectedDelegate.phone}</span>
                  </a>
                </div>

                <div className="p-3 rounded-xl bg-[#F8F5F2] border border-[#E6E2DE] space-y-1">
                  <div className="text-[11px] font-semibold text-[#6B635B]">Email Address</div>
                  {selectedDelegate.email ? (
                    <a
                      href={`mailto:${selectedDelegate.email}`}
                      className="font-bold text-[#5A5A40] flex items-center gap-1.5 hover:underline break-all"
                    >
                      <Mail className="w-3.5 h-3.5 text-[#A68B67] shrink-0" />
                      <span>{selectedDelegate.email}</span>
                    </a>
                  ) : (
                    <span className="text-[#8C8279]">Not provided</span>
                  )}
                </div>

                <div className="p-3 rounded-xl bg-[#F8F5F2] border border-[#E6E2DE] space-y-1">
                  <div className="text-[11px] font-semibold text-[#6B635B]">Demographics</div>
                  <div className="font-semibold text-[#2D2D2D]">
                    {selectedDelegate.sex}, Age {selectedDelegate.age} ·{' '}
                    {selectedDelegate.maritalStatus}
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-[#F8F5F2] border border-[#E6E2DE] space-y-1">
                  <div className="text-[11px] font-semibold text-[#6B635B]">Zone / Assembly</div>
                  <div className="font-semibold text-[#2D2D2D] flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-[#A68B67] shrink-0" />
                    <span>{selectedDelegate.zone}</span>
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-[#F8F5F2] border border-[#E6E2DE] space-y-1">
                  <div className="text-[11px] font-semibold text-[#6B635B]">
                    Accommodation Needed
                  </div>
                  <div className="font-semibold text-[#2D2D2D]">
                    {selectedDelegate.accommodationNeeds}
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-[#F8F5F2] border border-[#E6E2DE] space-y-1">
                  <div className="text-[11px] font-semibold text-[#6B635B]">Emergency Contact</div>
                  <div className="font-semibold text-[#2D2D2D]">
                    {selectedDelegate.emergencyContact || 'Not provided'}
                  </div>
                </div>
              </div>

              {selectedDelegate.address && (
                <div className="p-3.5 rounded-xl bg-[#F8F5F2] border border-[#E6E2DE] text-xs space-y-1">
                  <div className="text-[11px] font-semibold text-[#6B635B]">
                    Residential Address
                  </div>
                  <p className="text-[#2D2D2D] leading-relaxed">{selectedDelegate.address}</p>
                </div>
              )}

              {selectedDelegate.specialAccommodationDetails && (
                <div className="p-3.5 rounded-xl bg-[#F8F5F2] border border-[#E6E2DE] text-xs space-y-1">
                  <div className="text-[11px] font-semibold text-[#6B635B]">
                    Special Accommodation Notes
                  </div>
                  <p className="text-[#2D2D2D] leading-relaxed">
                    {selectedDelegate.specialAccommodationDetails}
                  </p>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#E6E2DE] text-xs">
                <span className="text-[#8C8279] tabular-nums">
                  Registered:{' '}
                  {selectedDelegate.createdAt
                    ? new Date(selectedDelegate.createdAt).toLocaleString()
                    : '—'}
                </span>
                <button
                  type="button"
                  onClick={() => setSelectedDelegate(null)}
                  className="min-h-[40px] px-4 py-2 rounded-xl bg-[#5A5A40] text-white font-bold"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  if (activeTab === 'donations') {
    const filteredSum = filteredDonations.reduce((acc, d) => acc + d.amount, 0);
    return (
      <div className="space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 flex-1">
            <div className="relative flex-1 max-w-xs">
              <Search className="w-4 h-4 text-[#8C8279] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search donor or reference..."
                value={donationSearch}
                onChange={(e) => setDonationSearch(e.target.value)}
                className="w-full min-h-[40px] bg-[#F8F5F2] border border-[#E6E2DE] rounded-xl pl-9 pr-3 py-2 text-xs text-[#2D2D2D] focus:outline-none focus:border-[#5A5A40]"
              />
            </div>

            <select
              value={donationDesigFilter}
              onChange={(e) => setDonationDesigFilter(e.target.value)}
              className="min-h-[40px] bg-[#F8F5F2] border border-[#E6E2DE] rounded-xl px-3 py-2 text-xs text-[#5A5A40] font-bold"
            >
              {uniqueDesignations.map((des) => (
                <option key={des} value={des}>
                  {des === 'All' ? 'All Designations' : des}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center justify-between sm:justify-end gap-3">
            <div className="text-xs text-[#6B635B]">
              Filtered Total:{' '}
              <strong className="text-[#5A5A40] font-sans tabular-nums">
                ₦{filteredSum.toLocaleString()}
              </strong>
            </div>

            <button
              type="button"
              onClick={() =>
                exportToGoogleSheets({
                  title: 'Donations & Support Ledger',
                  filenameBase: 'GGMI_Donation_Records',
                  rows: filteredDonations.map((d) => ({
                    Reference: d.reference,
                    'Donor Name': d.donorName,
                    'Email Address': d.email || '',
                    'Phone Number': d.phone || '',
                    Amount: d.amount,
                    Currency: d.currency,
                    Designation: d.designation,
                    'Payment Method': d.paymentMethod,
                    Status: d.status || 'Successful',
                    Date: d.date,
                  })),
                })
              }
              className="min-h-[40px] px-4 py-2 rounded-xl bg-[#5A5A40] hover:bg-[#484833] text-white text-xs font-bold flex items-center gap-1.5 whitespace-nowrap shrink-0"
            >
              <FileSpreadsheet className="w-4 h-4 text-[#A68B67]" />
              <span>Export to Google Sheets ({filteredDonations.length})</span>
            </button>
          </div>
        </div>

        {filteredDonations.length === 0 ? (
          <div className="p-8 text-center text-xs text-[#8C8279] bg-[#F8F5F2] rounded-xl border border-[#E6E2DE] space-y-2">
            <HeartHandshake className="w-6 h-6 mx-auto text-[#A68B67]" />
            <p>No donation records match your criteria.</p>
          </div>
        ) : (
          <>
            {/* Mobile Cards */}
            <div className="grid grid-cols-1 gap-3 md:hidden">
              {filteredDonations.map((d) => {
                const sym = d.currency === 'NGN' ? '₦' : d.currency === 'GBP' ? '£' : '$';
                return (
                  <div
                    key={d.id}
                    className="p-4 rounded-xl border border-[#E6E2DE] bg-[#F8F5F2] space-y-2.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <span className="font-sans text-[11px] font-bold text-[#A68B67] tabular-nums block">
                          {d.reference}
                        </span>
                        <div className="font-bold text-sm text-[#2D2D2D] break-words">
                          {d.donorName}
                        </div>
                      </div>
                      <span className="font-sans text-sm font-bold text-[#5A5A40] tabular-nums shrink-0">
                        {sym}
                        {d.amount.toLocaleString()}
                      </span>
                    </div>

                    <div className="text-xs text-[#6B635B] space-y-1">
                      <div>
                        {d.designation} · {d.paymentMethod} ·{' '}
                        <span className="font-sans tabular-nums">{d.date}</span>
                      </div>
                      {(d.email || d.phone) && (
                        <div className="flex flex-wrap gap-x-3 gap-y-1 text-[11px]">
                          {d.phone && (
                            <a
                              href={`tel:${d.phone}`}
                              className="text-[#5A5A40] font-semibold hover:underline tabular-nums"
                            >
                              {d.phone}
                            </a>
                          )}
                          {d.email && (
                            <a
                              href={`mailto:${d.email}`}
                              className="text-[#5A5A40] font-semibold hover:underline break-all"
                            >
                              {d.email}
                            </a>
                          )}
                        </div>
                      )}
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#E6E2DE]">
                      <span className="text-[11px] font-semibold text-emerald-700">
                        {d.status || 'Successful'}
                      </span>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setSelectedDonation(d)}
                          className="min-h-[38px] px-2.5 py-1.5 rounded-lg bg-white text-[#5A5A40] border border-[#E6E2DE] text-xs font-semibold flex items-center gap-1"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>Details</span>
                        </button>
                        {hasPermission('delete') && (
                          <button
                            type="button"
                            onClick={() =>
                              requestConfirm({
                                title: 'Delete Donation Record',
                                message: `Remove donation record ${d.reference} from ${d.donorName}?`,
                                confirmLabel: 'Delete Record',
                                onConfirm: async () => {
                                  await deleteDonation(d.id);
                                  onStateUpdated({
                                    ...appState,
                                    donations: appState.donations.filter((x) => x.id !== d.id),
                                  });
                                  showToast('info', 'Donation record deleted.');
                                },
                              })
                            }
                            aria-label={`Delete donation ${d.reference}`}
                            className="min-h-[38px] min-w-[38px] p-2 rounded-lg bg-red-50 text-red-700 border border-red-200 flex items-center justify-center"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Desktop Table */}
            <div className="hidden md:block overflow-x-auto rounded-xl border border-[#E6E2DE] bg-white">
              <table className="w-full text-left text-xs text-[#2D2D2D]">
                <thead className="bg-[#F1ECE7] text-[#5A5A40] font-bold text-[11px] border-b border-[#E6E2DE]">
                  <tr>
                    <th className="p-3">Reference</th>
                    <th className="p-3">Donor & Contact</th>
                    <th className="p-3 text-right">Amount</th>
                    <th className="p-3">Designation</th>
                    <th className="p-3">Method</th>
                    <th className="p-3">Status</th>
                    <th className="p-3 text-right">Date</th>
                    <th className="p-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E6E2DE]">
                  {filteredDonations.map((d) => {
                    const sym = d.currency === 'NGN' ? '₦' : d.currency === 'GBP' ? '£' : '$';
                    return (
                      <tr key={d.id} className="hover:bg-[#F8F5F2] transition-colors">
                        <td className="p-3 font-sans font-bold text-[#A68B67] tabular-nums whitespace-nowrap">
                          {d.reference}
                        </td>
                        <td className="p-3">
                          <div className="font-bold text-[#2D2D2D]">{d.donorName}</div>
                          {(d.email || d.phone) && (
                            <div className="text-[11px] text-[#6B635B] space-y-0.5 mt-0.5">
                              {d.email && (
                                <a
                                  href={`mailto:${d.email}`}
                                  className="block text-[#5A5A40] hover:underline truncate max-w-[200px]"
                                >
                                  {d.email}
                                </a>
                              )}
                              {d.phone && (
                                <a
                                  href={`tel:${d.phone}`}
                                  className="block text-[#6B635B] hover:underline tabular-nums"
                                >
                                  {d.phone}
                                </a>
                              )}
                            </div>
                          )}
                        </td>
                        <td className="p-3 text-right text-[#5A5A40] font-bold font-sans tabular-nums whitespace-nowrap">
                          {sym}
                          {d.amount.toLocaleString()}
                        </td>
                        <td className="p-3">{d.designation}</td>
                        <td className="p-3 whitespace-nowrap">{d.paymentMethod}</td>
                        <td className="p-3 text-emerald-700 font-semibold whitespace-nowrap">
                          {d.status || 'Successful'}
                        </td>
                        <td className="p-3 text-right font-sans tabular-nums whitespace-nowrap">
                          {d.date}
                        </td>
                        <td className="p-3 text-right">
                          <div className="inline-flex items-center justify-end gap-1.5">
                            <button
                              type="button"
                              onClick={() => setSelectedDonation(d)}
                              className="px-2.5 py-1.5 rounded-lg bg-[#F1ECE7] hover:bg-[#E6E2DE] text-[#5A5A40] font-semibold inline-flex items-center gap-1"
                              aria-label={`View donation ${d.reference}`}
                            >
                              <Eye className="w-3.5 h-3.5" />
                              <span>View</span>
                            </button>
                            {hasPermission('delete') && (
                              <button
                                type="button"
                                onClick={() =>
                                  requestConfirm({
                                    title: 'Delete Donation Record',
                                    message: `Remove donation record ${d.reference} from ${d.donorName}?`,
                                    confirmLabel: 'Delete Record',
                                    onConfirm: async () => {
                                      await deleteDonation(d.id);
                                      onStateUpdated({
                                        ...appState,
                                        donations: appState.donations.filter((x) => x.id !== d.id),
                                      });
                                      showToast('info', 'Donation record deleted.');
                                    },
                                  })
                                }
                                aria-label={`Delete donation ${d.reference}`}
                                className="p-1.5 rounded-lg bg-red-50 text-red-700 hover:bg-red-100 border border-red-200"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </>
        )}

        {/* Donation Full Details Modal */}
        {selectedDonation && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-3 sm:p-4 bg-stone-950/70 backdrop-blur-xs">
            <div className="bg-white rounded-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-5 sm:p-6 space-y-4 border border-[#E6E2DE] shadow-2xl">
              <div className="flex items-start justify-between gap-3 border-b border-[#E6E2DE] pb-3">
                <div className="min-w-0">
                  <div className="text-xs font-bold text-[#A68B67] tabular-nums">
                    {selectedDonation.reference}
                  </div>
                  <h4 className="font-sans font-bold text-base sm:text-lg text-[#2D2D2D] break-words">
                    {selectedDonation.donorName}
                  </h4>
                  <div className="text-xs font-semibold text-[#5A5A40]">
                    {selectedDonation.designation}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedDonation(null)}
                  aria-label="Close donation details"
                  className="min-h-[40px] min-w-[40px] rounded-xl bg-[#F8F5F2] flex items-center justify-center text-[#6B635B] hover:text-[#2D2D2D] shrink-0"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="p-3 rounded-xl bg-[#F8F5F2] border border-[#E6E2DE] space-y-1">
                  <div className="text-[11px] font-semibold text-[#6B635B]">Amount Pledged</div>
                  <div className="font-bold text-base text-[#5A5A40] tabular-nums">
                    {selectedDonation.currency === 'NGN'
                      ? '₦'
                      : selectedDonation.currency === 'GBP'
                      ? '£'
                      : '$'}
                    {selectedDonation.amount.toLocaleString()} ({selectedDonation.currency})
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-[#F8F5F2] border border-[#E6E2DE] space-y-1">
                  <div className="text-[11px] font-semibold text-[#6B635B]">Transfer Method</div>
                  <div className="font-bold text-[#2D2D2D]">
                    {selectedDonation.paymentMethod} · {selectedDonation.status || 'Successful'}
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-[#F8F5F2] border border-[#E6E2DE] space-y-1">
                  <div className="text-[11px] font-semibold text-[#6B635B]">Phone Number</div>
                  {selectedDonation.phone ? (
                    <a
                      href={`tel:${selectedDonation.phone}`}
                      className="font-bold text-[#5A5A40] flex items-center gap-1.5 hover:underline tabular-nums"
                    >
                      <Phone className="w-3.5 h-3.5 text-[#A68B67] shrink-0" />
                      <span>{selectedDonation.phone}</span>
                    </a>
                  ) : (
                    <span className="text-[#8C8279]">Not provided</span>
                  )}
                </div>

                <div className="p-3 rounded-xl bg-[#F8F5F2] border border-[#E6E2DE] space-y-1">
                  <div className="text-[11px] font-semibold text-[#6B635B]">Email Address</div>
                  {selectedDonation.email ? (
                    <a
                      href={`mailto:${selectedDonation.email}`}
                      className="font-bold text-[#5A5A40] flex items-center gap-1.5 hover:underline break-all"
                    >
                      <Mail className="w-3.5 h-3.5 text-[#A68B67] shrink-0" />
                      <span>{selectedDonation.email}</span>
                    </a>
                  ) : (
                    <span className="text-[#8C8279]">Not provided</span>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#E6E2DE] text-xs">
                <span className="text-[#8C8279] tabular-nums">
                  Recorded Date: {selectedDonation.date}
                </span>
                <button
                  type="button"
                  onClick={() => setSelectedDonation(null)}
                  className="min-h-[40px] px-4 py-2 rounded-xl bg-[#5A5A40] text-white font-bold"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  if (activeTab === 'admins') {
    return (
      <div className="space-y-6 max-w-xl">
        <div className="bg-[#F8F5F2] p-5 sm:p-6 rounded-xl border border-[#E6E2DE] space-y-4">
          <div className="flex items-start gap-3 border-b border-[#E6E2DE] pb-4">
            <div className="w-10 h-10 rounded-xl bg-[#5A5A40] text-white flex items-center justify-center shrink-0">
              <KeyRound className="w-5 h-5 text-[#A68B67]" />
            </div>
            <div>
              <h4 className="font-sans font-bold text-[#2D2D2D] text-base">
                Change Admin Password
              </h4>
              <p className="text-xs text-[#6B635B] mt-0.5">
                Update the password used to sign in to the GGMI Admin Dashboard.
              </p>
            </div>
          </div>

          {pwdStatus && (
            <div
              className={`p-3.5 rounded-xl border text-xs font-medium flex items-start gap-2 ${
                pwdStatus.type === 'success'
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                  : 'bg-red-50 border-red-200 text-red-700'
              }`}
            >
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{pwdStatus.message}</span>
            </div>
          )}

          <form onSubmit={handleUpdatePassword} className="space-y-4 text-xs">
            <div className="space-y-1.5">
              <label htmlFor="admin-current-password" className="block text-[#6B635B] font-bold">
                Current Password *
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#A68B67] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  id="admin-current-password"
                  type={showCurrentPwd ? 'text' : 'password'}
                  required
                  autoComplete="current-password"
                  placeholder="Enter current password"
                  value={currentPwd}
                  onChange={(e) => setCurrentPwd(e.target.value)}
                  className="w-full min-h-[42px] bg-white border border-[#E6E2DE] rounded-xl pl-10 pr-10 py-2 text-xs text-[#2D2D2D] focus:outline-none focus:border-[#5A5A40]"
                />
                <button
                  type="button"
                  onClick={() => setShowCurrentPwd((prev) => !prev)}
                  aria-label={showCurrentPwd ? 'Hide current password' : 'Show current password'}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 text-[#8C8279] hover:text-[#2D2D2D]"
                >
                  {showCurrentPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="admin-new-password" className="block text-[#6B635B] font-bold">
                New Password *
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#A68B67] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  id="admin-new-password"
                  type={showNewPwd ? 'text' : 'password'}
                  required
                  minLength={6}
                  autoComplete="new-password"
                  placeholder="Minimum 6 characters"
                  value={newPwd}
                  onChange={(e) => setNewPwd(e.target.value)}
                  className="w-full min-h-[42px] bg-white border border-[#E6E2DE] rounded-xl pl-10 pr-10 py-2 text-xs text-[#2D2D2D] focus:outline-none focus:border-[#5A5A40]"
                />
                <button
                  type="button"
                  onClick={() => setShowNewPwd((prev) => !prev)}
                  aria-label={showNewPwd ? 'Hide new password' : 'Show new password'}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 text-[#8C8279] hover:text-[#2D2D2D]"
                >
                  {showNewPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="admin-confirm-password" className="block text-[#6B635B] font-bold">
                Confirm New Password *
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#A68B67] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  id="admin-confirm-password"
                  type={showConfirmPwd ? 'text' : 'password'}
                  required
                  minLength={6}
                  autoComplete="new-password"
                  placeholder="Re-enter new password"
                  value={confirmPwd}
                  onChange={(e) => setConfirmPwd(e.target.value)}
                  className="w-full min-h-[42px] bg-white border border-[#E6E2DE] rounded-xl pl-10 pr-10 py-2 text-xs text-[#2D2D2D] focus:outline-none focus:border-[#5A5A40]"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPwd((prev) => !prev)}
                  aria-label={showConfirmPwd ? 'Hide confirm password' : 'Show confirm password'}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 text-[#8C8279] hover:text-[#2D2D2D]"
                >
                  {showConfirmPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={pwdUpdating}
              className="w-full sm:w-auto min-h-[44px] px-6 py-2.5 rounded-xl bg-[#5A5A40] hover:bg-[#484833] disabled:opacity-50 font-bold text-white text-xs flex items-center justify-center gap-2"
            >
              <ShieldCheck className="w-4 h-4 text-[#A68B67]" />
              <span>{pwdUpdating ? 'Updating Password...' : 'Update Admin Password'}</span>
            </button>
          </form>
        </div>
      </div>
    );
  }

  return null;
};
