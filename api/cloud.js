// api/cloud.js - Gönül Köprüsü Derneği Canlı Cihazlar Arası Senkronizasyon API'si (Vercel Serverless)
const fs = require("fs");
const path = require("path");
const https = require("https");

const TMP_STATE_FILE = "/tmp/gk-live-cloud-db-v1.json";
const KV_KEY = "gk_live_cloud_db_v1";

function normalizeEmail(email) {
    return String(email || "").trim().toLowerCase();
}

function setCorsHeaders(res) {
    res.setHeader("Access-Control-Allow-Origin", "*");
    res.setHeader("Access-Control-Allow-Methods", "GET, POST, PUT, OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type, Accept, Cache-Control");
    res.setHeader("Access-Control-Allow-Private-Network", "true");
    res.setHeader("Cache-Control", "no-store, no-cache, must-revalidate, proxy-revalidate, max-age=0");
    res.setHeader("Pragma", "no-cache");
    res.setHeader("Expires", "0");
}

async function readJsonBody(req) {
    if (req.body !== undefined && req.body !== null) {
        if (typeof req.body === "object" && !Buffer.isBuffer(req.body)) {
            return req.body;
        }
        const rawStr = Buffer.isBuffer(req.body) ? req.body.toString("utf8") : String(req.body);
        return rawStr.trim() ? JSON.parse(rawStr) : {};
    }
    return new Promise((resolve, reject) => {
        const chunks = [];
        req.on("data", (chunk) => chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk)));
        req.on("end", () => {
            try {
                const raw = Buffer.concat(chunks).toString("utf8").trim();
                resolve(raw ? JSON.parse(raw) : {});
            } catch (err) {
                reject(err);
            }
        });
        req.on("error", reject);
    });
}

function httpsJsonRequest(urlStr, options = {}, bodyStr = null) {
    return new Promise((resolve, reject) => {
        const u = new URL(urlStr);
        const reqOpts = {
            protocol: u.protocol,
            hostname: u.hostname,
            port: u.port || 443,
            path: u.pathname + u.search,
            method: options.method || "GET",
            headers: {
                "User-Agent": "GonulKoprusu-CloudSync/1.0",
                ...(options.headers || {})
            },
            timeout: options.timeout || 6000
        };
        if (bodyStr !== null) {
            reqOpts.headers["Content-Length"] = Buffer.byteLength(bodyStr, "utf8");
        }
        const r = https.request(reqOpts, (resp) => {
            const chunks = [];
            resp.on("data", (c) => chunks.push(c));
            resp.on("end", () => {
                const text = Buffer.concat(chunks).toString("utf8");
                let json = null;
                try {
                    json = text ? JSON.parse(text) : null;
                } catch (_) {}
                resolve({ status: resp.statusCode || 0, ok: (resp.statusCode || 0) >= 200 && (resp.statusCode || 0) < 300, json, text });
            });
        });
        r.on("timeout", () => {
            r.destroy(new Error("Request timeout"));
        });
        r.on("error", reject);
        if (bodyStr !== null) {
            r.write(bodyStr);
        }
        r.end();
    });
}

function createEmptyState() {
    return {
        members: [],
        comments: [],
        suggestions: [],
        announcements: [],
        slider_items: [],
        instagram_posts: [],
        projects: [],
        deleted_member_emails: [],
        deleted_comment_ids: [],
        deleted_announcement_ids: [],
        deleted_slide_ids: [],
        updatedAt: Date.now()
    };
}

function readSeedDatabase() {
    const candidates = [
        path.join(process.cwd(), "data", "database.php"),
        path.join(__dirname, "..", "data", "database.php")
    ];
    for (const p of candidates) {
        try {
            if (fs.existsSync(p)) {
                const raw = fs.readFileSync(p, "utf8");
                const idx = raw.indexOf("?>");
                const jsonPart = idx !== -1 ? raw.substring(idx + 2).trim() : raw.trim();
                const parsed = JSON.parse(jsonPart);
                if (parsed && typeof parsed === "object") {
                    return parsed;
                }
            }
        } catch (_) {}
    }
    return null;
}

function sanitizeAnnouncementsForCloud(list) {
    if (!Array.isArray(list)) return [];
    // Büyük base64 görselleri bulut JSON durumunu şişirmemesi için atla; dosya adı veya https URL olanları koru
    return list
        .filter((item) => item && typeof item === "object" && item.id)
        .map((item) => {
            const copy = { ...item };
            if (typeof copy.image === "string" && copy.image.length > 2000 && copy.image.startsWith("data:")) {
                delete copy.image;
            }
            for (let i = 1; i <= 7; i++) {
                const k = `image${i}`;
                if (typeof copy[k] === "string" && copy[k].length > 2000 && copy[k].startsWith("data:")) {
                    delete copy[k];
                }
            }
            return copy;
        });
}

function getKvConfig() {
    const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL || "";
    const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN || "";
    if (url && token) {
        return { url: url.replace(/\/+$/, ""), token };
    }
    return null;
}

function getGithubConfig() {
    const token = process.env.GITHUB_TOKEN || process.env.GH_DATA_TOKEN || "";
    const repo = process.env.GITHUB_REPO || "radiyeulu-hub/dernek";
    const branch = process.env.GITHUB_DATA_BRANCH || "cloud-data";
    if (token) {
        return { token, repo, branch };
    }
    return null;
}

async function loadFromKv(kv) {
    try {
        const res = await httpsJsonRequest(`${kv.url}/get/${KV_KEY}`, {
            method: "GET",
            headers: { Authorization: `Bearer ${kv.token}` }
        });
        if (res.ok && res.json && typeof res.json.result === "string" && res.json.result) {
            return JSON.parse(res.json.result);
        }
    } catch (_) {}
    return null;
}

async function saveToKv(kv, state) {
    try {
        const payload = JSON.stringify(["SET", KV_KEY, JSON.stringify(state)]);
        const res = await httpsJsonRequest(kv.url, {
            method: "POST",
            headers: {
                Authorization: `Bearer ${kv.token}`,
                "Content-Type": "application/json"
            }
        }, payload);
        return !!res.ok;
    } catch (_) {
        return false;
    }
}

async function loadFromGithub(gh) {
    try {
        const url = `https://api.github.com/repos/${gh.repo}/contents/cloud-state.json?ref=${encodeURIComponent(gh.branch)}`;
        const res = await httpsJsonRequest(url, {
            method: "GET",
            headers: {
                Authorization: `Bearer ${gh.token}`,
                Accept: "application/vnd.github+json"
            }
        });
        if (res.ok && res.json && res.json.content) {
            const decoded = Buffer.from(res.json.content.replace(/\s+/g, ""), "base64").toString("utf8");
            const parsed = JSON.parse(decoded);
            parsed.__ghSha = res.json.sha;
            return parsed;
        }
    } catch (_) {}
    return null;
}

async function saveToGithub(gh, state) {
    try {
        const existing = await loadFromGithub(gh);
        const cleanCopy = { ...state };
        delete cleanCopy.__ghSha;
        const contentB64 = Buffer.from(JSON.stringify(cleanCopy), "utf8").toString("base64");
        const body = {
            message: "Canli uye/yorum senkronizasyonu",
            content: contentB64,
            branch: gh.branch
        };
        if (existing && existing.__ghSha) {
            body.sha = existing.__ghSha;
        }
        const url = `https://api.github.com/repos/${gh.repo}/contents/cloud-state.json`;
        const res = await httpsJsonRequest(url, {
            method: "PUT",
            headers: {
                Authorization: `Bearer ${gh.token}`,
                Accept: "application/vnd.github+json",
                "Content-Type": "application/json"
            }
        }, JSON.stringify(body));
        return !!res.ok;
    } catch (_) {
        return false;
    }
}

function mergeStates(baseState, incomingState) {
    const out = createEmptyState();
    const base = baseState && typeof baseState === "object" ? baseState : {};
    const inc = incomingState && typeof incomingState === "object" ? incomingState : {};

    const delEmails = new Set([
        ...(Array.isArray(base.deleted_member_emails) ? base.deleted_member_emails : []),
        ...(Array.isArray(inc.deleted_member_emails) ? inc.deleted_member_emails : [])
    ].map(normalizeEmail).filter(Boolean));
    out.deleted_member_emails = Array.from(delEmails);

    const delComments = new Set([
        ...(Array.isArray(base.deleted_comment_ids) ? base.deleted_comment_ids : []),
        ...(Array.isArray(inc.deleted_comment_ids) ? inc.deleted_comment_ids : [])
    ].filter(Boolean));
    out.deleted_comment_ids = Array.from(delComments);

    const delAnns = new Set([
        ...(Array.isArray(base.deleted_announcement_ids) ? base.deleted_announcement_ids : []),
        ...(Array.isArray(inc.deleted_announcement_ids) ? inc.deleted_announcement_ids : [])
    ].filter(Boolean));
    out.deleted_announcement_ids = Array.from(delAnns);

    const delSlides = new Set([
        ...(Array.isArray(base.deleted_slide_ids) ? base.deleted_slide_ids : []),
        ...(Array.isArray(inc.deleted_slide_ids) ? inc.deleted_slide_ids : [])
    ].filter(Boolean));
    out.deleted_slide_ids = Array.from(delSlides);

    // Members merge (şifresi istemciye gönderilmeyen kayıtlarda sunucudaki mevcut şifreyi koru)
    const memberMap = new Map();
    const putMember = (m, isIncoming) => {
        if (!m || !m.email) return;
        const key = normalizeEmail(m.email);
        if (!key || delEmails.has(key)) return;
        const prev = memberMap.get(key);
        if (!prev) {
            memberMap.set(key, { ...m, email: String(m.email).trim() });
        } else {
            const preservedPassword = (m.password !== undefined && m.password !== "")
                ? m.password
                : prev.password;
            const resolvedStatus = isIncoming && m.status
                ? m.status
                : (prev.status || m.status || "approved");
            memberMap.set(key, {
                ...prev,
                ...m,
                email: String(m.email || prev.email).trim(),
                password: preservedPassword,
                status: resolvedStatus,
                memberNo: m.memberNo || prev.memberNo || ""
            });
        }
    };
    (Array.isArray(base.members) ? base.members : []).forEach((m) => putMember(m, false));
    (Array.isArray(inc.members) ? inc.members : []).forEach((m) => putMember(m, true));
    out.members = Array.from(memberMap.values());

    // Comments merge
    const commentMap = new Map();
    const putComment = (c, isIncoming) => {
        if (!c || !c.id || delComments.has(c.id)) return;
        const prev = commentMap.get(c.id);
        if (!prev) {
            commentMap.set(c.id, { ...c });
        } else {
            let resolvedStatus = prev.status || "approved";
            if (isIncoming && c.moderatedByAdmin && c.status) {
                resolvedStatus = c.status;
            } else if (prev.moderatedByAdmin && prev.status) {
                resolvedStatus = prev.status;
            } else if (c.status === "approved" || prev.status === "approved") {
                resolvedStatus = "approved";
            } else if (c.status) {
                resolvedStatus = c.status;
            }
            commentMap.set(c.id, {
                ...prev,
                ...c,
                status: resolvedStatus,
                moderatedByAdmin: Boolean(c.moderatedByAdmin || prev.moderatedByAdmin)
            });
        }
    };
    (Array.isArray(base.comments) ? base.comments : []).forEach((c) => putComment(c, false));
    (Array.isArray(inc.comments) ? inc.comments : []).forEach((c) => putComment(c, true));
    out.comments = Array.from(commentMap.values());

    // Suggestions merge
    const sugMap = new Map();
    const putSug = (s) => {
        if (!s || !s.id) return;
        sugMap.set(s.id, { ...(sugMap.get(s.id) || {}), ...s });
    };
    (Array.isArray(base.suggestions) ? base.suggestions : []).forEach(putSug);
    (Array.isArray(inc.suggestions) ? inc.suggestions : []).forEach(putSug);
    out.suggestions = Array.from(sugMap.values());

    // Announcements & Slides lightweight merge
    const annList = Array.isArray(inc.announcements) && inc.announcements.length > 0
        ? inc.announcements
        : (Array.isArray(base.announcements) ? base.announcements : []);
    out.announcements = sanitizeAnnouncementsForCloud(annList).filter((a) => !delAnns.has(a.id));

    const slideList = Array.isArray(inc.slider_items) && inc.slider_items.length > 0
        ? inc.slider_items
        : (Array.isArray(base.slider_items) ? base.slider_items : []);
    out.slider_items = sanitizeAnnouncementsForCloud(slideList).filter((s) => !delSlides.has(s.id));

    out.instagram_posts = Array.isArray(inc.instagram_posts) && inc.instagram_posts.length > 0
        ? inc.instagram_posts
        : (Array.isArray(base.instagram_posts) ? base.instagram_posts : []);
    out.projects = Array.isArray(inc.projects) && inc.projects.length > 0
        ? inc.projects
        : (Array.isArray(base.projects) ? base.projects : []);

    out.updatedAt = Date.now();
    return out;
}

async function readCloudState() {
    const seed = readSeedDatabase() || createEmptyState();
    let localTmp = null;
    try {
        if (fs.existsSync(TMP_STATE_FILE)) {
            localTmp = JSON.parse(fs.readFileSync(TMP_STATE_FILE, "utf8"));
        }
    } catch (_) {}

    const memState = global.__gkLiveCloudState || null;
    let state = mergeStates(seed, localTmp || {});
    if (memState) {
        state = mergeStates(state, memState);
    }

    const kv = getKvConfig();
    if (kv) {
        const kvData = await loadFromKv(kv);
        if (kvData) {
            state = mergeStates(state, kvData);
        }
    } else {
        const gh = getGithubConfig();
        if (gh) {
            const ghData = await loadFromGithub(gh);
            if (ghData) {
                state = mergeStates(state, ghData);
            }
        }
    }

    global.__gkLiveCloudState = state;
    try {
        fs.writeFileSync(TMP_STATE_FILE, JSON.stringify(state), "utf8");
    } catch (_) {}
    return state;
}

async function writeCloudState(state) {
    state.updatedAt = Date.now();
    global.__gkLiveCloudState = state;
    try {
        fs.writeFileSync(TMP_STATE_FILE, JSON.stringify(state), "utf8");
    } catch (_) {}

    let storageMode = "serverless-cache";
    const kv = getKvConfig();
    if (kv) {
        const ok = await saveToKv(kv, state);
        if (ok) storageMode = "vercel-kv";
    } else {
        const gh = getGithubConfig();
        if (gh) {
            const ok = await saveToGithub(gh, state);
            if (ok) storageMode = "github-cloud";
        }
    }
    return storageMode;
}

function toPublicPayload(state, storageMode) {
    const safeMembers = (Array.isArray(state.members) ? state.members : []).map((m) => {
        if (!m || typeof m !== "object") return m;
        const { password, ...rest } = m;
        return rest;
    });
    return {
        success: true,
        storageMode,
        updatedAt: state.updatedAt || Date.now(),
        members: safeMembers,
        comments: Array.isArray(state.comments) ? state.comments : [],
        suggestions: Array.isArray(state.suggestions) ? state.suggestions : [],
        announcements: Array.isArray(state.announcements) ? state.announcements : [],
        slider_items: Array.isArray(state.slider_items) ? state.slider_items : [],
        instagram_posts: Array.isArray(state.instagram_posts) ? state.instagram_posts : [],
        projects: Array.isArray(state.projects) ? state.projects : [],
        deleted_member_emails: Array.isArray(state.deleted_member_emails) ? state.deleted_member_emails : [],
        deleted_comment_ids: Array.isArray(state.deleted_comment_ids) ? state.deleted_comment_ids : [],
        deleted_announcement_ids: Array.isArray(state.deleted_announcement_ids) ? state.deleted_announcement_ids : [],
        deleted_slide_ids: Array.isArray(state.deleted_slide_ids) ? state.deleted_slide_ids : []
    };
}

module.exports = async function handler(req, res) {
    setCorsHeaders(res);

    if (req.method === "OPTIONS") {
        res.statusCode = 204;
        res.end();
        return;
    }

    try {
        const parsedUrl = new URL(req.url || "/api/cloud", "https://www.gonulkoprusu.org.tr");
        const action = (parsedUrl.searchParams.get("action") || "").trim().toLowerCase();
        const kvConfigured = Boolean(getKvConfig());
        const ghConfigured = Boolean(getGithubConfig());
        const activeMode = kvConfigured ? "vercel-kv" : (ghConfigured ? "github-cloud" : "serverless-cache");

        if (req.method === "GET") {
            const state = await readCloudState();
            res.statusCode = 200;
            res.setHeader("Content-Type", "application/json; charset=utf-8");
            res.end(JSON.stringify(toPublicPayload(state, activeMode)));
            return;
        }

        if (req.method === "POST" || req.method === "PUT") {
            const body = await readJsonBody(req);
            const state = await readCloudState();

            if (action === "login") {
                const inputEmail = normalizeEmail(body.email);
                const inputPassword = String(body.password || "");
                const member = (state.members || []).find(
                    (m) => m && normalizeEmail(m.email) === inputEmail
                );
                if (!member) {
                    res.statusCode = 200;
                    res.setHeader("Content-Type", "application/json; charset=utf-8");
                    res.end(JSON.stringify({ success: false, notFound: true, message: "E-posta adresi veya şifre hatalı." }));
                    return;
                }
                if (member.password !== inputPassword) {
                    res.statusCode = 200;
                    res.setHeader("Content-Type", "application/json; charset=utf-8");
                    res.end(JSON.stringify({ success: false, invalidCredentials: true, message: "E-posta adresi veya şifre hatalı." }));
                    return;
                }
                if (member.status === "rejected") {
                    res.statusCode = 200;
                    res.setHeader("Content-Type", "application/json; charset=utf-8");
                    res.end(JSON.stringify({ success: false, message: "Üyelik başvurunuz yönetim tarafından reddedilmiştir." }));
                    return;
                }
                res.statusCode = 200;
                res.setHeader("Content-Type", "application/json; charset=utf-8");
                res.end(JSON.stringify({
                    success: true,
                    role: "member",
                    user: {
                        email: member.email,
                        role: "member",
                        fullName: member.fullName || "Üye",
                        memberNo: member.memberNo || ""
                    }
                }));
                return;
            }

            if (action === "signup") {
                const normEmail = normalizeEmail(body.email);
                if (!normEmail) {
                    res.statusCode = 400;
                    res.setHeader("Content-Type", "application/json; charset=utf-8");
                    res.end(JSON.stringify({ success: false, message: "Geçerli bir e-posta adresi gereklidir." }));
                    return;
                }
                // Daha önce silinmiş bir e-posta yeniden kayıt oluyorsa silinenler listesinden çıkar
                state.deleted_member_emails = (state.deleted_member_emails || []).filter(
                    (e) => normalizeEmail(e) !== normEmail
                );

                const existingIdx = (state.members || []).findIndex(
                    (m) => m && normalizeEmail(m.email) === normEmail
                );
                if (existingIdx !== -1) {
                    const existing = state.members[existingIdx];
                    if (body.isReconcile || !existing.password || existing.password === body.password) {
                        state.members[existingIdx] = {
                            ...existing,
                            ...body,
                            password: body.password || existing.password,
                            status: existing.status === "rejected" ? "rejected" : (body.status || existing.status || "approved")
                        };
                        delete state.members[existingIdx].isReconcile;
                        const mode = await writeCloudState(state);
                        const { password, ...safeMember } = state.members[existingIdx];
                        res.statusCode = 200;
                        res.setHeader("Content-Type", "application/json; charset=utf-8");
                        res.end(JSON.stringify({ success: true, storageMode: mode, member: safeMember }));
                        return;
                    }
                    res.statusCode = 200;
                    res.setHeader("Content-Type", "application/json; charset=utf-8");
                    res.end(JSON.stringify({
                        success: false,
                        duplicate: true,
                        message: "Bu e-posta adresi ile zaten kayıtlı bir üye bulunmaktadır. Lütfen giriş yapınız."
                    }));
                    return;
                }

                const memberCount = (state.members || []).length + 1;
                const cleanMember = {
                    ...body,
                    email: String(body.email).trim(),
                    memberNo: body.memberNo || `UD-${new Date().getFullYear()}-${String(memberCount).padStart(4, "0")}`,
                    status: body.status || "approved",
                    registeredAt: body.registeredAt || new Date().toISOString()
                };
                delete cleanMember.isReconcile;
                state.members = [...(state.members || []), cleanMember];
                const mode = await writeCloudState(state);
                const { password, ...safeMember } = cleanMember;

                res.statusCode = 200;
                res.setHeader("Content-Type", "application/json; charset=utf-8");
                res.end(JSON.stringify({ success: true, storageMode: mode, member: safeMember }));
                return;
            }

            if (action === "add_comment") {
                if (!body || !body.id) {
                    res.statusCode = 400;
                    res.setHeader("Content-Type", "application/json; charset=utf-8");
                    res.end(JSON.stringify({ success: false, message: "Geçersiz yorum verisi." }));
                    return;
                }
                if ((state.deleted_comment_ids || []).includes(body.id)) {
                    res.statusCode = 200;
                    res.setHeader("Content-Type", "application/json; charset=utf-8");
                    res.end(JSON.stringify({ success: true, deleted: true }));
                    return;
                }
                const exists = (state.comments || []).some((c) => c && c.id === body.id);
                if (!exists) {
                    const cleanComment = {
                        id: String(body.id),
                        targetId: String(body.targetId || ""),
                        authorName: String(body.authorName || "Üye"),
                        authorEmail: String(body.authorEmail || ""),
                        content: String(body.content || "").slice(0, 4000),
                        date: String(body.date || new Date().toLocaleString("tr-TR")),
                        status: body.status || "approved"
                    };
                    state.comments = [...(state.comments || []), cleanComment];
                }
                const mode = await writeCloudState(state);
                res.statusCode = 200;
                res.setHeader("Content-Type", "application/json; charset=utf-8");
                res.end(JSON.stringify({ success: true, storageMode: mode }));
                return;
            }

            if (action === "add_suggestion") {
                if (!body || !body.id) {
                    res.statusCode = 400;
                    res.setHeader("Content-Type", "application/json; charset=utf-8");
                    res.end(JSON.stringify({ success: false, message: "Geçersiz mesaj verisi." }));
                    return;
                }
                const exists = (state.suggestions || []).some((s) => s && s.id === body.id);
                if (!exists) {
                    state.suggestions = [...(state.suggestions || []), body];
                }
                const mode = await writeCloudState(state);
                res.statusCode = 200;
                res.setHeader("Content-Type", "application/json; charset=utf-8");
                res.end(JSON.stringify({ success: true, storageMode: mode }));
                return;
            }

            // save_admin veya tam PUT senkronizasyonu (mevcut mobil üyeleri ve yorumları ezmeden birleştirir)
            const merged = mergeStates(state, body);
            const mode = await writeCloudState(merged);
            res.statusCode = 200;
            res.setHeader("Content-Type", "application/json; charset=utf-8");
            res.end(JSON.stringify(toPublicPayload(merged, mode)));
            return;
        }

        res.statusCode = 405;
        res.setHeader("Content-Type", "application/json; charset=utf-8");
        res.end(JSON.stringify({ success: false, error: "Method Not Allowed" }));
    } catch (err) {
        res.statusCode = 500;
        res.setHeader("Content-Type", "application/json; charset=utf-8");
        res.end(JSON.stringify({ success: false, error: err.message || "Sunucu hatası" }));
    }
};
