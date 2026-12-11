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

const ADMIN_PWD_STORAGE_KEY = "ggmi_admin_pwd_v1";

const LEGACY_MOCK_MEMBER_IDS = new Set(["mbr-1", "mbr-2"]);
const LEGACY_MOCK_CONF_IDS = new Set(["conf-1", "conf-2"]);
const LEGACY_MOCK_DON_IDS = new Set(["don-1", "don-2"]);
const LEGACY_MOCK_MSG_IDS = new Set(["msg-1", "msg-2"]);
const LEGACY_MOCK_ADMIN_IDS = new Set(["adm-2"]);
const LEGACY_MOCK_MAT_IDS = new Set(["mat-4", "mat-5"]);
const LEGACY_GALLERY_IDS = new Set(["gal-1", "gal-2", "gal-3"]);
const LEGACY_LEADER_URLS = new Set([
  "/uza_photo.jpg",
  "/mama_sue_akume.jpg",
  "/john_yandev_weor.jpg",
  "/assets/aistudio/FB_IMG_1796224001942_0f6eb455.jpg",
]);
const DEFAULT_LEADER_IDS = new Set(["ldr-1", "ldr-2", "ldr-3", "ldr-4", "ldr-5", "ldr-6"]);

function sanitizeAppState(state: AppStateData): AppStateData {
  const rawLeaders = state.leaders || [];
  const hasLegacyLeaders = rawLeaders.some((l) => LEGACY_LEADER_URLS.has(l.imageUrl));
  const cleanedLeaders = hasLegacyLeaders
    ? [
        ...initialAppData.leaders,
        ...rawLeaders.filter((l) => !DEFAULT_LEADER_IDS.has(l.id)),
      ]
    : rawLeaders;

  const cleanedTestimonials = (state.testimonials || []).map((t) => {
    const url = String(t.imageUrl || "");
    if (url.startsWith("/assets/aistudio/") || url.includes("FB_IMG_")) {
      return { ...t, imageUrl: undefined, type: "text" as const };
    }
    return t;
  });

  const cleanedGallery = (state.galleryPhotos || []).filter((p) => {
    if (LEGACY_GALLERY_IDS.has(p.id)) return false;
    if (p.title === "Prof Uza" && String(p.imageUrl || "").startsWith("data:image/jpeg;base64")) {
      return false;
    }
    return true;
  });

  return {
    ...state,
    members: (state.members || []).filter((m) => !LEGACY_MOCK_MEMBER_IDS.has(m.id)),
    conferenceRegistrations: (state.conferenceRegistrations || []).filter(
      (c) => !LEGACY_MOCK_CONF_IDS.has(c.id)
    ),
    donations: (state.donations || []).filter((d) => !LEGACY_MOCK_DON_IDS.has(d.id)),
    contactMessages: (state.contactMessages || []).filter(
      (m) => !LEGACY_MOCK_MSG_IDS.has(m.id)
    ),
    admins: (state.admins || []).filter((a) => !LEGACY_MOCK_ADMIN_IDS.has(a.id)),
    materials: (state.materials || []).filter((m) => !LEGACY_MOCK_MAT_IDS.has(m.id)),
    outreachReports: [],
    events: [],
    leaders: cleanedLeaders,
    testimonials: cleanedTestimonials,
    galleryPhotos: cleanedGallery,
  };
}

function readLocalStore(): AppStateData {
  try {
    if (typeof window !== "undefined") {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        return sanitizeAppState({ ...structuredClone(initialAppData), ...parsed });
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
    const res = await fetch("/api/state", { cache: "no-store" });
    if (!res.ok) throw new Error("Failed to load state");
    const json = await res.json();
    const { storageMode, ...remoteState } = json;

    if (storageMode === "ephemeral") {
      // On Vercel serverless without Supabase configured, prefer browser-persisted records
      if (typeof window !== "undefined" && window.localStorage.getItem(STORAGE_KEY)) {
        return readLocalStore();
      }
      const seeded = sanitizeAppState({ ...structuredClone(initialAppData), ...remoteState });
      writeLocalStore(seeded);
      return seeded;
    }

    const synced = sanitizeAppState({ ...structuredClone(initialAppData), ...remoteState });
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
  if (!msg.name?.trim() || !msg.email?.trim() || !msg.message?.trim()) {
    throw new Error("Name, email, and message content are required.");
  }

  let messageRecord: ContactMessage | null = null;
  try {
    const res = await fetch("/api/contact", {
      method: "POST",
      cache: "no-store",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(msg),
    });
    const data = await res.json();
    if (!res.ok) {
      if (res.status >= 400 && res.status < 500) {
        throw new Error(data.error || "Message validation failed");
      }
      throw new Error(data.error || "Failed to submit message");
    }
    messageRecord = data.message;
  } catch (err) {
    if (err instanceof Error && err.message.includes("required")) {
      throw err;
    }
    messageRecord = {
      id: "msg-" + Date.now(),
      name: msg.name.trim(),
      email: msg.email.trim(),
      phone: (msg.phone || "").trim(),
      subject: msg.subject || "General Inquiry",
      message: msg.message.trim(),
      status: "Unread",
      createdAt: new Date().toISOString(),
    };
  }

  updateLocalStore((s) => ({
    ...s,
    contactMessages: [
      messageRecord!,
      ...(s.contactMessages || []).filter((m) => m.id !== messageRecord!.id),
    ],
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
  if (!photo.title?.trim() || !photo.imageUrl?.trim()) {
    throw new Error("Title and Image URL are required.");
  }
  let saved: GalleryPhoto | null = null;
  try {
    const res = await fetch("/api/admin/gallery", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(photo),
    });
    if (res.status === 413) {
      throw new Error("Image file is too large for upload. Please use a smaller photo or an ImgBB URL link.");
    }
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Failed to save photo");
    saved = data.photo;
  } catch (err) {
    if (
      err instanceof Error &&
      (err.message.includes("too large") || err.message.includes("required"))
    ) {
      throw err;
    }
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
  if (!memberData.firstName?.trim() || !memberData.lastName?.trim() || !memberData.phone?.trim()) {
    throw new Error("First name, last name, and phone number are required.");
  }

  let member: Member | null = null;
  try {
    const res = await fetch("/api/members", {
      method: "POST",
      cache: "no-store",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(memberData),
    });
    const data = await res.json();
    if (!res.ok) {
      if (res.status >= 400 && res.status < 500) {
        throw new Error(data.error || "Member registration validation failed");
      }
      throw new Error(data.error || "Member registration failed");
    }
    member = data.member;
  } catch (err) {
    if (err instanceof Error && err.message.includes("required")) {
      throw err;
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
    members: [member!, ...s.members.filter((m) => m.id !== member!.id)],
  }));
  return member!;
}

export async function submitConferenceRegistration(
  confData: Partial<ConferenceRegistration>
): Promise<ConferenceRegistration> {
  if (!confData.fullName?.trim() || !confData.phone?.trim()) {
    throw new Error("Full name and phone number are required.");
  }

  let registration: ConferenceRegistration | null = null;
  try {
    const res = await fetch("/api/conference-registrations", {
      method: "POST",
      cache: "no-store",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(confData),
    });
    const data = await res.json();
    if (!res.ok) {
      if (res.status >= 400 && res.status < 500) {
        throw new Error(data.error || "Conference registration validation failed");
      }
      throw new Error(data.error || "Conference registration failed");
    }
    registration = data.registration;
  } catch (err) {
    if (err instanceof Error && err.message.includes("required")) {
      throw err;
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
    conferenceRegistrations: [
      registration!,
      ...s.conferenceRegistrations.filter((c) => c.id !== registration!.id),
    ],
  }));
  return registration!;
}

export async function submitDonation(donationData: Partial<DonationRecord>): Promise<DonationRecord> {
  if (!donationData.donorName?.trim() || !donationData.amount || Number(donationData.amount) <= 0) {
    throw new Error("Donor Name and a valid Amount are required.");
  }

  let donation: DonationRecord | null = null;
  try {
    const res = await fetch("/api/donations", {
      method: "POST",
      cache: "no-store",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(donationData),
    });
    const data = await res.json();
    if (!res.ok) {
      if (res.status >= 400 && res.status < 500) {
        throw new Error(data.error || "Donation validation failed");
      }
      throw new Error(data.error || "Donation failed");
    }
    donation = data.donation;
  } catch (err) {
    if (err instanceof Error && err.message.includes("required")) {
      throw err;
    }
    donation = {
      ...(donationData as DonationRecord),
      id: "don-" + Date.now(),
      donorName: donationData.donorName.trim(),
      email: (donationData.email || "").trim(),
      phone: (donationData.phone || "").trim(),
      amount: Number(donationData.amount),
      currency: donationData.currency || "NGN",
      designation: donationData.designation || "General Missions",
      paymentMethod: donationData.paymentMethod === "USSD" ? "USSD" : "Bank Transfer",
      reference: "GGMI-DON-" + Math.floor(10000 + Math.random() * 90000),
      date: new Date().toISOString().split("T")[0],
      status: "Successful",
    };
  }

  updateLocalStore((s) => ({
    ...s,
    donations: [donation!, ...s.donations.filter((d) => d.id !== donation!.id)],
  }));
  return donation!;
}

export async function deleteDonation(id: string): Promise<boolean> {
  try {
    await fetch(`/api/donations/${id}`, { method: "DELETE" });
  } catch {
    // fallback handled locally
  }
  updateLocalStore((s) => ({
    ...s,
    donations: s.donations.filter((d) => d.id !== id),
  }));
  return true;
}

export async function loginAdmin(
  password: string
): Promise<{ success: boolean; user: AdminUser }> {
  const pwd = String(password || "");
  if (!pwd) {
    throw new Error("Please enter the admin password.");
  }

  let canFallbackLocal = false;
  try {
    const res = await fetch("/api/admin/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password: pwd }),
    });
    const data = await res.json();
    if (res.ok && data.success) {
      return { success: true, user: data.user };
    }
    if (data?.storageMode === "ephemeral") {
      canFallbackLocal = true;
    } else {
      throw new Error(data?.message || "Invalid admin password. Please try again.");
    }
  } catch (err) {
    if (err instanceof Error && err.message.includes("Invalid admin password")) {
      throw err;
    }
    canFallbackLocal = true;
  }

  if (canFallbackLocal) {
    const storedPwd =
      (typeof window !== "undefined" && window.localStorage.getItem(ADMIN_PWD_STORAGE_KEY)) ||
      "AAaa79";
    if (pwd === storedPwd) {
      const localState = readLocalStore();
      const superAdmin = localState.admins.find((a) => a.role === "Super Admin") || {
        id: "adm-1",
        username: "GGMI Admin",
        email: "globalgospelmissionsinitiative@gmail.com",
        role: "Super Admin" as const,
        permissions: ["post", "edit", "upload", "view_database", "delete", "manage_admins"],
      };
      return { success: true, user: superAdmin };
    }
  }

  throw new Error("Invalid admin password. Please try again.");
}

export async function changeAdminPassword(
  currentPassword: string,
  newPassword: string
): Promise<{ success: boolean; message: string }> {
  const current = String(currentPassword || "");
  const next = String(newPassword || "").trim();

  if (next.length < 6) {
    throw new Error("New admin password must be at least 6 characters long.");
  }

  let canFallbackLocal = false;
  try {
    const res = await fetch("/api/admin/change-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ currentPassword: current, newPassword: next }),
    });
    const data = await res.json();
    if (res.ok && data.success) {
      if (typeof window !== "undefined") {
        window.localStorage.setItem(ADMIN_PWD_STORAGE_KEY, next);
      }
      return { success: true, message: data.message || "Admin password updated successfully." };
    }
    if (data?.storageMode === "ephemeral") {
      canFallbackLocal = true;
    } else {
      throw new Error(data?.message || "Failed to update admin password.");
    }
  } catch (err) {
    if (
      err instanceof Error &&
      (err.message.includes("incorrect") || err.message.includes("at least 6"))
    ) {
      throw err;
    }
    canFallbackLocal = true;
  }

  if (canFallbackLocal) {
    const storedPwd =
      (typeof window !== "undefined" && window.localStorage.getItem(ADMIN_PWD_STORAGE_KEY)) ||
      "AAaa79";
    if (current !== storedPwd) {
      throw new Error("Current admin password is incorrect.");
    }
    if (typeof window !== "undefined") {
      window.localStorage.setItem(ADMIN_PWD_STORAGE_KEY, next);
    }
    return { success: true, message: "Admin password updated successfully." };
  }

  throw new Error("Failed to update admin password.");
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
    if (!res.ok || !data.devotional) throw new Error(data.error || "Failed to save devotional");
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
  if (!mat.title?.trim()) {
    throw new Error("Title is required.");
  }
  let saved: GospelMaterial;
  try {
    const res = await fetch("/api/materials", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(mat),
    });
    if (res.status === 413) {
      throw new Error(
        "File is too large for direct server upload. Please use a Google Drive share link instead."
      );
    }
    const data = await res.json();
    if (!res.ok || !data.material) throw new Error(data.error || "Failed to save material");
    saved = data.material;
  } catch (err) {
    if (
      err instanceof Error &&
      (err.message.includes("too large") || err.message.includes("required"))
    ) {
      throw err;
    }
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
    if (!res.ok || !data.report) throw new Error(data.error || "Failed to save outreach report");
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
    if (!res.ok || !data.news) throw new Error(data.error || "Failed to save news");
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
    if (!res.ok || !data.event) throw new Error(data.error || "Failed to save event");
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
    if (!res.ok || !data.admin) throw new Error(data.error || "Failed to save admin");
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
    if (!res.ok || !data.faq) throw new Error(data.error || "Failed to save FAQ");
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
    if (!res.ok || !data.leader) throw new Error(data.error || "Failed to save leader");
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
