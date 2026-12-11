import crypto from 'crypto';
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { initialAppData } from '../src/data/initialData';
import type {
  AppStateData,
  Member,
  ConferenceRegistration,
  DonationRecord,
  ContactMessage,
  Devotional,
  GospelMaterial,
  OutreachReport,
  NewsItem,
  EventItem,
  FAQItem,
  LeaderProfile,
  Testimonial,
  GalleryPhoto,
  AdminUser,
} from '../src/types';

let cachedClient: SupabaseClient | null = null;
let cachedConfigKey = '';

export function getSupabaseClient(): SupabaseClient | null {
  const url = (process.env.SUPABASE_URL || '').trim();
  const key = (process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY || '').trim();

  if (!url || !key || !/^https?:\/\//i.test(url)) {
    return null;
  }

  const configKey = `${url}::${key.slice(0, 12)}`;
  if (!cachedClient || cachedConfigKey !== configKey) {
    cachedClient = createClient(url, key, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    cachedConfigKey = configKey;
  }
  return cachedClient;
}

export function isSupabaseConfigured(): boolean {
  return getSupabaseClient() !== null;
}

function timingSafeMatch(input: string, expected: string): boolean {
  const a = Buffer.from(String(input || ''), 'utf8');
  const b = Buffer.from(String(expected || ''), 'utf8');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

// ---------- Mappers (DB snake_case <-> App camelCase) ----------

const mapMemberFromDb = (r: any): Member => ({
  id: r.id,
  membershipId: r.membership_id,
  firstName: r.first_name,
  lastName: r.last_name,
  sex: r.sex,
  age: Number(r.age ?? 25),
  zone: r.zone,
  phone: r.phone,
  email: r.email || '',
  maritalStatus: r.marital_status || 'Single',
  occupation: r.occupation || '',
  bornAgainStatus: r.born_again_status || 'Yes',
  bornAgainYear: r.born_again_year ?? undefined,
  baptized: Boolean(r.baptized),
  skills: r.skills || '',
  notes: r.notes || '',
  createdAt: r.created_at || new Date().toISOString(),
});

const mapMemberToDb = (m: Member) => ({
  id: m.id,
  membership_id: m.membershipId,
  first_name: m.firstName,
  last_name: m.lastName,
  sex: m.sex || 'Male',
  age: Number(m.age ?? 25),
  zone: m.zone || 'Makurdi Central Zone',
  phone: m.phone,
  email: m.email || '',
  marital_status: m.maritalStatus || 'Single',
  occupation: m.occupation || '',
  born_again_status: m.bornAgainStatus || 'Yes',
  born_again_year: m.bornAgainYear ?? null,
  baptized: Boolean(m.baptized),
  skills: m.skills || '',
  notes: m.notes || '',
  created_at: m.createdAt || new Date().toISOString(),
});

const mapConferenceFromDb = (r: any): ConferenceRegistration => ({
  id: r.id,
  registrationCode: r.registration_code,
  fullName: r.full_name,
  sex: r.sex,
  age: Number(r.age ?? 30),
  zone: r.zone,
  phone: r.phone,
  address: r.address || '',
  email: r.email || '',
  maritalStatus: r.marital_status || 'Single',
  accommodationNeeds: r.accommodation_needs || 'No',
  specialAccommodationDetails: r.special_accommodation_details || '',
  preferredStudyClass: r.preferred_study_class || 'English',
  emergencyContact: r.emergency_contact || '',
  createdAt: r.created_at || new Date().toISOString(),
});

const mapConferenceToDb = (c: ConferenceRegistration) => ({
  id: c.id,
  registration_code: c.registrationCode,
  full_name: c.fullName,
  sex: c.sex || 'Male',
  age: Number(c.age ?? 30),
  zone: c.zone || 'Makurdi Central Zone',
  phone: c.phone,
  address: c.address || '',
  email: c.email || '',
  marital_status: c.maritalStatus || 'Single',
  accommodation_needs: c.accommodationNeeds || 'No',
  special_accommodation_details: c.specialAccommodationDetails || '',
  preferred_study_class: c.preferredStudyClass || 'English',
  emergency_contact: c.emergencyContact || '',
  created_at: c.createdAt || new Date().toISOString(),
});

const mapDonationFromDb = (r: any): DonationRecord => ({
  id: r.id,
  reference: r.reference,
  donorName: r.donor_name,
  email: r.email || '',
  phone: r.phone || '',
  amount: Number(r.amount ?? 0),
  currency: r.currency || 'NGN',
  designation: r.designation || 'General Missions',
  paymentMethod: r.payment_method === 'USSD' ? 'USSD' : 'Bank Transfer',
  date: r.date,
  status: r.status || 'Successful',
});

const mapDonationToDb = (d: DonationRecord) => ({
  id: d.id,
  reference: d.reference,
  donor_name: d.donorName,
  email: d.email || '',
  phone: d.phone || '',
  amount: Number(d.amount ?? 0),
  currency: d.currency || 'NGN',
  designation: d.designation || 'General Missions',
  payment_method: d.paymentMethod || 'Bank Transfer',
  date: d.date || new Date().toISOString().split('T')[0],
  status: d.status || 'Successful',
});

const mapContactFromDb = (r: any): ContactMessage => ({
  id: r.id,
  name: r.name,
  email: r.email,
  phone: r.phone || '',
  subject: r.subject || 'General Inquiry',
  message: r.message,
  status: r.status || 'Unread',
  replyNotes: r.reply_notes ?? undefined,
  repliedAt: r.replied_at ?? undefined,
  createdAt: r.created_at || new Date().toISOString(),
});

const mapContactToDb = (m: ContactMessage) => ({
  id: m.id,
  name: m.name,
  email: m.email,
  phone: m.phone || '',
  subject: m.subject || 'General Inquiry',
  message: m.message,
  status: m.status || 'Unread',
  reply_notes: m.replyNotes ?? null,
  replied_at: m.repliedAt ?? null,
  created_at: m.createdAt || new Date().toISOString(),
});

const mapDevotionalFromDb = (r: any): Devotional => ({
  id: r.id,
  date: r.date,
  title: r.title,
  tivTitle: r.tiv_title ?? undefined,
  theme: r.theme || '',
  tivTheme: r.tiv_theme ?? undefined,
  scriptureRef: r.scripture_ref,
  tivScriptureRef: r.tiv_scripture_ref ?? undefined,
  scriptureText: r.scripture_text,
  tivScriptureText: r.tiv_scripture_text ?? undefined,
  bodyText: r.body_text,
  tivBodyText: r.tiv_body_text ?? undefined,
  keyTakeaway: r.key_takeaway || '',
  tivKeyTakeaway: r.tiv_key_takeaway ?? undefined,
  prayerPoint: r.prayer_point || '',
  tivPrayerPoint: r.tiv_prayer_point ?? undefined,
  audioUrl: r.audio_url ?? undefined,
  author: r.author || 'GGMI Editorial',
});

const mapDevotionalToDb = (d: Devotional) => ({
  id: d.id,
  date: d.date || new Date().toISOString().split('T')[0],
  title: d.title,
  tiv_title: d.tivTitle ?? null,
  theme: d.theme || '',
  tiv_theme: d.tivTheme ?? null,
  scripture_ref: d.scriptureRef || '',
  tiv_scripture_ref: d.tivScriptureRef ?? null,
  scripture_text: d.scriptureText || '',
  tiv_scripture_text: d.tivScriptureText ?? null,
  body_text: d.bodyText || '',
  tiv_body_text: d.tivBodyText ?? null,
  key_takeaway: d.keyTakeaway || '',
  tiv_key_takeaway: d.tivKeyTakeaway ?? null,
  prayer_point: d.prayerPoint || '',
  tiv_prayer_point: d.tivPrayerPoint ?? null,
  audio_url: d.audioUrl ?? null,
  author: d.author || 'GGMI Editorial',
});

const mapMaterialFromDb = (r: any): GospelMaterial => ({
  id: r.id,
  title: r.title,
  category: r.category,
  description: r.description || '',
  author: r.author || '',
  fileType: r.file_type || 'PDF',
  fileSize: r.file_size || '1 MB',
  downloadUrl: r.download_url,
  language: r.language || 'English',
  downloadsCount: Number(r.downloads_count ?? 0),
  createdAt: r.created_at || new Date().toISOString(),
});

const mapMaterialToDb = (m: GospelMaterial) => ({
  id: m.id,
  title: m.title,
  category: m.category || 'Tract',
  description: m.description || '',
  author: m.author || '',
  file_type: m.fileType || 'PDF',
  file_size: m.fileSize || '1 MB',
  download_url: m.downloadUrl || '#',
  language: m.language || 'English',
  downloads_count: Number(m.downloadsCount ?? 0),
  created_at: m.createdAt || new Date().toISOString(),
});

const mapOutreachFromDb = (r: any): OutreachReport => ({
  id: r.id,
  title: r.title,
  location: r.location,
  period: r.period || '',
  coverageArea: r.coverage_area || '',
  soulsReached: Number(r.souls_reached ?? 0),
  conversions: Number(r.conversions ?? 0),
  medicalSupportProvided: Number(r.medical_support_provided ?? 0),
  biblesDistributed: Number(r.bibles_distributed ?? 0),
  baptisms: Number(r.baptisms ?? 0),
  summary: r.summary || '',
  fieldTestimonials: Array.isArray(r.field_testimonials) ? r.field_testimonials : [],
  galleryImages: Array.isArray(r.gallery_images) ? r.gallery_images : [],
  createdAt: r.created_at || new Date().toISOString(),
});

const mapOutreachToDb = (r: OutreachReport) => ({
  id: r.id,
  title: r.title,
  location: r.location,
  period: r.period || '',
  coverage_area: r.coverageArea || '',
  souls_reached: Number(r.soulsReached ?? 0),
  conversions: Number(r.conversions ?? 0),
  medical_support_provided: Number(r.medicalSupportProvided ?? 0),
  bibles_distributed: Number(r.biblesDistributed ?? 0),
  baptisms: Number(r.baptisms ?? 0),
  summary: r.summary || '',
  field_testimonials: r.fieldTestimonials || [],
  gallery_images: r.galleryImages || [],
  created_at: r.createdAt || new Date().toISOString(),
});

const mapNewsFromDb = (r: any): NewsItem => ({
  id: r.id,
  title: r.title,
  tivTitle: r.tiv_title ?? undefined,
  snippet: r.snippet,
  tivSnippet: r.tiv_snippet ?? undefined,
  content: r.content,
  tivContent: r.tiv_content ?? undefined,
  date: r.date,
  isTicker: Boolean(r.is_ticker),
  category: r.category || 'General',
  theme: r.theme ?? undefined,
  eventDate: r.event_date ?? undefined,
  venue: r.venue ?? undefined,
  imageUrl: r.image_url ?? undefined,
});

const mapNewsToDb = (n: NewsItem) => ({
  id: n.id,
  title: n.title,
  tiv_title: n.tivTitle ?? null,
  snippet: n.snippet || '',
  tiv_snippet: n.tivSnippet ?? null,
  content: n.content || n.snippet || '',
  tiv_content: n.tivContent ?? null,
  date: n.date || new Date().toISOString().split('T')[0],
  is_ticker: Boolean(n.isTicker),
  category: n.category || 'General',
  theme: n.theme ?? null,
  event_date: n.eventDate ?? null,
  venue: n.venue ?? null,
  image_url: n.imageUrl ?? null,
});

const mapEventFromDb = (r: any): EventItem => ({
  id: r.id,
  title: r.title,
  theme: r.theme || '',
  date: r.date,
  location: r.location,
  isVirtual: Boolean(r.is_virtual),
  zoomLink: r.zoom_link ?? undefined,
  teamsLink: r.teams_link ?? undefined,
  youtubeLive: r.youtube_live ?? undefined,
  facebookLive: r.facebook_live ?? undefined,
  meetingLink: r.meeting_link ?? undefined,
  description: r.description || '',
  registrationOpen: Boolean(r.registration_open),
});

const mapEventToDb = (e: EventItem) => ({
  id: e.id,
  title: e.title,
  theme: e.theme || '',
  date: e.date,
  location: e.location || '',
  is_virtual: Boolean(e.isVirtual),
  zoom_link: e.zoomLink ?? null,
  teams_link: e.teamsLink ?? null,
  youtube_live: e.youtubeLive ?? null,
  facebook_live: e.facebookLive ?? null,
  meeting_link: e.meetingLink ?? null,
  description: e.description || '',
  registration_open: Boolean(e.registrationOpen),
});

const mapFaqFromDb = (r: any): FAQItem => ({
  id: r.id,
  question: r.question,
  answer: r.answer,
  category: r.category || 'General',
});

const mapFaqToDb = (f: FAQItem, order = 0) => ({
  id: f.id,
  question: f.question,
  answer: f.answer,
  category: f.category || 'General',
  sort_order: order,
});

const mapLeaderFromDb = (r: any): LeaderProfile => ({
  id: r.id,
  name: r.name,
  role: r.role,
  bio: r.bio || '',
  imageUrl: r.image_url || '',
  order: Number(r.sort_order ?? 1),
});

const mapLeaderToDb = (l: LeaderProfile) => ({
  id: l.id,
  name: l.name,
  role: l.role,
  bio: l.bio || '',
  image_url: l.imageUrl || '',
  sort_order: Number(l.order ?? 1),
});

const mapTestimonialFromDb = (r: any): Testimonial => ({
  id: r.id,
  name: r.name,
  roleLocation: r.role_location,
  type: r.type || 'text',
  content: r.content,
  imageUrl: r.image_url ?? undefined,
  videoUrl: r.video_url ?? undefined,
  featured: Boolean(r.featured),
});

const mapTestimonialToDb = (t: Testimonial) => ({
  id: t.id,
  name: t.name,
  role_location: t.roleLocation || '',
  type: t.type || 'text',
  content: t.content,
  image_url: t.imageUrl ?? null,
  video_url: t.videoUrl ?? null,
  featured: t.featured ?? true,
});

const mapGalleryFromDb = (r: any): GalleryPhoto => ({
  id: r.id,
  title: r.title,
  caption: r.caption || '',
  category: r.category || 'Outreach',
  imageUrl: r.image_url,
  date: r.date,
});

const mapGalleryToDb = (g: GalleryPhoto) => ({
  id: g.id,
  title: g.title,
  caption: g.caption || '',
  category: g.category || 'Outreach',
  image_url: g.imageUrl,
  date: g.date || new Date().toISOString().split('T')[0],
});

const mapAdminFromDb = (r: any): AdminUser => ({
  id: r.id,
  username: r.username,
  email: r.email,
  role: r.role,
  permissions: Array.isArray(r.permissions) ? r.permissions : [],
});

const mapAdminToDb = (a: AdminUser) => ({
  id: a.id,
  username: a.username,
  email: a.email,
  role: a.role || 'Sub Admin',
  permissions: a.permissions || ['post', 'edit', 'upload', 'view_database'],
});

// ---------- Seeding & Full State Sync ----------

async function seedTableIfEmpty<T>(
  client: SupabaseClient,
  table: string,
  rows: T[]
): Promise<void> {
  if (!rows.length) return;
  const { count, error } = await client
    .from(table)
    .select('*', { count: 'exact', head: true });
  if (error) throw error;
  if ((count ?? 0) === 0) {
    const { error: upsertErr } = await client
      .from(table)
      .upsert(rows as any[], { onConflict: 'id', ignoreDuplicates: true });
    if (upsertErr) throw upsertErr;
  }
}

export async function seedAllSupabaseTables(
  client: SupabaseClient,
  forceOverwrite = false
): Promise<void> {
  if (forceOverwrite) {
    await Promise.all([
      client.from('members').delete().neq('id', ''),
      client.from('conference_registrations').delete().neq('id', ''),
      client.from('donations').delete().neq('id', ''),
      client.from('contact_messages').delete().neq('id', ''),
      client.from('devotionals').delete().neq('id', ''),
      client.from('materials').delete().neq('id', ''),
      client.from('outreach_reports').delete().neq('id', ''),
      client.from('news_items').delete().neq('id', ''),
      client.from('events').delete().neq('id', ''),
      client.from('faqs').delete().neq('id', ''),
      client.from('leaders').delete().neq('id', ''),
      client.from('testimonials').delete().neq('id', ''),
      client.from('gallery_photos').delete().neq('id', ''),
      client.from('admin_users').delete().neq('id', ''),
    ]);
  }

  await seedTableIfEmpty(client, 'devotionals', initialAppData.devotionals.map(mapDevotionalToDb));
  await seedTableIfEmpty(client, 'materials', initialAppData.materials.map(mapMaterialToDb));
  await seedTableIfEmpty(
    client,
    'outreach_reports',
    initialAppData.outreachReports.map(mapOutreachToDb)
  );
  await seedTableIfEmpty(client, 'news_items', initialAppData.newsItems.map(mapNewsToDb));
  await seedTableIfEmpty(client, 'events', initialAppData.events.map(mapEventToDb));
  await seedTableIfEmpty(
    client,
    'faqs',
    initialAppData.faqs.map((f, idx) => mapFaqToDb(f, idx + 1))
  );
  await seedTableIfEmpty(client, 'leaders', initialAppData.leaders.map(mapLeaderToDb));
  await seedTableIfEmpty(
    client,
    'testimonials',
    initialAppData.testimonials.map(mapTestimonialToDb)
  );
  await seedTableIfEmpty(
    client,
    'gallery_photos',
    (initialAppData.galleryPhotos || []).map(mapGalleryToDb)
  );
  await seedTableIfEmpty(client, 'admin_users', initialAppData.admins.map(mapAdminToDb));

  const { count: settingsCount } = await client
    .from('site_settings')
    .select('*', { count: 'exact', head: true });
  if ((settingsCount ?? 0) === 0 || forceOverwrite) {
    await client.from('site_settings').upsert(
      [
        { key: 'zoom_link', value: initialAppData.zoomLink },
        { key: 'teams_link', value: initialAppData.teamsLink },
      ],
      { onConflict: 'key' }
    );
  }
}

export async function fetchSupabaseState(): Promise<AppStateData | null> {
  const client = getSupabaseClient();
  if (!client) return null;

  try {
    await seedAllSupabaseTables(client, false);

    const [
      membersRes,
      confRes,
      donationsRes,
      msgsRes,
      devRes,
      matRes,
      repRes,
      newsRes,
      evtRes,
      faqRes,
      ldrRes,
      testRes,
      galRes,
      admRes,
      settingsRes,
    ] = await Promise.all([
      client.from('members').select('*').order('created_at', { ascending: false }),
      client.from('conference_registrations').select('*').order('created_at', { ascending: false }),
      client.from('donations').select('*').order('created_at', { ascending: false }),
      client.from('contact_messages').select('*').order('created_at', { ascending: false }),
      client.from('devotionals').select('*').order('date', { ascending: false }),
      client.from('materials').select('*').order('created_at', { ascending: false }),
      client.from('outreach_reports').select('*').order('created_at', { ascending: false }),
      client.from('news_items').select('*').order('date', { ascending: false }),
      client.from('events').select('*').order('date', { ascending: true }),
      client.from('faqs').select('*').order('sort_order', { ascending: true }),
      client.from('leaders').select('*').order('sort_order', { ascending: true }),
      client.from('testimonials').select('*').order('created_at', { ascending: false }),
      client.from('gallery_photos').select('*').order('date', { ascending: false }),
      client.from('admin_users').select('*').order('created_at', { ascending: true }),
      client.from('site_settings').select('*'),
    ]);

    const firstError =
      membersRes.error ||
      confRes.error ||
      donationsRes.error ||
      msgsRes.error ||
      devRes.error ||
      matRes.error ||
      repRes.error ||
      newsRes.error ||
      evtRes.error ||
      faqRes.error ||
      ldrRes.error ||
      testRes.error ||
      galRes.error ||
      admRes.error ||
      settingsRes.error;

    if (firstError) {
      console.warn('Supabase query fallback:', firstError.message);
      return null;
    }

    const settingsMap = new Map<string, string>();
    (settingsRes.data || []).forEach((row: any) => {
      settingsMap.set(row.key, row.value || '');
    });

    const LEGACY_MEMBER_IDS = new Set(['mbr-1', 'mbr-2']);
    const LEGACY_CONF_IDS = new Set(['conf-1', 'conf-2']);
    const LEGACY_DON_IDS = new Set(['don-1', 'don-2']);
    const LEGACY_MSG_IDS = new Set(['msg-1', 'msg-2']);
    const LEGACY_ADMIN_IDS = new Set(['adm-2']);
    const LEGACY_MAT_IDS = new Set(['mat-4', 'mat-5']);
    const LEGACY_GALLERY_IDS = new Set(['gal-1', 'gal-2', 'gal-3']);
    const LEGACY_LEADER_URLS = new Set([
      '/uza_photo.jpg',
      '/mama_sue_akume.jpg',
      '/john_yandev_weor.jpg',
      '/assets/aistudio/FB_IMG_1796224001942_0f6eb455.jpg',
    ]);
    const DEFAULT_LEADER_IDS = new Set(['ldr-1', 'ldr-2', 'ldr-3', 'ldr-4', 'ldr-5', 'ldr-6']);

    const isLegacyProfUzaPhoto = (row: any) =>
      row?.title === 'Prof Uza' && String(row?.image_url || '').startsWith('data:image/jpeg;base64');

    // Opportunistically clean legacy mock records if already seeded in Supabase
    const hasLegacyMembers = (membersRes.data || []).some((r: any) => LEGACY_MEMBER_IDS.has(r.id));
    const hasLegacyConfs = (confRes.data || []).some((r: any) => LEGACY_CONF_IDS.has(r.id));
    const hasLegacyDons = (donationsRes.data || []).some((r: any) => LEGACY_DON_IDS.has(r.id));
    const hasLegacyMsgs = (msgsRes.data || []).some((r: any) => LEGACY_MSG_IDS.has(r.id));
    const hasLegacyAdmins = (admRes.data || []).some((r: any) => LEGACY_ADMIN_IDS.has(r.id));
    const hasLegacyMats = (matRes.data || []).some((r: any) => LEGACY_MAT_IDS.has(r.id));
    const legacyGalleryIdsToDelete = (galRes.data || [])
      .filter((r: any) => LEGACY_GALLERY_IDS.has(r.id) || isLegacyProfUzaPhoto(r))
      .map((r: any) => r.id);

    const legacyTestimonialRows = (testRes.data || []).filter((r: any) => {
      const url = String(r.image_url || '');
      return url.startsWith('/assets/aistudio/') || url.includes('FB_IMG_');
    });

    const rawLeaders = (ldrRes.data || []).map(mapLeaderFromDb);
    const hasLegacyLeaders = rawLeaders.some((l) => LEGACY_LEADER_URLS.has(l.imageUrl));

    if (
      hasLegacyMembers ||
      hasLegacyConfs ||
      hasLegacyDons ||
      hasLegacyMsgs ||
      hasLegacyAdmins ||
      hasLegacyMats ||
      legacyGalleryIdsToDelete.length > 0 ||
      legacyTestimonialRows.length > 0 ||
      hasLegacyLeaders
    ) {
      await Promise.all([
        hasLegacyMembers ? client.from('members').delete().in('id', ['mbr-1', 'mbr-2']) : Promise.resolve(),
        hasLegacyConfs ? client.from('conference_registrations').delete().in('id', ['conf-1', 'conf-2']) : Promise.resolve(),
        hasLegacyDons ? client.from('donations').delete().in('id', ['don-1', 'don-2']) : Promise.resolve(),
        hasLegacyMsgs ? client.from('contact_messages').delete().in('id', ['msg-1', 'msg-2']) : Promise.resolve(),
        hasLegacyAdmins ? client.from('admin_users').delete().in('id', ['adm-2']) : Promise.resolve(),
        hasLegacyMats ? client.from('materials').delete().in('id', ['mat-4', 'mat-5']) : Promise.resolve(),
        legacyGalleryIdsToDelete.length > 0
          ? client.from('gallery_photos').delete().in('id', legacyGalleryIdsToDelete)
          : Promise.resolve(),
        ...legacyTestimonialRows.map((row: any) =>
          client
            .from('testimonials')
            .update({ image_url: null, type: 'text' })
            .eq('id', row.id)
        ),
        hasLegacyLeaders
          ? client
              .from('leaders')
              .upsert(initialAppData.leaders.map(mapLeaderToDb), { onConflict: 'id' })
          : Promise.resolve(),
      ]).catch(() => {});
    }

    const migratedLeaders = hasLegacyLeaders
      ? [
          ...initialAppData.leaders,
          ...rawLeaders.filter((l) => !DEFAULT_LEADER_IDS.has(l.id)),
        ].sort((a, b) => (a.order ?? 99) - (b.order ?? 99))
      : rawLeaders;

    const cleanedTestimonials = (testRes.data || []).map((row: any) => {
      const mapped = mapTestimonialFromDb(row);
      const url = String(mapped.imageUrl || '');
      if (url.startsWith('/assets/aistudio/') || url.includes('FB_IMG_')) {
        return { ...mapped, imageUrl: undefined, type: 'text' as const };
      }
      return mapped;
    });

    const legacyGalleryIdSet = new Set(legacyGalleryIdsToDelete);

    return {
      members: (membersRes.data || [])
        .map(mapMemberFromDb)
        .filter((m) => !LEGACY_MEMBER_IDS.has(m.id)),
      conferenceRegistrations: (confRes.data || [])
        .map(mapConferenceFromDb)
        .filter((c) => !LEGACY_CONF_IDS.has(c.id)),
      donations: (donationsRes.data || [])
        .map(mapDonationFromDb)
        .filter((d) => !LEGACY_DON_IDS.has(d.id)),
      contactMessages: (msgsRes.data || [])
        .map(mapContactFromDb)
        .filter((m) => !LEGACY_MSG_IDS.has(m.id)),
      devotionals: (devRes.data || []).map(mapDevotionalFromDb),
      materials: (matRes.data || [])
        .map(mapMaterialFromDb)
        .filter((m) => !LEGACY_MAT_IDS.has(m.id)),
      outreachReports: [],
      newsItems: (newsRes.data || []).map(mapNewsFromDb),
      events: [],
      faqs: (faqRes.data || []).map(mapFaqFromDb),
      leaders: migratedLeaders,
      testimonials: cleanedTestimonials,
      galleryPhotos: (galRes.data || [])
        .filter((r: any) => !legacyGalleryIdSet.has(r.id))
        .map(mapGalleryFromDb),
      admins: (admRes.data || [])
        .map(mapAdminFromDb)
        .filter((a) => !LEGACY_ADMIN_IDS.has(a.id)),
      zoomLink: settingsMap.get('zoom_link') || initialAppData.zoomLink,
      teamsLink: settingsMap.get('teams_link') || initialAppData.teamsLink,
      youtubeLive: '',
      facebookLive: '',
    };
  } catch (err) {
    console.warn('Supabase unavailable, falling back to local store:', err);
    return null;
  }
}

const DEFAULT_ADMIN_PROFILE: AdminUser = {
  id: 'adm-1',
  username: 'GGMI Admin',
  email: 'globalgospelmissionsinitiative@gmail.com',
  role: 'Super Admin',
  permissions: ['post', 'edit', 'upload', 'view_database', 'delete', 'manage_admins'],
};

export async function getActiveAdminPassword(fallbackPassword?: string): Promise<string> {
  const client = getSupabaseClient();
  if (client) {
    try {
      const { data } = await client
        .from('site_settings')
        .select('value')
        .eq('key', 'admin_password')
        .maybeSingle();
      const storedVal = data?.value ? String(data.value).trim() : '';
      if (storedVal.length > 0 && storedVal !== 'admin123') {
        return storedVal;
      }
    } catch {
      // fall back to local / env password
    }
  }
  if (fallbackPassword && fallbackPassword.trim().length > 0) {
    return fallbackPassword;
  }
  return (process.env.ADMIN_PASSWORD || '').trim() || 'AAaa79';
}

export async function verifyAdminPassword(
  password: string,
  fallbackPassword?: string
): Promise<AdminUser | null> {
  const pwd = String(password || '');
  if (!pwd) return null;

  const expected = await getActiveAdminPassword(fallbackPassword);
  if (!timingSafeMatch(pwd, expected)) {
    return null;
  }

  const client = getSupabaseClient();
  if (client) {
    try {
      const { data } = await client.from('admin_users').select('*').limit(1);
      if (data && data.length > 0) {
        return mapAdminFromDb(data[0]);
      }
    } catch {
      // ignore and return default super admin
    }
  }

  return DEFAULT_ADMIN_PROFILE;
}

export async function updateAdminPassword(
  currentPassword: string,
  newPassword: string,
  fallbackPassword?: string
): Promise<{ ok: boolean; status: number; message: string }> {
  const nextPwd = String(newPassword || '').trim();
  if (nextPwd.length < 6) {
    return {
      ok: false,
      status: 400,
      message: 'New admin password must be at least 6 characters long.',
    };
  }

  const matched = await verifyAdminPassword(currentPassword, fallbackPassword);
  if (!matched) {
    return {
      ok: false,
      status: 401,
      message: 'Current admin password is incorrect.',
    };
  }

  const client = getSupabaseClient();
  if (client) {
    const { error } = await client
      .from('site_settings')
      .upsert([{ key: 'admin_password', value: nextPwd }], { onConflict: 'key' });
    if (error) {
      console.warn('Failed updating admin password in Supabase:', error.message);
      return {
        ok: false,
        status: 500,
        message: 'Could not persist new password to database.',
      };
    }
  }

  return {
    ok: true,
    status: 200,
    message: 'Admin password updated successfully.',
  };
}

// ---------- Direct Supabase Write Operations ----------

export const supabaseMutations = {
  async insertMember(member: Member): Promise<boolean> {
    const client = getSupabaseClient();
    if (!client) return false;
    const { error } = await client.from('members').insert(mapMemberToDb(member));
    if (error) {
      console.warn('Supabase insertMember error:', error.message);
      return false;
    }
    return true;
  },

  async deleteMember(id: string): Promise<boolean> {
    const client = getSupabaseClient();
    if (!client) return false;
    const { error } = await client.from('members').delete().eq('id', id);
    return !error;
  },

  async insertConferenceRegistration(reg: ConferenceRegistration): Promise<boolean> {
    const client = getSupabaseClient();
    if (!client) return false;
    const { error } = await client
      .from('conference_registrations')
      .insert(mapConferenceToDb(reg));
    if (error) {
      console.warn('Supabase insertConferenceRegistration error:', error.message);
      return false;
    }
    return true;
  },

  async deleteConferenceRegistration(id: string): Promise<boolean> {
    const client = getSupabaseClient();
    if (!client) return false;
    const { error } = await client.from('conference_registrations').delete().eq('id', id);
    return !error;
  },

  async insertDonation(don: DonationRecord): Promise<boolean> {
    const client = getSupabaseClient();
    if (!client) return false;
    const { error } = await client.from('donations').insert(mapDonationToDb(don));
    if (error) {
      console.warn('Supabase insertDonation error:', error.message);
      return false;
    }
    return true;
  },

  async deleteDonation(id: string): Promise<boolean> {
    const client = getSupabaseClient();
    if (!client) return false;
    const { error } = await client.from('donations').delete().eq('id', id);
    if (error) {
      console.warn('Supabase deleteDonation error:', error.message);
      return false;
    }
    return true;
  },

  async upsertDevotional(dev: Devotional): Promise<boolean> {
    const client = getSupabaseClient();
    if (!client) return false;
    const { error } = await client
      .from('devotionals')
      .upsert(mapDevotionalToDb(dev), { onConflict: 'id' });
    return !error;
  },

  async deleteDevotional(id: string): Promise<boolean> {
    const client = getSupabaseClient();
    if (!client) return false;
    const { error } = await client.from('devotionals').delete().eq('id', id);
    return !error;
  },

  async upsertMaterial(mat: GospelMaterial): Promise<boolean> {
    const client = getSupabaseClient();
    if (!client) return false;
    const { error } = await client
      .from('materials')
      .upsert(mapMaterialToDb(mat), { onConflict: 'id' });
    return !error;
  },

  async deleteMaterial(id: string): Promise<boolean> {
    const client = getSupabaseClient();
    if (!client) return false;
    const { error } = await client.from('materials').delete().eq('id', id);
    return !error;
  },

  async upsertOutreachReport(rep: OutreachReport): Promise<boolean> {
    const client = getSupabaseClient();
    if (!client) return false;
    const { error } = await client
      .from('outreach_reports')
      .upsert(mapOutreachToDb(rep), { onConflict: 'id' });
    return !error;
  },

  async deleteOutreachReport(id: string): Promise<boolean> {
    const client = getSupabaseClient();
    if (!client) return false;
    const { error } = await client.from('outreach_reports').delete().eq('id', id);
    return !error;
  },

  async upsertNews(news: NewsItem): Promise<boolean> {
    const client = getSupabaseClient();
    if (!client) return false;
    const { error } = await client
      .from('news_items')
      .upsert(mapNewsToDb(news), { onConflict: 'id' });
    return !error;
  },

  async deleteNews(id: string): Promise<boolean> {
    const client = getSupabaseClient();
    if (!client) return false;
    const { error } = await client.from('news_items').delete().eq('id', id);
    return !error;
  },

  async upsertEvent(evt: EventItem): Promise<boolean> {
    const client = getSupabaseClient();
    if (!client) return false;
    const { error } = await client
      .from('events')
      .upsert(mapEventToDb(evt), { onConflict: 'id' });
    return !error;
  },

  async deleteEvent(id: string): Promise<boolean> {
    const client = getSupabaseClient();
    if (!client) return false;
    const { error } = await client.from('events').delete().eq('id', id);
    return !error;
  },

  async upsertVirtualLinks(links: {
    zoomLink?: string;
    teamsLink?: string;
    youtubeLive?: string;
    facebookLive?: string;
  }): Promise<boolean> {
    const client = getSupabaseClient();
    if (!client) return false;
    const entries: { key: string; value: string }[] = [];
    if (links.zoomLink !== undefined) entries.push({ key: 'zoom_link', value: links.zoomLink });
    if (links.teamsLink !== undefined) entries.push({ key: 'teams_link', value: links.teamsLink });
    if (links.youtubeLive !== undefined) entries.push({ key: 'youtube_live', value: links.youtubeLive });
    if (links.facebookLive !== undefined) entries.push({ key: 'facebook_live', value: links.facebookLive });
    if (entries.length === 0) return true;
    const { error } = await client.from('site_settings').upsert(entries, { onConflict: 'key' });
    return !error;
  },

  async upsertAdminUser(adm: AdminUser): Promise<boolean> {
    const client = getSupabaseClient();
    if (!client) return false;
    const { error } = await client
      .from('admin_users')
      .upsert(mapAdminToDb(adm), { onConflict: 'id' });
    return !error;
  },

  async deleteAdminUser(id: string): Promise<boolean> {
    const client = getSupabaseClient();
    if (!client) return false;
    const { error } = await client.from('admin_users').delete().eq('id', id);
    return !error;
  },

  async upsertFAQ(faq: FAQItem, order = 0): Promise<boolean> {
    const client = getSupabaseClient();
    if (!client) return false;
    const { error } = await client
      .from('faqs')
      .upsert(mapFaqToDb(faq, order), { onConflict: 'id' });
    return !error;
  },

  async deleteFAQ(id: string): Promise<boolean> {
    const client = getSupabaseClient();
    if (!client) return false;
    const { error } = await client.from('faqs').delete().eq('id', id);
    return !error;
  },

  async upsertLeader(leader: LeaderProfile): Promise<boolean> {
    const client = getSupabaseClient();
    if (!client) return false;
    const { error } = await client
      .from('leaders')
      .upsert(mapLeaderToDb(leader), { onConflict: 'id' });
    return !error;
  },

  async deleteLeader(id: string): Promise<boolean> {
    const client = getSupabaseClient();
    if (!client) return false;
    const { error } = await client.from('leaders').delete().eq('id', id);
    return !error;
  },

  async upsertTestimonial(item: Testimonial): Promise<boolean> {
    const client = getSupabaseClient();
    if (!client) return false;
    const { error } = await client
      .from('testimonials')
      .upsert(mapTestimonialToDb(item), { onConflict: 'id' });
    return !error;
  },

  async deleteTestimonial(id: string): Promise<boolean> {
    const client = getSupabaseClient();
    if (!client) return false;
    const { error } = await client.from('testimonials').delete().eq('id', id);
    return !error;
  },

  async insertContactMessage(msg: ContactMessage): Promise<boolean> {
    const client = getSupabaseClient();
    if (!client) return false;
    const { error } = await client
      .from('contact_messages')
      .insert(mapContactToDb(msg));
    return !error;
  },

  async markMessageRead(id: string): Promise<boolean> {
    const client = getSupabaseClient();
    if (!client) return false;
    const { error } = await client
      .from('contact_messages')
      .update({ status: 'Read' })
      .eq('id', id)
      .eq('status', 'Unread');
    return !error;
  },

  async replyContactMessage(id: string, replyNotes: string, repliedAt: string): Promise<boolean> {
    const client = getSupabaseClient();
    if (!client) return false;
    const { error } = await client
      .from('contact_messages')
      .update({
        status: 'Replied',
        reply_notes: replyNotes,
        replied_at: repliedAt,
      })
      .eq('id', id);
    return !error;
  },

  async deleteContactMessage(id: string): Promise<boolean> {
    const client = getSupabaseClient();
    if (!client) return false;
    const { error } = await client.from('contact_messages').delete().eq('id', id);
    return !error;
  },

  async upsertGalleryPhoto(photo: GalleryPhoto): Promise<boolean> {
    const client = getSupabaseClient();
    if (!client) return false;
    const { error } = await client
      .from('gallery_photos')
      .upsert(mapGalleryToDb(photo), { onConflict: 'id' });
    if (error) {
      console.warn('Supabase upsertGalleryPhoto error:', error.message);
      return false;
    }
    return true;
  },

  async deleteGalleryPhoto(id: string): Promise<boolean> {
    const client = getSupabaseClient();
    if (!client) return false;
    const { error } = await client.from('gallery_photos').delete().eq('id', id);
    if (error) {
      console.warn('Supabase deleteGalleryPhoto error:', error.message);
      return false;
    }
    return true;
  },
};
