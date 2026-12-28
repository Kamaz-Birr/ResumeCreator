import { FileText } from 'lucide-react';
import { getAccentMeta, getDensityMeta, getPaperMeta } from '../data/sampleResume';
import type { ResumeDocument, SectionKey } from '../types/resume';
import { formatUrlDisplay, formatUrlHref, getLinkDisplayLabel, isResumeEmpty } from '../utils/resumeLogic';

interface ResumePreviewProps {
  resume: ResumeDocument;
  scale: number;
  onStartEditing?: () => void;
  onLoadSample?: () => void;
}

function getDateRange(start: string, end: string, current?: boolean): string {
  const s = start.trim();
  const e = current ? 'Present' : end.trim();
  if (s && e) return `${s} – ${e}`;
  return s || e;
}

function formatContactItems(basics: ResumeDocument['basics']) {
  const items: Array<{ label: string; href?: string }> = [];
  if (basics.location.trim()) items.push({ label: basics.location.trim() });
  if (basics.email.trim()) {
    items.push({ label: basics.email.trim(), href: `mailto:${basics.email.trim()}` });
  }
  if (basics.phone.trim()) {
    items.push({ label: basics.phone.trim(), href: `tel:${basics.phone.trim()}` });
  }
  if (basics.website.trim()) {
    items.push({
      label: getLinkDisplayLabel(basics.website),
      href: formatUrlHref(basics.website),
    });
  }
  if (basics.linkedin.trim()) {
    items.push({
      label: formatUrlDisplay(basics.linkedin),
      href: formatUrlHref(basics.linkedin),
    });
  }
  if (basics.github.trim()) {
    items.push({
      label: formatUrlDisplay(basics.github),
      href: formatUrlHref(basics.github),
    });
  }
  if (basics.dateOfBirth?.trim()) {
    items.push({ label: `DOB ${basics.dateOfBirth.trim()}` });
  }
  return items;
}

export function ResumePreview({
  resume,
  scale,
  onStartEditing,
  onLoadSample,
}: ResumePreviewProps) {
  const accent = getAccentMeta(resume.design.accent);
  const paper = getPaperMeta(resume.design.paperSize);
  const density = getDensityMeta(resume.design.density);
  const template = resume.design.template;
  const empty = isResumeEmpty(resume);

  const headingFontClass =
    resume.design.fontPairing === 'sans' ? 'resume-font-sans' : 'resume-font-serif';
  const bodyFontClass =
    resume.design.fontPairing === 'serif' ? 'resume-font-serif' : 'resume-font-sans';

  const contactItems = formatContactItems(resume.basics);
  const visibleSections = resume.sections.filter((s) => s.visible);

  const sectionHasContent = (key: SectionKey): boolean => {
    switch (key) {
      case 'summary':
        return resume.summary.trim().length > 0;
      case 'experience':
        return resume.experience.some(
          (item) =>
            item.company.trim() ||
            item.role.trim() ||
            item.bullets.some((b) => b.trim().length > 0)
        );
      case 'projects':
        return resume.projects.some(
          (item) => item.name.trim() || item.description.trim() || item.highlights.some((h) => h.trim())
        );
      case 'education':
        return resume.education.some(
          (item) => item.institution.trim() || item.degree.trim() || item.field.trim()
        );
      case 'skills':
        return resume.skills.some(
          (group) => group.category.trim() || group.items.some((i) => i.trim().length > 0)
        );
    }
  };

  const renderSectionHeading = (label: string) => {
    if (template === 'classic') {
      return (
        <h2
          className={`${headingFontClass} mb-2.5 border-b pb-1 text-[13px] font-semibold tracking-[0.04em]`}
          style={{
            color: accent.hex,
            borderColor: '#D4D7DD',
          }}
        >
          {label}
        </h2>
      );
    }

    if (template === 'modern') {
      return (
        <div className="mb-2.5 flex items-center gap-3">
          <h2
            className={`${headingFontClass} shrink-0 text-[12.5px] font-semibold tracking-[0.02em]`}
            style={{ color: accent.hex }}
          >
            {label}
          </h2>
          <span
            aria-hidden="true"
            className="h-px flex-1"
            style={{ backgroundColor: `${accent.ruleHex}38` }}
          />
        </div>
      );
    }

    return (
      <h2
        className={`${headingFontClass} mb-2 border-b pb-0.5 text-[12px] font-semibold tracking-[0.03em]`}
        style={{
          color: accent.hex,
          borderColor: `${accent.ruleHex}45`,
        }}
      >
        {label}
      </h2>
    );
  };

  const renderSectionBody = (key: SectionKey, label: string) => {
    if (!sectionHasContent(key)) return null;

    if (key === 'summary') {
      return (
        <section
          key={key}
          className="print-avoid-break"
          style={{ marginTop: `${density.sectionGapPx}px` }}
        >
          {renderSectionHeading(label)}
          <p className="text-[#27272A]">{resume.summary.trim()}</p>
        </section>
      );
    }

    if (key === 'experience') {
      return (
        <section key={key} style={{ marginTop: `${density.sectionGapPx}px` }}>
          {renderSectionHeading(label)}
          <div style={{ display: 'flex', flexDirection: 'column', gap: `${density.itemGapPx}px` }}>
            {resume.experience.map((item) => {
              const range = getDateRange(item.startDate, item.endDate, item.current);
              const metaParts = [item.company.trim(), item.location.trim()].filter(Boolean);
              const bullets = item.bullets.filter((b) => b.trim().length > 0);
              return (
                <article key={item.id} className="print-avoid-break">
                  <div className="flex items-baseline justify-between gap-4">
                    <div className="min-w-0">
                      <h3 className="font-semibold text-[#18181B]">
                        {item.role.trim() || 'Role Title'}
                      </h3>
                      {metaParts.length > 0 && (
                        <p className="text-[#4B505A]">
                          {metaParts.join(' · ')}
                        </p>
                      )}
                    </div>
                    {range && (
                      <span className="shrink-0 text-right text-[0.92em] text-[#52525B] tabular-nums">
                        {range}
                      </span>
                    )}
                  </div>
                  {bullets.length > 0 && (
                    <ul className="mt-1.5 list-disc space-y-1 pl-4 text-[#27272A] marker:text-[#8E939E]">
                      {bullets.map((bullet, idx) => (
                        <li key={idx} className="pl-0.5">
                          {bullet.trim()}
                        </li>
                      ))}
                    </ul>
                  )}
                </article>
              );
            })}
          </div>
        </section>
      );
    }

    if (key === 'projects') {
      return (
        <section key={key} style={{ marginTop: `${density.sectionGapPx}px` }}>
          {renderSectionHeading(label)}
          <div style={{ display: 'flex', flexDirection: 'column', gap: `${density.itemGapPx}px` }}>
            {resume.projects.map((proj) => {
              const highlights = proj.highlights.filter((h) => h.trim().length > 0);
              return (
                <article key={proj.id} className="print-avoid-break">
                  <div className="flex items-baseline justify-between gap-4">
                    <div className="min-w-0">
                      <h3 className="font-semibold text-[#18181B]">
                        {proj.name.trim() || 'Project Name'}
                        {proj.subtitle.trim() && (
                          <span className="font-normal text-[#4B505A]">
                            {' '}
                            · {proj.subtitle.trim()}
                          </span>
                        )}
                      </h3>
                    </div>
                    <div className="flex shrink-0 items-baseline gap-2 text-[0.92em] text-[#52525B] tabular-nums">
                      {proj.url.trim() && (
                        <a
                          href={formatUrlHref(proj.url)}
                          target="_blank"
                          rel="noreferrer"
                          className="underline decoration-[#D4D7DD] underline-offset-2"
                          style={{ color: accent.hex }}
                        >
                          {formatUrlDisplay(proj.url)}
                        </a>
                      )}
                      {proj.url.trim() && proj.date.trim() && <span aria-hidden="true">·</span>}
                      {proj.date.trim() && <span>{proj.date.trim()}</span>}
                    </div>
                  </div>
                  {proj.description.trim() && (
                    <p className="mt-1 text-[#27272A]">{proj.description.trim()}</p>
                  )}
                  {highlights.length > 0 && (
                    <ul className="mt-1 list-disc space-y-0.5 pl-4 text-[#27272A] marker:text-[#8E939E]">
                      {highlights.map((h, idx) => (
                        <li key={idx}>{h.trim()}</li>
                      ))}
                    </ul>
                  )}
                </article>
              );
            })}
          </div>
        </section>
      );
    }

    if (key === 'education') {
      return (
        <section
          key={key}
          className="print-avoid-break"
          style={{ marginTop: `${density.sectionGapPx}px` }}
        >
          {renderSectionHeading(label)}
          <div style={{ display: 'flex', flexDirection: 'column', gap: `${density.itemGapPx}px` }}>
            {resume.education.map((edu) => {
              const range = getDateRange(edu.startDate, edu.endDate);
              const degreeLine = [edu.degree.trim(), edu.field.trim()].filter(Boolean).join(' in ');
              return (
                <article key={edu.id}>
                  <div className="flex items-baseline justify-between gap-4">
                    <div className="min-w-0">
                      <h3 className="font-semibold text-[#18181B]">
                        {edu.institution.trim() || 'Institution'}
                      </h3>
                      {(degreeLine || edu.location.trim()) && (
                        <p className="text-[#4B505A]">
                          {[degreeLine, edu.location.trim()].filter(Boolean).join(' · ')}
                        </p>
                      )}
                    </div>
                    {range && (
                      <span className="shrink-0 text-right text-[0.92em] text-[#52525B] tabular-nums">
                        {range}
                      </span>
                    )}
                  </div>
                  {edu.details.trim() && (
                    <p className="mt-1 text-[#3F3F46]">{edu.details.trim()}</p>
                  )}
                </article>
              );
            })}
          </div>
        </section>
      );
    }

    if (key === 'skills') {
      return (
        <section
          key={key}
          className="print-avoid-break"
          style={{ marginTop: `${density.sectionGapPx}px` }}
        >
          {renderSectionHeading(label)}
          <div className="space-y-1.5">
            {resume.skills.map((group) => {
              const items = group.items.filter((i) => i.trim().length > 0);
              if (!group.category.trim() && items.length === 0) return null;
              return (
                <p key={group.id} className="text-[#27272A]">
                  {group.category.trim() && (
                    <span className="font-semibold text-[#18181B]">
                      {group.category.trim()}:{' '}
                    </span>
                  )}
                  <span>{items.join(', ')}</span>
                </p>
              );
            })}
          </div>
        </section>
      );
    }

    return null;
  };

  // Compact layout pairs Education & Skills side by side when both are visible and present
  const shouldPairCompactFooter =
    template === 'compact' &&
    visibleSections.some((s) => s.key === 'education') &&
    visibleSections.some((s) => s.key === 'skills') &&
    sectionHasContent('education') &&
    sectionHasContent('skills');

  const scaledWidth = Math.round(paper.widthPx * scale);
  const scaledMinHeight = Math.round(paper.heightPx * scale);

  return (
    <div
      className="print-reset relative mx-auto transition-[width,height] duration-150"
      style={{
        width: `${scaledWidth}px`,
        minHeight: `${scaledMinHeight}px`,
      }}
    >
      <article
        id="resume-print-root"
        data-testid="resume-paper"
        data-template={template}
        data-paper={resume.design.paperSize}
        aria-label="Live resume preview"
        className={`${bodyFontClass} ${density.paddingClass} origin-top-left bg-white text-[#18181B] shadow-[0_1px_3px_rgba(15,23,42,0.08),0_10px_28px_rgba(15,23,42,0.06)] ring-1 ring-[#E2E4E8]`}
        style={{
          width: `${paper.widthPx}px`,
          minHeight: `${paper.heightPx}px`,
          fontSize: `${density.bodySizePx}px`,
          lineHeight: density.lineHeight,
          transform: `scale(${scale})`,
        }}
      >
        {empty ? (
          <div className="flex h-[760px] flex-col items-center justify-center text-center">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-[#F4F5F7] text-[#52525B]">
              <FileText className="h-6 w-6" aria-hidden="true" />
            </div>
            <h1 className="font-display text-2xl font-semibold text-[#18181B]">
              Your resume starts here
            </h1>
            <p className="mt-2 max-w-sm text-sm leading-relaxed text-[#52525B]">
              Fill in your name, contact details, and experience on the left to watch this page
              compose in real time.
            </p>
            <div className="no-print mt-6 flex flex-wrap items-center justify-center gap-3">
              {onStartEditing && (
                <button
                  type="button"
                  onClick={onStartEditing}
                  className="rounded-lg bg-[#1E3A5F] px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-[#162D4A]"
                >
                  Enter My Details
                </button>
              )}
              {onLoadSample && (
                <button
                  type="button"
                  onClick={onLoadSample}
                  className="rounded-lg border border-[#D4D7DD] bg-white px-4 py-2 text-xs font-medium text-[#27272A] transition-colors hover:bg-[#F4F5F7]"
                >
                  Load Sample Resume
                </button>
              )}
            </div>
          </div>
        ) : (
          <>
            {/* Header masthead */}
            {template === 'classic' && (
              <header className="pb-3 text-center">
                <h1
                  className={`${headingFontClass} text-[28px] font-semibold tracking-tight`}
                  style={{ color: accent.hex }}
                >
                  {resume.basics.fullName.trim() || 'Your Name'}
                </h1>
                {resume.basics.headline.trim() && (
                  <p className="mt-0.5 text-[12.5px] font-medium text-[#4B505A]">
                    {resume.basics.headline.trim()}
                  </p>
                )}
                {contactItems.length > 0 && (
                  <div className="mt-2 flex flex-wrap items-center justify-center gap-x-2 gap-y-0.5 text-[10.5px] text-[#52525B]">
                    {contactItems.map((item, idx) => (
                      <span key={`${item.label}_${idx}`} className="inline-flex items-center gap-2">
                        {idx > 0 && <span aria-hidden="true" className="text-[#A1A1AA]">·</span>}
                        {item.href ? (
                          <a href={item.href} className="hover:underline">
                            {item.label}
                          </a>
                        ) : (
                          <span>{item.label}</span>
                        )}
                      </span>
                    ))}
                  </div>
                )}
              </header>
            )}

            {template === 'modern' && (
              <header
                className="flex items-start justify-between gap-6 border-b pb-4"
                style={{ borderColor: accent.ruleHex }}
              >
                <div className="min-w-0">
                  <h1
                    className={`${headingFontClass} text-[30px] leading-tight font-semibold tracking-tight`}
                    style={{ color: accent.hex }}
                  >
                    {resume.basics.fullName.trim() || 'Your Name'}
                  </h1>
                  {resume.basics.headline.trim() && (
                    <p className="mt-1 text-[13px] font-medium text-[#3F3F46]">
                      {resume.basics.headline.trim()}
                    </p>
                  )}
                </div>
                {contactItems.length > 0 && (
                  <div className="shrink-0 space-y-0.5 text-right text-[10px] text-[#52525B]">
                    {contactItems.map((item, idx) => (
                      <div key={`${item.label}_${idx}`}>
                        {item.href ? (
                          <a href={item.href} className="hover:underline">
                            {item.label}
                          </a>
                        ) : (
                          <span>{item.label}</span>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </header>
            )}

            {template === 'compact' && (
              <header
                className="rounded-sm px-4 py-3"
                style={{ backgroundColor: accent.softBg }}
              >
                <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                  <h1
                    className={`${headingFontClass} text-[24px] leading-tight font-semibold tracking-tight`}
                    style={{ color: accent.hex }}
                  >
                    {resume.basics.fullName.trim() || 'Your Name'}
                  </h1>
                  {resume.basics.headline.trim() && (
                    <p className="text-[12px] font-medium text-[#3F3F46]">
                      {resume.basics.headline.trim()}
                    </p>
                  )}
                </div>
                {contactItems.length > 0 && (
                  <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[10px] text-[#52525B]">
                    {contactItems.map((item, idx) => (
                      <span key={`${item.label}_${idx}`} className="inline-flex items-center gap-2">
                        {idx > 0 && <span aria-hidden="true" className="text-[#A1A1AA]">·</span>}
                        {item.href ? (
                          <a href={item.href} className="hover:underline">
                            {item.label}
                          </a>
                        ) : (
                          <span>{item.label}</span>
                        )}
                      </span>
                    ))}
                  </div>
                )}
              </header>
            )}

            {/* Dynamic sections in configured order */}
            {shouldPairCompactFooter ? (
              <>
                {visibleSections
                  .filter((s) => s.key !== 'education' && s.key !== 'skills')
                  .map((s) => renderSectionBody(s.key, s.label))}
                <div
                  className="grid grid-cols-2 gap-8"
                  style={{ marginTop: `${density.sectionGapPx}px` }}
                >
                  {visibleSections
                    .filter((s) => s.key === 'education' || s.key === 'skills')
                    .map((s) => (
                      <div key={s.key} className="min-w-0">
                        {s.key === 'education' ? (
                          <section className="print-avoid-break">
                            {renderSectionHeading(s.label)}
                            <div className="space-y-2.5">
                              {resume.education.map((edu) => {
                                const range = getDateRange(edu.startDate, edu.endDate);
                                const degreeLine = [edu.degree.trim(), edu.field.trim()]
                                  .filter(Boolean)
                                  .join(' in ');
                                return (
                                  <article key={edu.id}>
                                    <h3 className="font-semibold text-[#18181B]">
                                      {edu.institution.trim() || 'Institution'}
                                    </h3>
                                    {degreeLine && <p className="text-[#4B505A]">{degreeLine}</p>}
                                    {range && (
                                      <p className="text-[0.92em] text-[#52525B] tabular-nums">
                                        {range}
                                      </p>
                                    )}
                                    {edu.details.trim() && (
                                      <p className="mt-0.5 text-[#3F3F46]">{edu.details.trim()}</p>
                                    )}
                                  </article>
                                );
                              })}
                            </div>
                          </section>
                        ) : (
                          <section className="print-avoid-break">
                            {renderSectionHeading(s.label)}
                            <div className="space-y-1.5">
                              {resume.skills.map((group) => {
                                const items = group.items.filter((i) => i.trim().length > 0);
                                if (!group.category.trim() && items.length === 0) return null;
                                return (
                                  <p key={group.id} className="text-[#27272A]">
                                    {group.category.trim() && (
                                      <span className="font-semibold text-[#18181B]">
                                        {group.category.trim()}:{' '}
                                      </span>
                                    )}
                                    <span>{items.join(', ')}</span>
                                  </p>
                                );
                              })}
                            </div>
                          </section>
                        )}
                      </div>
                    ))}
                </div>
              </>
            ) : (
              visibleSections.map((s) => renderSectionBody(s.key, s.label))
            )}
          </>
        )}
      </article>
    </div>
  );
}
