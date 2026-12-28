import { createUserImportedResume } from '../data/importedUserResume';
import { DEFAULT_SECTIONS } from '../data/sampleResume';
import type {
  EducationItem,
  ExperienceItem,
  ProjectItem,
  ReadinessCheckItem,
  ResumeDocument,
  ResumeWorkspaceState,
  SectionConfig,
  SkillGroup,
  ValidationIssue,
} from '../types/resume';

export const STORAGE_KEY = 'folio_resume_workspace_v1';

let idCounter = 0;

export function generateId(prefix: string): string {
  idCounter += 1;
  return `${prefix}_${Date.now().toString(36)}_${idCounter.toString(36)}`;
}

export function createSampleResume(nowIso = new Date().toISOString()): ResumeDocument {
  return {
    id: 'sample_nadia_okafor',
    title: 'Product Designer — General',
    updatedAt: nowIso,
    basics: {
      fullName: 'Nadia Okafor',
      headline: 'Senior Product Designer',
      email: 'nadia.okafor@example.com',
      phone: '+1 (415) 555-0194',
      location: 'Seattle, WA',
      website: 'nadiaokafor.design',
      linkedin: 'linkedin.com/in/nadiaokafor',
      github: '',
    },
    summary:
      'Product designer with 8+ years shaping complex B2B workflow tools, design systems, and data-intensive web applications. Combines systems thinking with hands-on prototyping to turn ambiguous technical requirements into calm, measurable customer experiences.',
    experience: [
      {
        id: 'exp_1',
        company: 'Northbeam Analytics',
        role: 'Senior Product Designer',
        location: 'Seattle, WA',
        startDate: 'Mar 2022',
        endDate: 'Present',
        current: true,
        bullets: [
          'Led end-to-end redesign of the financial forecasting workspace, raising weekly active analyst retention from 54% to 78% within two quarters.',
          'Architected a multi-brand Figma and React token system adopted by 9 product squads, cutting UI regression bugs by 37%.',
          'Partnered with Staff Engineering and PM leadership to define quarterly roadmap bets based on 40+ moderated customer sessions.',
        ],
      },
      {
        id: 'exp_2',
        company: 'Harbor Logistics Software',
        role: 'Product Designer',
        location: 'Portland, OR',
        startDate: 'Jun 2019',
        endDate: 'Feb 2022',
        current: false,
        bullets: [
          'Redesigned dispatch exception handling across mobile and web, lowering average triage time per shipment from 6.4 minutes to 2.9 minutes.',
          'Standardized accessible form, table, and empty-state patterns to reach WCAG 2.1 AA compliance across 14 core customer workflows.',
          'Mentored three associate designers through weekly critique sessions and documentation reviews.',
        ],
      },
      {
        id: 'exp_3',
        company: 'Redwood Digital Studio',
        role: 'Interaction Designer',
        location: 'San Francisco, CA',
        startDate: 'Aug 2017',
        endDate: 'May 2019',
        current: false,
        bullets: [
          'Shipped responsive marketing sites and interactive product onboarding flows for 12 seed-to-Series B software clients.',
          'Produced high-fidelity interactive prototypes in HTML, CSS, and Framer to validate messaging prior to engineering handoff.',
        ],
      },
    ],
    projects: [
      {
        id: 'proj_1',
        name: 'Ledger Grid',
        subtitle: 'Open-source accessible data table spec',
        url: 'github.com/nadiaokafor/ledger-grid',
        date: '2024',
        description: 'Keyboard-first specification and Figma kit for high-density financial tables.',
        highlights: ['Adopted by 600+ designers and featured in Design Systems Weekly.'],
      },
    ],
    education: [
      {
        id: 'edu_1',
        institution: 'University of Washington',
        degree: 'B.Des.',
        field: 'Interaction Design',
        location: 'Seattle, WA',
        startDate: '2013',
        endDate: '2017',
        details: 'Minor in Human-Centered Design & Engineering',
      },
    ],
    skills: [
      {
        id: 'sk_1',
        category: 'Product Design',
        items: [
          'Systems Architecture',
          'Interaction Design',
          'Rapid Prototyping',
          'Usability Testing',
          'Information Architecture',
        ],
      },
      {
        id: 'sk_2',
        category: 'Tools & Frontend',
        items: ['Figma', 'React', 'TypeScript', 'HTML / CSS', 'Storybook', 'Linear'],
      },
      {
        id: 'sk_3',
        category: 'Collaboration',
        items: ['WCAG 2.1 AA Accessibility', 'Design Critiques', 'Workshop Facilitation'],
      },
    ],
    sections: DEFAULT_SECTIONS.map((section) => ({ ...section })),
    design: {
      template: 'classic',
      accent: 'navy',
      fontPairing: 'hybrid',
      paperSize: 'letter',
      density: 'balanced',
    },
  };
}

export function createBlankResume(title = 'Untitled Resume', nowIso = new Date().toISOString()): ResumeDocument {
  return {
    id: generateId('res'),
    title,
    updatedAt: nowIso,
    basics: {
      fullName: '',
      headline: '',
      email: '',
      phone: '',
      location: '',
      website: '',
      linkedin: '',
      github: '',
    },
    summary: '',
    experience: [],
    education: [],
    projects: [],
    skills: [],
    sections: DEFAULT_SECTIONS.map((section) => ({ ...section })),
    design: {
      template: 'classic',
      accent: 'navy',
      fontPairing: 'hybrid',
      paperSize: 'letter',
      density: 'balanced',
    },
  };
}

export function createInitialWorkspace(): ResumeWorkspaceState {
  const userResume = createUserImportedResume();
  return {
    activeId: userResume.id,
    resumes: [userResume],
  };
}

export function ensureUserResumeSeeded(
  workspace: ResumeWorkspaceState,
  alreadySeeded: boolean
): { workspace: ResumeWorkspaceState; didSeed: boolean } {
  if (alreadySeeded) {
    return { workspace, didSeed: false };
  }
  const imported = createUserImportedResume();
  const exists = workspace.resumes.some((r) => r.id === imported.id);
  if (exists) {
    return { workspace, didSeed: true };
  }
  return {
    workspace: {
      activeId: imported.id,
      resumes: [imported, ...workspace.resumes],
    },
    didSeed: true,
  };
}

export function createEmptyExperience(): ExperienceItem {
  return {
    id: generateId('exp'),
    company: '',
    role: '',
    location: '',
    startDate: '',
    endDate: '',
    current: false,
    bullets: [''],
  };
}

export function createEmptyEducation(): EducationItem {
  return {
    id: generateId('edu'),
    institution: '',
    degree: '',
    field: '',
    location: '',
    startDate: '',
    endDate: '',
    details: '',
  };
}

export function createEmptyProject(): ProjectItem {
  return {
    id: generateId('proj'),
    name: '',
    subtitle: '',
    url: '',
    date: '',
    description: '',
    highlights: [],
  };
}

export function createEmptySkillGroup(): SkillGroup {
  return {
    id: generateId('sk'),
    category: '',
    items: [],
  };
}

export function moveItem<T>(items: T[], fromIndex: number, toIndex: number): T[] {
  if (
    fromIndex < 0 ||
    toIndex < 0 ||
    fromIndex >= items.length ||
    toIndex >= items.length ||
    fromIndex === toIndex
  ) {
    return items.slice();
  }
  const next = items.slice();
  const [moved] = next.splice(fromIndex, 1);
  next.splice(toIndex, 0, moved);
  return next;
}

export function normalizeSections(raw?: SectionConfig[]): SectionConfig[] {
  const defaults = DEFAULT_SECTIONS.map((s) => ({ ...s }));
  if (!Array.isArray(raw) || raw.length === 0) {
    return defaults;
  }
  const seen = new Set<string>();
  const validKeys = new Set(defaults.map((d) => d.key));
  const result: SectionConfig[] = [];

  for (const item of raw) {
    if (item && validKeys.has(item.key) && !seen.has(item.key)) {
      seen.add(item.key);
      const fallbackLabel = defaults.find((d) => d.key === item.key)?.label ?? item.key;
      result.push({
        key: item.key,
        label: typeof item.label === 'string' && item.label.trim() ? item.label.trim() : fallbackLabel,
        visible: typeof item.visible === 'boolean' ? item.visible : true,
      });
    }
  }

  for (const def of defaults) {
    if (!seen.has(def.key)) {
      result.push(def);
    }
  }

  return result;
}

export function isValidEmail(email: string): boolean {
  if (!email.trim()) return true;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

export function formatUrlDisplay(raw: string): string {
  return raw.trim().replace(/^https?:\/\//i, '').replace(/\/+$/, '');
}

export function formatUrlHref(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

export function getLinkDisplayLabel(raw: string): string {
  const trimmed = raw.trim();
  if (/drive\.google\.com/i.test(trimmed)) {
    return 'Portfolio (Google Drive)';
  }
  return formatUrlDisplay(trimmed);
}

export function validateResume(resume: ResumeDocument): ValidationIssue[] {
  const issues: ValidationIssue[] = [];
  if (!resume.basics.fullName.trim()) {
    issues.push({ field: 'fullName', message: 'Add your full name for the resume header.' });
  }
  if (resume.basics.email.trim() && !isValidEmail(resume.basics.email)) {
    issues.push({ field: 'email', message: 'Enter a valid email address (e.g. name@example.com).' });
  }
  for (const exp of resume.experience) {
    if (!exp.role.trim() && !exp.company.trim()) {
      issues.push({
        field: `exp_${exp.id}`,
        message: 'An experience entry is missing both role title and company name.',
      });
    }
  }
  return issues;
}

export function estimateWordCount(resume: ResumeDocument): number {
  const parts: string[] = [
    resume.basics.fullName,
    resume.basics.headline,
    resume.summary,
  ];
  for (const exp of resume.experience) {
    parts.push(exp.company, exp.role, exp.location, ...exp.bullets);
  }
  for (const edu of resume.education) {
    parts.push(edu.institution, edu.degree, edu.field, edu.details);
  }
  for (const proj of resume.projects) {
    parts.push(proj.name, proj.subtitle, proj.description, ...proj.highlights);
  }
  for (const group of resume.skills) {
    parts.push(group.category, ...group.items);
  }

  return parts
    .join(' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
}

export function estimatePageFit(wordCount: number): { pages: number; label: string } {
  if (wordCount === 0) {
    return { pages: 1, label: 'Blank page' };
  }
  if (wordCount <= 580) {
    return { pages: 1, label: 'Fits ~1 page' };
  }
  if (wordCount <= 1150) {
    return { pages: 2, label: 'Fits ~2 pages' };
  }
  const pages = Math.ceil(wordCount / 550);
  return { pages, label: `Fits ~${pages} pages` };
}

export function computeReadinessChecklist(resume: ResumeDocument): ReadinessCheckItem[] {
  const hasName = resume.basics.fullName.trim().length > 0;
  const hasEmail = resume.basics.email.trim().length > 0 && isValidEmail(resume.basics.email);
  const hasPhoneOrLocation =
    resume.basics.phone.trim().length > 0 || resume.basics.location.trim().length > 0;
  const hasSummary = resume.summary.trim().length >= 40;
  const filledExp = resume.experience.filter((e) => e.company.trim() || e.role.trim());
  const nonEmptyBullets = filledExp.flatMap((e) => e.bullets).filter((b) => b.trim().length > 0);
  const hasEducation = resume.education.some((e) => e.institution.trim() || e.degree.trim());
  const hasSkills = resume.skills.some((g) => g.items.some((i) => i.trim().length > 0));
  const wordCount = estimateWordCount(resume);
  const pageFit = estimatePageFit(wordCount);

  return [
    {
      id: 'contact',
      label: 'Contact details complete',
      detail:
        hasName && hasEmail && hasPhoneOrLocation
          ? 'Name, email, and phone or location provided'
          : 'Include name, valid email, and phone or location',
      passed: hasName && hasEmail && hasPhoneOrLocation,
    },
    {
      id: 'summary',
      label: 'Professional summary',
      detail: hasSummary ? 'Concise overview included' : 'Write 2–3 sentences introducing your focus',
      passed: hasSummary,
    },
    {
      id: 'experience',
      label: 'Experience with bullets',
      detail:
        filledExp.length > 0 && nonEmptyBullets.length >= 2
          ? `${filledExp.length} role${filledExp.length === 1 ? '' : 's'} · ${nonEmptyBullets.length} bullet${nonEmptyBullets.length === 1 ? '' : 's'}`
          : 'Add at least one role with measurable bullets',
      passed: filledExp.length > 0 && nonEmptyBullets.length >= 2,
    },
    {
      id: 'education_skills',
      label: 'Education and skills',
      detail:
        hasEducation && hasSkills
          ? 'Both sections populated'
          : 'Add your education and core skill groups',
      passed: hasEducation && hasSkills,
    },
    {
      id: 'length',
      label: 'Readable page length',
      detail: `${wordCount} words · ${pageFit.label}`,
      passed: wordCount >= 120 && wordCount <= 950,
    },
  ];
}

export function isResumeEmpty(resume: ResumeDocument): boolean {
  const hasBasics = Boolean(
    resume.basics.fullName.trim() ||
      resume.basics.headline.trim() ||
      resume.basics.email.trim() ||
      resume.basics.phone.trim() ||
      resume.basics.location.trim()
  );
  return (
    !hasBasics &&
    !resume.summary.trim() &&
    resume.experience.length === 0 &&
    resume.education.length === 0 &&
    resume.projects.length === 0 &&
    resume.skills.length === 0
  );
}

export function formatSkillInputToList(raw: string): string[] {
  return raw
    .split(/[,;\n]/)
    .map((item) => item.trim())
    .filter(Boolean);
}

export function sanitizeFilename(title: string): string {
  const cleaned = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return cleaned || 'resume';
}

export function exportResumeJson(resume: ResumeDocument): string {
  return JSON.stringify(
    {
      format: 'folio-resume-v1',
      exportedAt: new Date().toISOString(),
      resume,
    },
    null,
    2
  );
}

export function parseResumeImportJson(
  rawJson: string
): { ok: true; resume: ResumeDocument } | { ok: false; error: string } {
  try {
    const parsed = JSON.parse(rawJson) as Record<string, unknown>;
    const candidate =
      parsed && typeof parsed === 'object' && parsed.resume && typeof parsed.resume === 'object'
        ? (parsed.resume as Record<string, unknown>)
        : parsed;

    if (!candidate || typeof candidate !== 'object') {
      return { ok: false, error: 'JSON file does not contain a valid resume object.' };
    }

    const basicsRaw = candidate.basics;
    if (!basicsRaw || typeof basicsRaw !== 'object') {
      return { ok: false, error: 'Missing required "basics" section in JSON file.' };
    }

    const b = basicsRaw as Record<string, unknown>;
    const asStr = (val: unknown) => (typeof val === 'string' ? val : '');
    const asArr = <T,>(val: unknown): T[] => (Array.isArray(val) ? (val as T[]) : []);

    const imported: ResumeDocument = {
      id: generateId('res'),
      title: asStr(candidate.title).trim() || 'Imported Resume',
      updatedAt: new Date().toISOString(),
      basics: {
        fullName: asStr(b.fullName),
        headline: asStr(b.headline),
        email: asStr(b.email),
        phone: asStr(b.phone),
        location: asStr(b.location),
        website: asStr(b.website),
        linkedin: asStr(b.linkedin),
        github: asStr(b.github),
        dateOfBirth: asStr(b.dateOfBirth),
      },
      summary: asStr(candidate.summary),
      experience: asArr<ExperienceItem>(candidate.experience).map((item) => ({
        id: generateId('exp'),
        company: asStr(item?.company),
        role: asStr(item?.role),
        location: asStr(item?.location),
        startDate: asStr(item?.startDate),
        endDate: asStr(item?.endDate),
        current: Boolean(item?.current),
        bullets: Array.isArray(item?.bullets)
          ? item.bullets.filter((x): x is string => typeof x === 'string')
          : [],
      })),
      education: asArr<EducationItem>(candidate.education).map((item) => ({
        id: generateId('edu'),
        institution: asStr(item?.institution),
        degree: asStr(item?.degree),
        field: asStr(item?.field),
        location: asStr(item?.location),
        startDate: asStr(item?.startDate),
        endDate: asStr(item?.endDate),
        details: asStr(item?.details),
      })),
      projects: asArr<ProjectItem>(candidate.projects).map((item) => ({
        id: generateId('proj'),
        name: asStr(item?.name),
        subtitle: asStr(item?.subtitle),
        url: asStr(item?.url),
        date: asStr(item?.date),
        description: asStr(item?.description),
        highlights: Array.isArray(item?.highlights)
          ? item.highlights.filter((x): x is string => typeof x === 'string')
          : [],
      })),
      skills: asArr<SkillGroup>(candidate.skills).map((item) => ({
        id: generateId('sk'),
        category: asStr(item?.category),
        items: Array.isArray(item?.items)
          ? item.items.filter((x): x is string => typeof x === 'string')
          : [],
      })),
      sections: normalizeSections(asArr<SectionConfig>(candidate.sections)),
      design: {
        template:
          (candidate.design as Record<string, unknown> | undefined)?.template === 'modern' ||
          (candidate.design as Record<string, unknown> | undefined)?.template === 'compact'
            ? ((candidate.design as Record<string, unknown>).template as 'modern' | 'compact')
            : 'classic',
        accent:
          ['charcoal', 'navy', 'forest', 'burgundy', 'slate'].includes(
            asStr((candidate.design as Record<string, unknown> | undefined)?.accent)
          )
            ? (asStr((candidate.design as Record<string, unknown>).accent) as ResumeDocument['design']['accent'])
            : 'navy',
        fontPairing: ['hybrid', 'serif', 'sans'].includes(
          asStr((candidate.design as Record<string, unknown> | undefined)?.fontPairing)
        )
          ? (asStr((candidate.design as Record<string, unknown>).fontPairing) as ResumeDocument['design']['fontPairing'])
          : 'hybrid',
        paperSize:
          (candidate.design as Record<string, unknown> | undefined)?.paperSize === 'a4'
            ? 'a4'
            : 'letter',
        density: ['compact', 'balanced', 'airy'].includes(
          asStr((candidate.design as Record<string, unknown> | undefined)?.density)
        )
          ? (asStr((candidate.design as Record<string, unknown>).density) as ResumeDocument['design']['density'])
          : 'balanced',
      },
    };

    return { ok: true, resume: imported };
  } catch {
    return { ok: false, error: 'Could not read JSON file. Please check the file formatting.' };
  }
}

export function duplicateResume(source: ResumeDocument): ResumeDocument {
  const copy: ResumeDocument = JSON.parse(JSON.stringify(source));
  copy.id = generateId('res');
  copy.title = `${source.title} (Copy)`;
  copy.updatedAt = new Date().toISOString();
  return copy;
}

export function loadWorkspaceFromStorage(storageValue: string | null): ResumeWorkspaceState {
  if (!storageValue) return createInitialWorkspace();
  try {
    const parsed = JSON.parse(storageValue) as ResumeWorkspaceState;
    if (
      parsed &&
      Array.isArray(parsed.resumes) &&
      parsed.resumes.length > 0 &&
      typeof parsed.activeId === 'string'
    ) {
      const normalized = parsed.resumes.map((r) => ({
        ...r,
        sections: normalizeSections(r.sections),
      }));
      const activeExists = normalized.some((r) => r.id === parsed.activeId);
      return {
        activeId: activeExists ? parsed.activeId : normalized[0].id,
        resumes: normalized,
      };
    }
  } catch {
    // Fall back to fresh sample if stored JSON is corrupted
  }
  return createInitialWorkspace();
}

export function formatRelativeDate(isoString: string): string {
  const parsed = Date.parse(isoString);
  if (Number.isNaN(parsed)) return 'Recently';
  const diffSec = Math.max(0, Math.floor((Date.now() - parsed) / 1000));
  if (diffSec < 45) return 'Just now';
  if (diffSec < 3600) return `${Math.floor(diffSec / 60)}m ago`;
  if (diffSec < 86400) return `${Math.floor(diffSec / 3600)}h ago`;
  return new Date(parsed).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });
}
