import React, { useState } from 'react';
import { NewsItem, Language } from '../types';
import { fullTivTranslations, getTranslatedCategory } from '../lib/localize';
import { Bell, AlertCircle, ChevronRight, Volume2 } from 'lucide-react';

interface NewsTickerProps {
  newsItems: NewsItem[];
  currentLanguage?: Language;
  onSelectNews: (item: NewsItem) => void;
}

export const NewsTicker: React.FC<NewsTickerProps> = ({
  newsItems,
  currentLanguage = 'English',
  onSelectNews,
}) => {
  const tickerItems = newsItems.filter((n) => n.isTicker);
  const itemsToDisplay = tickerItems.length > 0 ? tickerItems : newsItems;
  const [currentIndex, setCurrentIndex] = useState(0);

  if (itemsToDisplay.length === 0) return null;

  const isTiv = currentLanguage === 'Tiv';
  const currentItem = itemsToDisplay[currentIndex % itemsToDisplay.length];

  return (
    <div className="bg-[#484833] text-white py-2 px-4 text-xs border-b border-[#383827] font-sans">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-2.5 sm:gap-4">
        {/* Label */}
        <div className="hidden xs:flex items-center gap-1.5 shrink-0 font-semibold uppercase tracking-wider text-[10px] sm:text-[11px] px-2.5 py-0.5 rounded-md bg-[#A68B67] text-white">
          <Bell className="w-3 h-3 text-white shrink-0" />
          <span>{isTiv ? fullTivTranslations.updatesBadge : 'Updates'}</span>
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0 flex items-center gap-2">
          {currentItem.category === 'Urgent Prayer' ? (
            <AlertCircle className="w-3.5 h-3.5 text-amber-200 shrink-0" />
          ) : (
            <Volume2 className="w-3.5 h-3.5 text-[#DED4C7] shrink-0" />
          )}

          <button
            type="button"
            onClick={() => onSelectNews(currentItem)}
            className="truncate text-left text-xs font-medium text-[#F8F5F2] hover:text-white cursor-pointer transition-colors flex-1 min-w-0"
          >
            <span className="font-semibold text-[#DED4C7] mr-1.5">
              {getTranslatedCategory(currentItem.category, currentLanguage)}:
            </span>
            {currentItem.title}
          </button>

          <button
            type="button"
            onClick={() => onSelectNews(currentItem)}
            className="shrink-0 text-[11px] font-semibold text-[#F5EEE4] hover:text-white underline underline-offset-2 inline-flex items-center gap-0.5 py-1"
          >
            {isTiv ? fullTivTranslations.readNoticeShort : 'Read'}{' '}
            <ChevronRight className="w-3 h-3" />
          </button>
        </div>

        {/* Pagination Dots */}
        {itemsToDisplay.length > 1 && (
          <div className="hidden md:flex items-center gap-1.5 shrink-0">
            {itemsToDisplay.map((_, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setCurrentIndex(idx)}
                className={`h-1.5 rounded-full transition-all ${
                  idx === currentIndex % itemsToDisplay.length
                    ? 'w-5 bg-[#A68B67]'
                    : 'w-1.5 bg-[#383827] hover:bg-[#8E7657]'
                }`}
                aria-label={`${isTiv ? 'Nenge loho' : 'View notice'} ${idx + 1}`}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
