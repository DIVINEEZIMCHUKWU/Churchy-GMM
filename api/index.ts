import { initialAppData } from "../src/data/initialData";
import type { AppStateData } from "../src/types";

// Ephemeral in-memory store for Vercel serverless runtime; client syncs durable browser state via localStorage.
let memoryStore: AppStateData = structuredClone(initialAppData);

function parseBody(req: any): Promise<any> {
  if (req.body && typeof req.body === "object") {
    return Promise.resolve(req.body);
  }
  if (typeof req.body === "string") {
    try {
      return Promise.resolve(JSON.parse(req.body));
    } catch {
      return Promise.resolve({});
    }
  }
  return new Promise((resolve) => {
    let raw = "";
    req.on?.("data", (chunk: any) => {
      raw += chunk.toString();
    });
    req.on?.("end", () => {
      try {
        resolve(raw ? JSON.parse(raw) : {});
      } catch {
        resolve({});
      }
    });
    req.on?.("error", () => resolve({}));
  });
}

function sendJson(res: any, status: number, payload: any) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json");
  res.end(JSON.stringify(payload));
}

export default async function handler(req: any, res: any) {
  const method = (req.method || "GET").toUpperCase();
  const rawUrl = req.url || "/api/state";
  const pathname = rawUrl.split("?")[0];

  try {
    // GET /api/state
    if (method === "GET" && pathname === "/api/state") {
      return sendJson(res, 200, { ...memoryStore, storageMode: "ephemeral" });
    }

    // POST /api/admin/reset-seed
    if (method === "POST" && pathname === "/api/admin/reset-seed") {
      memoryStore = structuredClone(initialAppData);
      return sendJson(res, 200, {
        success: true,
        message: "Data reset to default GGMI seed data.",
        state: { ...memoryStore, storageMode: "ephemeral" },
      });
    }

    const body = method === "POST" || method === "PUT" || method === "PATCH" ? await parseBody(req) : {};

    // POST /api/admin/login
    if (method === "POST" && pathname === "/api/admin/login") {
      const { username, password } = body;
      if ((username === "admin" || username === "admin@ggmi.org") && password === "admin123") {
        const superAdmin = memoryStore.admins.find((a) => a.role === "Super Admin") || {
          id: "adm-1",
          username: "admin",
          email: "admin@ggmi.org",
          role: "Super Admin",
          permissions: ["post", "edit", "upload", "view_database", "delete", "manage_admins"],
        };
        return sendJson(res, 200, { success: true, user: superAdmin });
      }
      const subAdmin = memoryStore.admins.find(
        (a) =>
          a.username.toLowerCase() === String(username || "").toLowerCase() ||
          a.email.toLowerCase() === String(username || "").toLowerCase()
      );
      if (subAdmin && password === "subadmin123") {
        return sendJson(res, 200, { success: true, user: subAdmin });
      }
      return sendJson(res, 401, {
        success: false,
        message: "Invalid credentials. Try username: 'admin' and password: 'admin123'",
      });
    }

    // Members
    if (method === "POST" && pathname === "/api/members") {
      if (!body.firstName || !body.lastName || !body.phone) {
        return sendJson(res, 400, { error: "First name, last name, and phone number are required." });
      }
      const memberRecord = {
        ...body,
        id: "mbr-" + Date.now(),
        membershipId: "GGMI-MBR-" + new Date().getFullYear() + "-" + Math.floor(1000 + Math.random() * 9000),
        createdAt: new Date().toISOString(),
      };
      memoryStore.members.unshift(memberRecord);
      return sendJson(res, 201, { success: true, member: memberRecord });
    }
    if (method === "DELETE" && pathname.startsWith("/api/members/")) {
      const id = pathname.replace("/api/members/", "");
      memoryStore.members = memoryStore.members.filter((m) => m.id !== id);
      return sendJson(res, 200, { success: true });
    }

    // Conference Registrations
    if (method === "POST" && pathname === "/api/conference-registrations") {
      if (!body.fullName || !body.phone) {
        return sendJson(res, 400, { error: "Full name and phone number are required." });
      }
      const record = {
        ...body,
        id: "conf-" + Date.now(),
        registrationCode: "GGMI-CONF-" + new Date().getFullYear() + "-" + Math.floor(1000 + Math.random() * 9000),
        createdAt: new Date().toISOString(),
      };
      memoryStore.conferenceRegistrations.unshift(record);
      return sendJson(res, 201, { success: true, registration: record });
    }
    if (method === "DELETE" && pathname.startsWith("/api/conference-registrations/")) {
      const id = pathname.replace("/api/conference-registrations/", "");
      memoryStore.conferenceRegistrations = memoryStore.conferenceRegistrations.filter((c) => c.id !== id);
      return sendJson(res, 200, { success: true });
    }

    // Donations
    if (method === "POST" && pathname === "/api/donations") {
      const record = {
        ...body,
        id: "don-" + Date.now(),
        reference: "GGMI-DON-" + Math.floor(10000 + Math.random() * 90000),
        date: new Date().toISOString().split("T")[0],
      };
      memoryStore.donations.unshift(record);
      return sendJson(res, 201, { success: true, donation: record });
    }

    // Devotionals
    if (method === "POST" && pathname === "/api/devotionals") {
      const devotional = { ...body };
      if (devotional.id) {
        memoryStore.devotionals = memoryStore.devotionals.map((d) => (d.id === devotional.id ? devotional : d));
      } else {
        devotional.id = "dev-" + Date.now();
        memoryStore.devotionals.unshift(devotional);
      }
      return sendJson(res, 200, { success: true, devotional });
    }
    if (method === "DELETE" && pathname.startsWith("/api/devotionals/")) {
      const id = pathname.replace("/api/devotionals/", "");
      memoryStore.devotionals = memoryStore.devotionals.filter((d) => d.id !== id);
      return sendJson(res, 200, { success: true });
    }

    // Materials
    if (method === "POST" && pathname === "/api/materials") {
      const mat = { ...body };
      if (mat.id) {
        memoryStore.materials = memoryStore.materials.map((m) => (m.id === mat.id ? mat : m));
      } else {
        mat.id = "mat-" + Date.now();
        mat.downloadsCount = mat.downloadsCount || 0;
        mat.createdAt = new Date().toISOString();
        memoryStore.materials.unshift(mat);
      }
      return sendJson(res, 200, { success: true, material: mat });
    }
    if (method === "DELETE" && pathname.startsWith("/api/materials/")) {
      const id = pathname.replace("/api/materials/", "");
      memoryStore.materials = memoryStore.materials.filter((m) => m.id !== id);
      return sendJson(res, 200, { success: true });
    }

    // Outreach Reports
    if (method === "POST" && pathname === "/api/outreach-reports") {
      const report = { ...body };
      if (report.id) {
        memoryStore.outreachReports = memoryStore.outreachReports.map((r) => (r.id === report.id ? report : r));
      } else {
        report.id = "rep-" + Date.now();
        report.createdAt = new Date().toISOString();
        memoryStore.outreachReports.unshift(report);
      }
      return sendJson(res, 200, { success: true, report });
    }
    if (method === "DELETE" && pathname.startsWith("/api/outreach-reports/")) {
      const id = pathname.replace("/api/outreach-reports/", "");
      memoryStore.outreachReports = memoryStore.outreachReports.filter((r) => r.id !== id);
      return sendJson(res, 200, { success: true });
    }

    // News
    if (method === "POST" && pathname === "/api/news") {
      const news = { ...body };
      if (news.id) {
        memoryStore.newsItems = memoryStore.newsItems.map((n) => (n.id === news.id ? news : n));
      } else {
        news.id = "news-" + Date.now();
        news.date = news.date || new Date().toISOString().split("T")[0];
        memoryStore.newsItems.unshift(news);
      }
      return sendJson(res, 200, { success: true, news });
    }
    if (method === "DELETE" && pathname.startsWith("/api/news/")) {
      const id = pathname.replace("/api/news/", "");
      memoryStore.newsItems = memoryStore.newsItems.filter((n) => n.id !== id);
      return sendJson(res, 200, { success: true });
    }

    // Events
    if (method === "POST" && pathname === "/api/events") {
      const evt = { ...body };
      if (evt.id) {
        memoryStore.events = memoryStore.events.map((e) => (e.id === evt.id ? evt : e));
      } else {
        evt.id = "evt-" + Date.now();
        memoryStore.events.unshift(evt);
      }
      return sendJson(res, 200, { success: true, event: evt });
    }
    if (method === "DELETE" && pathname.startsWith("/api/events/")) {
      const id = pathname.replace("/api/events/", "");
      memoryStore.events = memoryStore.events.filter((e) => e.id !== id);
      return sendJson(res, 200, { success: true });
    }

    // Virtual links
    if (method === "POST" && pathname === "/api/admin/virtual-links") {
      const { zoomLink, teamsLink, youtubeLive, facebookLive } = body;
      if (zoomLink !== undefined) memoryStore.zoomLink = zoomLink;
      if (teamsLink !== undefined) memoryStore.teamsLink = teamsLink;
      if (youtubeLive !== undefined) memoryStore.youtubeLive = youtubeLive;
      if (facebookLive !== undefined) memoryStore.facebookLive = facebookLive;
      return sendJson(res, 200, {
        success: true,
        zoomLink: memoryStore.zoomLink,
        teamsLink: memoryStore.teamsLink,
        youtubeLive: memoryStore.youtubeLive,
        facebookLive: memoryStore.facebookLive,
      });
    }

    // Admin Users
    if (method === "POST" && pathname === "/api/admin/users") {
      const adminUser = { ...body };
      if (adminUser.id) {
        memoryStore.admins = memoryStore.admins.map((a) => (a.id === adminUser.id ? adminUser : a));
      } else {
        adminUser.id = "adm-" + Date.now();
        memoryStore.admins.push(adminUser);
      }
      return sendJson(res, 200, { success: true, admin: adminUser });
    }
    if (method === "DELETE" && pathname.startsWith("/api/admin/users/")) {
      const id = pathname.replace("/api/admin/users/", "");
      memoryStore.admins = memoryStore.admins.filter((a) => a.id !== id);
      return sendJson(res, 200, { success: true });
    }

    // FAQs
    if (method === "POST" && pathname === "/api/faqs") {
      const faq = { ...body };
      if (faq.id) {
        memoryStore.faqs = memoryStore.faqs.map((f) => (f.id === faq.id ? faq : f));
      } else {
        faq.id = "faq-" + Date.now();
        memoryStore.faqs.push(faq);
      }
      return sendJson(res, 200, { success: true, faq });
    }
    if (method === "DELETE" && pathname.startsWith("/api/faqs/")) {
      const id = pathname.replace("/api/faqs/", "");
      memoryStore.faqs = memoryStore.faqs.filter((f) => f.id !== id);
      return sendJson(res, 200, { success: true });
    }

    // Leaders
    if (method === "POST" && pathname === "/api/leaders") {
      const leader = { ...body };
      if (!memoryStore.leaders) memoryStore.leaders = [];
      if (leader.id) {
        memoryStore.leaders = memoryStore.leaders.map((l) => (l.id === leader.id ? { ...l, ...leader } : l));
      } else {
        leader.id = "ldr-" + Date.now();
        leader.order = leader.order || memoryStore.leaders.length + 1;
        memoryStore.leaders.push(leader);
      }
      return sendJson(res, 200, { success: true, leader });
    }
    if (method === "DELETE" && pathname.startsWith("/api/leaders/")) {
      const id = pathname.replace("/api/leaders/", "");
      memoryStore.leaders = (memoryStore.leaders || []).filter((l) => l.id !== id);
      return sendJson(res, 200, { success: true });
    }

    // Testimonials
    if (method === "POST" && pathname === "/api/testimonials") {
      const item = { ...body };
      if (!item.name || !item.content) {
        return sendJson(res, 400, { error: "Name and testimony content are required." });
      }
      if (!memoryStore.testimonials) memoryStore.testimonials = [];
      if (item.id) {
        memoryStore.testimonials = memoryStore.testimonials.map((t) => (t.id === item.id ? { ...t, ...item } : t));
      } else {
        item.id = "test-" + Date.now();
        memoryStore.testimonials.unshift(item);
      }
      return sendJson(res, 200, { success: true, testimonial: item });
    }
    if (method === "DELETE" && pathname.startsWith("/api/testimonials/")) {
      const id = pathname.replace("/api/testimonials/", "");
      memoryStore.testimonials = (memoryStore.testimonials || []).filter((t) => t.id !== id);
      return sendJson(res, 200, { success: true });
    }

    // Contact & Messages
    if (method === "POST" && pathname === "/api/contact") {
      const { name, email, phone, subject, message } = body;
      if (!name || !email || !message) {
        return sendJson(res, 400, { error: "Name, email, and message content are required." });
      }
      const messageRecord = {
        id: "msg-" + Date.now(),
        name,
        email,
        phone: phone || "",
        subject: subject || "General Inquiry",
        message,
        status: "Unread" as const,
        createdAt: new Date().toISOString(),
      };
      memoryStore.contactMessages = memoryStore.contactMessages || [];
      memoryStore.contactMessages.unshift(messageRecord);
      return sendJson(res, 201, { success: true, message: messageRecord });
    }
    if (method === "POST" && pathname === "/api/admin/messages/read") {
      const { id } = body;
      if (!id) return sendJson(res, 400, { error: "Message ID required" });
      memoryStore.contactMessages = (memoryStore.contactMessages || []).map((m) =>
        m.id === id && m.status === "Unread" ? { ...m, status: "Read" as const } : m
      );
      return sendJson(res, 200, { success: true, messages: memoryStore.contactMessages });
    }
    if (method === "POST" && pathname === "/api/admin/messages/reply") {
      const { id, replyNotes } = body;
      if (!id) return sendJson(res, 400, { error: "Message ID required" });
      memoryStore.contactMessages = (memoryStore.contactMessages || []).map((m) =>
        m.id === id
          ? {
              ...m,
              status: "Replied" as const,
              replyNotes: replyNotes || "Replied by administrator",
              repliedAt: new Date().toISOString(),
            }
          : m
      );
      return sendJson(res, 200, { success: true, messages: memoryStore.contactMessages });
    }
    if (method === "DELETE" && pathname.startsWith("/api/admin/messages/")) {
      const id = pathname.replace("/api/admin/messages/", "");
      memoryStore.contactMessages = (memoryStore.contactMessages || []).filter((m) => m.id !== id);
      return sendJson(res, 200, { success: true });
    }

    // Gallery
    if (method === "POST" && pathname === "/api/admin/gallery") {
      const photo = { ...body };
      if (!photo.title || !photo.imageUrl) {
        return sendJson(res, 400, { error: "Title and Image URL are required" });
      }
      memoryStore.galleryPhotos = memoryStore.galleryPhotos || [];
      if (photo.id) {
        memoryStore.galleryPhotos = memoryStore.galleryPhotos.map((p) => (p.id === photo.id ? photo : p));
      } else {
        photo.id = "gal-" + Date.now();
        photo.date = photo.date || new Date().toISOString().split("T")[0];
        memoryStore.galleryPhotos.unshift(photo);
      }
      return sendJson(res, 200, { success: true, photo });
    }
    if (method === "DELETE" && pathname.startsWith("/api/admin/gallery/")) {
      const id = pathname.replace("/api/admin/gallery/", "");
      memoryStore.galleryPhotos = (memoryStore.galleryPhotos || []).filter((p) => p.id !== id);
      return sendJson(res, 200, { success: true });
    }

    return sendJson(res, 404, { error: `API route not found: ${method} ${pathname}` });
  } catch (err: any) {
    console.error("Vercel API Error:", err);
    return sendJson(res, 500, { error: err?.message || "Internal Server Error" });
  }
}
