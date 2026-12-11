import React, { useState } from 'react';
import { GospelMaterial, Language } from '../types';
import { fullTivTranslations, getTranslatedCategory } from '../lib/localize';
import { parseMediaSource, triggerMaterialDownload } from '../lib/media';
import {
  FolderArchive,
  Download,
  Search,
  FileText,
  BookOpen,
  Volume2,
  Video,
  Image,
  Check,
  ExternalLink,
} from 'lucide-react';

interface RepositorySectionProps {
  materials: GospelMaterial[];
  currentLanguage?: Language;
  onPreviewMaterial?: (material: GospelMaterial) => void;
}

export const RepositorySection: React.FC<RepositorySectionProps> = ({
  materials,
  currentLanguage = 'English',
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('All');
  const [languageFilter, setLanguageFilter] = useState<string>('All');
  const [downloadingId, setDownloadingId] = useState<string | null>(null);

  const isTiv = currentLanguage === 'Tiv';
  const tv = fullTivTranslations;

  const categories = ['All', 'Tract', 'Book', 'Article', 'Journal', 'Audio Sermon', 'Video Message', 'Photo Archive'];
  const languages = ['All', 'English', 'Tiv', 'Both'];

  const filtered = materials.filter((m) => {
    const matchesSearch =
      m.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      m.author.toLowerCase().includes(searchTerm.toLowerCase()) ||
      m.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = categoryFilter === 'All' || m.category === categoryFilter;
    const matchesLang = languageFilter === 'All' || m.language === languageFilter || m.language === 'Both';
    return matchesSearch && matchesCategory && matchesLang;
  });

  const handleDownload = (material: GospelMaterial) => {
    setDownloadingId(material.id);

    const fallbackSummary = `GLOBAL GOSPEL MISSIONS INITIATIVE (GGMI) - MATERIAL REPOSITORY\n\nTitle: ${material.title}\nCategory: ${material.category}\nAuthor: ${material.author}\nLanguage: ${material.language}\nFormat: ${material.fileType}\n\nDescription:\n${material.description}\n\nOfficial Website: https://ggmi-missions.org\nPhone: +2348066246499\n`;

    triggerMaterialDownload(
      material.downloadUrl,
      material.title,
      material.fileType,
      fallbackSummary
    );

    setTimeout(() => setDownloadingId(null), 2000);
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'Tract':
        return FileText;
      case 'Book':
        return BookOpen;
      case 'Audio Sermon':
        return Volume2;
      case 'Video Message':
        return Video;
      case 'Photo Archive':
        return Image;
      default:
        return FolderArchive;
    }
  };

  const getMatLangLabel = (lang: string) => {
    if (!isTiv) return lang === 'All' ? 'All Languages' : lang;
    if (lang === 'All') return tv.repoAllLanguages;
    if (lang === 'Both') return 'Zwa Buter & Tiv';
    if (lang === 'English') return 'Zwa Buter';
    if (lang === 'Tiv') return 'Zwa Tiv';
    return lang;
  };

  return (
    <section
      id="repository"
      className="py-14 sm:py-20 bg-[#F8F5F2] text-[#2D2D2D] border-b border-[#E6E2DE] font-sans"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        {/* Header */}
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <h2 className="text-2xl sm:text-4xl lg:text-[42px] font-extrabold text-[#2D2D2D] tracking-tight">
            {isTiv ? tv.repoHeading : 'Gospel Repository'}
          </h2>
          <p className="text-[#6B635B] text-sm sm:text-base">
            {isTiv
              ? tv.repoSub
              : 'Read, listen, watch, and download Tiv & English tracts, books, audio sermons, and videos.'}
          </p>
        </div>

        {/* Filter Bar */}
        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-[#E6E2DE] shadow-xs space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3 sm:gap-4 items-center">
            <div className="md:col-span-6 relative">
              <Search className="w-4 h-4 text-[#8C8279] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder={
                  isTiv
                    ? tv.repoSearchPlaceholder
                    : 'Search tracts, Tiv salvation message, books, sermons...'
                }
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full min-h-[42px] bg-[#F8F5F2] border border-[#E6E2DE] rounded-xl pl-10 pr-4 py-2 text-xs text-[#2D2D2D] focus:border-[#5A5A40] focus:outline-none"
              />
            </div>

            <div className="md:col-span-4 flex items-center gap-2">
              <span className="text-xs text-[#6B635B] font-semibold shrink-0">
                {isTiv ? tv.repoLangLabel : 'Language:'}
              </span>
              <select
                value={languageFilter}
                onChange={(e) => setLanguageFilter(e.target.value)}
                className="w-full min-h-[42px] bg-[#F8F5F2] border border-[#E6E2DE] rounded-xl px-3 py-2 text-xs text-[#5A5A40] font-semibold focus:border-[#5A5A40] focus:outline-none"
              >
                {languages.map((lang) => (
                  <option key={lang} value={lang}>
                    {getMatLangLabel(lang)}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-2 text-left md:text-right text-xs text-[#5A5A40] font-semibold tabular-nums">
              {filtered.length} {isTiv ? tv.repoCountSuffix : 'Materials'}
            </div>
          </div>

          <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs">
            {categories.map((cat) => {
              const isActive = categoryFilter === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategoryFilter(cat)}
                  className={`min-h-[38px] px-3.5 py-1.5 rounded-xl font-semibold shrink-0 transition-colors ${
                    isActive
                      ? 'bg-[#5A5A40] text-white shadow-xs'
                      : 'bg-[#F1ECE7] text-[#555555] hover:text-[#2D2D2D] hover:bg-[#E6E2DE]'
                  }`}
                >
                  {getTranslatedCategory(cat, currentLanguage)}
                </button>
              );
            })}
          </div>
        </div>

        {/* Repository Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6 items-stretch">
          {filtered.map((mat) => {
            const Icon = getCategoryIcon(mat.category);
            const isDownloading = downloadingId === mat.id;
            const media = parseMediaSource(mat.downloadUrl, mat.category);
            const showInlinePlayer =
              (mat.category === 'Audio Sermon' || mat.category === 'Video Message') &&
              media.isPlayable;

            return (
              <div
                key={mat.id}
                className="bg-white p-5 sm:p-6 rounded-2xl border border-[#E6E2DE] hover:border-[#A68B67] transition-colors flex flex-col justify-between space-y-4 group shadow-xs h-full"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[10px] font-bold uppercase bg-[#F1ECE7] text-[#5A5A40] border border-[#DED4C7]">
                      <Icon className="w-3.5 h-3.5 text-[#A68B67]" />
                      {getTranslatedCategory(mat.category, currentLanguage)}
                    </span>
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-[#F8F5F2] text-[#6B635B] border border-[#E6E2DE] shrink-0">
                      {getMatLangLabel(mat.language)} • {mat.fileType}
                    </span>
                  </div>

                  <h3 className="text-base sm:text-lg font-bold text-[#2D2D2D] group-hover:text-[#A68B67] transition-colors line-clamp-2">
                    {mat.title}
                  </h3>

                  {showInlinePlayer && (
                    <div className="space-y-1.5">
                      {media.embedUrl ? (
                        <div className="aspect-video w-full rounded-xl overflow-hidden bg-black border border-[#E6E2DE]">
                          <iframe
                            src={media.embedUrl}
                            allow="autoplay; fullscreen"
                            allowFullScreen
                            loading="lazy"
                            className="w-full h-full border-0"
                            title={mat.title}
                          />
                        </div>
                      ) : media.kind === 'audio' ? (
                        <audio
                          controls
                          preload="metadata"
                          src={media.playableUrl}
                          className="w-full h-9 accent-[#5A5A40]"
                        />
                      ) : (
                        <video
                          controls
                          preload="metadata"
                          src={media.playableUrl}
                          className="w-full aspect-video rounded-xl bg-black border border-[#E6E2DE]"
                        />
                      )}

                      {media.isGoogleDrive && (
                        <a
                          href={media.playableUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#5A5A40] hover:text-[#A68B67] transition-colors"
                        >
                          <ExternalLink className="w-3 h-3" />
                          <span>{isTiv ? tv.repoWatchDriveBtn : 'Open in Google Drive'}</span>
                        </a>
                      )}
                    </div>
                  )}

                  <p className="text-xs text-[#6B635B] leading-relaxed line-clamp-3">
                    {mat.description}
                  </p>
                </div>

                <div className="pt-4 border-t border-[#E6E2DE] flex items-center justify-between gap-3 text-xs">
                  <div className="min-w-0">
                    <span className="text-[10px] text-[#8C8279] block">
                      {isTiv ? tv.repoAuthorLabel : 'Author / Source'}
                    </span>
                    <span className="font-semibold text-[#2D2D2D] truncate block">{mat.author}</span>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleDownload(mat)}
                    className={`shrink-0 min-h-[40px] px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors ${
                      isDownloading
                        ? 'bg-[#5A5A40] text-white'
                        : 'bg-[#A68B67] hover:bg-[#8E7657] text-white shadow-xs'
                    }`}
                  >
                    {isDownloading ? <Check className="w-3.5 h-3.5" /> : <Download className="w-3.5 h-3.5" />}
                    {isDownloading
                      ? isTiv
                        ? tv.repoSavedBtn
                        : 'Saved'
                      : isTiv
                      ? tv.repoDownloadBtn
                      : 'Download'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {filtered.length === 0 && (
          <div className="text-center py-12 bg-white rounded-2xl border border-[#E6E2DE] space-y-3">
            <FolderArchive className="w-12 h-12 text-[#8C8279] mx-auto" />
            <h4 className="text-lg font-bold text-[#2D2D2D]">
              {isTiv ? tv.repoEmptyTitle : 'No materials found'}
            </h4>
            <p className="text-xs text-[#6B635B]">
              {isTiv ? tv.repoEmptySub : 'Try adjusting your search query or category filters.'}
            </p>
          </div>
        )}
      </div>
    </section>
  );
};
