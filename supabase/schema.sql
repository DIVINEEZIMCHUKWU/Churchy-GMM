-- ============================================================================
-- Global Gospel Missions Initiative (GGMI) - Complete Supabase PostgreSQL SQL
-- Run this entire script inside Supabase Dashboard -> SQL Editor -> Run
-- Safe to run on a fresh database OR an existing GGMI database (idempotent).
-- ============================================================================

-- 1. Members Directory ("Become a Member" registrations)
CREATE TABLE IF NOT EXISTS public.members (
  id TEXT PRIMARY KEY,
  membership_id TEXT NOT NULL UNIQUE,
  first_name TEXT NOT NULL,
  last_name TEXT NOT NULL,
  sex TEXT NOT NULL CHECK (sex IN ('Male', 'Female')),
  age INTEGER NOT NULL DEFAULT 25,
  zone TEXT NOT NULL,
  phone TEXT NOT NULL,
  email TEXT DEFAULT '',
  marital_status TEXT NOT NULL DEFAULT 'Single',
  occupation TEXT DEFAULT '',
  born_again_status TEXT NOT NULL DEFAULT 'Yes',
  born_again_year INTEGER,
  baptized BOOLEAN NOT NULL DEFAULT true,
  skills TEXT DEFAULT '',
  notes TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Conference Registrations ("Register for Conference" delegates)
CREATE TABLE IF NOT EXISTS public.conference_registrations (
  id TEXT PRIMARY KEY,
  registration_code TEXT NOT NULL UNIQUE,
  full_name TEXT NOT NULL,
  sex TEXT NOT NULL CHECK (sex IN ('Male', 'Female')),
  age INTEGER NOT NULL DEFAULT 30,
  zone TEXT NOT NULL,
  phone TEXT NOT NULL,
  address TEXT DEFAULT '',
  email TEXT DEFAULT '',
  marital_status TEXT NOT NULL DEFAULT 'Single',
  accommodation_needs TEXT NOT NULL DEFAULT 'No',
  special_accommodation_details TEXT DEFAULT '',
  preferred_study_class TEXT NOT NULL DEFAULT 'English' CHECK (preferred_study_class IN ('English', 'Tiv')),
  emergency_contact TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Donations & Support Missions Ledger (Bank Transfer & USSD)
CREATE TABLE IF NOT EXISTS public.donations (
  id TEXT PRIMARY KEY,
  reference TEXT NOT NULL UNIQUE,
  donor_name TEXT NOT NULL,
  email TEXT DEFAULT '',
  phone TEXT DEFAULT '',
  amount NUMERIC NOT NULL,
  currency TEXT NOT NULL DEFAULT 'NGN',
  designation TEXT NOT NULL DEFAULT 'General Missions',
  payment_method TEXT NOT NULL DEFAULT 'Bank Transfer',
  date TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'Successful',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.donations
  ALTER COLUMN payment_method SET DEFAULT 'Bank Transfer';

-- Normalize any legacy gateway values on donations if upgrading an existing table
UPDATE public.donations
SET payment_method = 'Bank Transfer'
WHERE payment_method NOT IN ('Bank Transfer', 'USSD');

-- 4. Contact & Prayer Inquiry Messages ("Send Us a Direct Message" -> Admin Inbox)
CREATE TABLE IF NOT EXISTS public.contact_messages (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT DEFAULT '',
  subject TEXT NOT NULL DEFAULT 'General Inquiry',
  message TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'Unread' CHECK (status IN ('Unread', 'Read', 'Replied')),
  reply_notes TEXT,
  replied_at TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. Daily Devotionals (Bilingual English & Tiv)
CREATE TABLE IF NOT EXISTS public.devotionals (
  id TEXT PRIMARY KEY,
  date TEXT NOT NULL,
  title TEXT NOT NULL,
  tiv_title TEXT,
  theme TEXT DEFAULT '',
  tiv_theme TEXT,
  scripture_ref TEXT NOT NULL,
  tiv_scripture_ref TEXT,
  scripture_text TEXT NOT NULL,
  tiv_scripture_text TEXT,
  body_text TEXT NOT NULL,
  tiv_body_text TEXT,
  key_takeaway TEXT DEFAULT '',
  tiv_key_takeaway TEXT,
  prayer_point TEXT DEFAULT '',
  tiv_prayer_point TEXT,
  audio_url TEXT,
  author TEXT NOT NULL DEFAULT 'GGMI Editorial',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. Gospel Literature, Audio Sermons & Video Messages Repository
CREATE TABLE IF NOT EXISTS public.materials (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  category TEXT NOT NULL,
  description TEXT DEFAULT '',
  author TEXT DEFAULT '',
  file_type TEXT NOT NULL DEFAULT 'PDF',
  file_size TEXT DEFAULT '1 MB',
  download_url TEXT NOT NULL,
  language TEXT NOT NULL DEFAULT 'English',
  downloads_count INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 7. Outreach Reports (Schema retained for backend compatibility)
CREATE TABLE IF NOT EXISTS public.outreach_reports (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  location TEXT NOT NULL,
  period TEXT DEFAULT '',
  coverage_area TEXT DEFAULT '',
  souls_reached INTEGER NOT NULL DEFAULT 0,
  conversions INTEGER NOT NULL DEFAULT 0,
  medical_support_provided INTEGER NOT NULL DEFAULT 0,
  bibles_distributed INTEGER NOT NULL DEFAULT 0,
  baptisms INTEGER NOT NULL DEFAULT 0,
  summary TEXT NOT NULL,
  field_testimonials JSONB NOT NULL DEFAULT '[]'::jsonb,
  gallery_images JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 8. News & Conference Advert Ticker Updates
CREATE TABLE IF NOT EXISTS public.news_items (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  tiv_title TEXT,
  snippet TEXT NOT NULL,
  tiv_snippet TEXT,
  content TEXT NOT NULL,
  tiv_content TEXT,
  date TEXT NOT NULL,
  is_ticker BOOLEAN NOT NULL DEFAULT true,
  category TEXT NOT NULL DEFAULT 'General',
  theme TEXT,
  event_date TEXT,
  venue TEXT,
  image_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 9. Conferences & Events (Schema retained for backend compatibility)
CREATE TABLE IF NOT EXISTS public.events (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  theme TEXT DEFAULT '',
  date TEXT NOT NULL,
  location TEXT NOT NULL,
  is_virtual BOOLEAN NOT NULL DEFAULT true,
  zoom_link TEXT,
  teams_link TEXT,
  youtube_live TEXT,
  facebook_live TEXT,
  meeting_link TEXT,
  description TEXT DEFAULT '',
  registration_open BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 10. Frequently Asked Questions
CREATE TABLE IF NOT EXISTS public.faqs (
  id TEXT PRIMARY KEY,
  question TEXT NOT NULL,
  answer TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'General',
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 11. Leadership & Board of Trustees
CREATE TABLE IF NOT EXISTS public.leaders (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  role TEXT NOT NULL,
  bio TEXT DEFAULT '',
  image_url TEXT DEFAULT '',
  sort_order INTEGER NOT NULL DEFAULT 1,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 12. Testimonials & Field Stories
CREATE TABLE IF NOT EXISTS public.testimonials (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  role_location TEXT NOT NULL,
  type TEXT NOT NULL DEFAULT 'text',
  content TEXT NOT NULL,
  image_url TEXT,
  video_url TEXT,
  featured BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 13. Mission Photo Gallery
CREATE TABLE IF NOT EXISTS public.gallery_photos (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  caption TEXT DEFAULT '',
  category TEXT NOT NULL DEFAULT 'Outreach',
  image_url TEXT NOT NULL,
  date TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 14. Admin Users
CREATE TABLE IF NOT EXISTS public.admin_users (
  id TEXT PRIMARY KEY,
  username TEXT NOT NULL UNIQUE,
  email TEXT NOT NULL UNIQUE,
  role TEXT NOT NULL DEFAULT 'Sub Admin',
  permissions JSONB NOT NULL DEFAULT '["post","edit","upload","view_database"]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 15. Site Settings (Admin Password & Ministry Links)
CREATE TABLE IF NOT EXISTS public.site_settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL DEFAULT '',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Automatically maintain site_settings.updated_at on updates
CREATE OR REPLACE FUNCTION public.set_site_settings_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_site_settings_updated_at ON public.site_settings;
CREATE TRIGGER trg_site_settings_updated_at
  BEFORE UPDATE ON public.site_settings
  FOR EACH ROW
  EXECUTE FUNCTION public.set_site_settings_updated_at();

-- ============================================================================
-- Performance Indexes for Admin Dashboard & Website Queries
-- ============================================================================
CREATE INDEX IF NOT EXISTS idx_members_created_at ON public.members (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_members_zone ON public.members (zone);
CREATE INDEX IF NOT EXISTS idx_conf_created_at ON public.conference_registrations (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_conf_study_class ON public.conference_registrations (preferred_study_class);
CREATE INDEX IF NOT EXISTS idx_donations_created_at ON public.donations (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_donations_designation ON public.donations (designation);
CREATE INDEX IF NOT EXISTS idx_contact_messages_created_at ON public.contact_messages (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_contact_messages_status ON public.contact_messages (status);
CREATE INDEX IF NOT EXISTS idx_devotionals_date ON public.devotionals (date DESC);
CREATE INDEX IF NOT EXISTS idx_materials_category ON public.materials (category);
CREATE INDEX IF NOT EXISTS idx_leaders_sort_order ON public.leaders (sort_order ASC);
CREATE INDEX IF NOT EXISTS idx_faqs_sort_order ON public.faqs (sort_order ASC);
CREATE INDEX IF NOT EXISTS idx_gallery_date ON public.gallery_photos (date DESC);

-- ============================================================================
-- Initial Default Seeds (Admin Auth, Board of Trustees, and Giving FAQ)
-- ============================================================================

-- Set initial Admin Password to AAaa79 if missing or legacy default
INSERT INTO public.site_settings (key, value)
VALUES ('admin_password', 'AAaa79')
ON CONFLICT (key) DO NOTHING;

UPDATE public.site_settings
SET value = 'AAaa79', updated_at = NOW()
WHERE key = 'admin_password' AND value = 'admin123';

-- Seed Super Admin Profile
INSERT INTO public.admin_users (id, username, email, role, permissions)
VALUES (
  'adm-1',
  'GGMI Admin',
  'globalgospelmissionsinitiative@gmail.com',
  'Super Admin',
  '["post","edit","upload","view_database","delete","manage_admins"]'::jsonb
)
ON CONFLICT (id) DO NOTHING;

-- Seed Official Leadership & Board of Trustees
INSERT INTO public.leaders (id, name, role, bio, image_url, sort_order)
VALUES
  (
    'ldr-1',
    'Prof. Daniel Vershima Uza',
    'Chairman Board of Trustees',
    'Presiding over the Board of Trustees and spiritual governance of Global Gospel Missions Initiative.',
    'https://i.ibb.co/ymc5D85y/IMG-20261211-WA0017.jpg',
    1
  ),
  (
    'ldr-2',
    'Mr. Mkaav Akaa',
    'Secretary General GGMI',
    'Coordinating central administrative operations, zonal communication, and secretariat mobilization.',
    'https://i.ibb.co/JWjzMWRk/IMG-20261211-WA0018.jpg',
    2
  ),
  (
    'ldr-3',
    'Mr. Tor Ikpa',
    'International Coordinator',
    'Directing international mission partnerships, cross-border outreach, and global diaspora mobilization.',
    'https://i.ibb.co/t7ZdvKc/IMG-20261211-WA0019.jpg',
    3
  ),
  (
    'ldr-4',
    'Mama Sue Akume',
    'Member Board of Trustees',
    'Dedicated trustee advancing intercessory prayer, women and family ministry, and humanitarian care.',
    'https://i.ibb.co/0xyWdR4/IMG-20261211-WA0020.jpg',
    4
  ),
  (
    'ldr-5',
    'Mr. John Yandev Weor',
    'Member Board of Trustees',
    'Committed trustee providing strategic oversight for indigenous evangelism and rural outreach support.',
    'https://i.ibb.co/bgsTYNg8/IMG-20261211-WA0024.jpg',
    5
  ),
  (
    'ldr-6',
    'Mama Rebecca Agbo',
    'Member Board of Trustees',
    'Faithful trustee championing community discipleship, welfare missions, and Christian stewardship.',
    'https://i.ibb.co/s9hz0W91/IMG-20261211-WA0035.jpg',
    6
  )
ON CONFLICT (id) DO NOTHING;

-- Ensure FAQ #6 reflects current Bank Transfer & USSD accounts including UBA (1029754091)
UPDATE public.faqs
SET answer = 'You can partner financially via official Bank Transfer or USSD using UBA (1029754091 - Global Gospel Missions Initiative), Zenith Bank, GTB, or First Bank directly from our Partner & Donate portal.'
WHERE id = 'faq-6';

-- ============================================================================
-- Row Level Security (RLS)
-- IMPORTANT: Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in your server /
-- Vercel environment variables so server API routes bypass RLS cleanly while
-- keeping private member/donor/admin records protected from browser access.
-- ============================================================================
ALTER TABLE public.members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.conference_registrations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.donations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contact_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.devotionals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.materials ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.outreach_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.news_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.faqs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.leaders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.testimonials ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gallery_photos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;

-- Public read access for public website content tables
DROP POLICY IF EXISTS "Public read devotionals" ON public.devotionals;
CREATE POLICY "Public read devotionals" ON public.devotionals FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "Public read materials" ON public.materials;
CREATE POLICY "Public read materials" ON public.materials FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "Public read news_items" ON public.news_items;
CREATE POLICY "Public read news_items" ON public.news_items FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "Public read faqs" ON public.faqs;
CREATE POLICY "Public read faqs" ON public.faqs FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "Public read leaders" ON public.leaders;
CREATE POLICY "Public read leaders" ON public.leaders FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "Public read testimonials" ON public.testimonials;
CREATE POLICY "Public read testimonials" ON public.testimonials FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "Public read gallery_photos" ON public.gallery_photos;
CREATE POLICY "Public read gallery_photos" ON public.gallery_photos FOR SELECT TO anon, authenticated USING (true);

-- Full server-side service_role access across all tables
DO $$
DECLARE
  tbl TEXT;
  all_tables TEXT[] := ARRAY[
    'members',
    'conference_registrations',
    'donations',
    'contact_messages',
    'devotionals',
    'materials',
    'outreach_reports',
    'news_items',
    'events',
    'faqs',
    'leaders',
    'testimonials',
    'gallery_photos',
    'admin_users',
    'site_settings'
  ];
BEGIN
  FOREACH tbl IN ARRAY all_tables LOOP
    EXECUTE format('DROP POLICY IF EXISTS "Service role full access" ON public.%I;', tbl);
    EXECUTE format('CREATE POLICY "Service role full access" ON public.%I FOR ALL TO service_role USING (true) WITH CHECK (true);', tbl);
  END LOOP;
END;
$$;
