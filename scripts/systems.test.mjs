import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { systemCases, recentWork, statusInfo } from '../src/data/systems.ts';
import { flagshipOrder, trackSystems, getAnyCaseLink } from '../src/data/systems-index.ts';
import { scanForPrivacyViolations } from './sync-from-icy-career.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = rel => fs.readFileSync(path.join(root, rel), 'utf8');

test('every deep case has a route (own page or embedded in an existing page)', () => {
  assert.equal(new Set(systemCases.map(s => s.slug)).size, systemCases.length);
  for (const s of systemCases) {
    const route = path.join(root, 'src/pages/projects', `${s.embedIn ?? s.slug}.astro`);
    assert.ok(fs.existsSync(route), s.slug);
    if (!s.embedIn) assert.match(fs.readFileSync(route, 'utf8'), new RegExp(`slug="${s.slug}"`));
  }
});

test('every case explains depth: problem, design, architecture, boundaries, challenges, evidence and limits', () => {
  for (const s of systemCases) {
    for (const key of ['problem', 'designed', 'tagline', 'architectureCaption', 'aiAssist']) assert.ok(s[key].length > 40, `${s.slug}.${key}`);
    assert.ok(s.howItWorks.length >= 3, s.slug);
    assert.ok(s.architecture.length >= 3, s.slug);
    assert.ok(s.decisions.length >= 2 && s.boundaries.length >= 1, s.slug);
    assert.ok(s.challenges.length >= 1 && s.challenges.every(c => c.challenge && c.resolution), s.slug);
    assert.ok(s.metrics.length >= 3 && s.verification.length >= 1, s.slug);
    assert.ok(s.capabilities.length >= 2, s.slug);
    assert.ok(s.remaining.length >= 1, `${s.slug} must state what remains limited`);
    for (const slug of s.related) assert.ok(getAnyCaseLink(slug), `${s.slug} → ${slug}`);
  }
});

test('status labels are honest: not everything is verified, and staged/blocked work is labeled', () => {
  const all = [...systemCases.flatMap(s => s.capabilities.map(c => c.status)), ...recentWork.map(w => w.status)];
  for (const st of all) assert.ok(statusInfo[st], st);
  for (const needed of ['verified', 'experimental', 'staged', 'blocked', 'planned', 'preview']) assert.ok(all.includes(needed), needed);
  const bridge = systemCases.find(s => s.slug === 'google-bridge');
  assert.equal(bridge.capabilities.find(c => /Live Google/.test(c.name)).status, 'staged');
  assert.equal(recentWork.find(w => /CH²/.test(w.name)).status, 'staged');
  const ai = systemCases.find(s => s.slug === 'local-ai-infrastructure');
  assert.equal(ai.capabilities.find(c => /inside application workflows/.test(c.name)).status, 'planned', 'installed engines must not be presented as integrated');
});

test('all referenced images exist and are reasonably small', () => {
  const images = [...systemCases.flatMap(s => s.visuals.map(v => v.src)), ...recentWork.flatMap(w => (w.image ? [w.image] : []))];
  for (const src of images) {
    const file = path.join(root, 'public', src);
    assert.ok(fs.existsSync(file), src);
    assert.ok(fs.statSync(file).size < 400 * 1024, `${src} should stay under 400 KB`);
  }
  for (const m of read('src/pages/atlas/index.astro').matchAll(/img: '([a-z0-9-]+)'/g)) assert.ok(fs.existsSync(path.join(root, 'public/images/atlas', `${m[1]}.webp`)), m[1]);
});

test('public content excludes local paths, network addresses, device identifiers and secrets', () => {
  const text =
    JSON.stringify({ systemCases, recentWork }) +
    read('src/pages/atlas/index.astro') +
    read('src/pages/index.astro') +
    read('src/layouts/Layout.astro') +
    read('src/pages/resumes/index.astro') +
    read('src/pages/archive/index.astro') +
    read('src/data/resume-profiles.json') +
    read('src/data/synced-evidence.json');
  const forbidden = {
    'local paths': /[CDEG]:(?:\\|\/){1,2}(?:Users|PROJECTS|ICY|BATCH|My Drive)/i,
    'tailnet addresses': /\b100\.(?:6[4-9]|[7-9]\d|1[01]\d|12[0-7])\.\d{1,3}\.\d{1,3}\b/,
    'LAN addresses': /\b192\.168\.\d+\.\d+\b|\b10\.\d+\.\d+\.\d+\b/,
    'host or device identifiers': /\.ts\.net|tailbe|IsThisThingOn|R3GL30|SM-S948U/i,
    secrets: /gh[pousr]_[A-Za-z0-9]{20,}|-----BEGIN .*PRIVATE KEY|sk-[A-Za-z0-9]{20,}/,
  };
  for (const [label, re] of Object.entries(forbidden)) assert.ok(!re.test(text), `found ${label}: ${text.match(re)?.[0]}`);
  const emails = [...text.matchAll(/[\w.+-]+@[\w-]+\.[\w.]+/g)].map(m => m[0].toLowerCase());
  assert.deepEqual([...new Set(emails)].filter(e => e !== 'icynatural@proton.me'), [], 'only icynatural@proton.me may appear');
});

test('career sync privacy scrubber rejects paths, tailnet IPs, device IDs, tokens, and non-Proton emails', () => {
  assert.deepEqual(scanForPrivacyViolations('Contact icynatural@proton.me for details.'), []);
  assert.ok(scanForPrivacyViolations('E:\\PROJECTS\\secret.txt').length > 0);
  assert.ok(scanForPrivacyViolations('100.100.42.7').length > 0);
  assert.ok(scanForPrivacyViolations('host.tailbe123.ts.net').length > 0);
  assert.ok(scanForPrivacyViolations('device SM-S948U R3GL30 IsThisThingOn').length > 0);
  assert.ok(scanForPrivacyViolations('Authorization: Bearer supersecrettoken123456').length > 0);
  assert.ok(scanForPrivacyViolations('Justchadham@gmail.com').length > 0);
});

test('atlas links are public HTTPS deployments', () => {
  const atlas = read('src/pages/atlas/index.astro');
  const urls = [...atlas.matchAll(/url: '([^']+)'/g)].map(m => m[1]);
  assert.ok(urls.length >= 20);
  for (const u of urls) assert.equal(new URL(u).protocol, 'https:', u);
});

test('flagships and track emphasis resolve, and the home page features them', () => {
  for (const slug of flagshipOrder) assert.ok(getAnyCaseLink(slug), slug);
  for (const [track, slugs] of Object.entries(trackSystems)) { assert.ok(slugs.length >= 4, track); for (const s of slugs) assert.ok(getAnyCaseLink(s), `${track}:${s}`); }
  const home = read('src/pages/index.astro');
  for (const c of ['MeridianMap', 'SystemCard', 'DemoShowcase', 'CertProject']) assert.ok(home.includes(`<${c}`), c);
  assert.match(home, /AI-assisted engineering/);
  assert.match(read('src/components/Navigation.astro'), /'atlas\/'/);
});
