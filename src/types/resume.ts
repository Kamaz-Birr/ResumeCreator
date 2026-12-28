export type TemplateId = 'classic' | 'modern' | 'compact';

export type FontPairingId = 'hybrid' | 'serif' | 'sans';

export type PaperSizeId = 'letter' | 'a4';

export type DensityId = 'compact' | 'balanced' | 'airy';

export type AccentColorId = 'charcoal' | 'navy' | 'forest' | 'burgundy' | 'slate';

export type SectionKey = 'summary' | 'experience' | 'education' | 'projects' | 'skills';

export interface BasicsInfo {
  fullName: string;
  headline: string;
  email: string;
  phone: string;
  location: string;
  website: string;
  linkedin: string;
  github: string;
  dateOfBirth?: string;
}

export interface ExperienceItem {
  id: string;
  company: string;
  role: string;
  location: string;
  startDate: string;
  endDate: string;
  current: boolean;
  bullets: string[];
}

export interface EducationItem {
  id: string;
  institution: string;
  degree: string;
  field: string;
  location: string;
  startDate: string;
  endDate: string;
  details: string;
}

export interface ProjectItem {
  id: string;
  name: string;
  subtitle: string;
  url: string;
  date: string;
  description: string;
  highlights: string[];
}

export interface SkillGroup {
  id: string;
  category: string;
  items: string[];
}

export interface DesignSettings {
  template: TemplateId;
  accent: AccentColorId;
  fontPairing: FontPairingId;
  paperSize: PaperSizeId;
  density: DensityId;
}

export interface SectionConfig {
  key: SectionKey;
  label: string;
  visible: boolean;
}

export interface ResumeDocument {
  id: string;
  title: string;
  updatedAt: string;
  basics: BasicsInfo;
  summary: string;
  experience: ExperienceItem[];
  education: EducationItem[];
  projects: ProjectItem[];
  skills: SkillGroup[];
  sections: SectionConfig[];
  design: DesignSettings;
}

export interface ResumeWorkspaceState {
  activeId: string;
  resumes: ResumeDocument[];
}

export interface ValidationIssue {
  field: string;
  message: string;
}

export interface ReadinessCheckItem {
  id: string;
  label: string;
  detail: string;
  passed: boolean;
}
