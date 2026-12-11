import 'dotenv/config';
import express from 'express';
import http from 'http';
import path from 'path';
import fs from 'fs';
import { createServer as createViteServer } from 'vite';
import { initialAppData } from './src/data/initialData.ts';
import type {
  AppStateData,
  Member,
  ConferenceRegistration,
  DonationRecord,
  ContactMessage,
} from './src/types.ts';
import {
  getSupabaseClient,
  isSupabaseConfigured,
  fetchSupabaseState,
  seedAllSupabaseTables,
  verifyAdminPassword,
  updateAdminPassword,
  supabaseMutations,
} from './server/supabaseBackend.ts';

const PORT = Number(process.env.PORT || 3000);
const DATA_FILE = path.join(process.cwd(), 'data', 'ggmi-store.json');
const ADMIN_AUTH_FILE = path.join(process.cwd(), 'data', '.ggmi-admin-auth.json');

function loadLocalAdminPassword(): string | undefined {
  try {
    if (fs.existsSync(ADMIN_AUTH_FILE)) {
      const parsed = JSON.parse(fs.readFileSync(ADMIN_AUTH_FILE, 'utf-8'));
      if (parsed?.password && String(parsed.password).trim().length > 0) {
        return String(parsed.password);
      }
    }
  } catch {
    // ignore
  }
  return undefined;
}

function saveLocalAdminPassword(password: string) {
  try {
    fs.writeFileSync(ADMIN_AUTH_FILE, JSON.stringify({ password }, null, 2), 'utf-8');
  } catch (err) {
    console.error('Error saving local admin password:', err);
  }
}

const dataDir = path.dirname(DATA_FILE);
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

function loadStore(): AppStateData {
  try {
    if (fs.existsSync(DATA_FILE)) {
      const raw = fs.readFileSync(DATA_FILE, 'utf-8');
      const parsed = JSON.parse(raw);
      return { ...initialAppData, ...parsed };
    }
  } catch (err) {
    console.error('Error loading GGMI store, resetting to initial data:', err);
  }
  saveStore(initialAppData);
  return { ...initialAppData };
}

function saveStore(data: AppStateData) {
  try {
    fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2), 'utf-8');
  } catch (err) {
    console.error('Error saving GGMI store:', err);
  }
}

let currentStore: AppStateData = loadStore();

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '20mb' }));

  // --- API ROUTES ---

  // Get full app state (authoritative from Supabase when connected, else local store)
  app.get('/api/state', async (_req, res) => {
    try {
      const sbState = await fetchSupabaseState();
      if (sbState) {
        return res.json({ ...sbState, storageMode: 'supabase' });
      }
      return res.json({ ...currentStore, storageMode: 'file' });
    } catch (err) {
      console.error('Error fetching state:', err);
      return res.json({ ...currentStore, storageMode: 'file' });
    }
  });

  // Reset store to initial seed data
  app.post('/api/admin/reset-seed', async (_req, res) => {
    try {
      currentStore = structuredClone(initialAppData);
      saveStore(currentStore);

      const client = getSupabaseClient();
      if (client) {
        await seedAllSupabaseTables(client, true);
        const sbState = await fetchSupabaseState();
        if (sbState) {
          return res.json({
            success: true,
            message: 'Supabase database reset to default GGMI seed data.',
            state: { ...sbState, storageMode: 'supabase' },
          });
        }
      }

      return res.json({
        success: true,
        message: 'Data reset to default GGMI seed data.',
        state: { ...currentStore, storageMode: 'file' },
      });
    } catch (err) {
      console.error('Error resetting seed data:', err);
      return res.status(500).json({ error: 'Failed to reset seed data.' });
    }
  });

  // Admin Login API (Password-only)
  app.post('/api/admin/login', async (req, res) => {
    try {
      const { password } = req.body || {};
      const matched = await verifyAdminPassword(
        String(password || ''),
        loadLocalAdminPassword()
      );
      const storageMode = isSupabaseConfigured() ? 'supabase' : 'file';
      if (matched) {
        return res.json({ success: true, user: matched, storageMode });
      }
      return res.status(401).json({
        success: false,
        storageMode,
        message: 'Invalid admin password. Please try again.',
      });
    } catch (err) {
      console.error('Admin login error:', err);
      return res.status(500).json({ success: false, message: 'Login check failed.' });
    }
  });

  // Change Admin Password API
  app.post('/api/admin/change-password', async (req, res) => {
    try {
      const { currentPassword, newPassword } = req.body || {};
      const storageMode = isSupabaseConfigured() ? 'supabase' : 'file';
      const result = await updateAdminPassword(
        String(currentPassword || ''),
        String(newPassword || ''),
        loadLocalAdminPassword()
      );
      if (result.ok) {
        saveLocalAdminPassword(String(newPassword).trim());
        return res.json({ success: true, message: result.message, storageMode });
      }
      return res.status(result.status).json({
        success: false,
        message: result.message,
        storageMode,
      });
    } catch (err) {
      console.error('Change admin password error:', err);
      return res.status(500).json({ success: false, message: 'Failed to update admin password.' });
    }
  });

  // Register Member API (Public -> Admin Dashboard + Supabase)
  app.post('/api/members', async (req, res) => {
    try {
      const body = req.body || {};
      const firstName = String(body.firstName || '').trim();
      const lastName = String(body.lastName || '').trim();
      const phone = String(body.phone || '').trim();

      if (!firstName || !lastName || !phone) {
        return res
          .status(400)
          .json({ error: 'First name, last name, and phone number are required.' });
      }

      const id = 'mbr-' + Date.now();
      const membershipId =
        'GGMI-MBR-' + new Date().getFullYear() + '-' + Math.floor(1000 + Math.random() * 9000);

      const memberRecord: Member = {
        id,
        membershipId,
        firstName,
        lastName,
        sex: body.sex === 'Female' ? 'Female' : 'Male',
        age: Math.max(10, Math.min(120, Number(body.age) || 25)),
        zone: String(body.zone || 'Makurdi Central Zone').trim(),
        phone,
        email: String(body.email || '').trim(),
        maritalStatus: (['Single', 'Married', 'Widowed', 'Divorced'].includes(body.maritalStatus)
          ? body.maritalStatus
          : 'Single') as Member['maritalStatus'],
        occupation: String(body.occupation || '').trim(),
        bornAgainStatus: (['Yes', 'Seeking', 'Inquirer'].includes(body.bornAgainStatus)
          ? body.bornAgainStatus
          : 'Yes') as Member['bornAgainStatus'],
        bornAgainYear: body.bornAgainYear ? Number(body.bornAgainYear) : undefined,
        baptized: Boolean(body.baptized),
        skills: String(body.skills || '').trim(),
        notes: String(body.notes || '').trim(),
        createdAt: new Date().toISOString(),
      };

      await supabaseMutations.insertMember(memberRecord);
      currentStore.members.unshift(memberRecord);
      saveStore(currentStore);

      return res.status(201).json({ success: true, member: memberRecord });
    } catch (err) {
      console.error('Member registration error:', err);
      return res.status(500).json({ error: 'Failed to save member registration.' });
    }
  });

  app.delete('/api/members/:id', async (req, res) => {
    try {
      await supabaseMutations.deleteMember(req.params.id);
      currentStore.members = currentStore.members.filter((m) => m.id !== req.params.id);
      saveStore(currentStore);
      return res.json({ success: true });
    } catch (err) {
      console.error('Delete member error:', err);
      return res.status(500).json({ error: 'Failed to delete member.' });
    }
  });

  // Register Conference Participant API (Public -> Admin Dashboard + Supabase)
  app.post('/api/conference-registrations', async (req, res) => {
    try {
      const body = req.body || {};
      const fullName = String(body.fullName || '').trim();
      const phone = String(body.phone || '').trim();

      if (!fullName || !phone) {
        return res.status(400).json({ error: 'Full name and phone number are required.' });
      }

      const id = 'conf-' + Date.now();
      const registrationCode =
        'GGMI-CONF-' + new Date().getFullYear() + '-' + Math.floor(1000 + Math.random() * 9000);

      const record: ConferenceRegistration = {
        id,
        registrationCode,
        fullName,
        sex: body.sex === 'Female' ? 'Female' : 'Male',
        age: Math.max(10, Math.min(120, Number(body.age) || 30)),
        zone: String(body.zone || 'Makurdi Central Zone').trim(),
        phone,
        address: String(body.address || '').trim(),
        email: String(body.email || '').trim(),
        maritalStatus: (['Single', 'Married', 'Widowed', 'Divorced'].includes(body.maritalStatus)
          ? body.maritalStatus
          : 'Single') as ConferenceRegistration['maritalStatus'],
        accommodationNeeds: body.accommodationNeeds === 'Yes' ? 'Yes' : 'No',
        specialAccommodationDetails: String(body.specialAccommodationDetails || '').trim(),
        preferredStudyClass: body.preferredStudyClass === 'Tiv' ? 'Tiv' : 'English',
        emergencyContact: String(body.emergencyContact || '').trim(),
        createdAt: new Date().toISOString(),
      };

      await supabaseMutations.insertConferenceRegistration(record);
      currentStore.conferenceRegistrations.unshift(record);
      saveStore(currentStore);

      return res.status(201).json({ success: true, registration: record });
    } catch (err) {
      console.error('Conference registration error:', err);
      return res.status(500).json({ error: 'Failed to save conference registration.' });
    }
  });

  app.delete('/api/conference-registrations/:id', async (req, res) => {
    try {
      await supabaseMutations.deleteConferenceRegistration(req.params.id);
      currentStore.conferenceRegistrations = currentStore.conferenceRegistrations.filter(
        (c) => c.id !== req.params.id
      );
      saveStore(currentStore);
      return res.json({ success: true });
    } catch (err) {
      console.error('Delete conference registration error:', err);
      return res.status(500).json({ error: 'Failed to delete conference registration.' });
    }
  });

  // Submit Donation API
  app.post('/api/donations', async (req, res) => {
    try {
      const body = req.body || {};
      const donorName = String(body.donorName || '').trim();
      const amount = Math.max(0, Number(body.amount) || 0);
      if (!donorName || amount <= 0) {
        return res.status(400).json({ error: 'Donor Name and a valid Amount are required.' });
      }
      const record: DonationRecord = {
        id: 'don-' + Date.now(),
        reference: 'GGMI-DON-' + Math.floor(10000 + Math.random() * 90000),
        donorName,
        email: String(body.email || '').trim(),
        phone: String(body.phone || '').trim(),
        amount,
        currency: (['NGN', 'USD', 'GBP'].includes(body.currency)
          ? body.currency
          : 'NGN') as DonationRecord['currency'],
        designation: (body.designation || 'General Missions') as DonationRecord['designation'],
        paymentMethod: body.paymentMethod === 'USSD' ? 'USSD' : 'Bank Transfer',
        date: new Date().toISOString().split('T')[0],
        status: 'Successful',
      };

      await supabaseMutations.insertDonation(record);
      currentStore.donations.unshift(record);
      saveStore(currentStore);
      return res.status(201).json({ success: true, donation: record });
    } catch (err) {
      console.error('Donation error:', err);
      return res.status(500).json({ error: 'Failed to log donation.' });
    }
  });

  app.delete('/api/donations/:id', async (req, res) => {
    try {
      await supabaseMutations.deleteDonation(req.params.id);
      currentStore.donations = currentStore.donations.filter((d) => d.id !== req.params.id);
      saveStore(currentStore);
      return res.json({ success: true });
    } catch (err) {
      console.error('Delete donation error:', err);
      return res.status(500).json({ error: 'Failed to delete donation.' });
    }
  });

  // --- CONTENT MANAGEMENT ENDPOINTS (ADMIN) ---

  // Add / Edit Devotional
  app.post('/api/devotionals', async (req, res) => {
    try {
      const devotional = { ...req.body };
      if (!devotional.id) {
        devotional.id = 'dev-' + Date.now();
        currentStore.devotionals.unshift(devotional);
      } else {
        currentStore.devotionals = currentStore.devotionals.map((d) =>
          d.id === devotional.id ? devotional : d
        );
      }
      await supabaseMutations.upsertDevotional(devotional);
      saveStore(currentStore);
      return res.json({ success: true, devotional });
    } catch (err) {
      console.error('Save devotional error:', err);
      return res.status(500).json({ error: 'Failed to save devotional.' });
    }
  });

  app.delete('/api/devotionals/:id', async (req, res) => {
    await supabaseMutations.deleteDevotional(req.params.id);
    currentStore.devotionals = currentStore.devotionals.filter((d) => d.id !== req.params.id);
    saveStore(currentStore);
    return res.json({ success: true });
  });

  // Add / Edit Material
  app.post('/api/materials', async (req, res) => {
    try {
      const mat = { ...req.body };
      if (!mat.id) {
        mat.id = 'mat-' + Date.now();
        mat.downloadsCount = mat.downloadsCount || 0;
        mat.createdAt = new Date().toISOString();
        currentStore.materials.unshift(mat);
      } else {
        currentStore.materials = currentStore.materials.map((m) => (m.id === mat.id ? mat : m));
      }
      await supabaseMutations.upsertMaterial(mat);
      saveStore(currentStore);
      return res.json({ success: true, material: mat });
    } catch (err) {
      console.error('Save material error:', err);
      return res.status(500).json({ error: 'Failed to save material.' });
    }
  });

  app.delete('/api/materials/:id', async (req, res) => {
    await supabaseMutations.deleteMaterial(req.params.id);
    currentStore.materials = currentStore.materials.filter((m) => m.id !== req.params.id);
    saveStore(currentStore);
    return res.json({ success: true });
  });

  // Add / Edit Outreach Report
  app.post('/api/outreach-reports', async (req, res) => {
    try {
      const report = { ...req.body };
      if (!report.id) {
        report.id = 'rep-' + Date.now();
        report.createdAt = new Date().toISOString();
        currentStore.outreachReports.unshift(report);
      } else {
        currentStore.outreachReports = currentStore.outreachReports.map((r) =>
          r.id === report.id ? report : r
        );
      }
      await supabaseMutations.upsertOutreachReport(report);
      saveStore(currentStore);
      return res.json({ success: true, report });
    } catch (err) {
      console.error('Save outreach report error:', err);
      return res.status(500).json({ error: 'Failed to save outreach report.' });
    }
  });

  app.delete('/api/outreach-reports/:id', async (req, res) => {
    await supabaseMutations.deleteOutreachReport(req.params.id);
    currentStore.outreachReports = currentStore.outreachReports.filter(
      (r) => r.id !== req.params.id
    );
    saveStore(currentStore);
    return res.json({ success: true });
  });

  // Add / Edit News & Ticker
  app.post('/api/news', async (req, res) => {
    try {
      const news = { ...req.body };
      if (!news.id) {
        news.id = 'news-' + Date.now();
        news.date = news.date || new Date().toISOString().split('T')[0];
        currentStore.newsItems.unshift(news);
      } else {
        currentStore.newsItems = currentStore.newsItems.map((n) => (n.id === news.id ? news : n));
      }
      await supabaseMutations.upsertNews(news);
      saveStore(currentStore);
      return res.json({ success: true, news });
    } catch (err) {
      console.error('Save news error:', err);
      return res.status(500).json({ error: 'Failed to save news item.' });
    }
  });

  app.delete('/api/news/:id', async (req, res) => {
    await supabaseMutations.deleteNews(req.params.id);
    currentStore.newsItems = currentStore.newsItems.filter((n) => n.id !== req.params.id);
    saveStore(currentStore);
    return res.json({ success: true });
  });

  // Add / Edit Events & Links
  app.post('/api/events', async (req, res) => {
    try {
      const evt = { ...req.body };
      if (!evt.id) {
        evt.id = 'evt-' + Date.now();
        currentStore.events.unshift(evt);
      } else {
        currentStore.events = currentStore.events.map((e) => (e.id === evt.id ? evt : e));
      }
      await supabaseMutations.upsertEvent(evt);
      saveStore(currentStore);
      return res.json({ success: true, event: evt });
    } catch (err) {
      console.error('Save event error:', err);
      return res.status(500).json({ error: 'Failed to save event.' });
    }
  });

  app.delete('/api/events/:id', async (req, res) => {
    await supabaseMutations.deleteEvent(req.params.id);
    currentStore.events = currentStore.events.filter((e) => e.id !== req.params.id);
    saveStore(currentStore);
    return res.json({ success: true });
  });

  // Update Virtual Meeting Links
  app.post('/api/admin/virtual-links', async (req, res) => {
    const { zoomLink, teamsLink, youtubeLive, facebookLive } = req.body || {};
    if (zoomLink !== undefined) currentStore.zoomLink = zoomLink;
    if (teamsLink !== undefined) currentStore.teamsLink = teamsLink;
    if (youtubeLive !== undefined) currentStore.youtubeLive = youtubeLive;
    if (facebookLive !== undefined) currentStore.facebookLive = facebookLive;
    await supabaseMutations.upsertVirtualLinks({ zoomLink, teamsLink, youtubeLive, facebookLive });
    saveStore(currentStore);
    return res.json({
      success: true,
      zoomLink: currentStore.zoomLink,
      teamsLink: currentStore.teamsLink,
      youtubeLive: currentStore.youtubeLive,
      facebookLive: currentStore.facebookLive,
    });
  });

  // Manage Admin Users
  app.post('/api/admin/users', async (req, res) => {
    const adminUser = { ...req.body };
    if (!adminUser.id) {
      adminUser.id = 'adm-' + Date.now();
      currentStore.admins.push(adminUser);
    } else {
      currentStore.admins = currentStore.admins.map((a) =>
        a.id === adminUser.id ? adminUser : a
      );
    }
    await supabaseMutations.upsertAdminUser(adminUser);
    saveStore(currentStore);
    return res.json({ success: true, admin: adminUser });
  });

  app.delete('/api/admin/users/:id', async (req, res) => {
    await supabaseMutations.deleteAdminUser(req.params.id);
    currentStore.admins = currentStore.admins.filter((a) => a.id !== req.params.id);
    saveStore(currentStore);
    return res.json({ success: true });
  });

  // Add / Edit FAQs
  app.post('/api/faqs', async (req, res) => {
    const faq = { ...req.body };
    if (!faq.id) {
      faq.id = 'faq-' + Date.now();
      currentStore.faqs.push(faq);
    } else {
      currentStore.faqs = currentStore.faqs.map((f) => (f.id === faq.id ? faq : f));
    }
    await supabaseMutations.upsertFAQ(faq, currentStore.faqs.length);
    saveStore(currentStore);
    return res.json({ success: true, faq });
  });

  app.delete('/api/faqs/:id', async (req, res) => {
    await supabaseMutations.deleteFAQ(req.params.id);
    currentStore.faqs = currentStore.faqs.filter((f) => f.id !== req.params.id);
    saveStore(currentStore);
    return res.json({ success: true });
  });

  // Add / Edit Leadership Profile
  app.post('/api/leaders', async (req, res) => {
    const leader = { ...req.body };
    if (!currentStore.leaders) currentStore.leaders = [];
    if (!leader.id) {
      leader.id = 'ldr-' + Date.now();
      leader.order = leader.order || currentStore.leaders.length + 1;
      currentStore.leaders.push(leader);
    } else {
      currentStore.leaders = currentStore.leaders.map((l) =>
        l.id === leader.id ? { ...l, ...leader } : l
      );
    }
    await supabaseMutations.upsertLeader(leader);
    saveStore(currentStore);
    return res.json({ success: true, leader });
  });

  app.delete('/api/leaders/:id', async (req, res) => {
    await supabaseMutations.deleteLeader(req.params.id);
    if (currentStore.leaders) {
      currentStore.leaders = currentStore.leaders.filter((l) => l.id !== req.params.id);
      saveStore(currentStore);
    }
    return res.json({ success: true });
  });

  // Add / Edit Testimonial
  app.post('/api/testimonials', async (req, res) => {
    const item = { ...req.body };
    if (!item.name || !item.content) {
      return res.status(400).json({ error: 'Name and testimony content are required.' });
    }
    if (!currentStore.testimonials) currentStore.testimonials = [];
    if (!item.id) {
      item.id = 'test-' + Date.now();
      currentStore.testimonials.unshift(item);
    } else {
      currentStore.testimonials = currentStore.testimonials.map((t) =>
        t.id === item.id ? { ...t, ...item } : t
      );
    }
    await supabaseMutations.upsertTestimonial(item);
    saveStore(currentStore);
    return res.json({ success: true, testimonial: item });
  });

  app.delete('/api/testimonials/:id', async (req, res) => {
    await supabaseMutations.deleteTestimonial(req.params.id);
    if (currentStore.testimonials) {
      currentStore.testimonials = currentStore.testimonials.filter((t) => t.id !== req.params.id);
      saveStore(currentStore);
    }
    return res.json({ success: true });
  });

  // Submit Contact Message API
  app.post('/api/contact', async (req, res) => {
    const { name, email, phone, subject, message } = req.body || {};
    if (!name || !email || !message) {
      return res.status(400).json({ error: 'Name, email, and message content are required.' });
    }
    const messageRecord: ContactMessage = {
      id: 'msg-' + Date.now(),
      name: String(name).trim(),
      email: String(email).trim(),
      phone: String(phone || '').trim(),
      subject: String(subject || 'General Inquiry').trim(),
      message: String(message).trim(),
      status: 'Unread',
      createdAt: new Date().toISOString(),
    };
    await supabaseMutations.insertContactMessage(messageRecord);
    currentStore.contactMessages = currentStore.contactMessages || [];
    currentStore.contactMessages.unshift(messageRecord);
    saveStore(currentStore);
    return res.status(201).json({ success: true, message: messageRecord });
  });

  // Mark Contact Message Read
  app.post('/api/admin/messages/read', async (req, res) => {
    const { id } = req.body || {};
    if (!id) return res.status(400).json({ error: 'Message ID required' });
    await supabaseMutations.markMessageRead(String(id));
    currentStore.contactMessages = (currentStore.contactMessages || []).map((m) =>
      m.id === id && m.status === 'Unread' ? { ...m, status: 'Read' as const } : m
    );
    saveStore(currentStore);
    return res.json({ success: true, messages: currentStore.contactMessages });
  });

  // Reply / Update Contact Message
  app.post('/api/admin/messages/reply', async (req, res) => {
    const { id, replyNotes } = req.body || {};
    if (!id) return res.status(400).json({ error: 'Message ID required' });
    const repliedAt = new Date().toISOString();
    const notes = String(replyNotes || 'Replied by administrator');
    await supabaseMutations.replyContactMessage(String(id), notes, repliedAt);

    currentStore.contactMessages = (currentStore.contactMessages || []).map((m) => {
      if (m.id === id) {
        return {
          ...m,
          status: 'Replied' as const,
          replyNotes: notes,
          repliedAt,
        };
      }
      return m;
    });
    saveStore(currentStore);
    return res.json({ success: true, messages: currentStore.contactMessages });
  });

  // Delete Contact Message
  app.delete('/api/admin/messages/:id', async (req, res) => {
    await supabaseMutations.deleteContactMessage(req.params.id);
    currentStore.contactMessages = (currentStore.contactMessages || []).filter(
      (m) => m.id !== req.params.id
    );
    saveStore(currentStore);
    return res.json({ success: true });
  });

  // Add / Edit Gallery Photo
  app.post('/api/admin/gallery', async (req, res) => {
    const photo = { ...req.body };
    if (!photo.title || !photo.imageUrl) {
      return res.status(400).json({ error: 'Title and Image URL are required' });
    }
    currentStore.galleryPhotos = currentStore.galleryPhotos || [];
    if (!photo.id) {
      photo.id = 'gal-' + Date.now();
      photo.date = photo.date || new Date().toISOString().split('T')[0];
      currentStore.galleryPhotos.unshift(photo);
    } else {
      currentStore.galleryPhotos = currentStore.galleryPhotos.map((p) =>
        p.id === photo.id ? photo : p
      );
    }
    await supabaseMutations.upsertGalleryPhoto(photo);
    saveStore(currentStore);
    return res.json({ success: true, photo });
  });

  app.delete('/api/admin/gallery/:id', async (req, res) => {
    await supabaseMutations.deleteGalleryPhoto(req.params.id);
    currentStore.galleryPhotos = (currentStore.galleryPhotos || []).filter(
      (p) => p.id !== req.params.id
    );
    saveStore(currentStore);
    return res.json({ success: true });
  });

  // Direct download for HTML bundle archive
  app.get('/api/download/html-bundle', (_req, res) => {
    const archivePath = path.join(process.cwd(), 'html-website.tar.gz');
    if (fs.existsSync(archivePath)) {
      res.download(archivePath, 'ggmi-html-website.tar.gz');
    } else {
      res.status(404).json({ error: 'HTML archive not found.' });
    }
  });

  const httpServer = http.createServer(app);

  // --- VITE MIDDLEWARE OR STATIC SERVING ---
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: { server: httpServer },
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`GGMI Server running at http://0.0.0.0:${PORT}`);
  });
}

startServer();
