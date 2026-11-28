import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";
import { home, link } from "../scripts/templates.mjs";

const root = fileURLToPath(new URL("..", import.meta.url));
const read = (path) => readFileSync(join(root, path), "utf8");
const names = ["collections", "home", "resume", "amplify", "sproutroute", "sproutmath", "seller-incentives", "customer-insights", "about", "ai-os"];
const loadContent = () => Object.fromEntries(names.map((name) => [name, JSON.parse(read(`content/${name}.json`))]));
const ctx = { exists: () => false, cssVersion: "t", jsVersion: "t" };

test("link() allows relative, fragment, https and mailto hrefs and rejects script schemes", () => {
  for (const href of ["index.html#work", "#top", "https://example.com/a?b=1", "mailto:hello@example.com"]) {
    assert.match(link({ label: "x", href }), /<a href=/);
  }
  for (const href of ["javascript:alert(1)", "JavaScript:alert(1)", "data:text/html,x", "vbscript:x"]) {
    assert.throws(() => link({ label: "x", href }), /Unsafe link scheme/, href);
  }
});

test("JSON-LD cannot be closed early by '<' in content", () => {
  const content = loadContent();
  content.resume.name = "Evil </script><img src=x>";
  const html = home(content, ctx);
  const block = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1];
  assert.equal(JSON.parse(block).name, "Evil </script><img src=x>");
  assert.ok(!html.includes("</script><img"));
});

test("links and metric values are escaped in generated HTML", () => {
  const content = loadContent();
  content.home.work[0].href = 'x"><b>.html';
  content.home.work[0].metrics[0].value = "<i>u</i>";
  const html = home(content, ctx);
  assert.ok(!html.includes('x"><b>'));
  assert.ok(html.includes("x&quot;&gt;&lt;b&gt;.html"));
  assert.ok(!html.includes("<i>u</i>"));
  assert.ok(html.includes("&lt;i&gt;u&lt;/i&gt;"));
});

function deployedHtml() {
  const ignored = read(".assetsignore").split("\n").map((line) => line.trim()).filter((line) => line && !line.startsWith("#"));
  const skipped = (path) => path.startsWith("node_modules") || ignored.some((entry) => {
    const bare = entry.replace(/\/$/, "");
    return path === bare || path.startsWith(`${bare}/`);
  });
  const found = [];
  const walk = (dir) => {
    for (const entry of readdirSync(join(root, dir), { withFileTypes: true })) {
      const path = dir ? `${dir}/${entry.name}` : entry.name;
      if (skipped(path)) continue;
      if (entry.isDirectory()) walk(path);
      else if (path.endsWith(".html")) found.push(path);
    }
  };
  walk("");
  return found;
}

test("script-src has no 'unsafe-inline' and no deployed page needs it", () => {
  const csp = read("_headers").split("\n").find((line) => line.includes("Content-Security-Policy") && line.includes("frame-src"));
  assert.ok(csp, "global CSP line not found");
  assert.match(csp, /script-src 'self';/);
  const pages = deployedHtml();
  assert.ok(pages.length > 10, "expected to find the deployed pages");
  for (const path of pages) {
    const html = read(path);
    for (const match of html.matchAll(/<script\b([^>]*)>/gi)) {
      const attrs = match[1];
      assert.ok(/\bsrc=/.test(attrs) || /application\/ld\+json/.test(attrs), `${path} has an inline script`);
    }
    assert.doesNotMatch(html, /\son[a-z]+\s*=\s*["']/i, `${path} has an inline event handler`);
    assert.doesNotMatch(html, /javascript:/i, `${path} has a javascript: URL`);
  }
});

test(".assetsignore keeps unlinked files out of the deploy", () => {
  const lines = read(".assetsignore").split("\n").map((line) => line.trim());
  for (const path of [
    "platform-system.js",
    "blogs/ai-evaluation-operating-system-principal-pm.md",
    "downloads/Nitish_Prasad_Principal_Staff_PM_Resume.docx",
    "downloads/Nitish_Prasad_Principal_Staff_PM_Resume.pdf",
    "downloads/Nitish_Prasad_Resume_v5_2.docx",
    "downloads/Nitish_Prasad_Resume_v5_2.pdf",
  ]) {
    assert.ok(lines.includes(path), `${path} should be listed`);
  }
  assert.ok(existsSync(join(root, "downloads/Nitish_Prasad_Resume.pdf")), "the linked resume must still be published");
  assert.ok(!lines.includes("downloads/Nitish_Prasad_Resume.pdf"));
});
