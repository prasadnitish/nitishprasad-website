import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { caseStudy } from '../scripts/templates.mjs';
const content = JSON.parse(readFileSync(new URL('../content/sproutcrew.json', import.meta.url), 'utf8'));
const page = () => caseStudy(content, { exists: () => false, cssVersion: 't', jsVersion: 't' });

test('the technical case study includes accessible architecture and execution diagrams without JavaScript', () => {
  const html = page();
  for (const kind of ['architecture', 'execution', 'memory', 'budget']) {
    assert.match(html, new RegExp(`data-technical-diagram="${kind}"`));
  }
  assert.match(html, /SQLite/);
  assert.match(html, /Tauri/);
  assert.match(html, /Keychain/);
  assert.match(html, /SHA-256/);
  assert.match(html, /sproutcrew-case\.css/);
  assert.doesNotMatch(html, /<canvas|mermaid\.js|d3\.js/);
  const useCase = html.indexOf('Consider a product manager');
  const journey = html.indexOf('Bring the context:');
  const architecture = html.indexOf('data-technical-diagram="architecture"');
  assert.ok(useCase > 0 && useCase < journey && journey < architecture, 'Introduce the use case, then the user journey, then the architecture');
});

test('diagram content is escaped and unknown diagram kinds fail the build', () => {
  const changed = structuredClone(content);
  changed.sections.find(s => s.diagram?.kind === 'execution').diagram.steps[0].title = '<img src=x onerror=alert(1)>';
  const html = caseStudy(changed, { exists: () => false, cssVersion: 't', jsVersion: 't' });
  assert.ok(html.includes('&lt;img src=x onerror=alert(1)&gt;'));
  assert.ok(!html.includes('<img src=x'));
  changed.sections[0].diagram = { kind: 'unrecognized' };
  assert.throws(() => caseStudy(changed, { exists: () => false }), /Unknown technical diagram/);
});

test('evidence distinguishes implementation checks from live AI quality and launch status', () => {
  const html = page();
  assert.match(html, /free macOS public beta/i);
  assert.match(html, /not a live-model quality benchmark/i);
  assert.match(html, /no automatic cross-project memory/i);
  assert.match(html, /not a tamper-proof audit log/i);
  assert.match(html, /not a dollar spending guarantee/i);
  const evidence = JSON.parse(readFileSync(new URL('../assets/evidence/sproutcrew-release-review.json', import.meta.url), 'utf8'));
  assert.match(html, /docx-rs/);
  assert.match(html, /PptxGenJS/);
  assert.match(html, /QuickJS/);
  assert.doesNotMatch(html, /Bundled Pandoc and Typst/);
  assert.equal(evidence.publicLaunch, true);
  assert.equal(evidence.freshAppDataProfileVerified, true);
  assert.equal(evidence.liveModelQualityVerified, false);
  assert.equal(evidence.checks.rustPassed, 1052);
  assert.doesNotMatch(JSON.stringify(evidence), /\/Users\/|sk-proj-|sk-ant-|YNCCXQ/);
});
