import React, { useState } from 'react';
import {
  AppStateData,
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
import { AdminTabType, ConfirmAction } from './adminTypes';
import { FileUploader } from './FileUploader';
import {
  saveMaterial,
  deleteMaterial,
  saveOutreachReport,
  deleteOutreachReport,
  saveGalleryPhoto,
  deleteGalleryPhoto,
  saveNews,
  deleteNews,
  saveDevotional,
  deleteDevotional,
  saveLeader,
  deleteLeader,
  saveTestimonial,
  deleteTestimonial,
  saveEvent,
  deleteEvent,
  saveFAQ,
  deleteFAQ,
} from '../../lib/api';
import {
  Volume2,
  FileText,
  Users,
  Image as ImageIcon,
  Radio,
  BookOpen,
  Award,
  Quote,
  CalendarCheck,
  HelpCircle,
  Upload,
  Edit,
  Trash2,
  Plus,
  Search,
} from 'lucide-react';

interface AdminContentTabsProps {
  activeTab: AdminTabType;
  appState: AppStateData;
  hasPermission: (perm: string) => boolean;
  onStateUpdated: (newState: AppStateData) => void;
  showToast: (type: 'success' | 'error' | 'info', text: string) => void;
  requestConfirm: (action: ConfirmAction) => void;
  editingMaterial: Partial<GospelMaterial> | null;
  setEditingMaterial: (val: Partial<GospelMaterial> | null) => void;
  editingOutreach: Partial<OutreachReport> | null;
  setEditingOutreach: (val: Partial<OutreachReport> | null) => void;
  editingGallery: Partial<GalleryPhoto> | null;
  setEditingGallery: (val: Partial<GalleryPhoto> | null) => void;
  editingNews: Partial<NewsItem> | null;
  setEditingNews: (val: Partial<NewsItem> | null) => void;
  editingDevotional: Partial<Devotional> | null;
  setEditingDevotional: (val: Partial<Devotional> | null) => void;
  editingLeader: Partial<LeaderProfile> | null;
  setEditingLeader: (val: Partial<LeaderProfile> | null) => void;
  editingTestimonial: Partial<Testimonial> | null;
  setEditingTestimonial: (val: Partial<Testimonial> | null) => void;
  editingEvent: Partial<EventItem> | null;
  setEditingEvent: (val: Partial<EventItem> | null) => void;
  editingFAQ: Partial<FAQItem> | null;
  setEditingFAQ: (val: Partial<FAQItem> | null) => void;
}

export const AdminContentTabs: React.FC<AdminContentTabsProps> = ({
  activeTab,
  appState,
  hasPermission,
  onStateUpdated,
  showToast,
  requestConfirm,
  editingMaterial,
  setEditingMaterial,
  editingOutreach,
  setEditingOutreach,
  editingGallery,
  setEditingGallery,
  editingNews,
  setEditingNews,
  editingDevotional,
  setEditingDevotional,
  editingLeader,
  setEditingLeader,
  editingTestimonial,
  setEditingTestimonial,
  editingEvent,
  setEditingEvent,
  editingFAQ,
  setEditingFAQ,
}) => {
  const [saving, setSaving] = useState(false);
  const [litFilter, setLitFilter] = useState('All');
  const [galleryFilter, setGalleryFilter] = useState('All');
  const [contentSearch, setContentSearch] = useState('');

  const galleryPhotos = appState.galleryPhotos || [];

  const getInitials = (name: string) =>
    name
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((n) => n[0]?.toUpperCase())
      .join('');

  // --- AUDIO & VIDEO SERMONS ---
  if (activeTab === 'audioVideo') {
    const sermons = appState.materials
      .filter((m) => m.category === 'Audio Sermon' || m.category === 'Video Message')
      .filter((m) =>
        `${m.title} ${m.author} ${m.description}`.toLowerCase().includes(contentSearch.toLowerCase())
      );

    return (
      <div className="space-y-6">
        <div className="bg-[#F8F5F2] p-4 sm:p-6 rounded-xl border border-[#E6E2DE] space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h4 className="font-sans font-bold text-[#2D2D2D] text-sm sm:text-base flex items-center gap-2">
              <Volume2 className="w-4 h-4 text-[#A68B67]" />
              <span>
                {editingMaterial?.id ? 'Edit Sermon / Video Message' : 'Upload Audio Sermon or Video Message'}
              </span>
            </h4>
            {editingMaterial && (
              <button
                type="button"
                onClick={() => setEditingMaterial(null)}
                className="text-xs text-[#5A5A40] underline font-semibold"
              >
                Clear Form
              </button>
            )}
          </div>

          <form
            onSubmit={async (e) => {
              e.preventDefault();
              if (!editingMaterial?.title?.trim() || !editingMaterial?.downloadUrl?.trim()) {
                showToast('error', 'Title and audio/video file or URL are required.');
                return;
              }
              setSaving(true);
              try {
                const saved = await saveMaterial({
                  ...editingMaterial,
                  category: editingMaterial.category || 'Audio Sermon',
                  language: editingMaterial.language || 'English',
                  fileType:
                    editingMaterial.category === 'Video Message' ? 'MP4' : 'MP3',
                });
                onStateUpdated({
                  ...appState,
                  materials: [saved, ...appState.materials.filter((m) => m.id !== saved.id)],
                });
                setEditingMaterial(null);
                showToast('success', 'Sermon / Video Message saved.');
              } catch {
                showToast('error', 'Failed to save sermon.');
              } finally {
                setSaving(false);
              }
            }}
            className="space-y-3 text-xs"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[#6B635B] font-bold mb-1">Media Category</label>
                <select
                  value={editingMaterial?.category || 'Audio Sermon'}
                  onChange={(e) =>
                    setEditingMaterial({ ...editingMaterial, category: e.target.value as any })
                  }
                  className="w-full min-h-[40px] bg-white border border-[#E6E2DE] rounded-xl px-3 py-2 text-[#2D2D2D]"
                >
                  <option value="Audio Sermon">Audio Sermon (MP3)</option>
                  <option value="Video Message">Video Message / Documentary (MP4 / YouTube)</option>
                </select>
              </div>
              <div>
                <label className="block text-[#6B635B] font-bold mb-1">Language</label>
                <select
                  value={editingMaterial?.language || 'English'}
                  onChange={(e) =>
                    setEditingMaterial({ ...editingMaterial, language: e.target.value as any })
                  }
                  className="w-full min-h-[40px] bg-white border border-[#E6E2DE] rounded-xl px-3 py-2 text-[#2D2D2D]"
                >
                  <option value="English">English</option>
                  <option value="Tiv">Tiv Language</option>
                  <option value="Both">Bilingual (English & Tiv)</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                required
                placeholder="Sermon / Message Title *"
                value={editingMaterial?.title || ''}
                onChange={(e) => setEditingMaterial({ ...editingMaterial, title: e.target.value })}
                className="min-h-[40px] bg-white border border-[#E6E2DE] rounded-xl px-3 py-2 text-[#2D2D2D]"
              />
              <input
                type="text"
                placeholder="Preacher / Speaker (e.g. Prof. Daniel Vershima Uza)"
                value={editingMaterial?.author || ''}
                onChange={(e) => setEditingMaterial({ ...editingMaterial, author: e.target.value })}
                className="min-h-[40px] bg-white border border-[#E6E2DE] rounded-xl px-3 py-2 text-[#2D2D2D]"
              />
            </div>

            {editingMaterial?.category === 'Video Message' ? (
              <FileUploader
                label="Video File / YouTube Link *"
                accept="video/*"
                value={editingMaterial?.downloadUrl || ''}
                onChange={(url) =>
                  setEditingMaterial({ ...editingMaterial, downloadUrl: url, fileType: 'MP4' })
                }
                placeholder="Upload MP4 video or paste YouTube embed URL..."
                type="video"
              />
            ) : (
              <FileUploader
                label="Audio Sermon MP3 File / URL *"
                accept="audio/*"
                value={editingMaterial?.downloadUrl || ''}
                onChange={(url, _name, size) =>
                  setEditingMaterial({
                    ...editingMaterial,
                    downloadUrl: url,
                    fileType: 'MP3',
                    fileSize: size || editingMaterial?.fileSize || '12 MB',
                  })
                }
                placeholder="Upload MP3 sermon audio file or enter direct audio URL..."
                type="audio"
              />
            )}

            <textarea
              rows={2}
              placeholder="Sermon notes, description, or key scripture references..."
              value={editingMaterial?.description || ''}
              onChange={(e) =>
                setEditingMaterial({ ...editingMaterial, description: e.target.value })
              }
              className="w-full bg-white border border-[#E6E2DE] rounded-xl p-3 text-[#2D2D2D]"
            />

            <button
              type="submit"
              disabled={saving}
              className="min-h-[42px] px-5 py-2.5 rounded-xl bg-[#5A5A40] hover:bg-[#484833] disabled:opacity-50 font-bold text-white text-xs flex items-center gap-2"
            >
              <Upload className="w-4 h-4 text-[#A68B67]" />
              <span>{saving ? 'Saving...' : 'Save Sermon / Video Message'}</span>
            </button>
          </form>
        </div>

        <div className="space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <h4 className="font-bold text-[#2D2D2D] text-xs uppercase tracking-wider">
              Audio & Video Library ({sermons.length})
            </h4>
            <div className="relative w-full sm:w-64">
              <Search className="w-4 h-4 text-[#8C8279] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Filter sermons..."
                value={contentSearch}
                onChange={(e) => setContentSearch(e.target.value)}
                className="w-full min-h-[38px] bg-[#F8F5F2] border border-[#E6E2DE] rounded-xl pl-9 pr-3 py-1.5 text-xs text-[#2D2D2D]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {sermons.map((mat) => (
              <div
                key={mat.id}
                className="bg-[#F8F5F2] p-4 rounded-xl border border-[#E6E2DE] space-y-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="text-[11px] font-semibold text-[#5A5A40]">
                      {mat.category} · {mat.language}
                    </div>
                    <h5 className="font-bold text-[#2D2D2D] text-sm mt-0.5">{mat.title}</h5>
                    <div className="text-xs text-[#6B635B]">Preacher: {mat.author}</div>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => setEditingMaterial(mat)}
                      className="min-h-[36px] min-w-[36px] p-1.5 rounded-lg bg-white text-[#5A5A40] hover:bg-[#F1ECE7] border border-[#E6E2DE] flex items-center justify-center"
                      aria-label={`Edit ${mat.title}`}
                    >
                      <Edit className="w-3.5 h-3.5" />
                    </button>
                    {hasPermission('delete') && (
                      <button
                        type="button"
                        onClick={() =>
                          requestConfirm({
                            title: 'Delete Sermon',
                            message: `Remove '${mat.title}' from the repository?`,
                            confirmLabel: 'Delete Sermon',
                            onConfirm: async () => {
                              await deleteMaterial(mat.id);
                              onStateUpdated({
                                ...appState,
                                materials: appState.materials.filter((m) => m.id !== mat.id),
                              });
                              showToast('info', 'Sermon deleted.');
                            },
                          })
                        }
                        className="min-h-[36px] min-w-[36px] p-1.5 rounded-lg bg-red-50 text-red-700 hover:bg-red-100 border border-red-200 flex items-center justify-center"
                        aria-label={`Delete ${mat.title}`}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                {mat.category === 'Audio Sermon' && mat.downloadUrl && (
                  <audio controls src={mat.downloadUrl} className="w-full h-8 accent-[#5A5A40]" />
                )}
                {mat.category === 'Video Message' &&
                  mat.downloadUrl &&
                  (mat.downloadUrl.includes('youtube') ? (
                    <iframe
                      src={mat.downloadUrl.replace('watch?v=', 'embed/')}
                      className="w-full aspect-video rounded-xl"
                      title={mat.title}
                    />
                  ) : (
                    <video controls src={mat.downloadUrl} className="w-full max-h-40 rounded-xl" />
                  ))}
                <p className="text-xs text-[#6B635B] line-clamp-2">{mat.description}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // --- GOSPEL LITERATURE ---
  if (activeTab === 'literature') {
    const litList = appState.materials
      .filter((m) => m.category !== 'Audio Sermon' && m.category !== 'Video Message')
      .filter((m) => litFilter === 'All' || m.category === litFilter)
      .filter((m) =>
        `${m.title} ${m.author} ${m.description}`.toLowerCase().includes(contentSearch.toLowerCase())
      );

    return (
      <div className="space-y-6">
        <div className="bg-[#F8F5F2] p-4 sm:p-6 rounded-xl border border-[#E6E2DE] space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h4 className="font-sans font-bold text-[#2D2D2D] text-sm sm:text-base flex items-center gap-2">
              <FileText className="w-4 h-4 text-[#A68B67]" />
              <span>
                {editingMaterial?.id
                  ? 'Edit Gospel Literature'
                  : 'Upload Gospel Tract, Book, Journal or Article'}
              </span>
            </h4>
            {editingMaterial && (
              <button
                type="button"
                onClick={() => setEditingMaterial(null)}
                className="text-xs text-[#5A5A40] underline font-semibold"
              >
                Clear Form
              </button>
            )}
          </div>

          <form
            onSubmit={async (e) => {
              e.preventDefault();
              if (!editingMaterial?.title?.trim()) return;
              setSaving(true);
              try {
                const saved = await saveMaterial({
                  ...editingMaterial,
                  category: editingMaterial.category || 'Tract',
                  language: editingMaterial.language || 'Tiv',
                  fileType: editingMaterial.fileType || 'PDF',
                  downloadUrl: editingMaterial.downloadUrl || '#',
                });
                onStateUpdated({
                  ...appState,
                  materials: [saved, ...appState.materials.filter((m) => m.id !== saved.id)],
                });
                setEditingMaterial(null);
                showToast('success', 'Gospel literature saved.');
              } catch {
                showToast('error', 'Failed to save literature.');
              } finally {
                setSaving(false);
              }
            }}
            className="space-y-3 text-xs"
          >
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-[#6B635B] font-bold mb-1">Type of Literature</label>
                <select
                  value={editingMaterial?.category || 'Tract'}
                  onChange={(e) =>
                    setEditingMaterial({ ...editingMaterial, category: e.target.value as any })
                  }
                  className="w-full min-h-[40px] bg-white border border-[#E6E2DE] rounded-xl px-3 py-2 text-[#2D2D2D]"
                >
                  <option value="Tract">Gospel Tract</option>
                  <option value="Book">Mission Book</option>
                  <option value="Journal">GGMI Journal</option>
                  <option value="Article">Spiritual Article</option>
                </select>
              </div>
              <div>
                <label className="block text-[#6B635B] font-bold mb-1">Language</label>
                <select
                  value={editingMaterial?.language || 'Tiv'}
                  onChange={(e) =>
                    setEditingMaterial({ ...editingMaterial, language: e.target.value as any })
                  }
                  className="w-full min-h-[40px] bg-white border border-[#E6E2DE] rounded-xl px-3 py-2 text-[#2D2D2D]"
                >
                  <option value="Tiv">Tiv Language</option>
                  <option value="English">English Language</option>
                  <option value="Both">Bilingual (English & Tiv)</option>
                </select>
              </div>
              <div>
                <label className="block text-[#6B635B] font-bold mb-1">File Format</label>
                <select
                  value={editingMaterial?.fileType || 'PDF'}
                  onChange={(e) =>
                    setEditingMaterial({ ...editingMaterial, fileType: e.target.value as any })
                  }
                  className="w-full min-h-[40px] bg-white border border-[#E6E2DE] rounded-xl px-3 py-2 text-[#2D2D2D]"
                >
                  <option value="PDF">PDF Document</option>
                  <option value="EPUB">EPUB Reader</option>
                  <option value="JPG">JPG Leaflet</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                required
                placeholder="Literature Title (e.g. Msen Sha Ci u Myom u Uma Wou) *"
                value={editingMaterial?.title || ''}
                onChange={(e) => setEditingMaterial({ ...editingMaterial, title: e.target.value })}
                className="min-h-[40px] bg-white border border-[#E6E2DE] rounded-xl px-3 py-2 text-[#2D2D2D]"
              />
              <input
                type="text"
                placeholder="Author / Publisher"
                value={editingMaterial?.author || ''}
                onChange={(e) => setEditingMaterial({ ...editingMaterial, author: e.target.value })}
                className="min-h-[40px] bg-white border border-[#E6E2DE] rounded-xl px-3 py-2 text-[#2D2D2D]"
              />
            </div>

            <FileUploader
              label="Literature PDF / Document File *"
              accept=".pdf,.epub,.doc,.docx,image/*"
              value={editingMaterial?.downloadUrl || ''}
              onChange={(url, _name, size) =>
                setEditingMaterial({
                  ...editingMaterial,
                  downloadUrl: url,
                  fileSize: size || editingMaterial?.fileSize || '2.5 MB',
                })
              }
              placeholder="Upload PDF document or enter download link..."
              type="pdf"
            />

            <textarea
              rows={2}
              placeholder="Summary of gospel tract or book description..."
              value={editingMaterial?.description || ''}
              onChange={(e) =>
                setEditingMaterial({ ...editingMaterial, description: e.target.value })
              }
              className="w-full bg-white border border-[#E6E2DE] rounded-xl p-3 text-[#2D2D2D]"
            />

            <button
              type="submit"
              disabled={saving}
              className="min-h-[42px] px-5 py-2.5 rounded-xl bg-[#5A5A40] hover:bg-[#484833] disabled:opacity-50 font-bold text-white text-xs flex items-center gap-2"
            >
              <Upload className="w-4 h-4 text-[#A68B67]" />
              <span>{saving ? 'Saving...' : 'Save Gospel Literature'}</span>
            </button>
          </form>
        </div>

        <div className="space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <h4 className="font-bold text-[#2D2D2D] text-xs uppercase tracking-wider">
              Literature & Tracts Library ({litList.length})
            </h4>
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                placeholder="Search literature..."
                value={contentSearch}
                onChange={(e) => setContentSearch(e.target.value)}
                className="min-h-[38px] bg-[#F8F5F2] border border-[#E6E2DE] rounded-xl px-3 py-1.5 text-xs text-[#2D2D2D]"
              />
              <select
                value={litFilter}
                onChange={(e) => setLitFilter(e.target.value)}
                className="min-h-[38px] bg-[#F8F5F2] border border-[#E6E2DE] rounded-xl px-3 py-1.5 text-xs text-[#5A5A40] font-bold"
              >
                <option value="All">All Types</option>
                <option value="Tract">Tracts</option>
                <option value="Book">Books</option>
                <option value="Journal">Journals</option>
                <option value="Article">Articles</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {litList.map((lit) => (
              <div
                key={lit.id}
                className="bg-[#F8F5F2] p-4 rounded-xl border border-[#E6E2DE] space-y-3 flex flex-col justify-between"
              >
                <div className="space-y-1.5">
                  <div className="flex justify-between items-start gap-2">
                    <span className="text-[11px] font-semibold text-[#5A5A40]">
                      {lit.category} · {lit.language}
                    </span>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => setEditingMaterial(lit)}
                        className="p-1.5 rounded-lg bg-white text-[#5A5A40] border border-[#E6E2DE]"
                        aria-label={`Edit ${lit.title}`}
                      >
                        <Edit className="w-3.5 h-3.5" />
                      </button>
                      {hasPermission('delete') && (
                        <button
                          type="button"
                          onClick={() =>
                            requestConfirm({
                              title: 'Delete Literature',
                              message: `Remove '${lit.title}'?`,
                              confirmLabel: 'Delete',
                              onConfirm: async () => {
                                await deleteMaterial(lit.id);
                                onStateUpdated({
                                  ...appState,
                                  materials: appState.materials.filter((m) => m.id !== lit.id),
                                });
                                showToast('info', 'Literature deleted.');
                              },
                            })
                          }
                          className="p-1.5 rounded-lg bg-red-50 text-red-700 border border-red-200"
                          aria-label={`Delete ${lit.title}`}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                  <h5 className="font-bold text-[#2D2D2D] text-sm">{lit.title}</h5>
                  <p className="text-xs text-[#6B635B] line-clamp-2">{lit.description}</p>
                </div>

                <div className="pt-2 border-t border-[#E6E2DE] flex justify-between items-center text-[11px] text-[#8C8279] tabular-nums">
                  <span>
                    {lit.fileType} ({lit.fileSize})
                  </span>
                  <span>{lit.downloadsCount} downloads</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // --- OUTREACH REPORTS ---
  if (activeTab === 'outreach') {
    return (
      <div className="space-y-6">
        <div className="bg-[#F8F5F2] p-4 sm:p-6 rounded-xl border border-[#E6E2DE] space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h4 className="font-sans font-bold text-[#2D2D2D] text-sm sm:text-base flex items-center gap-2">
              <Users className="w-4 h-4 text-[#A68B67]" />
              <span>
                {editingOutreach?.id
                  ? 'Edit Outreach Report'
                  : 'Upload Outreach Report & Impact Statistics'}
              </span>
            </h4>
            {editingOutreach && (
              <button
                type="button"
                onClick={() => setEditingOutreach(null)}
                className="text-xs text-[#5A5A40] underline font-semibold"
              >
                Clear Form
              </button>
            )}
          </div>

          <form
            onSubmit={async (e) => {
              e.preventDefault();
              if (!editingOutreach?.title?.trim() || !editingOutreach?.location?.trim()) return;
              setSaving(true);
              try {
                const saved = await saveOutreachReport({
                  ...editingOutreach,
                  soulsReached: Number(editingOutreach.soulsReached || 0),
                  conversions: Number(editingOutreach.conversions || 0),
                  medicalSupportProvided: Number(editingOutreach.medicalSupportProvided || 0),
                  biblesDistributed: Number(editingOutreach.biblesDistributed || 0),
                  baptisms: Number(editingOutreach.baptisms || 0),
                  fieldTestimonials: editingOutreach.fieldTestimonials || [],
                  galleryImages: editingOutreach.galleryImages || [],
                });
                onStateUpdated({
                  ...appState,
                  outreachReports: [
                    saved,
                    ...appState.outreachReports.filter((r) => r.id !== saved.id),
                  ],
                });
                setEditingOutreach(null);
                showToast('success', 'Outreach Report saved.');
              } catch {
                showToast('error', 'Failed to save outreach report.');
              } finally {
                setSaving(false);
              }
            }}
            className="space-y-3 text-xs"
          >
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input
                type="text"
                required
                placeholder="Outreach Title *"
                value={editingOutreach?.title || ''}
                onChange={(e) => setEditingOutreach({ ...editingOutreach, title: e.target.value })}
                className="min-h-[40px] bg-white border border-[#E6E2DE] rounded-xl px-3 py-2 text-[#2D2D2D]"
              />
              <input
                type="text"
                required
                placeholder="Location / Zone *"
                value={editingOutreach?.location || ''}
                onChange={(e) =>
                  setEditingOutreach({ ...editingOutreach, location: e.target.value })
                }
                className="min-h-[40px] bg-white border border-[#E6E2DE] rounded-xl px-3 py-2 text-[#2D2D2D]"
              />
              <input
                type="text"
                placeholder="Period (e.g. June 2026)"
                value={editingOutreach?.period || ''}
                onChange={(e) => setEditingOutreach({ ...editingOutreach, period: e.target.value })}
                className="min-h-[40px] bg-white border border-[#E6E2DE] rounded-xl px-3 py-2 text-[#2D2D2D]"
              />
            </div>

            <div className="bg-white p-3.5 rounded-xl border border-[#E6E2DE] space-y-2">
              <div className="text-[11px] font-bold text-[#A68B67]">Impact Statistics Breakdown</div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block text-[11px] text-[#6B635B] mb-1">Souls Reached</label>
                  <input
                    type="number"
                    placeholder="0"
                    value={editingOutreach?.soulsReached ?? ''}
                    onChange={(e) =>
                      setEditingOutreach({
                        ...editingOutreach,
                        soulsReached: Number(e.target.value),
                      })
                    }
                    className="w-full min-h-[38px] bg-[#F8F5F2] border border-[#E6E2DE] rounded-lg px-2.5 py-1.5 text-xs font-bold tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-[#6B635B] mb-1">Conversions</label>
                  <input
                    type="number"
                    placeholder="0"
                    value={editingOutreach?.conversions ?? ''}
                    onChange={(e) =>
                      setEditingOutreach({
                        ...editingOutreach,
                        conversions: Number(e.target.value),
                      })
                    }
                    className="w-full min-h-[38px] bg-[#F8F5F2] border border-[#E6E2DE] rounded-lg px-2.5 py-1.5 text-xs font-bold tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-[#6B635B] mb-1">Medical Care</label>
                  <input
                    type="number"
                    placeholder="0"
                    value={editingOutreach?.medicalSupportProvided ?? ''}
                    onChange={(e) =>
                      setEditingOutreach({
                        ...editingOutreach,
                        medicalSupportProvided: Number(e.target.value),
                      })
                    }
                    className="w-full min-h-[38px] bg-[#F8F5F2] border border-[#E6E2DE] rounded-lg px-2.5 py-1.5 text-xs font-bold tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-[#6B635B] mb-1">Bibles Given</label>
                  <input
                    type="number"
                    placeholder="0"
                    value={editingOutreach?.biblesDistributed ?? ''}
                    onChange={(e) =>
                      setEditingOutreach({
                        ...editingOutreach,
                        biblesDistributed: Number(e.target.value),
                      })
                    }
                    className="w-full min-h-[38px] bg-[#F8F5F2] border border-[#E6E2DE] rounded-lg px-2.5 py-1.5 text-xs font-bold tabular-nums"
                  />
                </div>
              </div>
            </div>

            <FileUploader
              label="Primary Outreach Photo / Banner"
              accept="image/*"
              value={editingOutreach?.galleryImages?.[0] || ''}
              onChange={(url) =>
                setEditingOutreach({
                  ...editingOutreach,
                  galleryImages: url ? [url, ...(editingOutreach?.galleryImages?.slice(1) || [])] : [],
                })
              }
              placeholder="Upload outreach field photo..."
              type="image"
            />

            <textarea
              rows={3}
              required
              placeholder="Outreach summary and field report details *"
              value={editingOutreach?.summary || ''}
              onChange={(e) => setEditingOutreach({ ...editingOutreach, summary: e.target.value })}
              className="w-full bg-white border border-[#E6E2DE] rounded-xl p-3 text-[#2D2D2D]"
            />

            <button
              type="submit"
              disabled={saving}
              className="min-h-[42px] px-5 py-2.5 rounded-xl bg-[#5A5A40] hover:bg-[#484833] disabled:opacity-50 font-bold text-white text-xs flex items-center gap-2"
            >
              <Upload className="w-4 h-4 text-[#A68B67]" />
              <span>{saving ? 'Saving...' : 'Save Outreach Report'}</span>
            </button>
          </form>
        </div>

        <div className="space-y-4">
          {appState.outreachReports.map((rep) => (
            <div
              key={rep.id}
              className="bg-[#F8F5F2] p-4 sm:p-5 rounded-xl border border-[#E6E2DE] space-y-3"
            >
              <div className="flex justify-between items-start gap-3">
                <div>
                  <h5 className="font-bold text-[#2D2D2D] text-sm sm:text-base">{rep.title}</h5>
                  <div className="text-xs text-[#6B635B]">
                    {rep.location} · {rep.period}
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => setEditingOutreach(rep)}
                    className="p-2 rounded-lg bg-white text-[#5A5A40] border border-[#E6E2DE]"
                    aria-label={`Edit ${rep.title}`}
                  >
                    <Edit className="w-3.5 h-3.5" />
                  </button>
                  {hasPermission('delete') && (
                    <button
                      type="button"
                      onClick={() =>
                        requestConfirm({
                          title: 'Delete Outreach Report',
                          message: `Delete report '${rep.title}'?`,
                          confirmLabel: 'Delete Report',
                          onConfirm: async () => {
                            await deleteOutreachReport(rep.id);
                            onStateUpdated({
                              ...appState,
                              outreachReports: appState.outreachReports.filter((r) => r.id !== rep.id),
                            });
                            showToast('info', 'Outreach report deleted.');
                          },
                        })
                      }
                      className="p-2 rounded-lg bg-red-50 text-red-700 border border-red-200"
                      aria-label={`Delete ${rep.title}`}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 bg-white p-3 rounded-xl border border-[#E6E2DE] text-center tabular-nums">
                <div>
                  <div className="text-sm font-bold text-[#5A5A40]">{rep.soulsReached}</div>
                  <div className="text-[10px] text-[#6B635B]">Souls Reached</div>
                </div>
                <div>
                  <div className="text-sm font-bold text-[#5A5A40]">{rep.conversions}</div>
                  <div className="text-[10px] text-[#6B635B]">Conversions</div>
                </div>
                <div>
                  <div className="text-sm font-bold text-[#5A5A40]">
                    {rep.medicalSupportProvided}
                  </div>
                  <div className="text-[10px] text-[#6B635B]">Medical Patients</div>
                </div>
                <div>
                  <div className="text-sm font-bold text-[#5A5A40]">{rep.biblesDistributed}</div>
                  <div className="text-[10px] text-[#6B635B]">Bibles Given</div>
                </div>
              </div>

              <p className="text-xs text-[#6B635B]">{rep.summary}</p>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // --- PHOTO GALLERY ---
  if (activeTab === 'gallery') {
    const photos = galleryPhotos.filter(
      (g) => galleryFilter === 'All' || g.category === galleryFilter
    );

    return (
      <div className="space-y-6">
        <div className="bg-[#F8F5F2] p-4 sm:p-6 rounded-xl border border-[#E6E2DE] space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h4 className="font-sans font-bold text-[#2D2D2D] text-sm sm:text-base flex items-center gap-2">
              <ImageIcon className="w-4 h-4 text-[#A68B67]" />
              <span>Upload Photo to Gallery</span>
            </h4>
            {editingGallery && (
              <button
                type="button"
                onClick={() => setEditingGallery(null)}
                className="text-xs text-[#5A5A40] underline font-semibold"
              >
                Clear Form
              </button>
            )}
          </div>

          <form
            onSubmit={async (e) => {
              e.preventDefault();
              if (!editingGallery?.title?.trim() || !editingGallery?.imageUrl?.trim()) {
                showToast('error', 'Title and photo file/URL are required.');
                return;
              }
              setSaving(true);
              try {
                const saved = await saveGalleryPhoto({
                  ...editingGallery,
                  category: editingGallery.category || 'Outreach',
                });
                onStateUpdated({
                  ...appState,
                  galleryPhotos: [saved, ...galleryPhotos.filter((g) => g.id !== saved.id)],
                });
                setEditingGallery(null);
                showToast('success', 'Gallery photo saved.');
              } catch {
                showToast('error', 'Failed to upload gallery photo.');
              } finally {
                setSaving(false);
              }
            }}
            className="space-y-3 text-xs"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                required
                placeholder="Photo Title *"
                value={editingGallery?.title || ''}
                onChange={(e) => setEditingGallery({ ...editingGallery, title: e.target.value })}
                className="min-h-[40px] bg-white border border-[#E6E2DE] rounded-xl px-3 py-2 text-[#2D2D2D]"
              />
              <select
                value={editingGallery?.category || 'Outreach'}
                onChange={(e) =>
                  setEditingGallery({ ...editingGallery, category: e.target.value as any })
                }
                className="min-h-[40px] bg-white border border-[#E6E2DE] rounded-xl px-3 py-2 text-[#2D2D2D]"
              >
                <option value="Outreach">Outreach</option>
                <option value="Conference">Conference</option>
                <option value="Medical Mission">Medical Mission</option>
                <option value="Leadership">Leadership</option>
                <option value="Community">Community</option>
                <option value="General">General</option>
              </select>
            </div>

            <FileUploader
              label="Photo File Upload *"
              accept="image/*"
              value={editingGallery?.imageUrl || ''}
              onChange={(url) => setEditingGallery({ ...editingGallery, imageUrl: url })}
              placeholder="Upload photo file or paste image URL..."
              type="image"
            />

            <textarea
              rows={2}
              placeholder="Caption / photo description..."
              value={editingGallery?.caption || ''}
              onChange={(e) => setEditingGallery({ ...editingGallery, caption: e.target.value })}
              className="w-full bg-white border border-[#E6E2DE] rounded-xl p-3 text-[#2D2D2D]"
            />

            <button
              type="submit"
              disabled={saving}
              className="min-h-[42px] px-5 py-2.5 rounded-xl bg-[#5A5A40] hover:bg-[#484833] disabled:opacity-50 font-bold text-white text-xs flex items-center gap-2"
            >
              <Upload className="w-4 h-4 text-[#A68B67]" />
              <span>{saving ? 'Saving...' : 'Upload Photo to Gallery'}</span>
            </button>
          </form>
        </div>

        <div className="space-y-3">
          <div className="flex flex-wrap justify-between items-center gap-2">
            <h4 className="font-bold text-[#2D2D2D] text-xs uppercase tracking-wider">
              Gallery Album ({photos.length})
            </h4>
            <select
              value={galleryFilter}
              onChange={(e) => setGalleryFilter(e.target.value)}
              className="min-h-[38px] bg-[#F8F5F2] border border-[#E6E2DE] rounded-xl px-3 py-1.5 text-xs text-[#5A5A40] font-bold"
            >
              <option value="All">All Categories</option>
              <option value="Outreach">Outreach</option>
              <option value="Conference">Conference</option>
              <option value="Medical Mission">Medical Mission</option>
              <option value="Leadership">Leadership</option>
              <option value="Community">Community</option>
              <option value="General">General</option>
            </select>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 sm:gap-4">
            {photos.map((photo) => (
              <div
                key={photo.id}
                className="bg-[#F8F5F2] rounded-xl border border-[#E6E2DE] overflow-hidden p-2 space-y-2"
              >
                <div className="aspect-square rounded-lg overflow-hidden bg-stone-200 relative">
                  <img
                    src={photo.imageUrl}
                    alt={photo.title}
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                  {hasPermission('delete') && (
                    <button
                      type="button"
                      onClick={() =>
                        requestConfirm({
                          title: 'Delete Photo',
                          message: `Delete photo '${photo.title}'?`,
                          confirmLabel: 'Delete Photo',
                          onConfirm: async () => {
                            await deleteGalleryPhoto(photo.id);
                            onStateUpdated({
                              ...appState,
                              galleryPhotos: galleryPhotos.filter((g) => g.id !== photo.id),
                            });
                            showToast('info', 'Photo deleted.');
                          },
                        })
                      }
                      aria-label={`Delete ${photo.title}`}
                      className="absolute top-1.5 right-1.5 p-1.5 bg-red-600/90 hover:bg-red-700 text-white rounded-full"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  )}
                </div>
                <div className="px-1">
                  <div className="text-[11px] font-semibold text-[#A68B67]">{photo.category}</div>
                  <h5 className="font-bold text-[#2D2D2D] text-xs truncate">{photo.title}</h5>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // --- LATEST NEWS & TICKERS ---
  if (activeTab === 'news') {
    return (
      <div className="space-y-6">
        <div className="bg-[#F8F5F2] p-4 sm:p-6 rounded-xl border border-[#E6E2DE] space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h4 className="font-sans font-bold text-[#2D2D2D] text-sm sm:text-base flex items-center gap-2">
              <Radio className="w-4 h-4 text-[#A68B67]" />
              <span>Post News Item or Urgent Ticker Alert</span>
            </h4>
            {editingNews && (
              <button
                type="button"
                onClick={() => setEditingNews(null)}
                className="text-xs text-[#5A5A40] underline font-semibold"
              >
                Clear Form
              </button>
            )}
          </div>

          <form
            onSubmit={async (e) => {
              e.preventDefault();
              if (!editingNews?.title?.trim() || !editingNews?.snippet?.trim()) return;
              setSaving(true);
              try {
                const saved = await saveNews({
                  ...editingNews,
                  category: editingNews.category || 'General',
                });
                onStateUpdated({
                  ...appState,
                  newsItems: [saved, ...appState.newsItems.filter((n) => n.id !== saved.id)],
                });
                setEditingNews(null);
                showToast('success', 'News item published.');
              } catch {
                showToast('error', 'Failed to save news item.');
              } finally {
                setSaving(false);
              }
            }}
            className="space-y-3 text-xs"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                required
                placeholder="English News Title *"
                value={editingNews?.title || ''}
                onChange={(e) => setEditingNews({ ...editingNews, title: e.target.value })}
                className="min-h-[40px] bg-white border border-[#E6E2DE] rounded-xl px-3 py-2 text-[#2D2D2D]"
              />
              <input
                type="text"
                placeholder="Tiv News Title (Optional)"
                value={editingNews?.tivTitle || ''}
                onChange={(e) => setEditingNews({ ...editingNews, tivTitle: e.target.value })}
                className="min-h-[40px] bg-white border border-[#E6E2DE] rounded-xl px-3 py-2 text-[#2D2D2D]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-center">
              <div>
                <label className="block text-[#6B635B] font-bold mb-1">Category</label>
                <select
                  value={editingNews?.category || 'General'}
                  onChange={(e) =>
                    setEditingNews({ ...editingNews, category: e.target.value as any })
                  }
                  className="w-full min-h-[40px] bg-white border border-[#E6E2DE] rounded-xl px-3 py-2 text-[#2D2D2D]"
                >
                  <option value="Outreach">Outreach</option>
                  <option value="Conference">Conference</option>
                  <option value="General">General News</option>
                  <option value="Urgent Prayer">Urgent Prayer</option>
                </select>
              </div>

              <label className="flex items-center gap-2 cursor-pointer sm:pt-5 min-h-[40px]">
                <input
                  type="checkbox"
                  checked={editingNews?.isTicker || false}
                  onChange={(e) => setEditingNews({ ...editingNews, isTicker: e.target.checked })}
                  className="w-4 h-4 accent-[#5A5A40]"
                />
                <span className="font-bold text-[#2D2D2D]">
                  Display on Top Announcement Ticker
                </span>
              </label>
            </div>

            <textarea
              rows={2}
              required
              placeholder="Short Snippet / Headline *"
              value={editingNews?.snippet || ''}
              onChange={(e) => setEditingNews({ ...editingNews, snippet: e.target.value })}
              className="w-full bg-white border border-[#E6E2DE] rounded-xl p-3 text-[#2D2D2D]"
            />

            <textarea
              rows={3}
              placeholder="Full Article Content..."
              value={editingNews?.content || ''}
              onChange={(e) => setEditingNews({ ...editingNews, content: e.target.value })}
              className="w-full bg-white border border-[#E6E2DE] rounded-xl p-3 text-[#2D2D2D]"
            />

            <FileUploader
              label="Featured News Photo (Optional)"
              accept="image/*"
              value={editingNews?.imageUrl || ''}
              onChange={(url) => setEditingNews({ ...editingNews, imageUrl: url })}
              placeholder="Upload image photo or URL..."
              type="image"
            />

            <button
              type="submit"
              disabled={saving}
              className="min-h-[42px] px-5 py-2.5 rounded-xl bg-[#5A5A40] hover:bg-[#484833] disabled:opacity-50 font-bold text-white text-xs flex items-center gap-2"
            >
              <Upload className="w-4 h-4 text-[#A68B67]" />
              <span>{saving ? 'Saving...' : 'Save News / Ticker Item'}</span>
            </button>
          </form>
        </div>

        <div className="space-y-3">
          {appState.newsItems.map((news) => (
            <div
              key={news.id}
              className="bg-[#F8F5F2] p-4 rounded-xl border border-[#E6E2DE] flex flex-col sm:flex-row sm:items-start justify-between gap-3"
            >
              <div className="space-y-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2 text-[11px] text-[#6B635B]">
                  <span className="font-bold text-[#5A5A40]">{news.category}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-sans tabular-nums">{news.date}</span>
                  {news.isTicker && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="font-bold text-amber-700">Ticker Active</span>
                    </>
                  )}
                </div>
                <h5 className="font-bold text-[#2D2D2D] text-sm">{news.title}</h5>
                <p className="text-xs text-[#6B635B]">{news.snippet}</p>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={async () => {
                    const updated = await saveNews({ ...news, isTicker: !news.isTicker });
                    onStateUpdated({
                      ...appState,
                      newsItems: appState.newsItems.map((n) => (n.id === updated.id ? updated : n)),
                    });
                    showToast(
                      'info',
                      updated.isTicker ? 'Pinned to top news ticker.' : 'Removed from top ticker.'
                    );
                  }}
                  className="min-h-[36px] px-2.5 py-1 rounded-lg bg-white border border-[#E6E2DE] text-[11px] font-semibold text-[#5A5A40] hover:bg-[#F1ECE7]"
                >
                  {news.isTicker ? 'Hide Ticker' : 'Show on Ticker'}
                </button>
                <button
                  type="button"
                  onClick={() => setEditingNews(news)}
                  className="p-2 rounded-lg bg-white border border-[#E6E2DE]"
                  aria-label={`Edit ${news.title}`}
                >
                  <Edit className="w-3.5 h-3.5" />
                </button>
                {hasPermission('delete') && (
                  <button
                    type="button"
                    onClick={() =>
                      requestConfirm({
                        title: 'Delete News Item',
                        message: `Delete news item '${news.title}'?`,
                        confirmLabel: 'Delete',
                        onConfirm: async () => {
                          await deleteNews(news.id);
                          onStateUpdated({
                            ...appState,
                            newsItems: appState.newsItems.filter((n) => n.id !== news.id),
                          });
                          showToast('info', 'News item deleted.');
                        },
                      })
                    }
                    className="p-2 rounded-lg bg-red-50 text-red-700 border border-red-200"
                    aria-label={`Delete ${news.title}`}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // --- DAILY DEVOTIONALS ---
  if (activeTab === 'devotionals') {
    const devList = appState.devotionals.filter((d) =>
      `${d.title} ${d.scriptureRef} ${d.bodyText}`
        .toLowerCase()
        .includes(contentSearch.toLowerCase())
    );

    return (
      <div className="space-y-6">
        <div className="bg-[#F8F5F2] p-4 sm:p-6 rounded-xl border border-[#E6E2DE] space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h4 className="font-sans font-bold text-[#2D2D2D] text-sm sm:text-base flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-[#A68B67]" />
              <span>
                {editingDevotional?.id
                  ? 'Edit Daily Devotional'
                  : 'Post Daily Devotional Exhortation'}
              </span>
            </h4>
            {editingDevotional && (
              <button
                type="button"
                onClick={() => setEditingDevotional(null)}
                className="text-xs text-[#5A5A40] underline font-semibold"
              >
                Clear Form
              </button>
            )}
          </div>

          <form
            onSubmit={async (e) => {
              e.preventDefault();
              if (!editingDevotional?.title?.trim() || !editingDevotional?.bodyText?.trim()) return;
              setSaving(true);
              try {
                const saved = await saveDevotional({
                  ...editingDevotional,
                  date: editingDevotional.date || new Date().toISOString().split('T')[0],
                });
                onStateUpdated({
                  ...appState,
                  devotionals: [saved, ...appState.devotionals.filter((d) => d.id !== saved.id)],
                });
                setEditingDevotional(null);
                showToast('success', 'Daily devotional saved.');
              } catch {
                showToast('error', 'Failed to save devotional.');
              } finally {
                setSaving(false);
              }
            }}
            className="space-y-3 text-xs"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                required
                placeholder="Devotional Title (English) *"
                value={editingDevotional?.title || ''}
                onChange={(e) =>
                  setEditingDevotional({ ...editingDevotional, title: e.target.value })
                }
                className="min-h-[40px] bg-white border border-[#E6E2DE] rounded-xl px-3 py-2 text-[#2D2D2D]"
              />
              <input
                type="text"
                placeholder="Itine M-nger (Tiv Title)"
                value={editingDevotional?.tivTitle || ''}
                onChange={(e) =>
                  setEditingDevotional({ ...editingDevotional, tivTitle: e.target.value })
                }
                className="min-h-[40px] bg-white border border-[#E6E2DE] rounded-xl px-3 py-2 text-[#2D2D2D]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input
                type="text"
                placeholder="Scripture Ref (e.g. Matthew 28:18-20)"
                value={editingDevotional?.scriptureRef || ''}
                onChange={(e) =>
                  setEditingDevotional({ ...editingDevotional, scriptureRef: e.target.value })
                }
                className="min-h-[40px] bg-white border border-[#E6E2DE] rounded-xl px-3 py-2 text-[#2D2D2D]"
              />
              <input
                type="text"
                placeholder="Theme (e.g. World Evangelism)"
                value={editingDevotional?.theme || ''}
                onChange={(e) =>
                  setEditingDevotional({ ...editingDevotional, theme: e.target.value })
                }
                className="min-h-[40px] bg-white border border-[#E6E2DE] rounded-xl px-3 py-2 text-[#2D2D2D]"
              />
              <input
                type="date"
                value={editingDevotional?.date || new Date().toISOString().split('T')[0]}
                onChange={(e) =>
                  setEditingDevotional({ ...editingDevotional, date: e.target.value })
                }
                className="min-h-[40px] bg-white border border-[#E6E2DE] rounded-xl px-3 py-2 text-[#2D2D2D]"
              />
            </div>

            <textarea
              rows={2}
              placeholder="Scripture Text (English)..."
              value={editingDevotional?.scriptureText || ''}
              onChange={(e) =>
                setEditingDevotional({ ...editingDevotional, scriptureText: e.target.value })
              }
              className="w-full bg-white border border-[#E6E2DE] rounded-xl p-3 text-[#2D2D2D]"
            />

            <textarea
              rows={4}
              required
              placeholder="Full Exhortation Body Text (English) *"
              value={editingDevotional?.bodyText || ''}
              onChange={(e) =>
                setEditingDevotional({ ...editingDevotional, bodyText: e.target.value })
              }
              className="w-full bg-white border border-[#E6E2DE] rounded-xl p-3 text-[#2D2D2D]"
            />

            <div className="bg-white p-3.5 rounded-xl border border-[#E6E2DE] space-y-2">
              <div className="text-[11px] font-bold text-[#A68B67]">
                Tiv Language Translations (Optional)
              </div>
              <textarea
                rows={2}
                placeholder="Avur Bibilo sha Zwa Tiv..."
                value={editingDevotional?.tivScriptureText || ''}
                onChange={(e) =>
                  setEditingDevotional({ ...editingDevotional, tivScriptureText: e.target.value })
                }
                className="w-full bg-[#F8F5F2] border border-[#E6E2DE] rounded-lg p-2.5 text-xs"
              />
              <textarea
                rows={2}
                placeholder="M-nger u Aond Oron sha Zwa Tiv..."
                value={editingDevotional?.tivBodyText || ''}
                onChange={(e) =>
                  setEditingDevotional({ ...editingDevotional, tivBodyText: e.target.value })
                }
                className="w-full bg-[#F8F5F2] border border-[#E6E2DE] rounded-lg p-2.5 text-xs"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                placeholder="Key Takeaway"
                value={editingDevotional?.keyTakeaway || ''}
                onChange={(e) =>
                  setEditingDevotional({ ...editingDevotional, keyTakeaway: e.target.value })
                }
                className="min-h-[40px] bg-white border border-[#E6E2DE] rounded-xl px-3 py-2 text-[#2D2D2D]"
              />
              <input
                type="text"
                placeholder="Today's Prayer Point"
                value={editingDevotional?.prayerPoint || ''}
                onChange={(e) =>
                  setEditingDevotional({ ...editingDevotional, prayerPoint: e.target.value })
                }
                className="min-h-[40px] bg-white border border-[#E6E2DE] rounded-xl px-3 py-2 text-[#2D2D2D]"
              />
            </div>

            <FileUploader
              label="Devotional Audio Exhortation MP3 (Optional)"
              accept="audio/*"
              value={editingDevotional?.audioUrl || ''}
              onChange={(url) => setEditingDevotional({ ...editingDevotional, audioUrl: url })}
              placeholder="Upload audio file or link..."
              type="audio"
            />

            <input
              type="text"
              placeholder="Author Name (e.g. Prof. Daniel Vershima Uza)"
              value={editingDevotional?.author || ''}
              onChange={(e) =>
                setEditingDevotional({ ...editingDevotional, author: e.target.value })
              }
              className="w-full min-h-[40px] bg-white border border-[#E6E2DE] rounded-xl px-3 py-2 text-[#2D2D2D]"
            />

            <button
              type="submit"
              disabled={saving}
              className="min-h-[42px] px-5 py-2.5 rounded-xl bg-[#5A5A40] hover:bg-[#484833] disabled:opacity-50 font-bold text-white text-xs flex items-center gap-2"
            >
              <Upload className="w-4 h-4 text-[#A68B67]" />
              <span>{saving ? 'Saving...' : 'Save Devotional'}</span>
            </button>
          </form>
        </div>

        <div className="space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <h4 className="font-bold text-[#2D2D2D] text-xs uppercase tracking-wider">
              Published Devotionals ({devList.length})
            </h4>
            <input
              type="text"
              placeholder="Search devotionals..."
              value={contentSearch}
              onChange={(e) => setContentSearch(e.target.value)}
              className="min-h-[38px] sm:w-64 bg-[#F8F5F2] border border-[#E6E2DE] rounded-xl px-3 py-1.5 text-xs text-[#2D2D2D]"
            />
          </div>

          {devList.map((dev) => (
            <div
              key={dev.id}
              className="bg-[#F8F5F2] p-4 rounded-xl border border-[#E6E2DE] flex items-start justify-between gap-4"
            >
              <div className="space-y-1 min-w-0">
                <div className="text-[11px] font-sans text-[#A68B67] font-bold tabular-nums">
                  {dev.date} · {dev.scriptureRef}
                </div>
                <h5 className="font-bold text-[#2D2D2D] text-sm">{dev.title}</h5>
                <p className="text-xs text-[#6B635B] line-clamp-2">{dev.bodyText}</p>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => setEditingDevotional(dev)}
                  className="p-2 rounded-lg bg-white border border-[#E6E2DE]"
                  aria-label={`Edit ${dev.title}`}
                >
                  <Edit className="w-3.5 h-3.5" />
                </button>
                {hasPermission('delete') && (
                  <button
                    type="button"
                    onClick={() =>
                      requestConfirm({
                        title: 'Delete Devotional',
                        message: `Delete devotional '${dev.title}'?`,
                        confirmLabel: 'Delete',
                        onConfirm: async () => {
                          await deleteDevotional(dev.id);
                          onStateUpdated({
                            ...appState,
                            devotionals: appState.devotionals.filter((d) => d.id !== dev.id),
                          });
                          showToast('info', 'Devotional deleted.');
                        },
                      })
                    }
                    className="p-2 rounded-lg bg-red-50 text-red-700 border border-red-200"
                    aria-label={`Delete ${dev.title}`}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // --- TESTIMONIALS MANAGER ---
  if (activeTab === 'testimonials') {
    const testimonials = appState.testimonials || [];
    return (
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h4 className="font-sans font-bold text-[#2D2D2D] text-base">
              Testimonials & Field Stories
            </h4>
            <p className="text-xs text-[#6B635B]">
              Manage featured testimonies, names, roles, and portraits displayed on the website.
            </p>
          </div>
          {!editingTestimonial && (
            <button
              type="button"
              onClick={() =>
                setEditingTestimonial({
                  name: '',
                  roleLocation: '',
                  type: 'text',
                  content: '',
                  imageUrl: '',
                  featured: true,
                })
              }
              className="min-h-[40px] px-4 py-2 rounded-xl bg-[#5A5A40] text-white font-bold text-xs flex items-center gap-2 hover:bg-[#484833] self-start sm:self-auto"
            >
              <Plus className="w-4 h-4" />
              <span>Add Testimonial</span>
            </button>
          )}
        </div>

        {editingTestimonial && (
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              if (!editingTestimonial.name?.trim() || !editingTestimonial.content?.trim()) {
                showToast('error', 'Name and testimony content are required.');
                return;
              }
              setSaving(true);
              try {
                const saved = await saveTestimonial(editingTestimonial);
                const exists = testimonials.some((t) => t.id === saved.id);
                onStateUpdated({
                  ...appState,
                  testimonials: exists
                    ? testimonials.map((t) => (t.id === saved.id ? saved : t))
                    : [saved, ...testimonials],
                });
                setEditingTestimonial(null);
                showToast('success', 'Testimonial saved.');
              } catch {
                showToast('error', 'Failed to save testimonial.');
              } finally {
                setSaving(false);
              }
            }}
            className="bg-[#F8F5F2] p-4 sm:p-6 rounded-xl border border-[#E6E2DE] space-y-4 text-xs"
          >
            <div className="flex justify-between items-center border-b border-[#E6E2DE] pb-3">
              <h5 className="font-bold text-sm text-[#2D2D2D] flex items-center gap-2">
                <Quote className="w-4 h-4 text-[#A68B67]" />
                <span>{editingTestimonial.id ? 'Edit Testimonial' : 'New Testimonial'}</span>
              </h5>
              <button
                type="button"
                onClick={() => setEditingTestimonial(null)}
                className="text-[#8C8279] hover:text-[#2D2D2D] p-1"
              >
                ✕
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input
                type="text"
                required
                placeholder="Full Name *"
                value={editingTestimonial.name || ''}
                onChange={(e) =>
                  setEditingTestimonial({ ...editingTestimonial, name: e.target.value })
                }
                className="min-h-[40px] bg-white border border-[#E6E2DE] rounded-xl px-3 py-2 text-[#2D2D2D]"
              />
              <input
                type="text"
                required
                placeholder="Role / Location *"
                value={editingTestimonial.roleLocation || ''}
                onChange={(e) =>
                  setEditingTestimonial({ ...editingTestimonial, roleLocation: e.target.value })
                }
                className="min-h-[40px] bg-white border border-[#E6E2DE] rounded-xl px-3 py-2 text-[#2D2D2D]"
              />
              <select
                value={editingTestimonial.type || 'text'}
                onChange={(e) =>
                  setEditingTestimonial({ ...editingTestimonial, type: e.target.value as any })
                }
                className="min-h-[40px] bg-white border border-[#E6E2DE] rounded-xl px-3 py-2 text-[#2D2D2D]"
              >
                <option value="text">Text Testimony</option>
                <option value="photo">Photo Story</option>
                <option value="video">Video Testimony</option>
              </select>
            </div>

            <textarea
              rows={3}
              required
              placeholder="Testimony content *"
              value={editingTestimonial.content || ''}
              onChange={(e) =>
                setEditingTestimonial({ ...editingTestimonial, content: e.target.value })
              }
              className="w-full bg-white border border-[#E6E2DE] rounded-xl p-3 text-[#2D2D2D]"
            />

            <FileUploader
              label="Portrait / Story Photo (Optional)"
              accept="image/*"
              value={editingTestimonial.imageUrl || ''}
              onChange={(url) =>
                setEditingTestimonial({ ...editingTestimonial, imageUrl: url })
              }
              type="image"
            />

            {editingTestimonial.type === 'video' && (
              <input
                type="url"
                placeholder="YouTube Embed URL (e.g. https://www.youtube.com/embed/...)"
                value={editingTestimonial.videoUrl || ''}
                onChange={(e) =>
                  setEditingTestimonial({ ...editingTestimonial, videoUrl: e.target.value })
                }
                className="w-full min-h-[40px] bg-white border border-[#E6E2DE] rounded-xl px-3 py-2 text-[#2D2D2D]"
              />
            )}

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditingTestimonial(null)}
                className="min-h-[40px] px-4 py-2 rounded-xl bg-white border border-[#E6E2DE] text-[#6B635B] font-bold"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="min-h-[40px] px-5 py-2 rounded-xl bg-[#5A5A40] hover:bg-[#484833] text-white font-bold"
              >
                {saving ? 'Saving...' : 'Save Testimonial'}
              </button>
            </div>
          </form>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {testimonials.map((item) => (
            <div
              key={item.id}
              className="bg-white p-4 rounded-xl border border-[#E6E2DE] flex flex-col justify-between gap-3"
            >
              <div className="space-y-2.5">
                <div className="flex items-center gap-3">
                  {item.imageUrl ? (
                    <img
                      src={item.imageUrl}
                      alt={item.name}
                      className="w-12 h-12 rounded-full object-cover object-top border border-[#E6E2DE] shrink-0"
                      referrerPolicy="no-referrer"
                    />
                  ) : (
                    <div className="w-12 h-12 rounded-full bg-[#F1ECE7] text-[#5A5A40] font-bold text-xs flex items-center justify-center border border-[#DED4C7] shrink-0">
                      {getInitials(item.name)}
                    </div>
                  )}
                  <div className="min-w-0">
                    <div className="text-[11px] font-semibold text-[#A68B67] truncate">
                      {item.roleLocation}
                    </div>
                    <h5 className="font-bold text-[#2D2D2D] text-sm truncate">{item.name}</h5>
                    <div className="text-[10px] text-[#8C8279] capitalize">{item.type}</div>
                  </div>
                </div>
                <p className="text-xs text-[#6B635B] line-clamp-3 italic">"{item.content}"</p>
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-[#E6E2DE]">
                <button
                  type="button"
                  onClick={() => setEditingTestimonial(item)}
                  className="px-3 py-1.5 rounded-lg bg-[#F1ECE7] hover:bg-[#E6E2DE] text-[#5A5A40] text-xs font-bold flex items-center gap-1"
                >
                  <Edit className="w-3.5 h-3.5" /> Edit
                </button>
                {hasPermission('delete') && (
                  <button
                    type="button"
                    onClick={() =>
                      requestConfirm({
                        title: 'Delete Testimonial',
                        message: `Remove testimonial by '${item.name}'?`,
                        confirmLabel: 'Delete',
                        onConfirm: async () => {
                          await deleteTestimonial(item.id);
                          onStateUpdated({
                            ...appState,
                            testimonials: testimonials.filter((t) => t.id !== item.id),
                          });
                          showToast('info', 'Testimonial deleted.');
                        },
                      })
                    }
                    className="px-3 py-1.5 rounded-lg bg-red-50 hover:bg-red-100 text-red-700 text-xs font-bold flex items-center gap-1"
                  >
                    <Trash2 className="w-3.5 h-3.5" /> Delete
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // --- LEADERSHIP MANAGER ---
  if (activeTab === 'leadership') {
    const leaders = (appState.leaders || [])
      .slice()
      .sort((a, b) => (a.order || 0) - (b.order || 0));

    return (
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h4 className="font-sans font-bold text-[#2D2D2D] text-base">
              Leadership & Board of Trustees
            </h4>
            <p className="text-xs text-[#6B635B]">
              Manage executive team profiles, names, titles, and photos shown on the website.
            </p>
          </div>
          {!editingLeader && (
            <button
              type="button"
              onClick={() =>
                setEditingLeader({
                  name: '',
                  role: '',
                  bio: '',
                  imageUrl: '',
                  order: leaders.length + 1,
                })
              }
              className="min-h-[40px] px-4 py-2 rounded-xl bg-[#5A5A40] text-white font-bold text-xs flex items-center gap-2 hover:bg-[#484833] self-start sm:self-auto"
            >
              <Plus className="w-4 h-4" />
              <span>Add New Leader</span>
            </button>
          )}
        </div>

        {editingLeader && (
          <div className="bg-[#F8F5F2] p-4 sm:p-6 rounded-xl border border-[#E6E2DE] space-y-4">
            <div className="flex justify-between items-center border-b border-[#E6E2DE] pb-3">
              <h5 className="font-bold text-[#2D2D2D] text-sm flex items-center gap-2">
                <Award className="w-4 h-4 text-[#A68B67]" />
                <span>
                  {editingLeader.id ? 'Edit Leadership Profile' : 'Add New Leader Profile'}
                </span>
              </h5>
              <button
                type="button"
                onClick={() => setEditingLeader(null)}
                className="p-1 text-[#8C8279] hover:text-[#2D2D2D]"
              >
                ✕
              </button>
            </div>

            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (!editingLeader?.name?.trim() || !editingLeader?.role?.trim()) {
                  showToast('error', 'Leader Name and Role are required.');
                  return;
                }
                setSaving(true);
                try {
                  const saved = await saveLeader(editingLeader);
                  const exists = leaders.some((l) => l.id === saved.id);
                  const updated = exists
                    ? leaders.map((l) => (l.id === saved.id ? saved : l))
                    : [...leaders, saved];
                  onStateUpdated({ ...appState, leaders: updated });
                  setEditingLeader(null);
                  showToast('success', 'Leadership profile saved.');
                } catch {
                  showToast('error', 'Failed to save leadership profile.');
                } finally {
                  setSaving(false);
                }
              }}
              className="space-y-4 text-xs"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[#6B635B] font-bold mb-1">Full Name & Title *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Prof. Daniel Vershima Uza"
                    value={editingLeader.name || ''}
                    onChange={(e) => setEditingLeader({ ...editingLeader, name: e.target.value })}
                    className="w-full min-h-[40px] bg-white border border-[#E6E2DE] rounded-xl px-3 py-2 text-[#2D2D2D]"
                  />
                </div>
                <div>
                  <label className="block text-[#6B635B] font-bold mb-1">
                    Official Executive Role *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. President & Chairman, Board of Trustees"
                    value={editingLeader.role || ''}
                    onChange={(e) => setEditingLeader({ ...editingLeader, role: e.target.value })}
                    className="w-full min-h-[40px] bg-white border border-[#E6E2DE] rounded-xl px-3 py-2 text-[#2D2D2D]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[#6B635B] font-bold mb-1">
                  Biography & Ministry Focus
                </label>
                <textarea
                  rows={3}
                  placeholder="Brief biography..."
                  value={editingLeader.bio || ''}
                  onChange={(e) => setEditingLeader({ ...editingLeader, bio: e.target.value })}
                  className="w-full bg-white border border-[#E6E2DE] rounded-xl p-3 text-[#2D2D2D]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FileUploader
                  label="Leader Profile Photo"
                  accept="image/*"
                  value={editingLeader.imageUrl}
                  onChange={(url) => setEditingLeader({ ...editingLeader, imageUrl: url })}
                  type="image"
                />
                <div>
                  <label className="block text-[#6B635B] font-bold mb-1">
                    Display Order Priority
                  </label>
                  <input
                    type="number"
                    value={editingLeader.order || 1}
                    onChange={(e) =>
                      setEditingLeader({
                        ...editingLeader,
                        order: parseInt(e.target.value, 10) || 1,
                      })
                    }
                    className="w-full min-h-[40px] bg-white border border-[#E6E2DE] rounded-xl px-3 py-2 text-[#2D2D2D]"
                  />
                  <span className="text-[11px] text-[#8C8279] mt-1 block">
                    1 = Highest Priority
                  </span>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingLeader(null)}
                  className="min-h-[40px] px-4 py-2 rounded-xl bg-white border border-[#E6E2DE] text-[#6B635B] font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="min-h-[40px] px-5 py-2 rounded-xl bg-[#5A5A40] text-white font-bold"
                >
                  {saving ? 'Saving...' : 'Save Leadership Profile'}
                </button>
              </div>
            </form>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {leaders.map((leader) => (
            <div
              key={leader.id}
              className="bg-white p-4 rounded-xl border border-[#E6E2DE] space-y-3 flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  {leader.imageUrl ? (
                    <img
                      src={leader.imageUrl}
                      alt={leader.name}
                      className="w-12 h-12 rounded-full object-cover object-top border border-[#E6E2DE] bg-stone-100 shrink-0"
                      referrerPolicy="no-referrer"
                    />
                  ) : (
                    <div className="w-12 h-12 rounded-full bg-[#F1ECE7] text-[#5A5A40] font-bold text-xs flex items-center justify-center border border-[#DED4C7] shrink-0">
                      {getInitials(leader.name)}
                    </div>
                  )}
                  <div className="overflow-hidden">
                    <span className="text-[11px] font-bold text-[#A68B67] block truncate">
                      {leader.role}
                    </span>
                    <h5 className="font-bold text-[#2D2D2D] text-sm truncate">{leader.name}</h5>
                    <span className="text-[11px] text-[#8C8279] font-sans tabular-nums">
                      Order #{leader.order}
                    </span>
                  </div>
                </div>
                <p className="text-xs text-[#6B635B] line-clamp-3 leading-relaxed bg-[#F8F5F2] p-2.5 rounded-lg border border-[#E6E2DE]">
                  {leader.bio}
                </p>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#E6E2DE]">
                <button
                  type="button"
                  onClick={() => setEditingLeader(leader)}
                  className="px-3 py-1.5 rounded-lg bg-[#F1ECE7] hover:bg-[#E6E2DE] text-[#5A5A40] text-xs font-bold flex items-center gap-1"
                >
                  <Edit className="w-3.5 h-3.5" /> Edit
                </button>
                <button
                  type="button"
                  onClick={() =>
                    requestConfirm({
                      title: 'Delete Leader Profile',
                      message: `Remove '${leader.name}' from the Leadership section?`,
                      confirmLabel: 'Delete Profile',
                      onConfirm: async () => {
                        await deleteLeader(leader.id);
                        onStateUpdated({
                          ...appState,
                          leaders: leaders.filter((l) => l.id !== leader.id),
                        });
                        showToast('info', 'Leader profile deleted.');
                      },
                    })
                  }
                  className="px-3 py-1.5 rounded-lg bg-red-50 hover:bg-red-100 text-red-700 text-xs font-bold flex items-center gap-1"
                >
                  <Trash2 className="w-3.5 h-3.5" /> Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // --- EVENTS MANAGER ---
  if (activeTab === 'events') {
    const events = appState.events || [];
    return (
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h4 className="font-sans font-bold text-[#2D2D2D] text-base">
              Conferences & Virtual Events
            </h4>
            <p className="text-xs text-[#6B635B]">
              Schedule upcoming conferences, prayer vigils, and outreach gatherings.
            </p>
          </div>
          {!editingEvent && (
            <button
              type="button"
              onClick={() =>
                setEditingEvent({
                  title: '',
                  theme: '',
                  date: new Date().toISOString().slice(0, 16),
                  location: '',
                  isVirtual: true,
                  description: '',
                  registrationOpen: true,
                })
              }
              className="min-h-[40px] px-4 py-2 rounded-xl bg-[#5A5A40] text-white font-bold text-xs flex items-center gap-2 hover:bg-[#484833] self-start sm:self-auto"
            >
              <Plus className="w-4 h-4" />
              <span>Schedule Event</span>
            </button>
          )}
        </div>

        {editingEvent && (
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              if (!editingEvent.title?.trim() || !editingEvent.date) return;
              setSaving(true);
              try {
                const saved = await saveEvent(editingEvent);
                const exists = events.some((ev) => ev.id === saved.id);
                onStateUpdated({
                  ...appState,
                  events: exists
                    ? events.map((ev) => (ev.id === saved.id ? saved : ev))
                    : [saved, ...events],
                });
                setEditingEvent(null);
                showToast('success', 'Event saved.');
              } catch {
                showToast('error', 'Failed to save event.');
              } finally {
                setSaving(false);
              }
            }}
            className="bg-[#F8F5F2] p-4 sm:p-6 rounded-xl border border-[#E6E2DE] space-y-3 text-xs"
          >
            <div className="flex justify-between items-center border-b border-[#E6E2DE] pb-3">
              <h5 className="font-bold text-sm text-[#2D2D2D] flex items-center gap-2">
                <CalendarCheck className="w-4 h-4 text-[#A68B67]" />
                <span>{editingEvent.id ? 'Edit Event' : 'Create New Event'}</span>
              </h5>
              <button
                type="button"
                onClick={() => setEditingEvent(null)}
                className="text-[#8C8279] hover:text-[#2D2D2D]"
              >
                ✕
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                required
                placeholder="Event Title *"
                value={editingEvent.title || ''}
                onChange={(e) => setEditingEvent({ ...editingEvent, title: e.target.value })}
                className="min-h-[40px] bg-white border border-[#E6E2DE] rounded-xl px-3 py-2 text-[#2D2D2D]"
              />
              <input
                type="text"
                placeholder="Theme"
                value={editingEvent.theme || ''}
                onChange={(e) => setEditingEvent({ ...editingEvent, theme: e.target.value })}
                className="min-h-[40px] bg-white border border-[#E6E2DE] rounded-xl px-3 py-2 text-[#2D2D2D]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="datetime-local"
                required
                value={(editingEvent.date || '').slice(0, 16)}
                onChange={(e) => setEditingEvent({ ...editingEvent, date: e.target.value })}
                className="min-h-[40px] bg-white border border-[#E6E2DE] rounded-xl px-3 py-2 text-[#2D2D2D]"
              />
              <input
                type="text"
                required
                placeholder="Location / Venue *"
                value={editingEvent.location || ''}
                onChange={(e) => setEditingEvent({ ...editingEvent, location: e.target.value })}
                className="min-h-[40px] bg-white border border-[#E6E2DE] rounded-xl px-3 py-2 text-[#2D2D2D]"
              />
            </div>

            <div className="flex flex-wrap gap-4 py-1">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={editingEvent.isVirtual ?? true}
                  onChange={(e) =>
                    setEditingEvent({ ...editingEvent, isVirtual: e.target.checked })
                  }
                  className="w-4 h-4 accent-[#5A5A40]"
                />
                <span className="font-semibold text-[#2D2D2D]">Virtual Stream Available</span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={editingEvent.registrationOpen ?? true}
                  onChange={(e) =>
                    setEditingEvent({ ...editingEvent, registrationOpen: e.target.checked })
                  }
                  className="w-4 h-4 accent-[#5A5A40]"
                />
                <span className="font-semibold text-[#2D2D2D]">Registration Open</span>
              </label>
            </div>

            <textarea
              rows={3}
              placeholder="Event description..."
              value={editingEvent.description || ''}
              onChange={(e) => setEditingEvent({ ...editingEvent, description: e.target.value })}
              className="w-full bg-white border border-[#E6E2DE] rounded-xl p-3 text-[#2D2D2D]"
            />

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditingEvent(null)}
                className="min-h-[40px] px-4 py-2 rounded-xl bg-white border border-[#E6E2DE] text-[#6B635B] font-bold"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="min-h-[40px] px-5 py-2 rounded-xl bg-[#5A5A40] text-white font-bold"
              >
                {saving ? 'Saving...' : 'Save Event'}
              </button>
            </div>
          </form>
        )}

        <div className="space-y-3">
          {events.map((evt) => (
            <div
              key={evt.id}
              className="bg-[#F8F5F2] p-4 rounded-xl border border-[#E6E2DE] flex flex-col sm:flex-row sm:items-start justify-between gap-3"
            >
              <div className="space-y-1 min-w-0">
                <div className="text-[11px] font-semibold text-[#5A5A40] tabular-nums">
                  {new Date(evt.date).toLocaleString()} · {evt.location} ·{' '}
                  {evt.registrationOpen ? 'Registration Open' : 'Registration Closed'}
                </div>
                <h5 className="font-bold text-[#2D2D2D] text-sm">{evt.title}</h5>
                {evt.theme && <div className="text-xs text-[#A68B67] font-semibold">{evt.theme}</div>}
                <p className="text-xs text-[#6B635B]">{evt.description}</p>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => setEditingEvent(evt)}
                  className="p-2 rounded-lg bg-white border border-[#E6E2DE]"
                  aria-label={`Edit ${evt.title}`}
                >
                  <Edit className="w-3.5 h-3.5" />
                </button>
                {hasPermission('delete') && (
                  <button
                    type="button"
                    onClick={() =>
                      requestConfirm({
                        title: 'Delete Event',
                        message: `Remove event '${evt.title}'?`,
                        confirmLabel: 'Delete Event',
                        onConfirm: async () => {
                          await deleteEvent(evt.id);
                          onStateUpdated({
                            ...appState,
                            events: events.filter((e) => e.id !== evt.id),
                          });
                          showToast('info', 'Event deleted.');
                        },
                      })
                    }
                    className="p-2 rounded-lg bg-red-50 text-red-700 border border-red-200"
                    aria-label={`Delete ${evt.title}`}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // --- FAQs MANAGER ---
  if (activeTab === 'faqs') {
    const faqs = appState.faqs || [];
    return (
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h4 className="font-sans font-bold text-[#2D2D2D] text-base">
              Frequently Asked Questions
            </h4>
            <p className="text-xs text-[#6B635B]">
              Manage public FAQ entries for membership, conferences, and giving.
            </p>
          </div>
          {!editingFAQ && (
            <button
              type="button"
              onClick={() => setEditingFAQ({ question: '', answer: '', category: 'General' })}
              className="min-h-[40px] px-4 py-2 rounded-xl bg-[#5A5A40] text-white font-bold text-xs flex items-center gap-2 hover:bg-[#484833] self-start sm:self-auto"
            >
              <Plus className="w-4 h-4" />
              <span>Add FAQ</span>
            </button>
          )}
        </div>

        {editingFAQ && (
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              if (!editingFAQ.question?.trim() || !editingFAQ.answer?.trim()) return;
              setSaving(true);
              try {
                const saved = await saveFAQ(editingFAQ);
                const exists = faqs.some((f) => f.id === saved.id);
                onStateUpdated({
                  ...appState,
                  faqs: exists ? faqs.map((f) => (f.id === saved.id ? saved : f)) : [...faqs, saved],
                });
                setEditingFAQ(null);
                showToast('success', 'FAQ saved.');
              } catch {
                showToast('error', 'Failed to save FAQ.');
              } finally {
                setSaving(false);
              }
            }}
            className="bg-[#F8F5F2] p-4 sm:p-6 rounded-xl border border-[#E6E2DE] space-y-3 text-xs"
          >
            <div className="flex justify-between items-center border-b border-[#E6E2DE] pb-3">
              <h5 className="font-bold text-sm text-[#2D2D2D] flex items-center gap-2">
                <HelpCircle className="w-4 h-4 text-[#A68B67]" />
                <span>{editingFAQ.id ? 'Edit FAQ' : 'New FAQ'}</span>
              </h5>
              <button
                type="button"
                onClick={() => setEditingFAQ(null)}
                className="text-[#8C8279] hover:text-[#2D2D2D]"
              >
                ✕
              </button>
            </div>

            <select
              value={editingFAQ.category || 'General'}
              onChange={(e) => setEditingFAQ({ ...editingFAQ, category: e.target.value as any })}
              className="w-full sm:w-64 min-h-[40px] bg-white border border-[#E6E2DE] rounded-xl px-3 py-2 text-[#2D2D2D]"
            >
              <option value="General">General</option>
              <option value="Membership">Membership</option>
              <option value="Conference">Conference</option>
              <option value="Outreach & Giving">Outreach & Giving</option>
            </select>

            <input
              type="text"
              required
              placeholder="Question *"
              value={editingFAQ.question || ''}
              onChange={(e) => setEditingFAQ({ ...editingFAQ, question: e.target.value })}
              className="w-full min-h-[40px] bg-white border border-[#E6E2DE] rounded-xl px-3 py-2 text-[#2D2D2D]"
            />

            <textarea
              rows={3}
              required
              placeholder="Answer *"
              value={editingFAQ.answer || ''}
              onChange={(e) => setEditingFAQ({ ...editingFAQ, answer: e.target.value })}
              className="w-full bg-white border border-[#E6E2DE] rounded-xl p-3 text-[#2D2D2D]"
            />

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditingFAQ(null)}
                className="min-h-[40px] px-4 py-2 rounded-xl bg-white border border-[#E6E2DE] text-[#6B635B] font-bold"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="min-h-[40px] px-5 py-2 rounded-xl bg-[#5A5A40] text-white font-bold"
              >
                {saving ? 'Saving...' : 'Save FAQ'}
              </button>
            </div>
          </form>
        )}

        <div className="space-y-3">
          {faqs.map((faq) => (
            <div
              key={faq.id}
              className="bg-[#F8F5F2] p-4 rounded-xl border border-[#E6E2DE] flex items-start justify-between gap-3"
            >
              <div className="space-y-1 min-w-0">
                <div className="text-[11px] font-semibold text-[#A68B67]">{faq.category}</div>
                <h5 className="font-bold text-[#2D2D2D] text-sm">{faq.question}</h5>
                <p className="text-xs text-[#6B635B]">{faq.answer}</p>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => setEditingFAQ(faq)}
                  className="p-2 rounded-lg bg-white border border-[#E6E2DE]"
                  aria-label="Edit FAQ"
                >
                  <Edit className="w-3.5 h-3.5" />
                </button>
                {hasPermission('delete') && (
                  <button
                    type="button"
                    onClick={() =>
                      requestConfirm({
                        title: 'Delete FAQ',
                        message: `Delete question '${faq.question}'?`,
                        confirmLabel: 'Delete',
                        onConfirm: async () => {
                          await deleteFAQ(faq.id);
                          onStateUpdated({
                            ...appState,
                            faqs: faqs.filter((f) => f.id !== faq.id),
                          });
                          showToast('info', 'FAQ deleted.');
                        },
                      })
                    }
                    className="p-2 rounded-lg bg-red-50 text-red-700 border border-red-200"
                    aria-label="Delete FAQ"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return null;
};
