import {
  AppStateData,
  Member,
  ConferenceRegistration,
  Devotional,
  GospelMaterial,
  OutreachReport,
  NewsItem,
  EventItem,
  FAQItem,
  DonationRecord,
  AdminUser,
  ContactMessage,
  GalleryPhoto,
  LeaderProfile,
  Testimonial,
} from "../types";
import { initialAppData } from "../data/initialData";

const STORAGE_KEY = "ggmi_app_state_v1";

function readLocalStore(): AppStateData {
  try {
    if (typeof window !== "undefined") {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        return { ...structuredClone(initialAppData), ...parsed };
      }
    }
  } catch (err) {
    console.warn("Unable to read local GGMI cache:", err);
  }
  return structuredClone(initialAppData);
}

function writeLocalStore(state: AppStateData): void {
  try {
    if (typeof window !== "undefined") {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    }
  } catch (err) {
    console.warn("Unable to persist local GGMI cache:", err);
  }
}

function updateLocalStore(updater: (current: AppStateData) => AppStateData): AppStateData {
  const next = updater(readLocalStore());
  writeLocalStore(next);
  return next;
}

export async function fetchAppState(): Promise<AppStateData> {
  try {
    const res = await fetch("/api/state");
    if (!res.ok) throw new Error("Failed to load state");
    const json = await res.json();
    const { storageMode, ...remoteState } = json;

    if (storageMode === "ephemeral") {
      // On Vercel serverless, prefer any edits already persisted in this browser
      if (typeof window !== "undefined" && window.localStorage.getItem(STORAGE_KEY)) {
        return readLocalStore();
      }
      const seeded = { ...structuredClone(initialAppData), ...remoteState };
      writeLocalStore(seeded);
      return seeded;
    }

    const synced = { ...structuredClone(initialAppData), ...remoteState };
    writeLocalStore(synced);
    return synced;
  } catch (err) {
    console.warn("API state fetch failed, using persisted local state:", err);
    return readLocalStore();
  }
}

export async function submitContactMessage(msg: {
  name: string;
  email: string;
  phone?: string;
  subject?: string;
  message: string;
}): Promise<ContactMessage> {
  let messageRecord: ContactMessage | null = null;
  try {
    const res = await fetch("/api/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(msg),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Failed to submit message");
    messageRecord = data.message;
  } catch {
    if (!msg.name || !msg.email || !msg.message) {
      throw new Error("Name, email, and message content are required.");
    }
    messageRecord = {
      id: "msg-" + Date.now(),
      name: msg.name,
      email: msg.email,
      phone: msg.phone || "",
      subject: msg.subject || "General Inquiry",
      message: msg.message,
      status: "Unread",
      createdAt: new Date().toISOString(),
    };
  }

  updateLocalStore((s) => ({
    ...s,
    contactMessages: [messageRecord!, ...(s.contactMessages || [])],
  }));
  return messageRecord!;
}

export async function markMessageRead(id: string): Promise<boolean> {
  try {
    await fetch("/api/admin/messages/read", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
  } catch {
    // fallback handled locally
  }
  updateLocalStore((s) => ({
    ...s,
    contactMessages: (s.contactMessages || []).map((m) =>
      m.id === id && m.status === "Unread" ? { ...m, status: "Read" } : m
    ),
  }));
  return true;
}

export async function replyContactMessage(id: string, replyNotes: string): Promise<boolean> {
  try {
    await fetch("/api/admin/messages/reply", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, replyNotes }),
    });
  } catch {
    // fallback handled locally
  }
  updateLocalStore((s) => ({
    ...s,
    contactMessages: (s.contactMessages || []).map((m) =>
      m.id === id
        ? {
            ...m,
            status: "Replied",
            replyNotes: replyNotes || "Replied by administrator",
            repliedAt: new Date().toISOString(),
          }
        : m
    ),
  }));
  return true;
}

export async function deleteContactMessage(id: string): Promise<boolean> {
  try {
    await fetch(`/api/admin/messages/${id}`, { method: "DELETE" });
  } catch {
    // fallback handled locally
  }
  updateLocalStore((s) => ({
    ...s,
    contactMessages: (s.contactMessages || []).filter((m) => m.id !== id),
  }));
  return true;
}

export async function saveGalleryPhoto(photo: Partial<GalleryPhoto>): Promise<GalleryPhoto> {
  let saved: GalleryPhoto | null = null;
  try {
    const res = await fetch("/api/admin/gallery", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(photo),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Failed to save photo");
    saved = data.photo;
  } catch {
    if (!photo.title || !photo.imageUrl) throw new Error("Title and Image URL are required");
    saved = {
      ...(photo as GalleryPhoto),
      id: photo.id || "gal-" + Date.now(),
      date: photo.date || new Date().toISOString().split("T")[0],
    };
  }

  updateLocalStore((s) => {
    const existing = s.galleryPhotos || [];
    const exists = existing.some((p) => p.id === saved!.id);
    return {
      ...s,
      galleryPhotos: exists
        ? existing.map((p) => (p.id === saved!.id ? saved! : p))
        : [saved!, ...existing],
    };
  });
  return saved!;
}

export async function deleteGalleryPhoto(id: string): Promise<boolean> {
  try {
    await fetch(`/api/admin/gallery/${id}`, { method: "DELETE" });
  } catch {
    // fallback handled locally
  }
  updateLocalStore((s) => ({
    ...s,
    galleryPhotos: (s.galleryPhotos || []).filter((p) => p.id !== id),
  }));
  return true;
}

export async function submitMemberRegistration(memberData: Partial<Member>): Promise<Member> {
  let member: Member | null = null;
  try {
    const res = await fetch("/api/members", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(memberData),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Member registration failed");
    member = data.member;
  } catch {
    if (!memberData.firstName || !memberData.lastName || !memberData.phone) {
      throw new Error("First name, last name, and phone number are required.");
    }
    member = {
      ...(memberData as Member),
      id: "mbr-" + Date.now(),
      membershipId: "GGMI-MBR-" + new Date().getFullYear() + "-" + Math.floor(1000 + Math.random() * 9000),
      createdAt: new Date().toISOString(),
    };
  }

  updateLocalStore((s) => ({
    ...s,
    members: [member!, ...s.members],
  }));
  return member!;
}

export async function submitConferenceRegistration(
  confData: Partial<ConferenceRegistration>
): Promise<ConferenceRegistration> {
  let registration: ConferenceRegistration | null = null;
  try {
    const res = await fetch("/api/conference-registrations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(confData),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Conference registration failed");
    registration = data.registration;
  } catch {
    if (!confData.fullName || !confData.phone) {
      throw new Error("Full name and phone number are required.");
    }
    registration = {
      ...(confData as ConferenceRegistration),
      id: "conf-" + Date.now(),
      registrationCode: "GGMI-CONF-" + new Date().getFullYear() + "-" + Math.floor(1000 + Math.random() * 9000),
      createdAt: new Date().toISOString(),
    };
  }

  updateLocalStore((s) => ({
    ...s,
    conferenceRegistrations: [registration!, ...s.conferenceRegistrations],
  }));
  return registration!;
}

export async function submitDonation(donationData: Partial<DonationRecord>): Promise<DonationRecord> {
  let donation: DonationRecord | null = null;
  try {
    const res = await fetch("/api/donations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(donationData),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Donation failed");
    donation = data.donation;
  } catch {
    donation = {
      ...(donationData as DonationRecord),
      id: "don-" + Date.now(),
      reference: "GGMI-DON-" + Math.floor(10000 + Math.random() * 90000),
      date: new Date().toISOString().split("T")[0],
    };
  }

  updateLocalStore((s) => ({
    ...s,
    donations: [donation!, ...s.donations],
  }));
  return donation!;
}

export async function loginAdmin(
  username: string,
  password: string
): Promise<{ success: boolean; user: AdminUser }> {
  try {
    const res = await fetch("/api/admin/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password }),
    });
    const data = await res.json();
    if (res.ok && data.success) return data;
  } catch {
    // Fallback to local admin validation if API is unreachable
  }

  const localState = readLocalStore();
  if ((username === "admin" || username === "admin@ggmi.org") && password === "admin123") {
    const superAdmin = localState.admins.find((a) => a.role === "Super Admin") || {
      id: "adm-1",
      username: "admin",
      email: "admin@ggmi.org",
      role: "Super Admin" as const,
      permissions: ["post", "edit", "upload", "view_database", "delete", "manage_admins"],
    };
    return { success: true, user: superAdmin };
  }

  const subAdmin = localState.admins.find(
    (a) =>
      a.username.toLowerCase() === username.toLowerCase() ||
      a.email.toLowerCase() === username.toLowerCase()
  );
  if (subAdmin && password === "subadmin123") {
    return { success: true, user: subAdmin };
  }

  throw new Error("Invalid credentials. Try username: 'admin' and password: 'admin123'");
}

export async function resetToDefaultSeed(): Promise<AppStateData> {
  try {
    const res = await fetch("/api/admin/reset-seed", { method: "POST" });
    if (res.ok) {
      const data = await res.json();
      if (data.state) {
        const { storageMode: _ignored, ...clean } = data.state;
        const seeded = { ...structuredClone(initialAppData), ...clean };
        writeLocalStore(seeded);
        return seeded;
      }
    }
  } catch {
    // fallback handled locally
  }
  const fresh = structuredClone(initialAppData);
  writeLocalStore(fresh);
  return fresh;
}

export async function saveDevotional(dev: Partial<Devotional>): Promise<Devotional> {
  let saved: Devotional;
  try {
    const res = await fetch("/api/devotionals", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(dev),
    });
    const data = await res.json();
    saved = data.devotional;
  } catch {
    saved = { ...(dev as Devotional), id: dev.id || "dev-" + Date.now() };
  }

  updateLocalStore((s) => {
    const exists = s.devotionals.some((d) => d.id === saved.id);
    return {
      ...s,
      devotionals: exists ? s.devotionals.map((d) => (d.id === saved.id ? saved : d)) : [saved, ...s.devotionals],
    };
  });
  return saved;
}

export async function deleteDevotional(id: string): Promise<boolean> {
  try {
    await fetch(`/api/devotionals/${id}`, { method: "DELETE" });
  } catch {
    // fallback handled locally
  }
  updateLocalStore((s) => ({
    ...s,
    devotionals: s.devotionals.filter((d) => d.id !== id),
  }));
  return true;
}

export async function saveMaterial(mat: Partial<GospelMaterial>): Promise<GospelMaterial> {
  let saved: GospelMaterial;
  try {
    const res = await fetch("/api/materials", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(mat),
    });
    const data = await res.json();
    saved = data.material;
  } catch {
    saved = {
      ...(mat as GospelMaterial),
      id: mat.id || "mat-" + Date.now(),
      downloadsCount: mat.downloadsCount || 0,
      createdAt: mat.createdAt || new Date().toISOString(),
    };
  }

  updateLocalStore((s) => {
    const exists = s.materials.some((m) => m.id === saved.id);
    return {
      ...s,
      materials: exists ? s.materials.map((m) => (m.id === saved.id ? saved : m)) : [saved, ...s.materials],
    };
  });
  return saved;
}

export async function deleteMaterial(id: string): Promise<boolean> {
  try {
    await fetch(`/api/materials/${id}`, { method: "DELETE" });
  } catch {
    // fallback handled locally
  }
  updateLocalStore((s) => ({
    ...s,
    materials: s.materials.filter((m) => m.id !== id),
  }));
  return true;
}

export async function saveOutreachReport(rep: Partial<OutreachReport>): Promise<OutreachReport> {
  let saved: OutreachReport;
  try {
    const res = await fetch("/api/outreach-reports", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(rep),
    });
    const data = await res.json();
    saved = data.report;
  } catch {
    saved = {
      ...(rep as OutreachReport),
      id: rep.id || "rep-" + Date.now(),
      createdAt: rep.createdAt || new Date().toISOString(),
    };
  }

  updateLocalStore((s) => {
    const exists = s.outreachReports.some((r) => r.id === saved.id);
    return {
      ...s,
      outreachReports: exists
        ? s.outreachReports.map((r) => (r.id === saved.id ? saved : r))
        : [saved, ...s.outreachReports],
    };
  });
  return saved;
}

export async function deleteOutreachReport(id: string): Promise<boolean> {
  try {
    await fetch(`/api/outreach-reports/${id}`, { method: "DELETE" });
  } catch {
    // fallback handled locally
  }
  updateLocalStore((s) => ({
    ...s,
    outreachReports: s.outreachReports.filter((r) => r.id !== id),
  }));
  return true;
}

export async function saveNews(news: Partial<NewsItem>): Promise<NewsItem> {
  let saved: NewsItem;
  try {
    const res = await fetch("/api/news", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(news),
    });
    const data = await res.json();
    saved = data.news;
  } catch {
    saved = {
      ...(news as NewsItem),
      id: news.id || "news-" + Date.now(),
      date: news.date || new Date().toISOString().split("T")[0],
    };
  }

  updateLocalStore((s) => {
    const exists = s.newsItems.some((n) => n.id === saved.id);
    return {
      ...s,
      newsItems: exists ? s.newsItems.map((n) => (n.id === saved.id ? saved : n)) : [saved, ...s.newsItems],
    };
  });
  return saved;
}

export async function deleteNews(id: string): Promise<boolean> {
  try {
    await fetch(`/api/news/${id}`, { method: "DELETE" });
  } catch {
    // fallback handled locally
  }
  updateLocalStore((s) => ({
    ...s,
    newsItems: s.newsItems.filter((n) => n.id !== id),
  }));
  return true;
}

export async function saveEvent(evt: Partial<EventItem>): Promise<EventItem> {
  let saved: EventItem;
  try {
    const res = await fetch("/api/events", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(evt),
    });
    const data = await res.json();
    saved = data.event;
  } catch {
    saved = { ...(evt as EventItem), id: evt.id || "evt-" + Date.now() };
  }

  updateLocalStore((s) => {
    const exists = s.events.some((e) => e.id === saved.id);
    return {
      ...s,
      events: exists ? s.events.map((e) => (e.id === saved.id ? saved : e)) : [saved, ...s.events],
    };
  });
  return saved;
}

export async function deleteEvent(id: string): Promise<boolean> {
  try {
    await fetch(`/api/events/${id}`, { method: "DELETE" });
  } catch {
    // fallback handled locally
  }
  updateLocalStore((s) => ({
    ...s,
    events: s.events.filter((e) => e.id !== id),
  }));
  return true;
}

export async function updateVirtualLinks(links: {
  zoomLink?: string;
  teamsLink?: string;
  youtubeLive?: string;
  facebookLive?: string;
}): Promise<any> {
  try {
    await fetch("/api/admin/virtual-links", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(links),
    });
  } catch {
    // fallback handled locally
  }

  const next = updateLocalStore((s) => ({
    ...s,
    zoomLink: links.zoomLink !== undefined ? links.zoomLink : s.zoomLink,
    teamsLink: links.teamsLink !== undefined ? links.teamsLink : s.teamsLink,
    youtubeLive: links.youtubeLive !== undefined ? links.youtubeLive : s.youtubeLive,
    facebookLive: links.facebookLive !== undefined ? links.facebookLive : s.facebookLive,
  }));
  return {
    success: true,
    zoomLink: next.zoomLink,
    teamsLink: next.teamsLink,
    youtubeLive: next.youtubeLive,
    facebookLive: next.facebookLive,
  };
}

export async function saveAdminUser(admin: Partial<AdminUser>): Promise<AdminUser> {
  let saved: AdminUser;
  try {
    const res = await fetch("/api/admin/users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(admin),
    });
    const data = await res.json();
    saved = data.admin;
  } catch {
    saved = { ...(admin as AdminUser), id: admin.id || "adm-" + Date.now() };
  }

  updateLocalStore((s) => {
    const exists = s.admins.some((a) => a.id === saved.id);
    return {
      ...s,
      admins: exists ? s.admins.map((a) => (a.id === saved.id ? saved : a)) : [...s.admins, saved],
    };
  });
  return saved;
}

export async function deleteAdminUser(id: string): Promise<boolean> {
  try {
    await fetch(`/api/admin/users/${id}`, { method: "DELETE" });
  } catch {
    // fallback handled locally
  }
  updateLocalStore((s) => ({
    ...s,
    admins: s.admins.filter((a) => a.id !== id),
  }));
  return true;
}

export async function saveFAQ(faq: Partial<FAQItem>): Promise<FAQItem> {
  let saved: FAQItem;
  try {
    const res = await fetch("/api/faqs", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(faq),
    });
    const data = await res.json();
    saved = data.faq;
  } catch {
    saved = { ...(faq as FAQItem), id: faq.id || "faq-" + Date.now() };
  }

  updateLocalStore((s) => {
    const exists = s.faqs.some((f) => f.id === saved.id);
    return {
      ...s,
      faqs: exists ? s.faqs.map((f) => (f.id === saved.id ? saved : f)) : [...s.faqs, saved],
    };
  });
  return saved;
}

export async function deleteFAQ(id: string): Promise<boolean> {
  try {
    await fetch(`/api/faqs/${id}`, { method: "DELETE" });
  } catch {
    // fallback handled locally
  }
  updateLocalStore((s) => ({
    ...s,
    faqs: s.faqs.filter((f) => f.id !== id),
  }));
  return true;
}

export async function deleteMember(id: string): Promise<boolean> {
  try {
    await fetch(`/api/members/${id}`, { method: "DELETE" });
  } catch {
    // fallback handled locally
  }
  updateLocalStore((s) => ({
    ...s,
    members: s.members.filter((m) => m.id !== id),
  }));
  return true;
}

export async function deleteConferenceRegistration(id: string): Promise<boolean> {
  try {
    await fetch(`/api/conference-registrations/${id}`, { method: "DELETE" });
  } catch {
    // fallback handled locally
  }
  updateLocalStore((s) => ({
    ...s,
    conferenceRegistrations: s.conferenceRegistrations.filter((c) => c.id !== id),
  }));
  return true;
}

export async function saveLeader(leader: Partial<LeaderProfile>): Promise<LeaderProfile> {
  let saved: LeaderProfile;
  try {
    const res = await fetch("/api/leaders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(leader),
    });
    const data = await res.json();
    saved = data.leader;
  } catch {
    saved = {
      ...(leader as LeaderProfile),
      id: leader.id || "ldr-" + Date.now(),
      order: leader.order || 99,
    };
  }

  updateLocalStore((s) => {
    const existing = s.leaders || [];
    const exists = existing.some((l) => l.id === saved.id);
    return {
      ...s,
      leaders: exists
        ? existing.map((l) => (l.id === saved.id ? { ...l, ...saved } : l))
        : [...existing, saved],
    };
  });
  return saved;
}

export async function deleteLeader(id: string): Promise<boolean> {
  try {
    await fetch(`/api/leaders/${id}`, { method: "DELETE" });
  } catch {
    // fallback handled locally
  }
  updateLocalStore((s) => ({
    ...s,
    leaders: (s.leaders || []).filter((l) => l.id !== id),
  }));
  return true;
}

export async function saveTestimonial(item: Partial<Testimonial>): Promise<Testimonial> {
  let saved: Testimonial;
  try {
    const res = await fetch("/api/testimonials", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(item),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Failed to save testimonial");
    saved = data.testimonial;
  } catch {
    if (!item.name || !item.content) throw new Error("Name and testimony content are required.");
    saved = { ...(item as Testimonial), id: item.id || "test-" + Date.now() };
  }

  updateLocalStore((s) => {
    const existing = s.testimonials || [];
    const exists = existing.some((t) => t.id === saved.id);
    return {
      ...s,
      testimonials: exists
        ? existing.map((t) => (t.id === saved.id ? { ...t, ...saved } : t))
        : [saved, ...existing],
    };
  });
  return saved;
}

export async function deleteTestimonial(id: string): Promise<boolean> {
  try {
    await fetch(`/api/testimonials/${id}`, { method: "DELETE" });
  } catch {
    // fallback handled locally
  }
  updateLocalStore((s) => ({
    ...s,
    testimonials: (s.testimonials || []).filter((t) => t.id !== id),
  }));
  return true;
}
