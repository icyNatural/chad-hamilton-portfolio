import { systemCases, type Status, type SystemCase } from './systems.ts';
import { techProjects, getProject, type Track } from './tech-projects.ts';

export interface CaseLink {
  slug: string; href: string; name: string; kicker: string; summary: string;
  image?: string; phone?: boolean; status: Status; metric?: { value: string; label: string }; tracks: Track[]; isNew: boolean;
}

export const getSystem = (slug: string): SystemCase => {
  const system = systemCases.find(s => s.slug === slug);
  if (!system) throw new Error(`Unknown system case: ${slug}`);
  return system;
};

/** Deep case embedded into an existing project route, if any. */
export const getEmbeddedSystem = (routeSlug: string) => systemCases.find(s => s.embedIn === routeSlug);

/** Standalone deep cases, i.e. those that own a /projects/<slug>/ route. */
export const standaloneSystems = systemCases.filter(s => !s.embedIn);

const fromSystem = (s: SystemCase): CaseLink => {
  const visual = s.visuals[0];
  return {
    slug: s.embedIn ?? s.slug,
    href: s.embedIn ? `projects/${s.embedIn}/#latest` : `projects/${s.slug}/`,
    name: s.embedIn ? getProject(s.embedIn).name : s.name,
    kicker: s.kicker, summary: s.tagline, image: visual?.src, phone: visual?.phone,
    status: s.status, metric: s.metrics[0], tracks: s.tracks, isNew: true,
  };
};

export const getAnyCaseLink = (slug: string): CaseLink => {
  const system = systemCases.find(s => s.slug === slug || s.embedIn === slug);
  if (system) return fromSystem(system);
  const p = getProject(slug);
  return { slug: p.slug, href: `projects/${p.slug}/`, name: p.name, kicker: p.category, summary: p.summary, image: p.image, status: 'verified', tracks: p.tracks, isNew: false };
};

/** Home-page order: strongest, most recent engineering first. */
export const flagshipOrder = ['icy-world', 'local-ai-infrastructure', 'control', 'history-archive', 'visual-lab', 'agent-orchestrator', 'google-bridge', 'compute-lab'];
export const flagships = flagshipOrder.map(getAnyCaseLink);

/** Per-track emphasis: different strengths, same facts. */
export const trackSystems: Record<Track, string[]> = {
  software: ['local-ai-infrastructure', 'icy-world', 'visual-lab', 'history-archive', 'agent-orchestrator', 'compute-lab'],
  security: ['google-bridge', 'icy-world', 'control', 'history-archive', 'agent-orchestrator'],
  systems: ['control', 'local-ai-infrastructure', 'agent-orchestrator', 'compute-lab', 'icy-world', 'history-archive'],
};

export const allCaseSlugs = [...standaloneSystems.map(s => s.slug), ...techProjects.map(p => p.slug)];
