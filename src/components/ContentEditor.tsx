import { useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  ChevronDown,
  ChevronRight,
  Eye,
  EyeOff,
  Plus,
  Trash2,
} from 'lucide-react';
import type {
  EducationItem,
  ExperienceItem,
  ProjectItem,
  ResumeDocument,
  SectionKey,
  SkillGroup,
} from '../types/resume';
import {
  createEmptyEducation,
  createEmptyExperience,
  createEmptyProject,
  createEmptySkillGroup,
  formatSkillInputToList,
  isValidEmail,
  moveItem,
} from '../utils/resumeLogic';

type PanelSectionId = 'basics' | SectionKey;

interface ContentEditorProps {
  resume: ResumeDocument;
  onChange: (updater: (prev: ResumeDocument) => ResumeDocument) => void;
  focusBasicsTrigger?: number;
}

const inputBaseClass =
  'w-full rounded-lg border border-[#D4D7DD] bg-white px-3 py-2 text-sm text-[#18181B] placeholder:text-[#8E939E] transition-colors hover:border-[#A9AEB8] focus:border-[#1E3A5F] focus:outline-none focus:ring-2 focus:ring-[#1E3A5F]/15';

const labelBaseClass = 'mb-1 block text-xs font-medium text-[#4B505A]';

export function ContentEditor({ resume, onChange }: ContentEditorProps) {
  const [openSection, setOpenSection] = useState<PanelSectionId | null>('basics');
  const [skillDrafts, setSkillDrafts] = useState<Record<string, string>>({});

  const toggleSection = (id: PanelSectionId) => {
    setOpenSection((prev) => (prev === id ? null : id));
  };

  const updateBasics = <K extends keyof ResumeDocument['basics']>(
    key: K,
    value: ResumeDocument['basics'][K]
  ) => {
    onChange((prev) => ({
      ...prev,
      basics: { ...prev.basics, [key]: value },
    }));
  };

  const updateSectionMeta = (key: SectionKey, patch: { visible?: boolean; label?: string }) => {
    onChange((prev) => ({
      ...prev,
      sections: prev.sections.map((s) => (s.key === key ? { ...s, ...patch } : s)),
    }));
  };

  const moveSection = (index: number, direction: -1 | 1) => {
    onChange((prev) => ({
      ...prev,
      sections: moveItem(prev.sections, index, index + direction),
    }));
  };

  const emailInvalid = resume.basics.email.trim().length > 0 && !isValidEmail(resume.basics.email);

  // Experience helpers
  const updateExperience = (id: string, patch: Partial<ExperienceItem>) => {
    onChange((prev) => ({
      ...prev,
      experience: prev.experience.map((item) => (item.id === id ? { ...item, ...patch } : item)),
    }));
  };

  const addExperience = () => {
    onChange((prev) => ({
      ...prev,
      experience: [...prev.experience, createEmptyExperience()],
    }));
    setOpenSection('experience');
  };

  const removeExperience = (id: string) => {
    onChange((prev) => ({
      ...prev,
      experience: prev.experience.filter((item) => item.id !== id),
    }));
  };

  const moveExperience = (index: number, direction: -1 | 1) => {
    onChange((prev) => ({
      ...prev,
      experience: moveItem(prev.experience, index, index + direction),
    }));
  };

  // Education helpers
  const updateEducation = (id: string, patch: Partial<EducationItem>) => {
    onChange((prev) => ({
      ...prev,
      education: prev.education.map((item) => (item.id === id ? { ...item, ...patch } : item)),
    }));
  };

  const addEducation = () => {
    onChange((prev) => ({
      ...prev,
      education: [...prev.education, createEmptyEducation()],
    }));
    setOpenSection('education');
  };

  const removeEducation = (id: string) => {
    onChange((prev) => ({
      ...prev,
      education: prev.education.filter((item) => item.id !== id),
    }));
  };

  const moveEducation = (index: number, direction: -1 | 1) => {
    onChange((prev) => ({
      ...prev,
      education: moveItem(prev.education, index, index + direction),
    }));
  };

  // Project helpers
  const updateProject = (id: string, patch: Partial<ProjectItem>) => {
    onChange((prev) => ({
      ...prev,
      projects: prev.projects.map((item) => (item.id === id ? { ...item, ...patch } : item)),
    }));
  };

  const addProject = () => {
    onChange((prev) => ({
      ...prev,
      projects: [...prev.projects, createEmptyProject()],
    }));
    setOpenSection('projects');
  };

  const removeProject = (id: string) => {
    onChange((prev) => ({
      ...prev,
      projects: prev.projects.filter((item) => item.id !== id),
    }));
  };

  // Skill helpers
  const updateSkillGroup = (id: string, patch: Partial<SkillGroup>) => {
    onChange((prev) => ({
      ...prev,
      skills: prev.skills.map((item) => (item.id === id ? { ...item, ...patch } : item)),
    }));
  };

  const addSkillGroup = () => {
    const group = createEmptySkillGroup();
    onChange((prev) => ({
      ...prev,
      skills: [...prev.skills, group],
    }));
    setOpenSection('skills');
  };

  const removeSkillGroup = (id: string) => {
    setSkillDrafts((prev) => {
      const next = { ...prev };
      delete next[id];
      return next;
    });
    onChange((prev) => ({
      ...prev,
      skills: prev.skills.filter((item) => item.id !== id),
    }));
  };

  const renderSectionCount = (key: SectionKey): string => {
    switch (key) {
      case 'summary': {
        const words = resume.summary.trim().split(/\s+/).filter(Boolean).length;
        return words ? `${words} words` : 'Empty';
      }
      case 'experience':
        return `${resume.experience.length} ${resume.experience.length === 1 ? 'role' : 'roles'}`;
      case 'education':
        return `${resume.education.length} ${resume.education.length === 1 ? 'entry' : 'entries'}`;
      case 'projects':
        return `${resume.projects.length} ${resume.projects.length === 1 ? 'item' : 'items'}`;
      case 'skills':
        return `${resume.skills.length} ${resume.skills.length === 1 ? 'group' : 'groups'}`;
    }
  };

  return (
    <div className="divide-y divide-[#E8EAEF]">
      {/* Active resume title bar inside editor */}
      <div className="px-5 py-4">
        <label htmlFor="resume-doc-title" className={labelBaseClass}>
          Document Name
        </label>
        <input
          id="resume-doc-title"
          type="text"
          value={resume.title}
          onChange={(e) =>
            onChange((prev) => ({ ...prev, title: e.target.value }))
          }
          placeholder="e.g. Senior Designer — Acme Corp"
          className="w-full border-0 border-b border-transparent bg-transparent px-0 py-1 text-base font-semibold tracking-tight text-[#18181B] placeholder:text-[#A1A1AA] hover:border-[#D4D7DD] focus:border-[#1E3A5F] focus:outline-none"
        />
      </div>

      {/* Basics (always first) */}
      <section>
        <button
          type="button"
          onClick={() => toggleSection('basics')}
          aria-expanded={openSection === 'basics'}
          className="flex w-full items-center justify-between gap-3 px-5 py-3.5 text-left transition-colors hover:bg-[#F7F8FA]"
        >
          <div className="min-w-0">
            <h2 className="text-sm font-semibold text-[#18181B]">Contact & Header</h2>
            <p className="truncate text-xs text-[#646873]">
              {resume.basics.fullName.trim() || 'Add your name and contact details'}
            </p>
          </div>
          {openSection === 'basics' ? (
            <ChevronDown className="h-4 w-4 shrink-0 text-[#646873]" aria-hidden="true" />
          ) : (
            <ChevronRight className="h-4 w-4 shrink-0 text-[#646873]" aria-hidden="true" />
          )}
        </button>

        {openSection === 'basics' && (
          <div className="space-y-3.5 px-5 pb-5">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label htmlFor="fullName" className={labelBaseClass}>
                  Full Name
                </label>
                <input
                  id="fullName"
                  type="text"
                  value={resume.basics.fullName}
                  onChange={(e) => updateBasics('fullName', e.target.value)}
                  placeholder="Alex Rivera"
                  className={inputBaseClass}
                />
                {!resume.basics.fullName.trim() && (
                  <p className="mt-1 text-xs text-[#9A3412]">
                    Required for the top of your resume.
                  </p>
                )}
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="headline" className={labelBaseClass}>
                  Role Title / Headline
                </label>
                <input
                  id="headline"
                  type="text"
                  value={resume.basics.headline}
                  onChange={(e) => updateBasics('headline', e.target.value)}
                  placeholder="Senior Software Engineer"
                  className={inputBaseClass}
                />
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="email" className={labelBaseClass}>
                  Email
                </label>
                <input
                  id="email"
                  type="email"
                  value={resume.basics.email}
                  onChange={(e) => updateBasics('email', e.target.value)}
                  placeholder="alex@example.com"
                  aria-invalid={emailInvalid}
                  className={`${inputBaseClass} ${emailInvalid ? 'border-[#DC2626]' : ''}`}
                />
                {emailInvalid && (
                  <p className="mt-1 text-xs text-[#B91C1C]">
                    Please enter a valid email address.
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="phone" className={labelBaseClass}>
                  Phone
                </label>
                <input
                  id="phone"
                  type="tel"
                  value={resume.basics.phone}
                  onChange={(e) => updateBasics('phone', e.target.value)}
                  placeholder="+1 (555) 010-2040"
                  className={inputBaseClass}
                />
              </div>

              <div>
                <label htmlFor="location" className={labelBaseClass}>
                  Location
                </label>
                <input
                  id="location"
                  type="text"
                  value={resume.basics.location}
                  onChange={(e) => updateBasics('location', e.target.value)}
                  placeholder="Chicago, IL"
                  className={inputBaseClass}
                />
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="website" className={labelBaseClass}>
                  Website / Portfolio
                </label>
                <input
                  id="website"
                  type="text"
                  value={resume.basics.website}
                  onChange={(e) => updateBasics('website', e.target.value)}
                  placeholder="yourname.com"
                  className={inputBaseClass}
                />
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="linkedin" className={labelBaseClass}>
                  LinkedIn
                </label>
                <input
                  id="linkedin"
                  type="text"
                  value={resume.basics.linkedin}
                  onChange={(e) => updateBasics('linkedin', e.target.value)}
                  placeholder="linkedin.com/in/yourname"
                  className={inputBaseClass}
                />
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="github" className={labelBaseClass}>
                  GitHub (optional)
                </label>
                <input
                  id="github"
                  type="text"
                  value={resume.basics.github}
                  onChange={(e) => updateBasics('github', e.target.value)}
                  placeholder="github.com/yourname"
                  className={inputBaseClass}
                />
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="dateOfBirth" className={labelBaseClass}>
                  Date of Birth (optional)
                </label>
                <input
                  id="dateOfBirth"
                  type="text"
                  value={resume.basics.dateOfBirth ?? ''}
                  onChange={(e) => updateBasics('dateOfBirth', e.target.value)}
                  placeholder="e.g. 19.09.1983"
                  className={inputBaseClass}
                />
              </div>
            </div>
          </div>
        )}
      </section>

      {/* Reorderable content sections */}
      {resume.sections.map((section, sectionIndex) => {
        const isOpen = openSection === section.key;
        return (
          <section key={section.key}>
            <div className="flex items-center justify-between gap-2 px-5 py-3 transition-colors hover:bg-[#F7F8FA]">
              <button
                type="button"
                onClick={() => toggleSection(section.key)}
                aria-expanded={isOpen}
                className="flex min-w-0 flex-1 items-center gap-2 py-0.5 text-left"
              >
                {isOpen ? (
                  <ChevronDown className="h-4 w-4 shrink-0 text-[#646873]" aria-hidden="true" />
                ) : (
                  <ChevronRight className="h-4 w-4 shrink-0 text-[#646873]" aria-hidden="true" />
                )}
                <div className="min-w-0">
                  <span
                    className={`block truncate text-sm font-semibold ${
                      section.visible ? 'text-[#18181B]' : 'text-[#8E939E] line-through'
                    }`}
                  >
                    {section.label}
                  </span>
                  <span className="block text-xs text-[#646873] tabular-nums">
                    {renderSectionCount(section.key)}
                    {!section.visible && ' · Hidden'}
                  </span>
                </div>
              </button>

              <div className="flex shrink-0 items-center gap-0.5">
                <button
                  type="button"
                  onClick={() => moveSection(sectionIndex, -1)}
                  disabled={sectionIndex === 0}
                  aria-label={`Move ${section.label} section up`}
                  className="rounded-md p-1.5 text-[#646873] transition-colors hover:bg-[#E8EAEF] hover:text-[#18181B] disabled:opacity-30 disabled:hover:bg-transparent"
                >
                  <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => moveSection(sectionIndex, 1)}
                  disabled={sectionIndex === resume.sections.length - 1}
                  aria-label={`Move ${section.label} section down`}
                  className="rounded-md p-1.5 text-[#646873] transition-colors hover:bg-[#E8EAEF] hover:text-[#18181B] disabled:opacity-30 disabled:hover:bg-transparent"
                >
                  <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    updateSectionMeta(section.key, { visible: !section.visible })
                  }
                  aria-label={
                    section.visible
                      ? `Hide ${section.label} section`
                      : `Show ${section.label} section`
                  }
                  className="rounded-md p-1.5 text-[#646873] transition-colors hover:bg-[#E8EAEF] hover:text-[#18181B]"
                >
                  {section.visible ? (
                    <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                  ) : (
                    <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                </button>
              </div>
            </div>

            {isOpen && (
              <div className="space-y-4 px-5 pt-1 pb-5">
                {/* Optional rename heading */}
                <div>
                  <label htmlFor={`heading-${section.key}`} className={labelBaseClass}>
                    Section Heading
                  </label>
                  <input
                    id={`heading-${section.key}`}
                    type="text"
                    value={section.label}
                    onChange={(e) =>
                      updateSectionMeta(section.key, { label: e.target.value })
                    }
                    className={inputBaseClass}
                  />
                </div>

                {/* Summary body */}
                {section.key === 'summary' && (
                  <div>
                    <label htmlFor="summary-text" className={labelBaseClass}>
                      Professional Overview
                    </label>
                    <textarea
                      id="summary-text"
                      rows={5}
                      value={resume.summary}
                      onChange={(e) =>
                        onChange((prev) => ({ ...prev, summary: e.target.value }))
                      }
                      placeholder="Summarize your years of experience, core strengths, and the measurable outcomes you deliver."
                      className={`${inputBaseClass} resize-y leading-relaxed`}
                    />
                    <p className="mt-1.5 text-xs text-[#646873] tabular-nums">
                      Aim for 2–4 concise sentences (40–70 words). Current:{' '}
                      {resume.summary.trim().split(/\s+/).filter(Boolean).length} words.
                    </p>
                  </div>
                )}

                {/* Experience body */}
                {section.key === 'experience' && (
                  <div className="space-y-5">
                    {resume.experience.length === 0 && (
                      <p className="py-2 text-sm text-[#646873]">
                        No work experience entries yet. Add your most recent role first.
                      </p>
                    )}

                    {resume.experience.map((item, idx) => (
                      <div
                        key={item.id}
                        className="space-y-3 border-t border-[#ECEEF2] pt-4 first:border-t-0 first:pt-1"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-semibold text-[#18181B]">
                            {item.role.trim() || item.company.trim() || `Role ${idx + 1}`}
                          </span>
                          <div className="flex items-center gap-0.5">
                            <button
                              type="button"
                              onClick={() => moveExperience(idx, -1)}
                              disabled={idx === 0}
                              aria-label={`Move ${item.role || `Role ${idx + 1}`} up`}
                              className="rounded-md p-1 text-[#646873] hover:bg-[#F4F5F7] hover:text-[#18181B] disabled:opacity-30"
                            >
                              <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                            <button
                              type="button"
                              onClick={() => moveExperience(idx, 1)}
                              disabled={idx === resume.experience.length - 1}
                              aria-label={`Move ${item.role || `Role ${idx + 1}`} down`}
                              className="rounded-md p-1 text-[#646873] hover:bg-[#F4F5F7] hover:text-[#18181B] disabled:opacity-30"
                            >
                              <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                            <button
                              type="button"
                              onClick={() => removeExperience(item.id)}
                              aria-label={`Delete experience '${item.role || item.company || `Role ${idx + 1}`}'`}
                              className="rounded-md p-1 text-[#646873] hover:bg-[#FEE2E2] hover:text-[#B91C1C]"
                            >
                              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                          <div>
                            <label htmlFor={`exp-role-${item.id}`} className={labelBaseClass}>
                              Job Title
                            </label>
                            <input
                              id={`exp-role-${item.id}`}
                              type="text"
                              value={item.role}
                              onChange={(e) =>
                                updateExperience(item.id, { role: e.target.value })
                              }
                              placeholder="Product Manager"
                              className={inputBaseClass}
                            />
                          </div>
                          <div>
                            <label htmlFor={`exp-company-${item.id}`} className={labelBaseClass}>
                              Company
                            </label>
                            <input
                              id={`exp-company-${item.id}`}
                              type="text"
                              value={item.company}
                              onChange={(e) =>
                                updateExperience(item.id, { company: e.target.value })
                              }
                              placeholder="Acme Inc."
                              className={inputBaseClass}
                            />
                          </div>
                          <div>
                            <label htmlFor={`exp-start-${item.id}`} className={labelBaseClass}>
                              Start Date
                            </label>
                            <input
                              id={`exp-start-${item.id}`}
                              type="text"
                              value={item.startDate}
                              onChange={(e) =>
                                updateExperience(item.id, { startDate: e.target.value })
                              }
                              placeholder="Jan 2022"
                              className={inputBaseClass}
                            />
                          </div>
                          <div>
                            <label htmlFor={`exp-end-${item.id}`} className={labelBaseClass}>
                              End Date
                            </label>
                            <input
                              id={`exp-end-${item.id}`}
                              type="text"
                              value={item.current ? 'Present' : item.endDate}
                              disabled={item.current}
                              onChange={(e) =>
                                updateExperience(item.id, { endDate: e.target.value })
                              }
                              placeholder="Dec 2025"
                              className={`${inputBaseClass} disabled:bg-[#F4F5F7] disabled:text-[#646873]`}
                            />
                          </div>
                          <div>
                            <label htmlFor={`exp-loc-${item.id}`} className={labelBaseClass}>
                              Location
                            </label>
                            <input
                              id={`exp-loc-${item.id}`}
                              type="text"
                              value={item.location}
                              onChange={(e) =>
                                updateExperience(item.id, { location: e.target.value })
                              }
                              placeholder="Remote or City"
                              className={inputBaseClass}
                            />
                          </div>
                          <div className="flex items-end pb-2">
                            <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-[#3F3F46]">
                              <input
                                type="checkbox"
                                checked={item.current}
                                onChange={(e) =>
                                  updateExperience(item.id, {
                                    current: e.target.checked,
                                    endDate: e.target.checked ? 'Present' : '',
                                  })
                                }
                                className="h-4 w-4 rounded border-[#D4D7DD] accent-[#1E3A5F]"
                              />
                              I currently work here
                            </label>
                          </div>
                        </div>

                        {/* Achievement bullets */}
                        <div className="space-y-2">
                          <span className={labelBaseClass}>Key Achievements</span>
                          {item.bullets.map((bullet, bIdx) => (
                            <div key={bIdx} className="flex items-start gap-2">
                              <textarea
                                rows={2}
                                value={bullet}
                                aria-label={`Bullet ${bIdx + 1} for ${item.role || `Role ${idx + 1}`}`}
                                onChange={(e) => {
                                  const next = item.bullets.slice();
                                  next[bIdx] = e.target.value;
                                  updateExperience(item.id, { bullets: next });
                                }}
                                placeholder="Start with an action verb and quantify the impact..."
                                className={`${inputBaseClass} resize-y text-[13px] leading-snug`}
                              />
                              <button
                                type="button"
                                onClick={() => {
                                  const next = item.bullets.filter((_, i) => i !== bIdx);
                                  updateExperience(item.id, { bullets: next });
                                }}
                                aria-label={`Remove bullet ${bIdx + 1}`}
                                className="mt-1.5 shrink-0 rounded-md p-1.5 text-[#8E939E] hover:bg-[#FEE2E2] hover:text-[#B91C1C]"
                              >
                                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                              </button>
                            </div>
                          ))}
                          <button
                            type="button"
                            onClick={() =>
                              updateExperience(item.id, {
                                bullets: [...item.bullets, ''],
                              })
                            }
                            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#1E3A5F] hover:underline"
                          >
                            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                            Add Bullet
                          </button>
                        </div>
                      </div>
                    ))}

                    <button
                      type="button"
                      onClick={addExperience}
                      className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-dashed border-[#C7CBD4] bg-[#FAFBFD] px-4 py-2.5 text-xs font-medium text-[#1E3A5F] transition-colors hover:border-[#1E3A5F] hover:bg-[#F0F4F8]"
                    >
                      <Plus className="h-4 w-4" aria-hidden="true" />
                      Add Role
                    </button>
                  </div>
                )}

                {/* Projects body */}
                {section.key === 'projects' && (
                  <div className="space-y-5">
                    {resume.projects.length === 0 && (
                      <p className="py-2 text-sm text-[#646873]">
                        Highlight notable launches, case studies, or open-source work.
                      </p>
                    )}

                    {resume.projects.map((proj, idx) => (
                      <div
                        key={proj.id}
                        className="space-y-3 border-t border-[#ECEEF2] pt-4 first:border-t-0 first:pt-1"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-semibold text-[#18181B]">
                            {proj.name.trim() || `Project ${idx + 1}`}
                          </span>
                          <button
                            type="button"
                            onClick={() => removeProject(proj.id)}
                            aria-label={`Delete project '${proj.name || `Project ${idx + 1}`}'`}
                            className="rounded-md p-1 text-[#646873] hover:bg-[#FEE2E2] hover:text-[#B91C1C]"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </div>

                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                          <div>
                            <label htmlFor={`proj-name-${proj.id}`} className={labelBaseClass}>
                              Project Name
                            </label>
                            <input
                              id={`proj-name-${proj.id}`}
                              type="text"
                              value={proj.name}
                              onChange={(e) => updateProject(proj.id, { name: e.target.value })}
                              placeholder="Design Token CLI"
                              className={inputBaseClass}
                            />
                          </div>
                          <div>
                            <label htmlFor={`proj-date-${proj.id}`} className={labelBaseClass}>
                              Year / Date
                            </label>
                            <input
                              id={`proj-date-${proj.id}`}
                              type="text"
                              value={proj.date}
                              onChange={(e) => updateProject(proj.id, { date: e.target.value })}
                              placeholder="2025"
                              className={inputBaseClass}
                            />
                          </div>
                          <div className="sm:col-span-2">
                            <label htmlFor={`proj-sub-${proj.id}`} className={labelBaseClass}>
                              Short Subtitle
                            </label>
                            <input
                              id={`proj-sub-${proj.id}`}
                              type="text"
                              value={proj.subtitle}
                              onChange={(e) =>
                                updateProject(proj.id, { subtitle: e.target.value })
                              }
                              placeholder="Open-source accessibility utility"
                              className={inputBaseClass}
                            />
                          </div>
                          <div className="sm:col-span-2">
                            <label htmlFor={`proj-url-${proj.id}`} className={labelBaseClass}>
                              Link (optional)
                            </label>
                            <input
                              id={`proj-url-${proj.id}`}
                              type="text"
                              value={proj.url}
                              onChange={(e) => updateProject(proj.id, { url: e.target.value })}
                              placeholder="github.com/you/project"
                              className={inputBaseClass}
                            />
                          </div>
                          <div className="sm:col-span-2">
                            <label htmlFor={`proj-desc-${proj.id}`} className={labelBaseClass}>
                              Summary
                            </label>
                            <textarea
                              id={`proj-desc-${proj.id}`}
                              rows={2}
                              value={proj.description}
                              onChange={(e) =>
                                updateProject(proj.id, { description: e.target.value })
                              }
                              placeholder="What did you build and what changed as a result?"
                              className={`${inputBaseClass} resize-y`}
                            />
                          </div>
                        </div>
                      </div>
                    ))}

                    <button
                      type="button"
                      onClick={addProject}
                      className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-dashed border-[#C7CBD4] bg-[#FAFBFD] px-4 py-2.5 text-xs font-medium text-[#1E3A5F] transition-colors hover:border-[#1E3A5F] hover:bg-[#F0F4F8]"
                    >
                      <Plus className="h-4 w-4" aria-hidden="true" />
                      Add Project
                    </button>
                  </div>
                )}

                {/* Education body */}
                {section.key === 'education' && (
                  <div className="space-y-5">
                    {resume.education.length === 0 && (
                      <p className="py-2 text-sm text-[#646873]">
                        Add your degree, bootcamp, or relevant certification.
                      </p>
                    )}

                    {resume.education.map((edu, idx) => (
                      <div
                        key={edu.id}
                        className="space-y-3 border-t border-[#ECEEF2] pt-4 first:border-t-0 first:pt-1"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-semibold text-[#18181B]">
                            {edu.institution.trim() || `Education ${idx + 1}`}
                          </span>
                          <div className="flex items-center gap-0.5">
                            <button
                              type="button"
                              onClick={() => moveEducation(idx, -1)}
                              disabled={idx === 0}
                              aria-label={`Move ${edu.institution || `Education ${idx + 1}`} up`}
                              className="rounded-md p-1 text-[#646873] hover:bg-[#F4F5F7] hover:text-[#18181B] disabled:opacity-30"
                            >
                              <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                            <button
                              type="button"
                              onClick={() => moveEducation(idx, 1)}
                              disabled={idx === resume.education.length - 1}
                              aria-label={`Move ${edu.institution || `Education ${idx + 1}`} down`}
                              className="rounded-md p-1 text-[#646873] hover:bg-[#F4F5F7] hover:text-[#18181B] disabled:opacity-30"
                            >
                              <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                            <button
                              type="button"
                              onClick={() => removeEducation(edu.id)}
                              aria-label={`Delete education '${edu.institution || `Education ${idx + 1}`}'`}
                              className="rounded-md p-1 text-[#646873] hover:bg-[#FEE2E2] hover:text-[#B91C1C]"
                            >
                              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                          <div className="sm:col-span-2">
                            <label htmlFor={`edu-inst-${edu.id}`} className={labelBaseClass}>
                              School / Institution
                            </label>
                            <input
                              id={`edu-inst-${edu.id}`}
                              type="text"
                              value={edu.institution}
                              onChange={(e) =>
                                updateEducation(edu.id, { institution: e.target.value })
                              }
                              placeholder="University of Michigan"
                              className={inputBaseClass}
                            />
                          </div>
                          <div>
                            <label htmlFor={`edu-degree-${edu.id}`} className={labelBaseClass}>
                              Degree
                            </label>
                            <input
                              id={`edu-degree-${edu.id}`}
                              type="text"
                              value={edu.degree}
                              onChange={(e) =>
                                updateEducation(edu.id, { degree: e.target.value })
                              }
                              placeholder="B.S."
                              className={inputBaseClass}
                            />
                          </div>
                          <div>
                            <label htmlFor={`edu-field-${edu.id}`} className={labelBaseClass}>
                              Field of Study
                            </label>
                            <input
                              id={`edu-field-${edu.id}`}
                              type="text"
                              value={edu.field}
                              onChange={(e) =>
                                updateEducation(edu.id, { field: e.target.value })
                              }
                              placeholder="Computer Science"
                              className={inputBaseClass}
                            />
                          </div>
                          <div>
                            <label htmlFor={`edu-start-${edu.id}`} className={labelBaseClass}>
                              Start Year
                            </label>
                            <input
                              id={`edu-start-${edu.id}`}
                              type="text"
                              value={edu.startDate}
                              onChange={(e) =>
                                updateEducation(edu.id, { startDate: e.target.value })
                              }
                              placeholder="2016"
                              className={inputBaseClass}
                            />
                          </div>
                          <div>
                            <label htmlFor={`edu-end-${edu.id}`} className={labelBaseClass}>
                              Graduation Year
                            </label>
                            <input
                              id={`edu-end-${edu.id}`}
                              type="text"
                              value={edu.endDate}
                              onChange={(e) =>
                                updateEducation(edu.id, { endDate: e.target.value })
                              }
                              placeholder="2020"
                              className={inputBaseClass}
                            />
                          </div>
                          <div className="sm:col-span-2">
                            <label htmlFor={`edu-details-${edu.id}`} className={labelBaseClass}>
                              Honors / Coursework (optional)
                            </label>
                            <input
                              id={`edu-details-${edu.id}`}
                              type="text"
                              value={edu.details}
                              onChange={(e) =>
                                updateEducation(edu.id, { details: e.target.value })
                              }
                              placeholder="Magna Cum Laude · GPA 3.8"
                              className={inputBaseClass}
                            />
                          </div>
                        </div>
                      </div>
                    ))}

                    <button
                      type="button"
                      onClick={addEducation}
                      className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-dashed border-[#C7CBD4] bg-[#FAFBFD] px-4 py-2.5 text-xs font-medium text-[#1E3A5F] transition-colors hover:border-[#1E3A5F] hover:bg-[#F0F4F8]"
                    >
                      <Plus className="h-4 w-4" aria-hidden="true" />
                      Add Education
                    </button>
                  </div>
                )}

                {/* Skills body */}
                {section.key === 'skills' && (
                  <div className="space-y-4">
                    {resume.skills.length === 0 && (
                      <p className="py-2 text-sm text-[#646873]">
                        Group related skills together (for example: Languages, Tools, Design).
                      </p>
                    )}

                    {resume.skills.map((group, idx) => {
                      const rawValue =
                        skillDrafts[group.id] !== undefined
                          ? skillDrafts[group.id]
                          : group.items.join(', ');
                      return (
                        <div
                          key={group.id}
                          className="space-y-2.5 border-t border-[#ECEEF2] pt-4 first:border-t-0 first:pt-1"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-semibold text-[#18181B]">
                              {group.category.trim() || `Skill Group ${idx + 1}`}
                            </span>
                            <button
                              type="button"
                              onClick={() => removeSkillGroup(group.id)}
                              aria-label={`Delete skill group '${group.category || `Skill Group ${idx + 1}`}'`}
                              className="rounded-md p-1 text-[#646873] hover:bg-[#FEE2E2] hover:text-[#B91C1C]"
                            >
                              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                          </div>

                          <div>
                            <label htmlFor={`sk-cat-${group.id}`} className={labelBaseClass}>
                              Category
                            </label>
                            <input
                              id={`sk-cat-${group.id}`}
                              type="text"
                              value={group.category}
                              onChange={(e) =>
                                updateSkillGroup(group.id, { category: e.target.value })
                              }
                              placeholder="Technical Skills"
                              className={inputBaseClass}
                            />
                          </div>

                          <div>
                            <label htmlFor={`sk-items-${group.id}`} className={labelBaseClass}>
                              Skills (separate with commas)
                            </label>
                            <textarea
                              id={`sk-items-${group.id}`}
                              rows={2}
                              value={rawValue}
                              onChange={(e) => {
                                const text = e.target.value;
                                setSkillDrafts((prev) => ({ ...prev, [group.id]: text }));
                                updateSkillGroup(group.id, {
                                  items: formatSkillInputToList(text),
                                });
                              }}
                              onBlur={() => {
                                setSkillDrafts((prev) => {
                                  const next = { ...prev };
                                  delete next[group.id];
                                  return next;
                                });
                              }}
                              placeholder="TypeScript, React, SQL, System Design"
                              className={`${inputBaseClass} resize-y`}
                            />
                          </div>
                        </div>
                      );
                    })}

                    <button
                      type="button"
                      onClick={addSkillGroup}
                      className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-dashed border-[#C7CBD4] bg-[#FAFBFD] px-4 py-2.5 text-xs font-medium text-[#1E3A5F] transition-colors hover:border-[#1E3A5F] hover:bg-[#F0F4F8]"
                    >
                      <Plus className="h-4 w-4" aria-hidden="true" />
                      Add Skill Group
                    </button>
                  </div>
                )}
              </div>
            )}
          </section>
        );
      })}
    </div>
  );
}
