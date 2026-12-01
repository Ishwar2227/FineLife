const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");

const HOST = "127.0.0.1";
const PORT = Number(process.env.PORT) || 3000;

const ROOT_DIR = __dirname;
const USER_DATA_DIR = path.join(ROOT_DIR, "user-data");
const PROOFS_DIR = path.join(USER_DATA_DIR, "proofs");
const STATE_FILE = path.join(USER_DATA_DIR, "state.json");

const MAX_BODY_BYTES = 15 * 1024 * 1024; // 15 MB limit for proof images

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".svg": "image/svg+xml",
};

const STATIC_FILES = new Map([
  ["/", "index.html"],
  ["/index.html", "index.html"],
  ["/styles.css", "styles.css"],
  ["/app.js", "app.js"],
]);

function ensureUserDataDirs() {
  fs.mkdirSync(PROOFS_DIR, { recursive: true });
}

function sendJson(res, statusCode, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(statusCode, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
  });
  res.end(body);
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let total = 0;
    const chunks = [];
    req.on("data", (chunk) => {
      total += chunk.length;
      if (total > MAX_BODY_BYTES) {
        reject(new Error("Payload too large"));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on("end", () => {
      try {
        const raw = Buffer.concat(chunks).toString("utf8");
        resolve(raw ? JSON.parse(raw) : {});
      } catch {
        reject(new Error("Invalid JSON body"));
      }
    });
    req.on("error", reject);
  });
}

function sanitizePathSegment(value) {
  return String(value || "").replace(/[^a-zA-Z0-9_-]/g, "");
}

function createServer() {
  ensureUserDataDirs();

  return http.createServer(async (req, res) => {
    const reqUrl = new URL(req.url || "/", `http://${HOST}:${PORT}`);
    const pathname = decodeURIComponent(reqUrl.pathname);

    try {
      // Static app files
      if (req.method === "GET" && STATIC_FILES.has(pathname)) {
        const filePath = path.join(ROOT_DIR, STATIC_FILES.get(pathname));
        const ext = path.extname(filePath).toLowerCase();
        const content = fs.readFileSync(filePath);
        res.writeHead(200, { "Content-Type": MIME_TYPES[ext] || "application/octet-stream" });
        res.end(content);
        return;
      }

      // Serve saved proof images inside gitignored user-data/proofs/
      if (req.method === "GET" && pathname.startsWith("/user-data/proofs/")) {
        const relativePart = pathname.slice("/user-data/proofs/".length);
        const resolved = path.resolve(PROOFS_DIR, relativePart);
        if (!resolved.startsWith(PROOFS_DIR + path.sep) || !fs.existsSync(resolved)) {
          res.writeHead(404);
          res.end("Not found");
          return;
        }
        const ext = path.extname(resolved).toLowerCase();
        const content = fs.readFileSync(resolved);
        res.writeHead(200, {
          "Content-Type": MIME_TYPES[ext] || "application/octet-stream",
          "Cache-Control": "public, max-age=31536000",
        });
        res.end(content);
        return;
      }

      // Read saved state from user-data/state.json
      if (req.method === "GET" && pathname === "/api/state") {
        if (!fs.existsSync(STATE_FILE)) {
          sendJson(res, 200, { exists: false, state: null });
          return;
        }
        const raw = fs.readFileSync(STATE_FILE, "utf8");
        sendJson(res, 200, { exists: true, state: JSON.parse(raw) });
        return;
      }

      // Save full state to user-data/state.json
      if (req.method === "PUT" && pathname === "/api/state") {
        const body = await readJsonBody(req);
        const normalized = {
          totalPoints: Number(body.totalPoints) || 0,
          tasks: Array.isArray(body.tasks) ? body.tasks : [],
          dayArchives:
            body.dayArchives && typeof body.dayArchives === "object"
              ? body.dayArchives
              : {},
        };
        ensureUserDataDirs();
        const tmpFile = `${STATE_FILE}.tmp`;
        fs.writeFileSync(tmpFile, JSON.stringify(normalized, null, 2), "utf8");
        fs.renameSync(tmpFile, STATE_FILE);
        sendJson(res, 200, { ok: true });
        return;
      }

      // Save proof image as a real file in user-data/proofs/<YYYY-MM-DD>/
      if (req.method === "POST" && pathname === "/api/upload-image") {
        const body = await readJsonBody(req);
        const dateKey = String(body.dateKey || "");
        if (!/^\d{4}-\d{2}-\d{2}$/.test(dateKey)) {
          sendJson(res, 400, { error: "Invalid dateKey" });
          return;
        }

        const match = String(body.dataUrl || "").match(
          /^data:image\/(jpeg|jpg|png|webp);base64,([A-Za-z0-9+/=]+)$/
        );
        if (!match) {
          sendJson(res, 400, { error: "Unsupported image format" });
          return;
        }

        const ext = match[1] === "jpeg" ? "jpg" : match[1];
        const buffer = Buffer.from(match[2], "base64");
        const dayDir = path.join(PROOFS_DIR, dateKey);
        fs.mkdirSync(dayDir, { recursive: true });

        const safeTaskId = sanitizePathSegment(body.taskId) || "proof";
        const fileName = `${safeTaskId}-${Date.now()}.${ext}`;
        const targetFile = path.join(dayDir, fileName);
        fs.writeFileSync(targetFile, buffer);

        sendJson(res, 201, {
          ok: true,
          imagePath: `/user-data/proofs/${dateKey}/${fileName}`,
        });
        return;
      }

      res.writeHead(404);
      res.end("Not found");
    } catch (err) {
      console.error("Server error:", err);
      sendJson(res, 500, { error: err.message || "Internal server error" });
    }
  });
}

if (require.main === module) {
  const server = createServer();
  server.listen(PORT, HOST, () => {
    console.log(`FineLife running at http://${HOST}:${PORT}`);
    console.log(`Personal progress & proof images are stored in: ${USER_DATA_DIR}`);
  });
}

module.exports = { createServer, USER_DATA_DIR, PROOFS_DIR, STATE_FILE };
