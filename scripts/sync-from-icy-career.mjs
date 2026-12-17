#!/usr/bin/env node
/**
 * Curated, privacy-safe evidence sync from icy-career into the public portfolio.
 *
 * Usage:
 *   node scripts/sync-from-icy-career.mjs --apply [--source <path>]
 *   node scripts/sync-from-icy-career.mjs --check [--source <path>]
 *
 * Security invariants:
 *   - Explicit opt-in allowlist only (src/data/career-sync-manifest.json).
 *   - Never publishes private job/application/email history or local evidence paths.
 *   - Fail-closed privacy scrubber rejects Windows drive paths, tailnet/LAN IPs,
 *     .ts.net hostnames, device serials/identifiers, tokens/secrets, and any email
 *     other than icynatural@proton.me.
 *   - Crash-safe atomic write (temp file + fsync + rename).
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DEFAULT_SOURCE = 'E:\\PROJECTS\\icy-career\\data\\evidence-db.json';
const MANIFEST_PATH = path.join(ROOT, 'src', 'data', 'career-sync-manifest.json');
const OUTPUT_PATH = path.join(ROOT, 'src', 'data', 'synced-evidence.json');
const ALLOWED_EMAIL = 'icynatural@proton.me';

const FORBIDDEN_PATTERNS = [
  ['Windows drive path', /\b[A-Za-z]:(?:\\|\/)/],
  ['Tailnet IP (100.64.0.0/10)', /\b100\.(?:6[4-9]|[7-9]\d|1[01]\d|12[0-7])\.\d{1,3}\.\d{1,3}\b/],
  ['Private LAN IP', /\b(?:192\.168\.\d{1,3}\.\d{1,3}|10\.\d{1,3}\.\d{1,3}\.\d{1,3}|172\.(?:1[6-9]|2\d|3[01])\.\d{1,3}\.\d{1,3})\b/],
  ['Tailscale domain or host/device identifier', /\.ts\.net|tailbe|IsThisThingOn|R3GL30|SM-S948U/i],
  ['Secret or credential token', /\bBearer\s+[A-Za-z0-9._~+/=-]{12,}|gh[pousr]_[A-Za-z0-9]{20,}|-----BEGIN [A-Z ]*PRIVATE KEY|sk-[A-Za-z0-9]{20,}|AIza[0-9A-Za-z_-]{20,}|xox[baprs]-[0-9A-Za-z-]{10,}/],
];

function parseArgs(argv) {
  let mode = null;
  let sourcePath = null;
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--check' || arg === '--apply') {
      if (mode && mode !== arg) {
        throw new Error('Specify only one of --check or --apply.');
      }
      mode = arg;
    } else if (arg === '--source') {
      if (i + 1 >= argv.length) throw new Error('--source requires a file path.');
      sourcePath = argv[++i];
    } else if (arg.startsWith('--source=')) {
      sourcePath = arg.slice('--source='.length);
    } else {
      throw new Error(`Unknown argument: ${arg}`);
    }
  }
  if (!mode) {
    throw new Error('Usage: node scripts/sync-from-icy-career.mjs (--check | --apply) [--source <path>]');
  }
  return { mode, sourcePath };
}

export function scanForPrivacyViolations(serializedText, allowedEmail = ALLOWED_EMAIL) {
  const violations = [];
  for (const [label, regex] of FORBIDDEN_PATTERNS) {
    const match = serializedText.match(regex);
    if (match) {
      violations.push(`${label}: ${JSON.stringify(match[0])}`);
    }
  }
  const emails = [...serializedText.matchAll(/[\w.+-]+@[\w-]+\.[\w.]+/g)].map(m => m[0].toLowerCase());
  for (const email of new Set(emails)) {
    if (email !== allowedEmail.toLowerCase()) {
      violations.push(`Disallowed email address: ${email}`);
    }
  }
  return violations;
}

function isPublicHttpsUrl(value) {
  if (typeof value !== 'string') return false;
  try {
    const url = new URL(value);
    return url.protocol === 'https:';
  } catch {
    return false;
  }
}

function sanitizeClaim(rawClaim) {
  const sanitized = {
    id: String(rawClaim.id),
    domain: String(rawClaim.domain),
    project: String(rawClaim.project),
    claim: String(rawClaim.claim),
    verificationRecord: String(rawClaim.verification_record ?? ''),
    authorship: String(rawClaim.authorship ?? ''),
    authorshipNote: String(rawClaim.authorship_note ?? ''),
    tags: Array.isArray(rawClaim.tags) ? rawClaim.tags.map(String) : [],
  };
  if (isPublicHttpsUrl(rawClaim.evidence_path)) {
    sanitized.publicUrl = rawClaim.evidence_path;
  }
  return sanitized;
}

function buildSyncedPayload(sourceDb, manifest) {
  if (!sourceDb || !Array.isArray(sourceDb.claims)) {
    throw new Error('Source evidence DB is missing a claims array.');
  }
  if (!manifest || !Array.isArray(manifest.allowedClaimIds)) {
    throw new Error('Manifest is missing an allowedClaimIds array.');
  }

  const allowedIds = manifest.allowedClaimIds;
  const byId = new Map(sourceDb.claims.map(c => [c.id, c]));
  const missingIds = allowedIds.filter(id => !byId.has(id));
  if (missingIds.length > 0) {
    throw new Error(`Manifest references unknown claim IDs: ${missingIds.join(', ')}`);
  }

  const claims = allowedIds.map(id => sanitizeClaim(byId.get(id)));
  const authorshipTiers = {};
  if (sourceDb.authorshipTiers && typeof sourceDb.authorshipTiers === 'object') {
    for (const [tierKey, tierVal] of Object.entries(sourceDb.authorshipTiers)) {
      authorshipTiers[tierKey] = {
        label: String(tierVal?.label ?? tierKey),
        description: String(tierVal?.description ?? ''),
      };
    }
  }

  const payload = {
    schema: 'icy-portfolio-synced-evidence/v1',
    owner: String(sourceDb.owner ?? 'Chad Hamilton'),
    contactEmail: manifest.allowedContactEmail || ALLOWED_EMAIL,
    location: String(sourceDb.location ?? 'Dallas-Fort Worth, TX'),
    sourceUpdatedAt: String(sourceDb.updatedAt ?? ''),
    claimCount: claims.length,
    authorshipTiers,
    claims,
  };

  const serialized = JSON.stringify(payload, null, 2) + '\n';
  const violations = scanForPrivacyViolations(serialized, manifest.allowedContactEmail || ALLOWED_EMAIL);
  if (violations.length > 0) {
    throw new Error(`Privacy scrubber rejected synced output:\n  - ${violations.join('\n  - ')}`);
  }
  return serialized;
}

function atomicWriteUtf8(targetPath, content) {
  const dir = path.dirname(targetPath);
  fs.mkdirSync(dir, { recursive: true });
  const tmpPath = path.join(dir, `.${path.basename(targetPath)}.${process.pid}.${Date.now()}.tmp`);
  let fd;
  try {
    fd = fs.openSync(tmpPath, 'wx', 0o600);
    fs.writeFileSync(fd, content, 'utf8');
    fs.fsyncSync(fd);
    fs.closeSync(fd);
    fd = undefined;
    fs.renameSync(tmpPath, targetPath);
  } catch (err) {
    if (fd !== undefined) {
      try { fs.closeSync(fd); } catch {}
    }
    try { fs.unlinkSync(tmpPath); } catch {}
    throw err;
  }
}

function main() {
  const { mode, sourcePath } = parseArgs(process.argv.slice(2));
  const manifest = JSON.parse(fs.readFileSync(MANIFEST_PATH, 'utf8'));
  const resolvedSource = sourcePath ? path.resolve(sourcePath) : DEFAULT_SOURCE;
  const sourceExists = fs.existsSync(resolvedSource);

  if (mode === '--apply') {
    if (!sourceExists) {
      throw new Error(`Source evidence DB not found: ${resolvedSource}`);
    }
    const sourceDb = JSON.parse(fs.readFileSync(resolvedSource, 'utf8'));
    const serialized = buildSyncedPayload(sourceDb, manifest);
    atomicWriteUtf8(OUTPUT_PATH, serialized);
    console.log(`SYNC APPLY PASS: wrote ${manifest.allowedClaimIds.length} curated claims to ${path.relative(ROOT, OUTPUT_PATH)}`);
    return;
  }

  // --check mode
  if (!fs.existsSync(OUTPUT_PATH)) {
    throw new Error(`Synced output missing: ${OUTPUT_PATH}. Run with --apply first.`);
  }
  const existingText = fs.readFileSync(OUTPUT_PATH, 'utf8');
  const existingViolations = scanForPrivacyViolations(existingText, manifest.allowedContactEmail || ALLOWED_EMAIL);
  if (existingViolations.length > 0) {
    throw new Error(`Privacy scrubber rejected existing ${OUTPUT_PATH}:\n  - ${existingViolations.join('\n  - ')}`);
  }

  const existingJson = JSON.parse(existingText);
  const existingIds = (existingJson.claims || []).map(c => c.id);
  if (JSON.stringify(existingIds) !== JSON.stringify(manifest.allowedClaimIds)) {
    throw new Error('Synced evidence claim IDs do not match manifest allowlist. Run with --apply.');
  }

  if (sourceExists) {
    const sourceDb = JSON.parse(fs.readFileSync(resolvedSource, 'utf8'));
    const expectedText = buildSyncedPayload(sourceDb, manifest);
    if (existingText.replace(/\r\n/g, '\n') !== expectedText) {
      throw new Error('Synced evidence is out of date with source evidence DB. Run with --apply.');
    }
    console.log(`SYNC CHECK PASS: ${existingIds.length} curated claims match source and passed privacy scrubber.`);
  } else if (sourcePath) {
    throw new Error(`Explicit --source not found: ${resolvedSource}`);
  } else {
    console.log(`SYNC CHECK PASS (offline): ${existingIds.length} curated claims match manifest and passed privacy scrubber.`);
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    main();
  } catch (err) {
    console.error(`SYNC ERROR: ${err instanceof Error ? err.message : String(err)}`);
    process.exitCode = 1;
  }
}
