// Prints resume.html to downloads/Nitish_Prasad_Resume.pdf with local headless Chrome, then records
// the hash of content/resume.json so tests fail if the resume changes without a new PDF.
//   npm run build && npm run resume:pdf      (set CHROME_PATH if Chrome is elsewhere)
import { spawn } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { createServer } from "node:http";
import { extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const chrome = process.env.CHROME_PATH || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const types = { ".html": "text/html", ".css": "text/css", ".js": "text/javascript", ".woff2": "font/woff2", ".png": "image/png", ".jpg": "image/jpeg" };

const server = createServer((req, res) => {
  try {
    const path = normalize(decodeURIComponent(new URL(req.url, "http://x").pathname)).replace(/^([/\\])+/, "");
    const file = join(root, path || "index.html");
    if (!file.startsWith(root)) throw new Error("outside repo root");
    const body = readFileSync(file);
    res.writeHead(200, { "content-type": types[extname(path)] || "application/octet-stream" }).end(body);
  } catch {
    res.writeHead(404).end();
  }
});

server.listen(0, "127.0.0.1", () => {
  const out = join(root, "downloads/Nitish_Prasad_Resume.pdf");
  const profile = mkdtempSync(join(tmpdir(), "resume-pdf-"));
  // Async spawn so this process's server can answer Chrome's requests.
  const child = spawn(chrome, [
    "--headless", "--disable-gpu", "--no-first-run", "--no-pdf-header-footer", "--virtual-time-budget=5000",
    `--user-data-dir=${profile}`, `--print-to-pdf=${out}`, `http://127.0.0.1:${server.address().port}/resume.html`,
  ], { stdio: ["ignore", "ignore", "pipe"] });
  let stderr = "";
  child.stderr.on("data", (chunk) => { stderr += chunk; });
  const timer = setTimeout(() => child.kill(), 60_000);
  child.on("close", (code) => {
    clearTimeout(timer);
    server.close();
    rmSync(profile, { recursive: true, force: true });
    if (code !== 0) {
      console.error(stderr || `Chrome exited with ${code}`);
      process.exit(1);
    }
    const hash = createHash("sha256").update(readFileSync(join(root, "content/resume.json"))).digest("hex");
    writeFileSync(join(root, "downloads/resume.sha256"), `${hash}\n`);
    console.log(`Wrote ${out}`);
  });
});
