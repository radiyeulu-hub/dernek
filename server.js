const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = 3000;
const AUTH_SHARED_PATH = path.join(__dirname, 'js', 'auth-shared.js');

const MIME_TYPES = {
    '.html': 'text/html; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.js': 'application/javascript; charset=utf-8',
    '.json': 'application/json; charset=utf-8',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.gif': 'image/gif',
    '.webp': 'image/webp',
    '.svg': 'image/svg+xml',
    '.ico': 'image/x-icon',
    '.mp4': 'video/mp4',
    '.pdf': 'application/pdf',
    '.xlsx': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
};

const server = http.createServer((req, res) => {
    // CORS & Private Network Access headers (canlı siteden veya file:// üzerinden yerel sunucuya senkronizasyon için)
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    res.setHeader('Access-Control-Allow-Private-Network', 'true');

    if (req.method === 'OPTIONS') {
        res.writeHead(204);
        res.end();
        return;
    }

    // API Endpoint: Status check
    if (req.method === 'GET' && req.url === '/api/status') {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ success: true, mode: "Node.js Local Server" }));
        return;
    }

    // Helper: Atomically append a comment, member, or suggestion into data/database.php & js/auth-shared.js
    if (req.method === 'POST' && (req.url === '/api/add-comment' || req.url === '/api/signup' || req.url === '/api/add-suggestion')) {
        const chunks = [];
        req.on('data', chunk => chunks.push(chunk));
        req.on('end', () => {
            try {
                const item = JSON.parse(Buffer.concat(chunks).toString('utf8'));
                const phpDbPath = path.join(__dirname, 'data', 'database.php');
                let dbData = null;
                if (fs.existsSync(phpDbPath)) {
                    const raw = fs.readFileSync(phpDbPath, 'utf8');
                    const idx = raw.indexOf('?>');
                    const jsonPart = idx !== -1 ? raw.substring(idx + 2).trim() : raw.trim();
                    try { dbData = JSON.parse(jsonPart); } catch (_) {}
                }
                if (!dbData || typeof dbData !== 'object') {
                    dbData = { members: [], announcements: [], comments: [], suggestions: [], slider_items: [], instagram_posts: [], projects: [] };
                }

                if (req.url === '/api/add-comment' && item && item.id) {
                    dbData.comments = Array.isArray(dbData.comments) ? dbData.comments : [];
                    if (!dbData.comments.some(c => c && c.id === item.id)) {
                        dbData.comments.push(item);
                    }
                } else if (req.url === '/api/signup' && item && item.email) {
                    dbData.members = Array.isArray(dbData.members) ? dbData.members : [];
                    const norm = String(item.email).trim().toLowerCase();
                    if (!dbData.members.some(m => m && String(m.email || '').trim().toLowerCase() === norm)) {
                        dbData.members.push({ ...item, status: item.status || 'pending' });
                    }
                } else if (req.url === '/api/add-suggestion' && item && item.id) {
                    dbData.suggestions = Array.isArray(dbData.suggestions) ? dbData.suggestions : [];
                    if (!dbData.suggestions.some(s => s && s.id === item.id)) {
                        dbData.suggestions.push(item);
                    }
                }

                if (fs.existsSync(path.dirname(phpDbPath))) {
                    const phpHeader = "<?php\nif (!defined('SECURE_API')) {\n    header('HTTP/1.1 403 Forbidden');\n    exit('Erişim Engellendi.');\n}\n?>\n";
                    fs.writeFileSync(phpDbPath, phpHeader + JSON.stringify(dbData, null, 4), 'utf8');
                }
                res.writeHead(200, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ success: true }));
            } catch (err) {
                res.writeHead(500, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ success: false, error: err.message }));
            }
        });
        return;
    }

    // API Endpoint: Upload a single image file immediately (prevents localStorage 5MB quota overflow)
    if (req.method === 'POST' && req.url === '/api/upload-image') {
        const chunks = [];
        req.on('data', chunk => {
            chunks.push(chunk);
        });
        req.on('end', () => {
            try {
                const body = Buffer.concat(chunks).toString('utf8');
                const payload = JSON.parse(body);
                const val = payload && payload.image;
                const match = typeof val === 'string' && val.match(/^data:image\/([a-zA-Z0-9+]+);base64,(.+)$/);
                if (!match) {
                    res.writeHead(400, { 'Content-Type': 'application/json' });
                    res.end(JSON.stringify({ success: false, error: 'Geçersiz görsel verisi.' }));
                    return;
                }
                const ext = match[1] === 'png' ? 'png' : (match[1] === 'webp' ? 'webp' : 'jpg');
                const safePrefix = String(payload.prefix || 'haber').replace(/[^a-zA-Z0-9-_]/g, '-');
                const filename = `cover-${safePrefix}-${Date.now()}-${Math.floor(Math.random() * 1000)}.${ext}`;
                fs.writeFileSync(path.join(__dirname, filename), Buffer.from(match[2], 'base64'));
                res.writeHead(200, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ success: true, url: filename }));
            } catch (err) {
                res.writeHead(500, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ success: false, error: err.message }));
            }
        });
        return;
    }

    // API Endpoint: Save changes to js/auth-shared.js
    if (req.method === 'POST' && req.url === '/api/save') {
        const chunks = [];
        req.on('data', chunk => {
            chunks.push(chunk);
        });
        req.on('end', () => {
            try {
                const body = Buffer.concat(chunks).toString('utf8');
                const data = JSON.parse(body);

                // Base64 görselleri otomatik olarak gerçek görsel dosyasına (.jpg) dönüştür (aynı görseli tek dosya olarak kaydeder)
                const referencedImageFiles = new Set();
                const seenBase64 = new Map();
                const extractBase64Image = (val, prefixName) => {
                    if (typeof val === 'string' && val.startsWith('data:image/')) {
                        if (seenBase64.has(val)) {
                            return seenBase64.get(val);
                        }
                        const match = val.match(/^data:image\/([a-zA-Z0-9+]+);base64,(.+)$/);
                        if (match) {
                            const ext = match[1] === 'png' ? 'png' : (match[1] === 'webp' ? 'webp' : 'jpg');
                            const safePrefix = String(prefixName || 'gorsel').replace(/[^a-zA-Z0-9-_]/g, '-');
                            const filename = `cover-${safePrefix}-${Date.now()}-${Math.floor(Math.random() * 1000)}.${ext}`;
                            const fullOutPath = path.join(__dirname, filename);
                            fs.writeFileSync(fullOutPath, Buffer.from(match[2], 'base64'));
                            referencedImageFiles.add(filename);
                            seenBase64.set(val, filename);
                            return filename;
                        }
                    } else if (typeof val === 'string' && val && !val.startsWith('http') && !val.startsWith('data:')) {
                        const cleanName = val.replace(/^\.\.\//, '');
                        if (fs.existsSync(path.join(__dirname, cleanName))) {
                            referencedImageFiles.add(cleanName);
                        }
                        return cleanName;
                    }
                    return val;
                };

                if (Array.isArray(data.announcements)) {
                    data.announcements.forEach(ann => {
                        if (ann.image) ann.image = extractBase64Image(ann.image, ann.id || 'haber');
                        for (let i = 1; i <= 7; i++) {
                            if (ann[`image${i}`]) {
                                ann[`image${i}`] = extractBase64Image(ann[`image${i}`], `${ann.id || 'haber'}-${i}`);
                            }
                        }
                    });
                }
                if (Array.isArray(data.slider_items)) {
                    data.slider_items.forEach(s => {
                        if (s.image) s.image = extractBase64Image(s.image, s.id || 'slider');
                    });
                }
                if (Array.isArray(data.instagram_posts)) {
                    data.instagram_posts.forEach(p => {
                        if (p.image) p.image = extractBase64Image(p.image, p.id || 'insta');
                    });
                }
                if (Array.isArray(data.projects)) {
                    data.projects.forEach(pr => {
                        if (pr.image) pr.image = extractBase64Image(pr.image, pr.id || 'proje');
                    });
                }
                
                // Read existing js/auth-shared.js to find the functions section
                if (!fs.existsSync(AUTH_SHARED_PATH)) {
                    res.writeHead(404, { 'Content-Type': 'application/json' });
                    res.end(JSON.stringify({ success: false, error: 'auth-shared.js bulunamadı.' }));
                    return;
                }

                const fileContent = fs.readFileSync(AUTH_SHARED_PATH, 'utf8');
                const funcMarker = '// === VERITABANI FONKSIYONLARI BASLANGICI ===';
                const fallbackMarker = '// LocalStorage başlatma fonksiyonu';
                const markerIndex = fileContent.indexOf(funcMarker) !== -1
                    ? fileContent.indexOf(funcMarker)
                    : fileContent.indexOf(fallbackMarker);

                if (markerIndex === -1) {
                    res.writeHead(500, { 'Content-Type': 'application/json' });
                    res.end(JSON.stringify({ success: false, error: 'auth-shared.js dosyasında başlangıç belirteci bulunamadı.' }));
                    return;
                }

                let functionsSection = fileContent.substring(markerIndex);
                if (
                    data.cloud_db_url &&
                    typeof data.cloud_db_url === 'string' &&
                    /^https:\/\/jsonblob\.com\/api\/jsonBlob\/[a-zA-Z0-9-]+$/.test(data.cloud_db_url) &&
                    !data.cloud_db_url.includes('019f9360-3666-7b72-b82e-19765739eaeb')
                ) {
                    functionsSection = functionsSection.replace(
                        /const CLOUD_DB_URL = "https:\/\/jsonblob\.com\/api\/jsonBlob\/[^"]+";/,
                        `const CLOUD_DB_URL = "${data.cloud_db_url}";`
                    );
                }
                const dbVersion = Date.now().toString(); // New timestamp for database version

                const updatedContent = `// auth-shared.js - Ortak Kimlik Doğrulama ve LocalStorage Veri Katmanı

// Sürüm ve varsayılan şifre bilgileri
const DB_VERSION = "${dbVersion}";
const DEFAULT_ADMIN_PASSWORD = "${data.admin_password || 'admin123'}";

// Başlangıç verilerini tanımlayalım
const DEFAULT_PROJECTS = ${JSON.stringify(data.projects || [], null, 4)};

const DEFAULT_MEMBERS = ${JSON.stringify(data.members || [], null, 4)};

const DEFAULT_ANNOUNCEMENTS = ${JSON.stringify(data.announcements || [], null, 4)};

const DEFAULT_COMMENTS = ${JSON.stringify(data.comments || [], null, 4)};

const DEFAULT_SUGGESTIONS = ${JSON.stringify(data.suggestions || [], null, 4)};

const DEFAULT_SLIDES = ${JSON.stringify(data.slider_items || [], null, 4)};

const DEFAULT_INSTAGRAM_POSTS = ${JSON.stringify(data.instagram_posts || [], null, 4)};

${functionsSection}`;

                // Write the updated content back to js/auth-shared.js and data/database.php
                fs.writeFileSync(AUTH_SHARED_PATH, updatedContent, 'utf8');
                const phpDbPath = path.join(__dirname, 'data', 'database.php');
                if (fs.existsSync(path.dirname(phpDbPath))) {
                    const phpHeader = "<?php\nif (!defined('SECURE_API')) {\n    header('HTTP/1.1 403 Forbidden');\n    exit('Erişim Engellendi.');\n}\n?>\n";
                    fs.writeFileSync(phpDbPath, phpHeader + JSON.stringify(data, null, 4), 'utf8');
                }
                console.log(`[Sunucu] js/auth-shared.js başarıyla güncellendi. Yeni Sürüm: ${dbVersion}`);

                // Git add, commit ve push işlemlerini sırayla ve güvenli şekilde çalıştır
                const { exec } = require('child_process');
                const execCmd = (cmd) => new Promise((resolve, reject) => {
                    exec(cmd, { cwd: __dirname, maxBuffer: 50 * 1024 * 1024 }, (err, stdout, stderr) => {
                        if (err) {
                            err.stdout = stdout;
                            err.stderr = stderr;
                            reject(err);
                        } else {
                            resolve({ stdout, stderr });
                        }
                    });
                });

                const filesToAdd = ['js/auth-shared.js', 'data/database.php', ...referencedImageFiles].map(f => `"${f}"`).join(' ');

                global.__gitPushQueue = (global.__gitPushQueue || Promise.resolve()).then(async () => {
                    try {
                        await execCmd(`git add ${filesToAdd}`);
                        let hasStagedChanges = false;
                        try {
                            await execCmd('git diff --cached --quiet');
                        } catch (_) {
                            hasStagedChanges = true;
                        }
                        if (hasStagedChanges) {
                            await execCmd('git commit -m "Yonetim panelinden otomatik veritabani guncellemesi"');
                        }
                        await execCmd('git pull --rebase --autostash origin main');
                        await execCmd('git push origin main');
                        console.log('[Sunucu] Git push başarıyla tamamlandı.');
                        res.writeHead(200, { 'Content-Type': 'application/json' });
                        res.end(JSON.stringify({ success: true, version: dbVersion, savedData: data, gitPush: true }));
                    } catch (gitErr) {
                        const errDetail = (gitErr.stderr || gitErr.message || '').trim();
                        console.error('[Sunucu] Git push uyarısı:', errDetail);
                        res.writeHead(200, { 'Content-Type': 'application/json' });
                        res.end(JSON.stringify({ success: true, version: dbVersion, savedData: data, gitPush: false, gitError: errDetail }));
                    }
                });
            } catch (err) {
                console.error('[Sunucu] Veri kaydetme hatası:', err);
                res.writeHead(500, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ success: false, error: err.message }));
            }
        });
        return;
    }

    // Static files server
    const cleanUrl = decodeURIComponent(req.url.split('?')[0]);
    let filePath = path.join(__dirname, cleanUrl === '/' ? 'index.html' : cleanUrl);
    
    // Support clean URLs (e.g. /hakkimizda -> hakkimizda.html)
    if (!path.extname(filePath)) {
        filePath += '.html';
    }

    const ext = path.extname(filePath).toLowerCase();
    const contentType = MIME_TYPES[ext] || 'application/octet-stream';

    fs.readFile(filePath, (err, content) => {
        if (err) {
            if (err.code === 'ENOENT') {
                // If it's a sub-directory index request or missing file, fallback to index.html or 404
                fs.readFile(path.join(__dirname, 'index.html'), (indexErr, indexContent) => {
                    if (indexErr) {
                        res.writeHead(404, { 'Content-Type': 'text/plain' });
                        res.end('404 Not Found');
                    } else {
                        res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
                        res.end(indexContent);
                    }
                });
            } else {
                res.writeHead(500, { 'Content-Type': 'text/plain' });
                res.end(`Sunucu Hatası: ${err.code}`);
            }
        } else {
            res.writeHead(200, { 'Content-Type': contentType });
            res.end(content);
        }
    });
});

server.listen(PORT, () => {
    console.log(`\n=============================================================`);
    console.log(`🚀 Dernek Yerel Geliştirme Sunucusu Çalışıyor!`);
    console.log(`👉 Adres: http://localhost:${PORT}`);
    console.log(`👉 Yönetim Paneli: http://localhost:${PORT}/admin/dashboard.html`);
    console.log(`=============================================================\n`);
});
