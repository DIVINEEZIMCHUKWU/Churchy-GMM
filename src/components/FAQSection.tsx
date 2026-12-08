import React, { useState } from 'react';
import { FAQItem, Language } from '../types';
import { fullTivTranslations, getTranslatedCategory } from '../lib/localize';
import { ChevronDown, ChevronUp, Search } from 'lucide-react';

interface FAQSectionProps {
  faqs: FAQItem[];
  currentLanguage?: Language;
}

export const FAQSection: React.FC<FAQSectionProps> = ({
  faqs,
  currentLanguage = 'English',
}) => {
  const [openId, setOpenId] = useState<string | null>(faqs[0]?.id || null);
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchTerm, setSearchTerm] = useState('');

  const isTiv = currentLanguage === 'Tiv';
  const tv = fullTivTranslations;

  const categories = ['All', 'General', 'Membership', 'Conference', 'Outreach & Giving'];

  const filtered = faqs.filter((f) => {
    const matchesCat = selectedCategory === 'All' || f.category === selectedCategory;
    const matchesSearch =
      f.question.toLowerCase().includes(searchTerm.toLowerCase()) ||
      f.answer.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesCat && matchesSearch;
  });

  return (
    <section
      id="faq"
      className="py-14 sm:py-20 bg-[#F8F5F2] text-[#2D2D2D] border-b border-[#E6E2DE] font-sans"
    >
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8 sm:space-y-10">
        {/* Header */}
        <div className="text-center space-y-2.5">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#A68B67]">
            {isTiv ? tv.faqEyebrow : 'Frequently Asked Questions'}
          </p>
          <h2 className="text-2xl sm:text-4xl lg:text-[42px] font-extrabold text-[#2D2D2D] tracking-tight">
            {isTiv ? tv.faqHeading : 'Got Questions? We Have Answers.'}
          </h2>
          <p className="text-[#6B635B] text-sm sm:text-base">
            {isTiv
              ? tv.faqSub
              : 'Find quick details regarding GGMI membership, conference registration, study classes, and donations.'}
          </p>
        </div>

        {/* Search & Category Filter */}
        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-[#E6E2DE] shadow-xs space-y-3.5">
          <div className="relative">
            <Search className="w-4 h-4 text-[#8C8279] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder={
                isTiv
                  ? tv.faqSearchPlaceholder
                  : 'Search questions (e.g. Tiv class, accommodation, tracts)...'
              }
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full min-h-[42px] bg-[#F8F5F2] border border-[#E6E2DE] rounded-xl pl-10 pr-4 py-2 text-xs text-[#2D2D2D] focus:border-[#5A5A40] focus:outline-none"
            />
          </div>

          <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs font-semibold">
            {categories.map((cat) => (
              <button
                type="button"
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`min-h-[38px] px-3.5 py-1.5 rounded-xl shrink-0 transition-colors ${
                  selectedCategory === cat
                    ? 'bg-[#5A5A40] text-white shadow-xs'
                    : 'bg-[#F1ECE7] text-[#6B635B] hover:text-[#2D2D2D] hover:bg-[#E6E2DE]'
                }`}
              >
                {getTranslatedCategory(cat, currentLanguage)}
              </button>
            ))}
          </div>
        </div>

        {/* Accordion List */}
        <div className="space-y-3">
          {filtered.map((faq) => {
            const isOpen = openId === faq.id;
            return (
              <div
                key={faq.id}
                className="bg-white rounded-2xl border border-[#E6E2DE] shadow-xs overflow-hidden transition-colors"
              >
                <button
                  type="button"
                  onClick={() => setOpenId(isOpen ? null : faq.id)}
                  className="w-full p-4 sm:p-5 text-left flex items-start sm:items-center justify-between gap-3 font-bold text-xs sm:text-sm text-[#2D2D2D] hover:text-[#5A5A40] transition-colors"
                >
                  <span className="flex flex-wrap items-center gap-2 min-w-0">
                    <span className="px-2 py-0.5 rounded-md bg-[#F1ECE7] text-[#5A5A40] text-[10px] font-semibold uppercase border border-[#DED4C7] shrink-0">
                      {getTranslatedCategory(faq.category, currentLanguage)}
                    </span>
                    <span className="leading-snug">{faq.question}</span>
                  </span>
                  {isOpen ? (
                    <ChevronUp className="w-5 h-5 text-[#A68B67] shrink-0" />
                  ) : (
                    <ChevronDown className="w-5 h-5 text-[#8C8279] shrink-0" />
                  )}
                </button>

                {isOpen && (
                  <div className="px-4 sm:px-5 pb-5 pt-3 text-xs sm:text-sm text-[#6B635B] leading-relaxed border-t border-[#E6E2DE]">
                    {faq.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
