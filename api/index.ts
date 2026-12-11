import { initialAppData } from '../src/data/initialData';
import type {
  AppStateData,
  Member,
  ConferenceRegistration,
  DonationRecord,
  ContactMessage,
} from '../src/types';
import {
  getSupabaseClient,
  isSupabaseConfigured,
  fetchSupabaseState,
  seedAllSupabaseTables,
  verifyAdminPassword,
  updateAdminPassword,
  supabaseMutations,
} from '../server/supabaseBackend';

let memoryStore: AppStateData = structuredClone(initialAppData);
let memoryAdminPassword = '';

function parseBody(req: any): Promise<any> {
  if (req.body && typeof req.body === 'object') {
    return Promise.resolve(req.body);
  }
  if (typeof req.body === 'string') {
    try {
      return Promise.resolve(JSON.parse(req.body));
    } catch {
      return Promise.resolve({});
    }
  }
  return new Promise((resolve) => {
    let raw = '';
    req.on?.('data', (chunk: any) => {
      raw += chunk.toString();
    });
    req.on?.('end', () => {
      try {
        resolve(raw ? JSON.parse(raw) : {});
      } catch {
        resolve({});
      }
    });
    req.on?.('error', () => resolve({}));
  });
}

function sendJson(res: any, status: number, payload: any) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json');
  res.end(JSON.stringify(payload));
}

export default async function handler(req: any, res: any) {
  const method = (req.method || 'GET').toUpperCase();
  const rawUrl = req.url || '/api/state';
  const pathname = rawUrl.split('?')[0];

  try {
    // GET /api/state
    if (method === 'GET' && pathname === '/api/state') {
      const sbState = await fetchSupabaseState();
      if (sbState) {
        return sendJson(res, 200, { ...sbState, storageMode: 'supabase' });
      }
      return sendJson(res, 200, { ...memoryStore, storageMode: 'ephemeral' });
    }

    // POST /api/admin/reset-seed
    if (method === 'POST' && pathname === '/api/admin/reset-seed') {
      memoryStore = structuredClone(initialAppData);
      const client = getSupabaseClient();
      if (client) {
        await seedAllSupabaseTables(client, true);
        const sbState = await fetchSupabaseState();
        if (sbState) {
          return sendJson(res, 200, {
            success: true,
            message: 'Supabase database reset to default GGMI seed data.',
            state: { ...sbState, storageMode: 'supabase' },
          });
        }
      }
      return sendJson(res, 200, {
        success: true,
        message: 'Data reset to default GGMI seed data.',
        state: { ...memoryStore, storageMode: 'ephemeral' },
      });
    }

    const body =
      method === 'POST' || method === 'PUT' || method === 'PATCH' ? await parseBody(req) : {};

    // POST /api/admin/login (Password-only)
    if (method === 'POST' && pathname === '/api/admin/login') {
      const storageMode = isSupabaseConfigured() ? 'supabase' : 'ephemeral';
      const matched = await verifyAdminPassword(
        String(body.password || ''),
        memoryAdminPassword || undefined
      );
      if (matched) {
        return sendJson(res, 200, { success: true, user: matched, storageMode });
      }
      return sendJson(res, 401, {
        success: false,
        storageMode,
        message: 'Invalid admin password. Please try again.',
      });
    }

    // POST /api/admin/change-password
    if (method === 'POST' && pathname === '/api/admin/change-password') {
      const storageMode = isSupabaseConfigured() ? 'supabase' : 'ephemeral';
      const result = await updateAdminPassword(
        String(body.currentPassword || ''),
        String(body.newPassword || ''),
        memoryAdminPassword || undefined
      );
      if (result.ok) {
        memoryAdminPassword = String(body.newPassword || '').trim();
        return sendJson(res, 200, { success: true, message: result.message, storageMode });
      }
      return sendJson(res, result.status, {
        success: false,
        message: result.message,
        storageMode,
      });
    }

    // Members
    if (method === 'POST' && pathname === '/api/members') {
      const firstName = String(body.firstName || '').trim();
      const lastName = String(body.lastName || '').trim();
      const phone = String(body.phone || '').trim();

      if (!firstName || !lastName || !phone) {
        return sendJson(res, 400, {
          error: 'First name, last name, and phone number are required.',
        });
      }
      const memberRecord: Member = {
        id: 'mbr-' + Date.now(),
        membershipId:
          'GGMI-MBR-' + new Date().getFullYear() + '-' + Math.floor(1000 + Math.random() * 9000),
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
      memoryStore.members.unshift(memberRecord);
      return sendJson(res, 201, { success: true, member: memberRecord });
    }
    if (method === 'DELETE' && pathname.startsWith('/api/members/')) {
      const id = pathname.replace('/api/members/', '');
      await supabaseMutations.deleteMember(id);
      memoryStore.members = memoryStore.members.filter((m) => m.id !== id);
      return sendJson(res, 200, { success: true });
    }

    // Conference Registrations
    if (method === 'POST' && pathname === '/api/conference-registrations') {
      const fullName = String(body.fullName || '').trim();
      const phone = String(body.phone || '').trim();

      if (!fullName || !phone) {
        return sendJson(res, 400, { error: 'Full name and phone number are required.' });
      }
      const record: ConferenceRegistration = {
        id: 'conf-' + Date.now(),
        registrationCode:
          'GGMI-CONF-' + new Date().getFullYear() + '-' + Math.floor(1000 + Math.random() * 9000),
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
      memoryStore.conferenceRegistrations.unshift(record);
      return sendJson(res, 201, { success: true, registration: record });
    }
    if (method === 'DELETE' && pathname.startsWith('/api/conference-registrations/')) {
      const id = pathname.replace('/api/conference-registrations/', '');
      await supabaseMutations.deleteConferenceRegistration(id);
      memoryStore.conferenceRegistrations = memoryStore.conferenceRegistrations.filter(
        (c) => c.id !== id
      );
      return sendJson(res, 200, { success: true });
    }

    // Donations
    if (method === 'POST' && pathname === '/api/donations') {
      const donorName = String(body.donorName || '').trim();
      const amount = Math.max(0, Number(body.amount) || 0);
      if (!donorName || amount <= 0) {
        return sendJson(res, 400, { error: 'Donor Name and a valid Amount are required.' });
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
      memoryStore.donations.unshift(record);
      return sendJson(res, 201, { success: true, donation: record });
    }
    if (method === 'DELETE' && pathname.startsWith('/api/donations/')) {
      const id = pathname.replace('/api/donations/', '');
      await supabaseMutations.deleteDonation(id);
      memoryStore.donations = memoryStore.donations.filter((d) => d.id !== id);
      return sendJson(res, 200, { success: true });
    }

    // Devotionals
    if (method === 'POST' && pathname === '/api/devotionals') {
      const devotional = { ...body };
      if (!devotional.id) {
        devotional.id = 'dev-' + Date.now();
        memoryStore.devotionals.unshift(devotional);
      } else {
        memoryStore.devotionals = memoryStore.devotionals.map((d) =>
          d.id === devotional.id ? devotional : d
        );
      }
      await supabaseMutations.upsertDevotional(devotional);
      return sendJson(res, 200, { success: true, devotional });
    }
    if (method === 'DELETE' && pathname.startsWith('/api/devotionals/')) {
      const id = pathname.replace('/api/devotionals/', '');
      await supabaseMutations.deleteDevotional(id);
      memoryStore.devotionals = memoryStore.devotionals.filter((d) => d.id !== id);
      return sendJson(res, 200, { success: true });
    }

    // Materials
    if (method === 'POST' && pathname === '/api/materials') {
      const mat = { ...body };
      if (!mat.id) {
        mat.id = 'mat-' + Date.now();
        mat.downloadsCount = mat.downloadsCount || 0;
        mat.createdAt = new Date().toISOString();
        memoryStore.materials.unshift(mat);
      } else {
        memoryStore.materials = memoryStore.materials.map((m) => (m.id === mat.id ? mat : m));
      }
      await supabaseMutations.upsertMaterial(mat);
      return sendJson(res, 200, { success: true, material: mat });
    }
    if (method === 'DELETE' && pathname.startsWith('/api/materials/')) {
      const id = pathname.replace('/api/materials/', '');
      await supabaseMutations.deleteMaterial(id);
      memoryStore.materials = memoryStore.materials.filter((m) => m.id !== id);
      return sendJson(res, 200, { success: true });
    }

    // Outreach Reports
    if (method === 'POST' && pathname === '/api/outreach-reports') {
      const report = { ...body };
      if (!report.id) {
        report.id = 'rep-' + Date.now();
        report.createdAt = new Date().toISOString();
        memoryStore.outreachReports.unshift(report);
      } else {
        memoryStore.outreachReports = memoryStore.outreachReports.map((r) =>
          r.id === report.id ? report : r
        );
      }
      await supabaseMutations.upsertOutreachReport(report);
      return sendJson(res, 200, { success: true, report });
    }
    if (method === 'DELETE' && pathname.startsWith('/api/outreach-reports/')) {
      const id = pathname.replace('/api/outreach-reports/', '');
      await supabaseMutations.deleteOutreachReport(id);
      memoryStore.outreachReports = memoryStore.outreachReports.filter((r) => r.id !== id);
      return sendJson(res, 200, { success: true });
    }

    // News
    if (method === 'POST' && pathname === '/api/news') {
      const news = { ...body };
      if (!news.id) {
        news.id = 'news-' + Date.now();
        news.date = news.date || new Date().toISOString().split('T')[0];
        memoryStore.newsItems.unshift(news);
      } else {
        memoryStore.newsItems = memoryStore.newsItems.map((n) => (n.id === news.id ? news : n));
      }
      await supabaseMutations.upsertNews(news);
      return sendJson(res, 200, { success: true, news });
    }
    if (method === 'DELETE' && pathname.startsWith('/api/news/')) {
      const id = pathname.replace('/api/news/', '');
      await supabaseMutations.deleteNews(id);
      memoryStore.newsItems = memoryStore.newsItems.filter((n) => n.id !== id);
      return sendJson(res, 200, { success: true });
    }

    // Events
    if (method === 'POST' && pathname === '/api/events') {
      const evt = { ...body };
      if (!evt.id) {
        evt.id = 'evt-' + Date.now();
        memoryStore.events.unshift(evt);
      } else {
        memoryStore.events = memoryStore.events.map((e) => (e.id === evt.id ? evt : e));
      }
      await supabaseMutations.upsertEvent(evt);
      return sendJson(res, 200, { success: true, event: evt });
    }
    if (method === 'DELETE' && pathname.startsWith('/api/events/')) {
      const id = pathname.replace('/api/events/', '');
      await supabaseMutations.deleteEvent(id);
      memoryStore.events = memoryStore.events.filter((e) => e.id !== id);
      return sendJson(res, 200, { success: true });
    }

    // Virtual links
    if (method === 'POST' && pathname === '/api/admin/virtual-links') {
      const { zoomLink, teamsLink, youtubeLive, facebookLive } = body;
      if (zoomLink !== undefined) memoryStore.zoomLink = zoomLink;
      if (teamsLink !== undefined) memoryStore.teamsLink = teamsLink;
      if (youtubeLive !== undefined) memoryStore.youtubeLive = youtubeLive;
      if (facebookLive !== undefined) memoryStore.facebookLive = facebookLive;
      await supabaseMutations.upsertVirtualLinks({
        zoomLink,
        teamsLink,
        youtubeLive,
        facebookLive,
      });
      return sendJson(res, 200, {
        success: true,
        zoomLink: memoryStore.zoomLink,
        teamsLink: memoryStore.teamsLink,
        youtubeLive: memoryStore.youtubeLive,
        facebookLive: memoryStore.facebookLive,
      });
    }

    // Admin Users
    if (method === 'POST' && pathname === '/api/admin/users') {
      const adminUser = { ...body };
      if (!adminUser.id) {
        adminUser.id = 'adm-' + Date.now();
        memoryStore.admins.push(adminUser);
      } else {
        memoryStore.admins = memoryStore.admins.map((a) =>
          a.id === adminUser.id ? adminUser : a
        );
      }
      await supabaseMutations.upsertAdminUser(adminUser);
      return sendJson(res, 200, { success: true, admin: adminUser });
    }
    if (method === 'DELETE' && pathname.startsWith('/api/admin/users/')) {
      const id = pathname.replace('/api/admin/users/', '');
      await supabaseMutations.deleteAdminUser(id);
      memoryStore.admins = memoryStore.admins.filter((a) => a.id !== id);
      return sendJson(res, 200, { success: true });
    }

    // FAQs
    if (method === 'POST' && pathname === '/api/faqs') {
      const faq = { ...body };
      if (!faq.id) {
        faq.id = 'faq-' + Date.now();
        memoryStore.faqs.push(faq);
      } else {
        memoryStore.faqs = memoryStore.faqs.map((f) => (f.id === faq.id ? faq : f));
      }
      await supabaseMutations.upsertFAQ(faq, memoryStore.faqs.length);
      return sendJson(res, 200, { success: true, faq });
    }
    if (method === 'DELETE' && pathname.startsWith('/api/faqs/')) {
      const id = pathname.replace('/api/faqs/', '');
      await supabaseMutations.deleteFAQ(id);
      memoryStore.faqs = memoryStore.faqs.filter((f) => f.id !== id);
      return sendJson(res, 200, { success: true });
    }

    // Leaders
    if (method === 'POST' && pathname === '/api/leaders') {
      const leader = { ...body };
      if (!memoryStore.leaders) memoryStore.leaders = [];
      if (!leader.id) {
        leader.id = 'ldr-' + Date.now();
        leader.order = leader.order || memoryStore.leaders.length + 1;
        memoryStore.leaders.push(leader);
      } else {
        memoryStore.leaders = memoryStore.leaders.map((l) =>
          l.id === leader.id ? { ...l, ...leader } : l
        );
      }
      await supabaseMutations.upsertLeader(leader);
      return sendJson(res, 200, { success: true, leader });
    }
    if (method === 'DELETE' && pathname.startsWith('/api/leaders/')) {
      const id = pathname.replace('/api/leaders/', '');
      await supabaseMutations.deleteLeader(id);
      memoryStore.leaders = (memoryStore.leaders || []).filter((l) => l.id !== id);
      return sendJson(res, 200, { success: true });
    }

    // Testimonials
    if (method === 'POST' && pathname === '/api/testimonials') {
      const item = { ...body };
      if (!item.name || !item.content) {
        return sendJson(res, 400, { error: 'Name and testimony content are required.' });
      }
      if (!memoryStore.testimonials) memoryStore.testimonials = [];
      if (!item.id) {
        item.id = 'test-' + Date.now();
        memoryStore.testimonials.unshift(item);
      } else {
        memoryStore.testimonials = memoryStore.testimonials.map((t) =>
          t.id === item.id ? { ...t, ...item } : t
        );
      }
      await supabaseMutations.upsertTestimonial(item);
      return sendJson(res, 200, { success: true, testimonial: item });
    }
    if (method === 'DELETE' && pathname.startsWith('/api/testimonials/')) {
      const id = pathname.replace('/api/testimonials/', '');
      await supabaseMutations.deleteTestimonial(id);
      memoryStore.testimonials = (memoryStore.testimonials || []).filter((t) => t.id !== id);
      return sendJson(res, 200, { success: true });
    }

    // Contact & Messages
    if (method === 'POST' && pathname === '/api/contact') {
      const { name, email, phone, subject, message } = body;
      if (!name || !email || !message) {
        return sendJson(res, 400, { error: 'Name, email, and message content are required.' });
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
      memoryStore.contactMessages = memoryStore.contactMessages || [];
      memoryStore.contactMessages.unshift(messageRecord);
      return sendJson(res, 201, { success: true, message: messageRecord });
    }
    if (method === 'POST' && pathname === '/api/admin/messages/read') {
      const { id } = body;
      if (!id) return sendJson(res, 400, { error: 'Message ID required' });
      await supabaseMutations.markMessageRead(String(id));
      memoryStore.contactMessages = (memoryStore.contactMessages || []).map((m) =>
        m.id === id && m.status === 'Unread' ? { ...m, status: 'Read' as const } : m
      );
      return sendJson(res, 200, { success: true, messages: memoryStore.contactMessages });
    }
    if (method === 'POST' && pathname === '/api/admin/messages/reply') {
      const { id, replyNotes } = body;
      if (!id) return sendJson(res, 400, { error: 'Message ID required' });
      const repliedAt = new Date().toISOString();
      const notes = String(replyNotes || 'Replied by administrator');
      await supabaseMutations.replyContactMessage(String(id), notes, repliedAt);
      memoryStore.contactMessages = (memoryStore.contactMessages || []).map((m) =>
        m.id === id
          ? {
              ...m,
              status: 'Replied' as const,
              replyNotes: notes,
              repliedAt,
            }
          : m
      );
      return sendJson(res, 200, { success: true, messages: memoryStore.contactMessages });
    }
    if (method === 'DELETE' && pathname.startsWith('/api/admin/messages/')) {
      const id = pathname.replace('/api/admin/messages/', '');
      await supabaseMutations.deleteContactMessage(id);
      memoryStore.contactMessages = (memoryStore.contactMessages || []).filter((m) => m.id !== id);
      return sendJson(res, 200, { success: true });
    }

    // Gallery
    if (method === 'POST' && pathname === '/api/admin/gallery') {
      const photo = { ...body };
      if (!photo.title || !photo.imageUrl) {
        return sendJson(res, 400, { error: 'Title and Image URL are required' });
      }
      memoryStore.galleryPhotos = memoryStore.galleryPhotos || [];
      if (!photo.id) {
        photo.id = 'gal-' + Date.now();
        photo.date = photo.date || new Date().toISOString().split('T')[0];
        memoryStore.galleryPhotos.unshift(photo);
      } else {
        memoryStore.galleryPhotos = memoryStore.galleryPhotos.map((p) =>
          p.id === photo.id ? photo : p
        );
      }
      await supabaseMutations.upsertGalleryPhoto(photo);
      return sendJson(res, 200, { success: true, photo });
    }
    if (method === 'DELETE' && pathname.startsWith('/api/admin/gallery/')) {
      const id = pathname.replace('/api/admin/gallery/', '');
      await supabaseMutations.deleteGalleryPhoto(id);
      memoryStore.galleryPhotos = (memoryStore.galleryPhotos || []).filter((p) => p.id !== id);
      return sendJson(res, 200, { success: true });
    }

    return sendJson(res, 404, { error: `API route not found: ${method} ${pathname}` });
  } catch (err: any) {
    console.error('Vercel API Error:', err);
    return sendJson(res, 500, { error: err?.message || 'Internal Server Error' });
  }
}
