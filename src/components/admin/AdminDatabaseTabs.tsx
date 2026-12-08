import React, { useState, useEffect } from 'react';
import { AppStateData, AdminUser, ContactMessage } from '../../types';
import { AdminTabType, ConfirmAction } from './adminTypes';
import {
  replyContactMessage,
  markMessageRead,
  deleteContactMessage,
  deleteMember,
  deleteConferenceRegistration,
  updateVirtualLinks,
  saveAdminUser,
  deleteAdminUser,
} from '../../lib/api';
import {
  Search,
  Download,
  Trash2,
  Reply,
  Send,
  Check,
  Tv,
  UserPlus,
  MessageSquare,
  CheckCheck,
  Users,
  CalendarCheck,
  HeartHandshake,
} from 'lucide-react';

interface AdminDatabaseTabsProps {
  activeTab: AdminTabType;
  appState: AppStateData;
  currentUser: AdminUser;
  hasPermission: (perm: string) => boolean;
  onStateUpdated: (newState: AppStateData) => void;
  showToast: (type: 'success' | 'error' | 'info', text: string) => void;
  requestConfirm: (action: ConfirmAction) => void;
  exportToCSV: (filename: string, rows: any[]) => void;
}

export const AdminDatabaseTabs: React.FC<AdminDatabaseTabsProps> = ({
  activeTab,
  appState,
  currentUser,
  hasPermission,
  onStateUpdated,
  showToast,
  requestConfirm,
  exportToCSV,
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

  // Reply modal state
  const [replyingMessage, setReplyingMessage] = useState<ContactMessage | null>(null);
  const [replyText, setReplyText] = useState('');
  const [replyLoading, setReplyLoading] = useState(false);

  // Virtual links
  const [zoomLink, setZoomLink] = useState(appState.zoomLink || '');
  const [teamsLink, setTeamsLink] = useState(appState.teamsLink || '');
  const [youtubeLive, setYoutubeLive] = useState(appState.youtubeLive || '');
  const [facebookLive, setFacebookLive] = useState(appState.facebookLive || '');
  const [linksSaving, setLinksSaving] = useState(false);

  useEffect(() => {
    setZoomLink(appState.zoomLink || '');
    setTeamsLink(appState.teamsLink || '');
    setYoutubeLive(appState.youtubeLive || '');
    setFacebookLive(appState.facebookLive || '');
  }, [appState.zoomLink, appState.teamsLink, appState.youtubeLive, appState.facebookLive]);

  // Sub-admin creation
  const [newAdmin, setNewAdmin] = useState<Partial<AdminUser>>({
    username: '',
    email: '',
    role: 'Sub Admin',
    permissions: ['post', 'edit', 'upload', 'view_database'],
  });
  const [creatingAdmin, setCreatingAdmin] = useState(false);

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

  const handleSaveVirtualLinks = async (e: React.FormEvent) => {
    e.preventDefault();
    setLinksSaving(true);
    try {
      await updateVirtualLinks({ zoomLink, teamsLink, youtubeLive, facebookLive });
      onStateUpdated({ ...appState, zoomLink, teamsLink, youtubeLive, facebookLive });
      showToast('success', 'Virtual meeting and broadcast links updated.');
    } catch {
      showToast('error', 'Failed to update broadcast links.');
    } finally {
      setLinksSaving(false);
    }
  };

  const handleCreateSubAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAdmin.username?.trim() || !newAdmin.email?.trim()) return;
    setCreatingAdmin(true);
    try {
      const admin = await saveAdminUser({
        ...newAdmin,
        username: newAdmin.username.trim(),
        email: newAdmin.email.trim(),
      });
      onStateUpdated({ ...appState, admins: [...appState.admins, admin] });
      setNewAdmin({
        username: '',
        email: '',
        role: 'Sub Admin',
        permissions: ['post', 'edit', 'upload', 'view_database'],
      });
      showToast('success', `Account '${admin.username}' created (default password: subadmin123).`);
    } catch {
      showToast('error', 'Failed to create admin user.');
    } finally {
      setCreatingAdmin(false);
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
      `${d.donorName} ${d.reference} ${d.designation} ${d.paymentMethod}`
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
                      From: <strong className="text-[#2D2D2D]">{msg.name}</strong> ({msg.email})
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
                  <strong>Recipient:</strong> {replyingMessage.email}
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
    return (
      <div className="space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 flex-1">
            <div className="relative flex-1 max-w-sm">
              <Search className="w-4 h-4 text-[#8C8279] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search by name, phone, ID, zone..."
                value={memberSearch}
                onChange={(e) => setMemberSearch(e.target.value)}
                className="w-full min-h-[40px] bg-[#F8F5F2] border border-[#E6E2DE] rounded-xl pl-9 pr-3 py-2 text-xs text-[#2D2D2D] focus:outline-none focus:border-[#5A5A40]"
              />
            </div>

            <select
              value={memberZoneFilter}
              onChange={(e) => setMemberZoneFilter(e.target.value)}
              className="min-h-[40px] bg-[#F8F5F2] border border-[#E6E2DE] rounded-xl px-3 py-2 text-xs text-[#5A5A40] font-bold"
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
            onClick={() => exportToCSV('GGMI_Registered_Members', filteredMembers)}
            className="min-h-[40px] px-4 py-2 rounded-xl bg-[#5A5A40] hover:bg-[#484833] text-white text-xs font-bold flex items-center justify-center gap-2 whitespace-nowrap shrink-0"
          >
            <Download className="w-4 h-4" />
            <span>Export CSV ({filteredMembers.length})</span>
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
                  className="p-4 rounded-xl border border-[#E6E2DE] bg-[#F8F5F2] space-y-2"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="font-sans text-[11px] font-bold text-[#A68B67] tabular-nums">
                        {m.membershipId}
                      </div>
                      <div className="font-bold text-sm text-[#2D2D2D]">
                        {m.firstName} {m.lastName}
                      </div>
                    </div>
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
                        className="p-2 rounded-lg bg-red-50 text-red-700 border border-red-200"
                        aria-label={`Delete ${m.firstName}`}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                  <div className="text-xs text-[#6B635B] grid grid-cols-2 gap-1.5">
                    <span>Zone: {m.zone}</span>
                    <span className="tabular-nums">Phone: {m.phone}</span>
                    <span>
                      {m.sex}, {m.age} yrs
                    </span>
                    <span>Born-Again: {m.bornAgainStatus}</span>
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
                    <th className="p-3">Marital</th>
                    <th className="p-3">Born-Again</th>
                    {hasPermission('delete') && <th className="p-3 text-right">Actions</th>}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E6E2DE]">
                  {filteredMembers.map((m) => (
                    <tr key={m.id} className="hover:bg-[#F8F5F2] transition-colors">
                      <td className="p-3 font-sans font-bold text-[#A68B67] tabular-nums whitespace-nowrap">
                        {m.membershipId}
                      </td>
                      <td className="p-3 font-bold text-[#2D2D2D]">
                        {m.firstName} {m.lastName}
                      </td>
                      <td className="p-3 tabular-nums">
                        {m.sex}, {m.age}
                      </td>
                      <td className="p-3">{m.zone}</td>
                      <td className="p-3 font-sans tabular-nums whitespace-nowrap">{m.phone}</td>
                      <td className="p-3">{m.maritalStatus}</td>
                      <td className="p-3">{m.bornAgainStatus}</td>
                      {hasPermission('delete') && (
                        <td className="p-3 text-right">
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
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    );
  }

  if (activeTab === 'conference') {
    return (
      <div className="space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-2.5 flex-1">
            <div className="relative flex-1 min-w-[200px] max-w-xs">
              <Search className="w-4 h-4 text-[#8C8279] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search delegates..."
                value={confSearch}
                onChange={(e) => setConfSearch(e.target.value)}
                className="w-full min-h-[40px] bg-[#F8F5F2] border border-[#E6E2DE] rounded-xl pl-9 pr-3 py-2 text-xs text-[#2D2D2D] focus:outline-none focus:border-[#5A5A40]"
              />
            </div>

            <select
              value={confClassFilter}
              onChange={(e) => setConfClassFilter(e.target.value as any)}
              className="min-h-[40px] bg-[#F8F5F2] border border-[#E6E2DE] rounded-xl px-3 py-2 text-xs text-[#5A5A40] font-bold"
            >
              <option value="All">All Study Classes</option>
              <option value="Tiv">Tiv Study Class</option>
              <option value="English">English Study Class</option>
            </select>

            <select
              value={confAccomFilter}
              onChange={(e) => setConfAccomFilter(e.target.value as any)}
              className="min-h-[40px] bg-[#F8F5F2] border border-[#E6E2DE] rounded-xl px-3 py-2 text-xs text-[#5A5A40] font-bold"
            >
              <option value="All">Accommodation: All</option>
              <option value="Yes">Needs Accommodation</option>
              <option value="No">No Accommodation</option>
            </select>
          </div>

          <button
            type="button"
            onClick={() => exportToCSV('GGMI_Conference_Delegates', filteredConfs)}
            className="min-h-[40px] px-4 py-2 rounded-xl bg-[#5A5A40] hover:bg-[#484833] text-white text-xs font-bold flex items-center justify-center gap-2 whitespace-nowrap shrink-0"
          >
            <Download className="w-4 h-4" />
            <span>Export CSV ({filteredConfs.length})</span>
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
                  className="p-4 rounded-xl border border-[#E6E2DE] bg-[#F8F5F2] space-y-2"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="font-sans text-[11px] font-bold text-[#A68B67] tabular-nums">
                        {c.registrationCode}
                      </div>
                      <div className="font-bold text-sm text-[#2D2D2D]">{c.fullName}</div>
                    </div>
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
                        className="p-2 rounded-lg bg-red-50 text-red-700 border border-red-200"
                        aria-label={`Delete ${c.fullName}`}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                  <div className="text-xs text-[#6B635B] grid grid-cols-2 gap-1.5">
                    <span>Class: {c.preferredStudyClass}</span>
                    <span>Accommodation: {c.accommodationNeeds}</span>
                    <span>Zone: {c.zone}</span>
                    <span className="tabular-nums">Phone: {c.phone}</span>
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
                    {hasPermission('delete') && <th className="p-3 text-right">Actions</th>}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E6E2DE]">
                  {filteredConfs.map((c) => (
                    <tr key={c.id} className="hover:bg-[#F8F5F2] transition-colors">
                      <td className="p-3 font-sans font-bold text-[#A68B67] tabular-nums whitespace-nowrap">
                        {c.registrationCode}
                      </td>
                      <td className="p-3 font-bold text-[#2D2D2D]">{c.fullName}</td>
                      <td className="p-3 font-semibold text-[#5A5A40]">
                        {c.preferredStudyClass} Class
                      </td>
                      <td className="p-3">{c.accommodationNeeds}</td>
                      <td className="p-3">{c.zone}</td>
                      <td className="p-3 font-sans tabular-nums whitespace-nowrap">{c.phone}</td>
                      {hasPermission('delete') && (
                        <td className="p-3 text-right">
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
                                      appState.conferenceRegistrations.filter((x) => x.id !== c.id),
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
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    );
  }

  if (activeTab === 'virtualLinks') {
    return (
      <form
        onSubmit={handleSaveVirtualLinks}
        className="bg-[#F8F5F2] p-5 sm:p-6 rounded-xl border border-[#E6E2DE] space-y-4 max-w-2xl"
      >
        <div>
          <h4 className="font-sans font-bold text-[#2D2D2D] text-base flex items-center gap-2">
            <Tv className="w-4 h-4 text-[#A68B67]" />
            <span>Update Zoom, Teams & Stream Links</span>
          </h4>
          <p className="text-xs text-[#6B635B] mt-0.5">
            Changes sync immediately to the Virtual Events & Live Stream section on the site.
          </p>
        </div>

        <div className="space-y-3 text-xs">
          <div>
            <label className="block text-[#6B635B] font-bold mb-1">Zoom Meeting Link</label>
            <input
              type="url"
              placeholder="https://zoom.us/j/..."
              value={zoomLink}
              onChange={(e) => setZoomLink(e.target.value)}
              className="w-full min-h-[40px] bg-white border border-[#E6E2DE] rounded-xl px-3 py-2 text-[#2D2D2D] focus:outline-none focus:border-[#5A5A40]"
            />
          </div>

          <div>
            <label className="block text-[#6B635B] font-bold mb-1">
              Microsoft Teams Meeting Link
            </label>
            <input
              type="url"
              placeholder="https://teams.microsoft.com/..."
              value={teamsLink}
              onChange={(e) => setTeamsLink(e.target.value)}
              className="w-full min-h-[40px] bg-white border border-[#E6E2DE] rounded-xl px-3 py-2 text-[#2D2D2D] focus:outline-none focus:border-[#5A5A40]"
            />
          </div>

          <div>
            <label className="block text-[#6B635B] font-bold mb-1">
              YouTube Live Stream Embed URL
            </label>
            <input
              type="url"
              placeholder="https://www.youtube.com/embed/..."
              value={youtubeLive}
              onChange={(e) => setYoutubeLive(e.target.value)}
              className="w-full min-h-[40px] bg-white border border-[#E6E2DE] rounded-xl px-3 py-2 text-[#2D2D2D] focus:outline-none focus:border-[#5A5A40]"
            />
          </div>

          <div>
            <label className="block text-[#6B635B] font-bold mb-1">
              Facebook Live Broadcast Link
            </label>
            <input
              type="url"
              placeholder="https://facebook.com/..."
              value={facebookLive}
              onChange={(e) => setFacebookLive(e.target.value)}
              className="w-full min-h-[40px] bg-white border border-[#E6E2DE] rounded-xl px-3 py-2 text-[#2D2D2D] focus:outline-none focus:border-[#5A5A40]"
            />
          </div>

          <button
            type="submit"
            disabled={linksSaving}
            className="min-h-[42px] px-5 py-2.5 rounded-xl bg-[#5A5A40] hover:bg-[#484833] disabled:opacity-50 font-bold text-white text-xs"
          >
            {linksSaving ? 'Saving...' : 'Update Broadcast Links'}
          </button>
        </div>
      </form>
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
              onClick={() => exportToCSV('GGMI_Donation_Records', filteredDonations)}
              className="min-h-[40px] px-4 py-2 rounded-xl bg-[#5A5A40] hover:bg-[#484833] text-white text-xs font-bold flex items-center gap-1.5 whitespace-nowrap shrink-0"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export CSV</span>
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
              {filteredDonations.map((d) => (
                <div
                  key={d.id}
                  className="p-4 rounded-xl border border-[#E6E2DE] bg-[#F8F5F2] space-y-1.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-sans text-[11px] font-bold text-[#A68B67] tabular-nums">
                      {d.reference}
                    </span>
                    <span className="font-sans text-sm font-bold text-[#5A5A40] tabular-nums">
                      {d.currency === 'NGN' ? '₦' : '$'}
                      {d.amount.toLocaleString()}
                    </span>
                  </div>
                  <div className="font-bold text-sm text-[#2D2D2D]">{d.donorName}</div>
                  <div className="text-xs text-[#6B635B]">
                    {d.designation} · {d.paymentMethod} ·{' '}
                    <span className="font-sans tabular-nums">{d.date}</span>
                  </div>
                </div>
              ))}
            </div>

            {/* Desktop Table */}
            <div className="hidden md:block overflow-x-auto rounded-xl border border-[#E6E2DE] bg-white">
              <table className="w-full text-left text-xs text-[#2D2D2D]">
                <thead className="bg-[#F1ECE7] text-[#5A5A40] font-bold text-[11px] border-b border-[#E6E2DE]">
                  <tr>
                    <th className="p-3">Reference</th>
                    <th className="p-3">Donor Name</th>
                    <th className="p-3 text-right">Amount</th>
                    <th className="p-3">Designation</th>
                    <th className="p-3">Method</th>
                    <th className="p-3 text-right">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E6E2DE]">
                  {filteredDonations.map((d) => (
                    <tr key={d.id} className="hover:bg-[#F8F5F2] transition-colors">
                      <td className="p-3 font-sans font-bold text-[#A68B67] tabular-nums">
                        {d.reference}
                      </td>
                      <td className="p-3 font-bold text-[#2D2D2D]">{d.donorName}</td>
                      <td className="p-3 text-right text-[#5A5A40] font-bold font-sans tabular-nums">
                        {d.currency === 'NGN' ? '₦' : '$'}
                        {d.amount.toLocaleString()}
                      </td>
                      <td className="p-3">{d.designation}</td>
                      <td className="p-3">{d.paymentMethod}</td>
                      <td className="p-3 text-right font-sans tabular-nums">{d.date}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    );
  }

  if (activeTab === 'admins' && currentUser.role === 'Super Admin') {
    return (
      <div className="space-y-6 max-w-3xl">
        <div className="bg-[#F8F5F2] p-5 sm:p-6 rounded-xl border border-[#E6E2DE] space-y-4">
          <h4 className="font-sans font-bold text-[#2D2D2D] text-base flex items-center gap-2">
            <UserPlus className="w-4 h-4 text-[#A68B67]" />
            <span>Create New Sub-Admin Account</span>
          </h4>

          <form onSubmit={handleCreateSubAdmin} className="space-y-3 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                required
                placeholder="Sub Admin Username *"
                value={newAdmin.username || ''}
                onChange={(e) => setNewAdmin({ ...newAdmin, username: e.target.value })}
                className="min-h-[40px] bg-white border border-[#E6E2DE] rounded-xl px-3 py-2 text-[#2D2D2D]"
              />
              <input
                type="email"
                required
                placeholder="Email Address *"
                value={newAdmin.email || ''}
                onChange={(e) => setNewAdmin({ ...newAdmin, email: e.target.value })}
                className="min-h-[40px] bg-white border border-[#E6E2DE] rounded-xl px-3 py-2 text-[#2D2D2D]"
              />
            </div>

            <div>
              <label className="block text-[#6B635B] font-bold mb-1">Privilege Level</label>
              <select
                value={newAdmin.role}
                onChange={(e) => {
                  const role = e.target.value as AdminUser['role'];
                  setNewAdmin({
                    ...newAdmin,
                    role,
                    permissions:
                      role === 'Sub Admin'
                        ? ['post', 'edit', 'upload', 'view_database']
                        : ['post', 'upload'],
                  });
                }}
                className="w-full min-h-[40px] bg-white border border-[#E6E2DE] rounded-xl px-3 py-2 text-[#2D2D2D]"
              >
                <option value="Sub Admin">Sub Admin (Upload / Post / Edit / View DB)</option>
                <option value="Field Reporter">Field Reporter (Upload / Post)</option>
              </select>
            </div>

            <button
              type="submit"
              disabled={creatingAdmin}
              className="min-h-[42px] px-5 py-2.5 rounded-xl bg-[#5A5A40] hover:bg-[#484833] disabled:opacity-50 font-bold text-white text-xs"
            >
              {creatingAdmin ? 'Creating...' : 'Create Sub-Admin Account'}
            </button>
          </form>
        </div>

        {/* Active Admin Accounts List */}
        <div className="bg-white rounded-xl border border-[#E6E2DE] overflow-hidden">
          <div className="px-4 py-3 bg-[#F8F5F2] border-b border-[#E6E2DE] flex items-center justify-between">
            <h4 className="font-sans font-bold text-sm text-[#2D2D2D]">
              Active Portal Administrators ({appState.admins.length})
            </h4>
          </div>

          <div className="divide-y divide-[#E6E2DE]">
            {appState.admins.map((adm) => (
              <div
                key={adm.id}
                className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2 text-xs">
                    <span className="font-bold text-[#2D2D2D] text-sm">{adm.username}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-semibold text-[#5A5A40]">{adm.role}</span>
                  </div>
                  <div className="text-xs text-[#6B635B] truncate">{adm.email}</div>
                  <div className="text-[11px] text-[#8C8279] mt-0.5">
                    Permissions: {adm.permissions.join(', ')}
                  </div>
                </div>

                {adm.role !== 'Super Admin' && adm.id !== currentUser.id && (
                  <button
                    type="button"
                    onClick={() =>
                      requestConfirm({
                        title: 'Remove Admin Account',
                        message: `Revoke admin access for ${adm.username} (${adm.email})?`,
                        confirmLabel: 'Remove Admin',
                        onConfirm: async () => {
                          await deleteAdminUser(adm.id);
                          onStateUpdated({
                            ...appState,
                            admins: appState.admins.filter((a) => a.id !== adm.id),
                          });
                          showToast('info', `Removed admin '${adm.username}'.`);
                        },
                      })
                    }
                    className="min-h-[38px] px-3 py-1.5 rounded-lg bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 text-xs font-bold flex items-center gap-1.5 self-start sm:self-auto"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Remove</span>
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return null;
};
