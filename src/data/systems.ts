import type { Track } from './tech-projects.ts';

/**
 * Deep engineering case studies added December 2026.
 *
 * Editorial allowlist, same rule as tech-projects.ts: every claim here was checked
 * against an implementation report, test output or review capture. Never import
 * machine registries, browsing records, credentials, network addresses, device
 * identifiers, private media or personal archive content into this file.
 */

export type Status = 'verified' | 'experimental' | 'preview' | 'staged' | 'blocked' | 'planned';

export const statusInfo: Record<Status, { label: string; meaning: string }> = {
  verified: { label: 'Verified', meaning: 'Exercised on real hardware or real data, with recorded test output.' },
  experimental: { label: 'Experimental', meaning: 'Working and measured, but bounded, partial or not yet accepted for daily use.' },
  preview: { label: 'Local preview', meaning: 'Runs locally and was reviewed; not deployed.' },
  staged: { label: 'Staged', meaning: 'Configured and documented; the connection or workflow has not been established.' },
  blocked: { label: 'Blocked', meaning: 'Waiting on hardware, an owner decision or an external account step.' },
  planned: { label: 'Planned', meaning: 'Designed or proposed; not implemented.' },
};

export interface Metric { value: string; label: string; note?: string }
export interface Visual { src: string; alt: string; caption: string; phone?: boolean; /** Data plate rendered from measured results; shown on cards, not repeated on the case page. */ cardOnly?: boolean }
export interface Capability { name: string; status: Status; note: string }
export interface Layer { name: string; items: string[]; boundary?: string }
export interface Bar { label: string; value: number; display: string; note?: string }

export interface SystemCase {
  slug: string;
  name: string;
  kicker: string;
  tagline: string;
  period: string;
  status: Status;
  tracks: Track[];
  domains: string[];
  stack: string[];
  problem: string;
  designed: string;
  howItWorks: string[];
  architecture: Layer[];
  architectureCaption: string;
  decisions: string[];
  boundaries: string[];
  challenges: { challenge: string; resolution: string }[];
  metrics: Metric[];
  verification: string[];
  capabilities: Capability[];
  remaining: string[];
  visuals: Visual[];
  chart?: { title: string; unit: string; caption: string; bars: Bar[] };
  table?: { caption: string; head: string[]; rows: string[][] };
  aiAssist: string;
  related: string[];
  /** Existing routes that receive this deep case as an added section instead of a new page. */
  embedIn?: string;
}

const agentNote = 'Built through AI-assisted engineering: I set the requirements, constraints and boundaries, directed coding agents through the implementation, reviewed the results and ran or inspected the verification. Much of the code was agent-written.';

export const systemCases: SystemCase[] = [
  {
    slug: 'icy-world',
    name: 'ICY WORLD & Meridian',
    kicker: 'Android launcher · spatial navigation · catalog sync',
    tagline: 'A native Android home screen that organizes 100+ apps, websites and offline labs as one navigable atlas—and pulls new systems from my laptop without reinstalling.',
    period: 'November 2026 · builds 0.8 → 0.10',
    status: 'verified',
    tracks: ['software', 'security', 'systems'],
    domains: ['Mobile development', 'Spatial interfaces', 'Secure sync'],
    stack: ['Kotlin', 'Android launcher APIs', 'Custom canvas atlas', 'JSON schema validation', 'SHA-256', 'Tailscale', 'Python catalog generator'],
    problem: 'My work lives in many places at once: Android apps, public websites, offline browser labs, and services that only run on my laptop. A phone home screen of icons could not show what each thing is, where it runs, or whether it is reachable right now.',
    designed: 'A default-home launcher built around one shared catalog. Meridian Atlas is the entrance: a zoomable map of territories, clusters and systems where each node’s shape shows how it runs (app, website, offline bundle, through-the-laptop, background service). Four environment pages, a Creations wall, universal search and a readiness hub all read the same catalog.',
    howItWorks: [
      'On the laptop, a generator builds the catalog from the ICY ALL website inventory, the Creative Atlas and the mobile bundle list. New systems stay “discovered · not yet reviewed” until I approve them in a reviewable JSON file.',
      'The phone requests a manifest from two read-only routes added to my existing remote gateway, which listens only on the private tailnet and loopback and requires a 256-bit bearer token.',
      'Every file is checked against the manifest’s size and SHA-256, every entry is validated, and the new catalog is staged and swapped atomically into app-private storage. Any failure keeps the current catalog.',
      'Opening a node routes it the right way: an installed web app if one exists, otherwise a browser tab; an offline lab through an on-device host; a laptop system only after a reachability check.',
    ],
    architecture: [
      { name: 'Laptop', items: ['ICY ALL inventory', 'Creative Atlas', 'Catalog generator', 'Approvals file'] },
      { name: 'Private gateway', items: ['GET manifest', 'GET file (allowlisted names)', 'Bearer token · 401 / 400'], boundary: 'Tailnet + loopback only · read-only' },
      { name: 'Phone', items: ['Size + SHA-256 check', 'Entry validation', 'Staged atomic swap', 'Cached catalog'], boundary: 'Data only — never commands' },
      { name: 'Launcher', items: ['Meridian Atlas', 'Environments', 'Creations wall', 'Search · Hub'] },
    ],
    architectureCaption: 'Catalog flow from laptop to phone. Entries are data; they can describe an installed app or a public URL, but cannot carry commands, intents, installs or permissions.',
    decisions: [
      'No new backend: extend the existing authenticated gateway with two read-only routes that serve only the generator’s output folder.',
      'Treat catalog kinds as data only. A website must be public HTTPS with no IP addresses, ports, credentials, private hostnames or tokens in the URL; an app is a package name the phone can launch only if it is already installed.',
      'Separate discovery from approval, so automation can find new systems but only a reviewed decision publishes them to the phone.',
      'Preserve personal configuration across upgrades: home pages, dock, widgets and gaming favorites were byte-compared against pre-upgrade backups at every build.',
    ],
    boundaries: [
      'Sync routes are unreachable from the public internet; requests without the token receive 401 and path traversal receives 400.',
      'Images must decode; malformed or oversized files are rejected before anything is replaced.',
      'A third-party safety overlay owned by a separate accessibility app was deliberately left unmodified; launcher controls stay tappable around it.',
    ],
    challenges: [
      { challenge: 'A zoomable atlas captured sideways swipes, trapping people inside a zoom level.', resolution: 'Made Meridian the entrance with a one-tap return on every page, a Fit control from any depth, edge-swipe Back that steps node → cluster → atlas, and page swipes that still work while zoomed.' },
      { challenge: 'Jumping to a distant page animated through every page in between.', resolution: 'Page selection now reveals the target directly; a 30 fps screen recording showed the change in one frame followed by a 130 ms fade, with no intermediate page in any frame.' },
      { challenge: 'The phone is often away from the laptop.', resolution: 'Sync refuses cleanly with an explanation, the catalog is untouched, and a cold start with no network loads the cached catalog (107 entries).' },
    ],
    metrics: [
      { value: '106', label: 'catalog systems', note: '53 public websites · 26 offline bundles · 21 Android apps' },
      { value: '17', label: 'atlas clusters', note: '88 systems on the map' },
      { value: '29/29', label: 'unit tests (0.10)', note: 'includes 4 validator suites · lint 0 errors' },
      { value: '0', label: 'APK reinstalls', note: 'a new system appeared via sync; install time unchanged' },
    ],
    verification: [
      'All captures are from the installed build on a physical Samsung Galaxy S26 Ultra, not an emulator.',
      '0.9: all 10 page buttons opened their real pages from the atlas; 25/25 unit tests; 0 crashes during on-device testing.',
      '0.10: a newly approved web system appeared in Control with a NEW badge and on the atlas after one sync; scroll position was restored within a pixel-difference of 1.4/255.',
      'Offline test: Wi-Fi and mobile data were disabled; website tiles dimmed with an explanation, offline labs kept running, and laptop systems explained why they were unavailable.',
    ],
    capabilities: [
      { name: 'Meridian Atlas navigation & environments', status: 'verified', note: 'On-device, builds 0.9–0.10.' },
      { name: 'Laptop → phone catalog sync', status: 'verified', note: 'Discovered → approved → synced cycle exercised on the phone.' },
      { name: 'Offline / laptop-away behavior', status: 'verified', note: 'Network disabled during testing.' },
      { name: 'Distribution beyond my own devices', status: 'planned', note: 'Debug and release builds are personal; no store release.' },
    ],
    remaining: ['A personal launcher signed with my own key, not a published app.', 'The catalog generator runs on demand; there is no scheduled background sync.'],
    visuals: [
      { src: 'images/systems/world-atlas.webp', alt: 'Meridian Atlas on a phone: constellation-like clusters labeled Observe, Create, Think and Control with page buttons below', caption: 'Meridian Atlas, the entrance. Every page is one tap away.', phone: true },
      { src: 'images/systems/world-cluster.webp', alt: 'Zoomed Laboratories cluster on the phone atlas with node shapes and a member strip', caption: 'Cluster depth: node shapes encode how each system runs.', phone: true },
      { src: 'images/systems/world-sync-control.webp', alt: 'Control environment listing a newly synced Day State web entry with a NEW badge', caption: 'After one sync: the approved entry appears with a NEW badge. Laptop-only system entries are blurred.', phone: true },
      { src: 'images/systems/world-offline-refused.webp', alt: 'Creations page with a message saying the catalog is unchanged because the laptop is not reachable', caption: 'Laptop away: sync refuses safely; the cached catalog keeps working.', phone: true },
    ],
    aiAssist: agentNote,
    related: ['control', 'local-ai-infrastructure', 'agent-orchestrator'],
  },
  {
    slug: 'local-ai-infrastructure',
    name: 'Local Multimodal AI Infrastructure',
    kicker: 'Local inference · GPU benchmarking · resource management',
    tagline: 'A private, on-device AI stack on an 8 GB laptop GPU: language, vision, segmentation, speech and sound models—each benchmarked, with explicit memory budgets and an on-demand API.',
    period: 'November 2026',
    status: 'verified',
    tracks: ['software', 'systems'],
    domains: ['Artificial intelligence', 'GPU systems', 'Storage operations'],
    stack: ['Ollama', 'Qwen 3.5', 'llama.cpp CUDA', 'ONNX Runtime GPU', 'Florence-2', 'SAM 2', 'Faster Whisper', 'Kokoro', 'YAMNet', 'Silero VAD / sherpa-onnx', 'ComfyUI', 'FastAPI', 'Playwright MCP'],
    problem: 'I wanted AI capabilities my applications could use without sending images, audio or files to a cloud service. The constraint was real: one RTX 4060 laptop GPU with 8 GB of memory, a system drive with only 10 GB free, and several existing tools that could not break.',
    designed: 'An isolated CUDA environment on a secondary drive, a benchmarked model tier for the 8 GB envelope, and a lazy-loading local capability API that loads a model only when an endpoint is called and releases GPU memory on request. Language reasoning reaches my ICY ALL control plane through a separately guarded path.',
    howItWorks: [
      'Freed 57.36 GB on the system drive first: model stores and package caches were copied, byte-verified (57 files, exact match), replaced with NTFS junctions and pinned with environment variables, then re-tested with live inference before removing the originals.',
      'Benchmarked every installed language model for VRAM fit, GPU residency, generation speed and five capability probes (reasoning, coding, structured JSON, native tool calls, vision).',
      'Installed each vision and audio engine in the isolated environment and demonstrated it on real inputs with saved artifacts.',
      'Exposed them through a loopback FastAPI service (lazy per-endpoint loading, explicit GPU unload) and connected the Qwen tier to ICY ALL’s intelligence interface through typed, read-only tools.',
    ],
    architecture: [
      { name: 'Interfaces', items: ['ICY ALL COMMAND', 'icy CLI', 'Native prompt (Ctrl+Alt+Space)', 'Visual Lab · ICY Sense'] },
      { name: 'Policy layer', items: ['Paired Control session', 'Typed read tools (20)', '≤2 inference rounds', '~22k evidence chars'], boundary: 'Model proposals never execute writes, shell, deploys or messages' },
      { name: 'Inference', items: ['Ollama · Qwen 3.5 4B / 9B', 'llama.cpp CUDA', 'Capability API (loopback)'] },
      { name: 'Engines (on demand)', items: ['Florence-2 · SAM 2', 'Faster Whisper · Kokoro', 'YAMNet · Silero VAD', 'ComfyUI'], boundary: 'Run sequentially within 8 GB' },
    ],
    architectureCaption: 'Language reasoning is connected to the ICY ALL control plane. The vision and audio engines are reachable through the local capability API; most are not yet wired into application workflows.',
    decisions: [
      'Keep the global Python installation untouched; every GPU package lives in an isolated environment so existing scripts keep working.',
      'Choose Qwen 3.5 4B as the fast default and 9B as the quality tier: both passed all five probes while staying 100% GPU-resident.',
      'Avoid downloading redundant models; the installed set already covered the best 8 GB options.',
      'Nothing starts in the background. Heavy workloads run one at a time, and an explicit unload endpoint returns memory between them.',
    ],
    boundaries: [
      'No cloud inference path and no model download path exist in the intelligence interface.',
      'File access requires an explicitly selected, registered root with realpath confinement and sensitive-path exclusions; a working directory is context, not permission.',
      'Model output can propose reads but never runs lifecycle actions, shell commands, writes, Git pushes or external communication.',
    ],
    challenges: [
      { challenge: 'A 12B model looked attractive but spilled 37.7% of its weights to system RAM.', resolution: 'Measured the drop to 4.9–6.4 tokens/s and excluded 12B+ models from the interactive tier rather than accepting a slow default.' },
      { challenge: 'Ollama’s packaged Qwen 3.5 file failed to load directly in upstream llama.cpp (an unsupported metadata key).', resolution: 'Recorded it as a known incompatibility and benchmarked llama.cpp with standard GGUF builds of comparable models instead.' },
      { challenge: 'In ICY Sense, live AI enrichment failed silently: Qwen 4B was truncating at 1,100 tokens and exceeding a 28-second timeout on a shared GPU.', resolution: 'Root-caused it, compacted the prompt, set explicit token limits and a 120-second enrichment timeout, and added server-side rejection logging.' },
    ],
    metrics: [
      { value: '+57.4 GB', label: 'system drive reclaimed', note: '10.3 GB → 67.7 GB free, byte-verified' },
      { value: '62–65', label: 'tokens/s · Qwen 3.5 4B', note: '2.87 GB VRAM · 5/5 probes' },
      { value: '10.2×', label: 'real-time transcription', note: 'Faster Whisper base.en on CUDA' },
      { value: '0.38 s', label: 'SAM 2 segmentation', note: '434.6 MB VRAM · IoU 0.90' },
    ],
    chart: {
      title: 'Local language models on an 8 GB RTX 4060',
      unit: 'tokens/s (upper end of measured range)',
      caption: 'Generation speed with flash attention and a q8_0 KV cache at 4K context. Gemma 3 12B does not fit in GPU memory and falls back partly to the CPU.',
      bars: [
        { label: 'Llama 3.2 3B', value: 100.4, display: '81.6–100.4', note: 'fast router; failed the reasoning probe' },
        { label: 'Qwen 3.5 4B', value: 64.6, display: '62.2–64.6', note: '5/5 probes · default' },
        { label: 'Gemma 4 E4B', value: 53.9, display: '47.8–53.9', note: 'strong multimodal + tools' },
        { label: 'Qwen 2.5 Coder 7B', value: 47.6, display: '41.9–47.6', note: 'coding/JSON specialist' },
        { label: 'Qwen 3.5 9B', value: 40.1, display: '33.6–40.1', note: '5/5 probes · quality tier' },
        { label: 'Gemma 3 12B', value: 6.4, display: '4.9–6.4', note: '37.7% spilled to CPU RAM' },
      ],
    },
    table: {
      caption: 'Individually verified engines (each demonstrated on real input with a saved artifact)',
      head: ['Engine', 'Task', 'Measured', 'Integration'],
      rows: [
        ['Faster Whisper base.en', 'Speech-to-text', '8.59 s audio in 0.84 s · exact transcript', 'Capability API'],
        ['Kokoro-82M', 'Text-to-speech', 'RTF 0.60 · 24 kHz', 'Capability API'],
        ['YAMNet (ONNX GPU)', 'Sound classification', '4.29 ms vs 13.98 ms CPU', 'Capability API'],
        ['Silero VAD (sherpa-onnx)', 'Voice activity', '9.79 s audio in 84.7 ms', 'Capability API'],
        ['Florence-2 base', 'Caption · detection · OCR', 'Detection 0.27 s · OCR 1.57 s · 628 MB', 'Capability API'],
        ['SAM 2.1 tiny', 'Segmentation', '0.38 s · 435 MB · IoU 0.90', 'Capability API'],
        ['ComfyUI 0.46', 'Node-graph pipeline', '1,065 nodes loaded · test graph in 1.36 s', 'Standalone'],
        ['Qwen 3.5 4B / 9B', 'Reasoning · vision critique', 'See chart', 'ICY ALL · Visual Lab · ICY Sense'],
      ],
    },
    verification: [
      'Each benchmark and engine run saved a machine-readable result file; the speech round trip transcribed synthesized speech word-for-word.',
      'The capability API chain was exercised end-to-end: generated speech → YAMNet “Speech 0.98” → VAD timestamps → GPU memory release confirmed.',
      'Ten installed language models remained available after the storage move and answered live inference before backups were removed.',
    ],
    capabilities: [
      { name: 'Qwen reasoning in ICY ALL / Visual Lab / ICY Sense', status: 'verified', note: 'Used by real application workflows.' },
      { name: 'Vision & audio engines', status: 'verified', note: 'Individually verified and callable through the local API.' },
      { name: 'Vision & audio inside application workflows', status: 'planned', note: 'Not yet wired into ICY ALL commands or the phone; no voice capture is claimed.' },
      { name: 'ComfyUI image generation', status: 'experimental', note: 'Server and a test graph verified; no diffusion checkpoint has been run.' },
    ],
    remaining: ['Heavy engines contend for 8 GB and must run sequentially.', 'The capability API binds to loopback with a browser-origin allowlist but no authentication, so any local process can call it; it is not a shared service.'],
    visuals: [
      { src: 'images/systems/ai-benchmark.webp', alt: 'Bar chart of local language model generation speed on an 8 GB RTX 4060', caption: 'Measured generation speed by model.', cardOnly: true },
      { src: 'images/systems/sam2-mask.webp', alt: 'SAM 2 segmentation mask overlaid on a rendered lamp object', caption: 'SAM 2 prompt-point segmentation on a Visual Lab render (21.8% mask coverage).' },
    ],
    aiAssist: agentNote,
    related: ['control', 'visual-lab', 'compute-lab'],
  },
  {
    slug: 'history-archive',
    name: 'Personal Browsing History Recovery',
    kicker: 'Data engineering · SQLite FTS5 · cross-device import',
    tagline: 'Recovered roughly 299,000 visits spanning twelve years and seven devices into one local, searchable archive—without modifying a single source file.',
    period: 'November 2026',
    status: 'verified',
    tracks: ['software', 'security', 'systems'],
    domains: ['Data engineering', 'Privacy engineering', 'Desktop applications'],
    stack: ['Node.js', 'Electron', 'SQLite WAL', 'FTS5', 'BigInt time math', 'ZIP central-directory parsing'],
    problem: 'My browsing history was scattered across several browsers, old profiles, synced devices and a Google Takeout export—each with different schemas, time formats and duplication. None of it was searchable as one record.',
    designed: 'A History Archive inside my own Electron browser: read-only importers for Chromium databases, workspace exports and Takeout archives, normalized into a single SQLite database with full-text search, a timeline, a calendar heatmap and “On this day.”',
    howItWorks: [
      'Discover local browser profiles and copy each history database to a temporary snapshot; the original file is only ever read.',
      'Parse Google Takeout directly from the ZIP central directory (no extraction dependency), including Chrome history, device information and activity records.',
      'Normalize timestamps to UTC—Chromium microsecond epochs with BigInt, Takeout timezone tokens—while keeping the source label and device identity of every visit.',
      'Insert idempotently: repeated visits to the same URL remain distinct events, but re-importing a source adds nothing.',
    ],
    architecture: [
      { name: 'Sources (read-only)', items: ['Chromium profiles', 'Workspace JSON', 'Takeout ZIP'], boundary: 'Temporary snapshots · originals untouched' },
      { name: 'Importers', items: ['Schema adapters', 'UTC normalization', 'Device attribution', 'Non-HTTP filter'] },
      { name: 'Archive', items: ['SQLite WAL', 'FTS5 index', 'Idempotent keys'], boundary: 'Local only · never uploaded' },
      { name: 'Browser UI', items: ['Timeline', 'Full-text search', 'Calendar heatmap', 'On this day'] },
    ],
    architectureCaption: 'Import pipeline. Passwords, cookies, tokens and private-browsing records are never accessed.',
    decisions: [
      'Snapshots, not live database handles, so a running browser is never locked or altered.',
      'Distinct visits are events, not rows to deduplicate; idempotency comes from source-scoped keys.',
      'Keep the archive independent of AI services, the investigation engine and Google accounts.',
    ],
    boundaries: [
      'The archive is a private local file. Nothing on this page comes from its contents—only aggregate counts and test results.',
      'Unit tests run only in isolated temporary directories; the live archive contains zero fabricated rows.',
    ],
    challenges: [
      { challenge: 'Chromium timestamps exceed JavaScript’s safe-integer range.', resolution: 'Converted with BigInt microsecond math and added tests for values past Number.MAX_SAFE_INTEGER.' },
      { challenge: 'Takeout activity records use local timezone abbreviations.', resolution: 'Converted CDT/CST tokens to UTC while retaining the original source label.' },
      { challenge: 'Mobile browsers sandbox their history.', resolution: 'Documented official export steps rather than attempting to bypass the sandbox; that source remains pending.' },
    ],
    metrics: [
      { value: '298,925', label: 'recovered visits', note: '152,966 unique URLs · 10,472 domains' },
      { value: '12 yrs', label: 'time span', note: '3,311 active days · 23 sources' },
      { value: '0', label: 'duplicates on re-import', note: 'count identical before and after' },
      { value: '22 ms', label: 'FTS5 search', note: 'measured on the full archive' },
    ],
    table: {
      caption: 'Query performance measured on the real 298,925-row archive',
      head: ['Query', 'Time'],
      rows: [['Timeline page (60 rows)', '14 ms'], ['Full-text search (4,236 matches)', '22 ms'], ['Monthly calendar heatmap', '214 ms'], ['Multi-year timeline + On this day', '833 ms'], ['Grouping across 10,472 domains', '1.32 s'], ['Cached overview', '<1 ms']],
    },
    verification: [
      '67/67 unit tests (62 existing browser tests plus 5 archive and importer tests); 17/17 homepage regression tests; privacy regression suite passed.',
      'Real Electron acceptance run against an isolated copy of the full archive.',
      'SHA-256 of all 12 original source files was identical before and after import.',
    ],
    capabilities: [
      { name: 'Desktop browser & Takeout recovery', status: 'verified', note: 'Full archive built and tested.' },
      { name: 'Samsung Internet history', status: 'blocked', note: 'Needs an official export from the phone first.' },
      { name: 'Additional browser adapters', status: 'experimental', note: 'Firefox-family adapters exist; no local profiles to test them on.' },
    ],
    remaining: ['Domain grouping is the slowest query (~1.3 s) and is a candidate for a summary table.'],
    visuals: [{ src: 'images/systems/history-plate.webp', alt: 'Data plate: 298,925 visits, 152,966 URLs, 10,472 domains, 23 sources, and query times from 14 ms to 1.3 s', caption: 'Aggregate figures and measured query times; no archive content is shown.' }],
    aiAssist: agentNote,
    related: ['control', 'google-bridge', 'agent-orchestrator'],
  },
  {
    slug: 'google-bridge',
    name: 'ICY Google Bridge',
    kicker: 'OAuth security · PKCE · approval-bound execution',
    tagline: 'An optional loopback service that lets local apps export to Google Drive and Calendar only after a previewed, single-use, payload-bound approval.',
    period: 'November 2026',
    status: 'experimental',
    tracks: ['security', 'software'],
    domains: ['Application security', 'OAuth 2.0', 'Local-first design'],
    stack: ['Node.js', 'OAuth 2.0 + PKCE (S256)', 'AES-256-GCM', 'Google Drive & Calendar APIs', 'node:test'],
    problem: 'Some local tools benefit from cloud export—saving a field-session record to Calendar, an artifact to Drive—but I did not want tokens in any browser app, broad scopes, or an AI agent able to act on my account without a deliberate decision.',
    designed: 'A separate service bound to 127.0.0.1 that holds all secrets, requests least-privilege scopes, and turns every outbound action into preview → human confirmation → execute with a single-use token bound to the exact payload. Every app keeps working offline when the bridge is absent.',
    howItWorks: [
      'Preview the exact scopes with zero outbound calls; consent starts only with an explicit approval flag and uses PKCE S256.',
      'The loopback callback exchanges the code and stores tokens encrypted at rest; status endpoints never return secrets.',
      'An export request is validated and hashed (SHA-256), and the bridge issues a single-use approval token tied to that payload.',
      'Execution requires the token and an explicit approval. A modified payload returns 409; a missing approval or replayed token returns 403.',
    ],
    architecture: [
      { name: 'Local apps', items: ['ICY Explore', 'Field tools', 'No tokens in frontends'] },
      { name: 'Bridge (127.0.0.1)', items: ['Scope preview', 'PKCE consent', 'Encrypted token store', 'Preview → approve → execute'], boundary: 'Loopback only · fails closed' },
      { name: 'Google APIs', items: ['drive.file', 'calendar.app.created', 'Gmail read-only (locked)'], boundary: 'Least-privilege scopes' },
    ],
    architectureCaption: 'All credentials stay inside the loopback service. A dry-run mode exercises every flow without contacting Google.',
    decisions: [
      'Phase 1 scopes are limited to files the app creates and a dedicated calendar it creates.',
      'Gmail read-only access is hard-locked (HTTP 412) until Drive and Calendar are verified live and a separate opt-in flag is set.',
      'Approval tokens are single-use and payload-bound so an approved action cannot be swapped or replayed.',
    ],
    boundaries: ['Client secret, access and refresh tokens never leave the service.', 'Disconnect revokes upstream and wipes the local encrypted store.', 'No send, compose or modify mail scopes are requestable.'],
    challenges: [
      { challenge: 'Proving the security flow without exposing a real account during development.', resolution: 'Built a dry-run mode and tested the full PKCE exchange, encrypted storage, uploads, event creation and revocation against a mock Google API.' },
    ],
    metrics: [
      { value: '3/3', label: 'test suites pass', note: 're-run December 1, 2026' },
      { value: '0', label: 'secrets in status output', note: 'asserted by tests' },
      { value: '409 / 403', label: 'tamper · replay', note: 'fail-closed responses' },
    ],
    verification: [
      'Tests cover: starting disconnected with zero secrets leaked; dry-run Drive and Calendar; enforced approval; Gmail blocked before Phase 1; full PKCE exchange and revocation against a mock API; client remains local-first when the bridge is offline.',
    ],
    capabilities: [
      { name: 'Security flow (PKCE, encryption, approvals)', status: 'verified', note: 'Against a mock Google API and in dry-run mode.' },
      { name: 'Live Google account connection', status: 'staged', note: 'No real OAuth client has been connected; no live Drive or Calendar write has occurred.' },
      { name: 'Gmail read-only', status: 'blocked', note: 'Locked by design until Phase 1 is verified live.' },
    ],
    remaining: ['Live acceptance requires creating a Desktop OAuth client and an owner-approved first connection.'],
    visuals: [{ src: 'images/systems/bridge-plate.webp', alt: 'Diagram: preview, confirm and execute steps with 409, 403 and 412 failure responses', caption: 'Approval flow and its fail-closed responses, as exercised by the test suite.' }],
    aiAssist: agentNote,
    related: ['history-archive', 'control', 'agent-orchestrator'],
  },
  {
    slug: 'agent-orchestrator',
    name: 'Batch Orchestrator & Agent Continuity',
    kicker: 'Automated agent workflows · locking · recovery',
    tagline: 'A shared work queue that lets different AI coding agents pick up, lock, checkpoint and hand off tasks across my projects—and recover when one runs out of credits or time.',
    period: 'November 2026',
    status: 'verified',
    tracks: ['systems', 'software', 'security'],
    domains: ['Automation', 'Concurrency control', 'AI-assisted engineering'],
    stack: ['Python', 'SQLite WAL', 'Claude Code', 'Codex', 'OpenCode', 'Antigravity', 'Gemini CLI', 'Tailscale Serve'],
    problem: 'I develop with several AI coding agents. Work stalled whenever one hit a quota or timeout, prompts were re-pasted by hand, and two agents could edit the same folder at once. I needed continuity and guardrails, not another chat window.',
    designed: 'A provider-neutral protocol backed by one SQLite database: tasks are ingested with their original prompt preserved byte-for-byte (SHA-256), agents claim workspaces with locks on overlapping paths and ports, checkpoint progress, and finish with recorded verification. A graphical board submits prompts, shows the queue and launches what was delivered.',
    howItWorks: [
      'Submit one or many prompts. In Autonomous mode each gets a plan: start directly when the workspace match is ≥80% certain, otherwise run a read-only investigation first and continue only at ≥70% confidence.',
      'Claims lock the workspace; a second agent targeting an overlapping path or port is refused rather than allowed to race.',
      'If an agent exits without finishing, the task returns to the queue with a note that partial work may exist. The next agent inspects and continues it.',
      'Every handoff records completed work, evidence, blockers, actions only I can take, and the next concrete step.',
    ],
    architecture: [
      { name: 'Board', items: ['Submit · Queue · Use', 'Autonomous / Guided / Manual', 'Phone view'] },
      { name: 'State', items: ['SQLite WAL database', 'Handoff files (icy-handoff/1)', 'Prompt SHA-256'], boundary: 'Single source of truth' },
      { name: 'Runner', items: ['Claims + locks', 'Timeouts', 'Quota awareness', 'Recovery'] },
      { name: 'Agents', items: ['Claude Code', 'Codex', 'OpenCode', 'Antigravity'], boundary: 'Never commit, push, reset or bypass auth' },
    ],
    architectureCaption: 'Agents never commit or push; changes are left uncommitted for my review. Approvals are required for secrets, destructive commands, admin changes and work outside development folders.',
    decisions: [
      'The database is the only source of truth; agents use a CLI and never edit it by hand.',
      'Read access for discovery is broader than write access; keys, tokens, .env files and browser profiles are always excluded.',
      'The board starts only programs listed in a trusted catalog and never stops a port it does not own.',
    ],
    boundaries: ['Phone access to the board is admitted only through the private tailnet with a verified identity; forged requests receive 403.', 'Agents must not fabricate results, screenshots or device participation; blocked work is recorded as blocked.'],
    challenges: [
      { challenge: 'An implementation agent ran 40 minutes and hit the 2,400-second timeout after writing 22 new and 8 modified files without reporting them.', resolution: 'The protocol preserved the partial work; a second agent inspected and continued it, fixed false-negative tests and a silent AI failure, and finished with 12/12 unit tests and a passing end-to-end run.' },
      { challenge: 'Another agent exhausted its credits (HTTP 429) mid-task in the compute lab.', resolution: 'A different provider resumed from the handoff, fixed a real syntax error, made a fragile experiment failure-tolerant, and completed it.' },
    ],
    metrics: [
      { value: '3', label: 'agent CLIs dispatched headlessly', note: 'Claude Code · Codex · OpenCode' },
      { value: '4/4', label: 'scheduling self-tests', note: 'locking, parallel folders, credit exhaustion + resume' },
      { value: '6 / 3', label: 'completed / blocked', note: 'in one nine-prompt batch' },
    ],
    verification: [
      'Self-tests exercised same-folder waiting, different-folder parallelism, and a task that ran out of credits and resumed by itself.',
      'Disposable queue tests completed through each headless provider.',
      'Blocked tasks are listed with the exact user action required (hardware onboarding, elevated setup, account steps).',
    ],
    capabilities: [
      { name: 'Queue, locks, handoffs, recovery', status: 'verified', note: 'Self-tests and real batches.' },
      { name: 'Autonomous planning with approvals', status: 'experimental', note: 'In daily use; confidence thresholds are tunable.' },
    ],
    remaining: ['Investigation confidence is a heuristic, not a guarantee; uncertain plans are routed to me.'],
    visuals: [
      { src: 'images/systems/orchestrator-board.webp', alt: 'ICY Agent Continuity board in Autonomous mode with a prompt list and an Investigates first notice', caption: 'Submit tab: each prompt shows what will happen before anything runs.' },
    ],
    aiAssist: 'This system exists to manage AI-assisted engineering. I designed its protocol and rules; agents implemented much of it and now use it.',
    related: ['control', 'compute-lab', 'local-ai-infrastructure'],
  },
  {
    slug: 'compute-lab',
    name: 'Compute Lab & Distributed Experiments',
    kicker: 'Scientific computing · GPU benchmarks · failure injection',
    tagline: 'Twenty-eight reproducible GPU and systems experiments—fluids, artificial life, optics, photogrammetry, control and distributed inference—each with measured results and documented failures.',
    period: 'November 2026',
    status: 'verified',
    tracks: ['systems', 'software'],
    domains: ['Scientific computing', 'Distributed systems', 'Performance engineering'],
    stack: ['CUDA', 'Taichi', 'NVIDIA Warp', 'WebGPU', 'Mitsuba 3', 'COLMAP', 'MuJoCo', 'Ray', 'llama.cpp RPC', 'WSL2', 'ADB'],
    problem: 'I wanted to understand what this hardware can actually do—not from spec sheets, but by running established research software, varying conditions, and injecting failures to see what breaks.',
    designed: 'A lab of isolated environments on a secondary drive, each experiment with a one-click launcher, measured results and notes on failures. No background daemons and no custom management platform.',
    howItWorks: [
      'Wave 1 (24 experiments): GPU fluids and materials, artificial life, electromagnetic and acoustic waves, computational geometry, optics and 3D reconstruction.',
      'Wave 2 (4 experiments): Ray scaling and actor recovery, Linux network-namespace congestion, real-time control under jitter and sensor blackout, and a WebGPU path tracer with acceleration-structure failure and recovery.',
      'A first two-physical-node run split a verified hashing workload between the laptop and a phone over USB, with heartbeats, per-task timeouts and re-queued failures.',
    ],
    architecture: [
      { name: 'Hardware', items: ['RTX 4060 Laptop 8 GB', 'Ryzen 7 · 32 GB', 'WSL2 Ubuntu', 'Android phone (ADB)'] },
      { name: 'Isolated envs', items: ['Per-experiment venvs', 'LAUNCH.cmd entry points'], boundary: 'No global installs' },
      { name: 'Experiments', items: ['Parameter sweeps', 'Cross-method comparison', 'Failure injection'] },
      { name: 'Evidence', items: ['Metrics JSON', 'Dashboards', 'Failure notes'] },
    ],
    architectureCaption: 'Every experiment separates verified results from theoretical possibilities.',
    decisions: ['Prefer upstream research implementations over toy re-creations.', 'Record negative results—slowdowns, crashes, silent failures—as findings.', 'Keep the lab off the system drive and off a USB drive that showed intermittent disconnects.'],
    boundaries: ['Distributed tests ran only on my own devices; nothing was installed on the phone.'],
    challenges: [
      { challenge: 'Splitting work between laptop and phone made the job slower (1.31 s vs 1.26 s laptop-only).', resolution: 'Measured why: the phone is ~5.5× slower per chunk, each dispatch costs ~66 ms, and verifying its results on the laptop erases the gain. Distribution needs work per task far larger than dispatch plus verification.' },
      { challenge: 'Fine-grained Ray tasks ran at 0.32× sequential speed.', resolution: 'Showed the crossover: coarse ~35 ms tasks scaled to 3.78× on 8 workers; passing large data by reference was 4.3× faster than copying.' },
      { challenge: 'A killed llama.cpp RPC worker reported a connection failure but the client still exited with code 0.', resolution: 'Documented it as a silent-failure hazard and verified fallback to local CUDA at full speed.' },
    ],
    metrics: [
      { value: '28', label: 'executed experiments', note: '24 wave-1 + 4 wave-2' },
      { value: '2,972', label: 'MLUPs/s · FluidX3D', note: '16.8M-cell 3D fluid' },
      { value: '24/24', label: 'cameras registered', note: 'COLMAP · 4,604 points · 22.1 s' },
      { value: '0 / 0', label: 'lost / duplicate chunks', note: 'with injected phone failure' },
    ],
    table: {
      caption: 'Two-node run: laptop + phone, 24 × 48 MiB verified SHA-256 chunks',
      head: ['Run', 'Wall time', 'Throughput', 'Chunks laptop / phone', 'Verified'],
      rows: [['Laptop only', '1.26 s', '960.6 MB/s', '24 / 0', '24/24'], ['Phone only', '6.89 s', '175.2 MB/s', '0 / 24', '24/24'], ['Both', '1.31 s', '921.6 MB/s', '20 / 4', '24/24'], ['Both + injected failure', '1.31 s', '923.0 MB/s', '20 / 4', '24/24']],
    },
    verification: ['Each experiment saved artifacts and metrics; the launcher indexes all 28.', 'Identical 256 MiB digests from x86-64 and ARM64 confirmed cross-architecture determinism; an injected failure was detected in 0.118 s and re-queued.'],
    capabilities: [
      { name: 'Single-machine GPU experiments', status: 'verified', note: '28 experiments.' },
      { name: 'Laptop + phone distributed run', status: 'verified', note: 'USB/ADB, one physical pair.' },
      { name: 'Multi-computer cluster (NVIDIA + AMD)', status: 'blocked', note: 'Second computer not yet on the private network.' },
    ],
    remaining: ['Several upstream packages carry non-commercial or copyleft licenses; the lab is for personal research.'],
    visuals: [
      { src: 'images/systems/compute-ray-dashboard.webp', alt: 'Dashboard with four charts: Ray scaling, object store recovery, llama.cpp offload throughput and RPC failover', caption: 'Wave 2 · distributed inference: scaling, recovery and failover measured on one machine.' },
      { src: 'images/systems/compute-colmap.webp', alt: 'Multi-view input photos beside a 3D sparse point cloud with recovered camera positions', caption: 'COLMAP structure-from-motion: 24 synthetic views → 4,604 sparse points.' },
      { src: 'images/systems/compute-physarum.webp', alt: 'Glowing yellow transport network formed by a slime-mold simulation', caption: 'Physarum transport network: 500,000 agents at ~88M updates/s.' },
      { src: 'images/systems/compute-mpc-dashboard.webp', alt: 'Control dashboard comparing PID, LQR and MPC under timer jitter, latency and sensor blackout', caption: 'Real-time control under injected latency and a 300 ms sensor blackout.' },
    ],
    aiAssist: agentNote,
    related: ['local-ai-infrastructure', 'agent-orchestrator', 'discovery-lab'],
  },
  {
    slug: 'control-intelligence',
    embedIn: 'control',
    name: 'ICY ALL — Intelligence Interface & Meridian Web Atlas',
    kicker: 'Application lifecycle · natural-language control · spatial website atlas',
    tagline: 'The control plane gained a guarded natural-language interface and a constellation map of every website I have built.',
    period: 'November 2026',
    status: 'verified',
    tracks: ['systems', 'security', 'software'],
    domains: ['Systems engineering', 'Information design', 'AI integration'],
    stack: ['React', 'TypeScript', 'Node.js', 'Ollama · Qwen 3.5', 'Canvas layout engine', 'Playwright'],
    problem: 'ICY ALL already launched and supervised local services. Asking it questions still required knowing where things lived, and my 134 websites—live, local, unfinished and historical—had no single view.',
    designed: 'COMMAND: one authenticated endpoint used by the web shell, a CLI and a native prompt window, resolving intent through deterministic tools first and local reasoning second. Meridian Web Atlas: a sky map, wall, index and timeline over the same registry, embedded in the existing shell under the same session and CSRF checks.',
    howItWorks: [
      'Status, resource, inventory and lifecycle questions are answered by deterministic typed reads without inference.',
      'General questions reach Qwen 3.5 through the existing guarded reasoning service, with bounded evidence and at most two inference rounds.',
      'The atlas lays out realms in screen pixels so labels stay readable: it searches for the widest label slot that fits, never overlaps labels, and uses semantic zoom for detail.',
    ],
    architecture: [
      { name: 'Interfaces', items: ['COMMAND page', 'icy CLI', 'Native prompt', 'Web Atlas'] },
      { name: 'Control', items: ['Pairing + CSRF', 'Typed reads', 'Owned process lifecycle'], boundary: 'Same-origin only' },
      { name: 'Owners', items: ['Registry', 'Fabric events', 'Media', 'Inquiry'] },
    ],
    architectureCaption: 'One control boundary for every interface.',
    decisions: ['Deterministic answers before model answers.', 'Reuse the existing pairing, session and CSRF model; no second application or inventory copy.', 'Backup status reports VERIFIED only after a fresh remote check within five minutes; cached state stays UNKNOWN.'],
    boundaries: ['Only atlas HTML permits same-origin framing; external framing and unverified state changes stay blocked.', 'Laptop adapters are not exposed through remote COMMAND sessions.'],
    challenges: [{ challenge: 'Fitting 134 readable site names into one overview without shrinking text.', resolution: 'Partitioned realms to the viewport shape and re-weighted until each fit; measured 134/134 named with 0 overlaps at 1440×1000.' }],
    metrics: [
      { value: '134', label: 'sites mapped', note: '56 live · 48 local · 21 unfinished' },
      { value: '0', label: 'label overlaps', note: 'real inventory at 1440×1000' },
      { value: '20', label: 'typed read tools', note: 'status, files, Git, Fabric…' },
    ],
    verification: ['Layout tests run against the real inventory plus a stress set; serving/security tests; a production browser journey with screenshots.', 'The earlier control plane test report lists 849 passing tests across 66 files.'],
    capabilities: [
      { name: 'COMMAND natural-language interface', status: 'verified', note: 'Local laptop use.' },
      { name: 'Meridian Web Atlas', status: 'verified', note: 'Production Control journey.' },
      { name: 'UI automation / screenshot verification by the assistant', status: 'planned', note: 'Not implemented.' },
    ],
    remaining: ['File search is filename/path search, not a semantic index.', 'Git diff returns changed-file metadata, not patches.'],
    visuals: [
      { src: 'images/systems/web-atlas-shell.webp', alt: 'ICY ALL desktop shell with Web Atlas sky view showing realms of websites as constellations', caption: 'Meridian Web Atlas inside ICY ALL: 134 sites as realms and stars. Site names are blurred here because many are private projects.' },
      { src: 'images/systems/web-atlas-wall.webp', alt: 'Web Atlas wall view in public mode showing captures of public sites grouped by realm', caption: 'Wall view in public mode.' },
    ],
    aiAssist: agentNote,
    related: ['icy-world', 'local-ai-infrastructure', 'agent-orchestrator'],
  },
  {
    slug: 'visual-correction',
    embedIn: 'visual-lab',
    name: 'Inspect + Correct: AI-assisted geometry repair',
    kicker: 'Vision critique · bounded correction · Movement Lab interchange',
    tagline: 'Visual Lab can now render a scene from three viewpoints, have a local vision model critique it alongside measured bounding boxes, and apply a policy-limited correction.',
    period: 'November 2026',
    status: 'experimental',
    tracks: ['software'],
    domains: ['Computer graphics', 'AI agents', 'Biomechanics data'],
    stack: ['Three.js', 'Qwen 3.5 4B (local)', 'World AABBs', 'OBJ', 'BVH', 'icy-scene/1'],
    problem: 'Language-model-built 3D scenes often have parts sunk into the floor or floating apart. A critique alone is not enough; the fix has to be measurable and safe to apply.',
    designed: 'One approval-gated button that freezes the layer, captures three rendered views, asks the local model for a critique and a correction plan, validates that plan against a strict policy, applies it through the normal edit history, then re-renders and re-critiques.',
    howItWorks: [
      'Measure world bounding boxes, floor deficits, declared attachment gaps and candidate intersections before and after.',
      'The correction plan must pass existing validation plus a second policy: ≤8 steps, one transform or material per existing mesh, no rotations or geometry edits, ≤2 units displacement, scale 0.5–2.',
      'Approved steps run through the native edit/replay path; the result is never auto-saved over a project.',
    ],
    architecture: [
      { name: 'Render', items: ['3 viewpoints', 'World AABBs'] },
      { name: 'Local model', items: ['Critique', 'Plan proposal'], boundary: 'Proposal only' },
      { name: 'Policy', items: ['validatePlan', 'Displacement / scale limits'], boundary: 'Invalid plans fail before applying' },
      { name: 'Apply + re-inspect', items: ['Edit history', '3 new renders', 'Report'] },
    ],
    architectureCaption: 'REINSPECTED means the loop completed—not that the scene is correct.',
    decisions: ['Never guess missing attachment intent.', 'One bounded pass; remaining defects stay visible in the report.'],
    boundaries: ['Manual/Standard edition makes no vision calls.', 'Broad-phase intersections can be intentional and are not exact collision proof.'],
    challenges: [{ challenge: 'In the recorded lamp test, the shade needed to move more than the policy allows.', resolution: 'The model moved the base (+1.15) and stem (+0.45) onto the floor and explicitly declined the shade move, leaving it visibly floating rather than breaking the limit.' }],
    metrics: [
      { value: '2 → 0', label: 'floor penetrations', note: 'one bounded pass' },
      { value: '3', label: 'broad-phase overlaps remain', note: 'reported, not hidden' },
      { value: '117', label: 'Movement Lab samples', note: '3.85 s crossover · 0 joint-limit violations' },
    ],
    verification: ['Saved before/after renders and a JSON report with every model observation and applied step.', 'A Movement Lab crossover exported as OBJ voxel occupancy, scene and measurements, then imported into Visual Lab as an editable layer.'],
    capabilities: [
      { name: 'Inspect + correct loop', status: 'experimental', note: 'Works on recorded tests; single pass only.' },
      { name: 'Portable OBJ import/export', status: 'verified', note: 'Standalone module, no dependencies.' },
      { name: 'Movement Lab BVH / pose / measurement export', status: 'verified', note: 'Output of Movement Lab’s kinematic model.' },
    ],
    remaining: ['Floor is a flat y = 0 plane, not a terrain solver.', 'Movement Lab measurements come from its kinematic model; they are not a validated motion-capture measurement.'],
    visuals: [
      { src: 'images/systems/visual-lab-correction.webp', alt: 'Visual Lab with the AI Operator panel listing correction steps and a Movement Lab voxel figure in the viewport', caption: 'AI Operator report beside a Movement Lab OBJ layer. The declined step is shown, not hidden.' },
      { src: 'images/systems/lamp-before.webp', alt: 'Rendered lamp parts overlapping and sinking below the floor', caption: 'Before: base and stem below the floor.' },
      { src: 'images/systems/lamp-after.webp', alt: 'Rendered lamp after correction with base and stem raised', caption: 'After one bounded pass.' },
    ],
    aiAssist: agentNote,
    related: ['local-ai-infrastructure', 'compute-lab', 'discovery-lab'],
  },
];

/** Recent work shown with status on the home page and atlas, without full case pages. */
export interface RecentWork { name: string; status: Status; summary: string; detail: string; image?: string; href?: string; tracks: Track[] }
export const recentWork: RecentWork[] = [
  { name: 'ICY Horizon', status: 'preview', summary: 'A personal website where the sky follows the visitor’s time of day and a four-step “seeing” dial moves from colour to detail to structure to words.', detail: 'Privacy architecture: originals are never written; a local studio derives public copies, drafts stay in a git-ignored private store, and the build includes only items marked public. Not deployed.', image: 'images/systems/horizon-contact.webp', tracks: ['software'] },
  { name: 'ICY Sense — Investigative Lenses', status: 'verified', summary: 'Eight investigative lenses and an Origins mode that separate camera observation, measurement, AI interpretation and established knowledge.', detail: 'Verified locally: 12/12 unit tests, 10/10 subjects end-to-end, live local-model enrichment, offline mode, no overflow at 390 and 1440 px. Not yet tested on a physical phone camera.', image: 'images/systems/icysense-workbench.webp', tracks: ['software'] },
  { name: 'Discovery Convergence & Play', status: 'experimental', summary: 'An investigation workbench connecting image morphometry (scikit-image), signal spectra (SciPy) and pendulum dynamics (MuJoCo) with replayable evidence receipts.', detail: 'Generated audio/video fixtures pass; acceptance with genuine non-silent recordings is still blocked, and subinterval media measurement is disabled.', image: 'images/systems/discovery-workbench.webp', tracks: ['software', 'systems'] },
  { name: 'CH² private collaboration', status: 'staged', summary: 'A private file-exchange setup for two people across separate private networks, with explicit per-direction access rules.', detail: 'Staged only. Proposed access grants were prepared for owner review; no cross-network transfer has been observed and no server, share or remote shell was enabled.', tracks: ['security', 'systems'] },
];
