import {
  Devotional,
  NewsItem,
  GospelMaterial,
  OutreachReport,
  LeaderProfile,
  EventItem,
  Testimonial,
  FAQItem,
  Language,
} from '../types';
import {
  fullTivTranslations,
  seedTivTranslations,
  getTranslatedCategory,
} from './tivTranslations';

export { fullTivTranslations, getTranslatedCategory };

export function getLocalizedDevotional(
  dev: Devotional | null,
  language: Language
): Devotional | null {
  if (!dev) return null;
  if (language === 'Tiv') {
    return {
      ...dev,
      title: dev.tivTitle || dev.title,
      theme: dev.tivTheme || dev.theme,
      scriptureRef: dev.tivScriptureRef || dev.scriptureRef,
      scriptureText: dev.tivScriptureText || dev.scriptureText,
      bodyText: dev.tivBodyText || dev.bodyText,
      keyTakeaway: dev.tivKeyTakeaway || dev.keyTakeaway,
      prayerPoint: dev.tivPrayerPoint || dev.prayerPoint,
    };
  }
  return dev;
}

export function getLocalizedDevotionalList(
  devotionals: Devotional[],
  language: Language
): Devotional[] {
  return devotionals.map((dev) => getLocalizedDevotional(dev, language)!);
}

export function getLocalizedNews(
  news: NewsItem | null,
  language: Language
): NewsItem | null {
  if (!news) return null;
  if (language === 'Tiv') {
    const isConfAdvert = news.id === 'news-conf-2026';
    return {
      ...news,
      title: news.tivTitle || news.title,
      snippet: news.tivSnippet || news.snippet,
      content: news.tivContent || news.content,
      theme: isConfAdvert ? 'Er mo m lu uma ka Kristu' : news.theme,
      eventDate: isConfAdvert ? 'Wed 30th Dec, 2026 – Sun 3rd Jan, 2027' : news.eventDate,
      venue: isConfAdvert ? "Mont St Gabriel's Secondary School, Makurdi" : news.venue,
    };
  }
  return news;
}

export function getLocalizedNewsList(
  newsItems: NewsItem[],
  language: Language
): NewsItem[] {
  return newsItems.map((item) => getLocalizedNews(item, language)!);
}

export function getLocalizedMaterialList(
  materials: GospelMaterial[],
  language: Language
): GospelMaterial[] {
  if (language !== 'Tiv') return materials;
  return materials.map((m) => {
    const tr = seedTivTranslations.materials[m.id];
    if (!tr) return m;
    return { ...m, title: tr.title, description: tr.description };
  });
}

export function getLocalizedOutreachList(
  reports: OutreachReport[],
  language: Language
): OutreachReport[] {
  if (language !== 'Tiv') return reports;
  return reports.map((r) => {
    const tr = seedTivTranslations.outreachReports[r.id];
    if (!tr) return r;
    return {
      ...r,
      title: tr.title,
      location: tr.location,
      period: tr.period,
      coverageArea: tr.coverageArea,
      summary: tr.summary,
      fieldTestimonials:
        tr.fieldTestimonials.length > 0 ? tr.fieldTestimonials : r.fieldTestimonials,
    };
  });
}

export function getLocalizedLeaderList(
  leaders: LeaderProfile[],
  language: Language
): LeaderProfile[] {
  if (language !== 'Tiv') return leaders;
  return leaders.map((l) => {
    const tr = seedTivTranslations.leaders[l.id];
    if (!tr) return l;
    return { ...l, role: tr.role, bio: tr.bio };
  });
}

export function getLocalizedEventList(
  events: EventItem[],
  language: Language
): EventItem[] {
  if (language !== 'Tiv') return events;
  return events.map((e) => {
    const tr = seedTivTranslations.events[e.id];
    if (!tr) return e;
    return {
      ...e,
      title: tr.title,
      theme: tr.theme,
      location: tr.location,
      description: tr.description,
    };
  });
}

export function getLocalizedTestimonialList(
  testimonials: Testimonial[],
  language: Language
): Testimonial[] {
  if (language !== 'Tiv') return testimonials;
  return testimonials.map((item) => {
    const tr = seedTivTranslations.testimonials[item.id];
    if (!tr) return item;
    return {
      ...item,
      roleLocation: tr.roleLocation,
      content: tr.content,
    };
  });
}

export function getLocalizedFAQList(
  faqs: FAQItem[],
  language: Language
): FAQItem[] {
  if (language !== 'Tiv') return faqs;
  return faqs.map((f) => {
    const tr = seedTivTranslations.faqs[f.id];
    if (!tr) return f;
    return {
      ...f,
      question: tr.question,
      answer: tr.answer,
    };
  });
}

export const uiTranslations = {
  English: {
    newsTickerHeader: 'NEWS & PRAYER TICKER',
    devotionalsHeading: 'Daily Devotionals',
    devotionalsSubheading: 'Spiritual nourishment for personal growth and mission focus',
    todayDevotionalBadge: "TODAY'S DEVOTIONAL",
    readFullDevotional: 'Read Full Exhortation',
    keyTakeawayLabel: 'Key Takeaway',
    prayerPointLabel: 'Prayer Point',
    authorLabel: 'Author',
    home: 'Home',
    gospelRepository: 'Repository',
    aboutUs: 'About',
    devotionals: 'Devotionals',
    gallery: 'Mission Gallery',
    leadership: 'Leadership',
    faq: 'FAQ',
    contactUs: 'Contact',
    joinGGMI: 'Join GGMI',
    conferenceReg: 'Conference Reg',
    donatePartner: 'Donate / Partner',
    readMore: 'Read More',
    publishedOn: 'Published',
    audioPlayer: 'Audio Message',
    languageSwitcherLabel: 'Language:',
  },
  Tiv: {
    newsTickerHeader: 'LOHO U DEDOO & MSEN U FIAA',
    devotionalsHeading: 'Aond Oron u Ayange Cii',
    devotionalsSubheading: 'M-kya u ken imaagh sha ci u uma wou man tom u mission',
    todayDevotionalBadge: 'AOND ORON U NYIAN',
    readFullDevotional: 'Ôr Aond Oron Ne Cii',
    keyTakeawayLabel: 'Kwagh u Hemban',
    prayerPointLabel: 'Msen u Fiaa',
    authorLabel: 'Or-ngeren',
    home: 'Ya (Home)',
    gospelRepository: 'Ijiir i Ngeren',
    aboutUs: 'Sha Ci u GGMI',
    devotionals: 'Aond Oron',
    gallery: 'Ufoto mba Mission',
    leadership: 'Mbahemban',
    faq: 'Mpin & Mlumun',
    contactUs: 'Lam a Wase',
    joinGGMI: 'Va Lu Or u GGMI',
    conferenceReg: 'Za Mkohol',
    donatePartner: 'Sugh Tom / Iyua',
    readMore: 'Ôr Vanger',
    publishedOn: 'I Nger Sha',
    audioPlayer: 'Audio u Pasen Loho',
    languageSwitcherLabel: 'Zwa:',
  },
};
