import { jsPDF } from 'jspdf';
import { getAccentMeta } from '../data/sampleResume';
import type { ResumeDocument, SectionKey } from '../types/resume';
import {
  formatUrlDisplay,
  formatUrlHref,
  getLinkDisplayLabel,
  sanitizeFilename,
} from './resumeLogic';

interface RgbColor {
  r: number;
  g: number;
  b: number;
}

function hexToRgb(hex: string): RgbColor {
  const clean = hex.replace('#', '');
  const value = parseInt(clean, 16);
  return {
    r: (value >> 16) & 255,
    g: (value >> 8) & 255,
    b: value & 255,
  };
}

function blendWithWhite(color: RgbColor, weight: number): RgbColor {
  return {
    r: Math.round(color.r * weight + 255 * (1 - weight)),
    g: Math.round(color.g * weight + 255 * (1 - weight)),
    b: Math.round(color.b * weight + 255 * (1 - weight)),
  };
}

// Keep WinAnsi-safe characters so standard PDF fonts render cleanly
function sanitizePdfText(text: string): string {
  return text
    .replace(/\u2013/g, '-') // en-dash fallback only if needed; actually WinAnsi supports en-dash
    .replace(/\u2018|\u2019/g, "'")
    .replace(/\u201c|\u201d/g, '"')
    .replace(/\u2026/g, '...')
    .replace(/\u00a0/g, ' ');
}

function formatDateRange(start: string, end: string, current?: boolean): string {
  const s = start.trim();
  const e = current ? 'Present' : end.trim();
  if (s && e) return `${s} – ${e}`;
  return s || e;
}

interface ContactEntry {
  label: string;
  href?: string;
}

function buildContactEntries(basics: ResumeDocument['basics']): ContactEntry[] {
  const items: ContactEntry[] = [];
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

const MM_PER_PT = 0.352778;

const DENSITY_PDF_CONFIG = {
  compact: {
    marginX: 14,
    marginY: 11,
    bodyPt: 8.1,
    lineFactor: 1.28,
    sectionGap: 3.8,
    itemGap: 2.1,
    headingPt: 9.5,
  },
  balanced: {
    marginX: 17,
    marginY: 15,
    bodyPt: 9.4,
    lineFactor: 1.44,
    sectionGap: 6.4,
    itemGap: 4.2,
    headingPt: 10.6,
  },
  airy: {
    marginX: 19,
    marginY: 17,
    bodyPt: 10.0,
    lineFactor: 1.5,
    sectionGap: 7.4,
    itemGap: 4.9,
    headingPt: 11.0,
  },
} as const;

export function buildResumePdfDocument(resume: ResumeDocument): jsPDF {
  const isA4 = resume.design.paperSize === 'a4';
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: isA4 ? 'a4' : 'letter',
    compress: true,
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const cfg = DENSITY_PDF_CONFIG[resume.design.density] ?? DENSITY_PDF_CONFIG.balanced;
  const contentWidth = pageWidth - cfg.marginX * 2;
  const bottomLimit = pageHeight - cfg.marginY;

  const headingFont = resume.design.fontPairing === 'sans' ? 'helvetica' : 'times';
  const bodyFont = resume.design.fontPairing === 'serif' ? 'times' : 'helvetica';

  const accentMeta = getAccentMeta(resume.design.accent);
  const accent = hexToRgb(accentMeta.hex);
  const accentSoft = hexToRgb(accentMeta.softBg);
  const ruleMuted = blendWithWhite(accent, 0.25);

  const ink = { r: 24, g: 24, b: 27 };
  const bodyInk = { r: 39, g: 39, b: 42 };
  const mutedInk = { r: 82, g: 82, b: 91 };
  const dividerGray = { r: 212, g: 215, b: 221 };

  const lineH = cfg.bodyPt * MM_PER_PT * cfg.lineFactor;
  let y: number = cfg.marginY;

  const setColor = (c: RgbColor) => doc.setTextColor(c.r, c.g, c.b);
  const setDraw = (c: RgbColor) => doc.setDrawColor(c.r, c.g, c.b);

  const ensureSpace = (neededMm: number) => {
    if (y + neededMm > bottomLimit && y > cfg.marginY + 5) {
      doc.addPage();
      y = cfg.marginY;
    }
  };

  const drawWrappedText = (
    text: string,
    x: number,
    maxWidth: number,
    fontName: string,
    fontStyle: 'normal' | 'bold' | 'italic',
    fontSizePt: number,
    color: RgbColor,
    customLineHeight?: number
  ) => {
    const clean = sanitizePdfText(text).replace(/\u2013/g, '–');
    doc.setFont(fontName, fontStyle);
    doc.setFontSize(fontSizePt);
    setColor(color);
    const lh = customLineHeight ?? fontSizePt * MM_PER_PT * cfg.lineFactor;
    const lines: string[] = doc.splitTextToSize(clean, maxWidth);
    for (const line of lines) {
      ensureSpace(lh);
      doc.text(line, x, y + fontSizePt * MM_PER_PT * 0.85);
      y += lh;
    }
  };

  const drawBulletLine = (text: string, x: number, maxWidth: number) => {
    const bulletIndent = 3.5;
    const clean = sanitizePdfText(text).replace(/\u2013/g, '–');
    doc.setFont(bodyFont, 'normal');
    doc.setFontSize(cfg.bodyPt);
    const lines: string[] = doc.splitTextToSize(clean, maxWidth - bulletIndent);
    if (lines.length === 0) return;

    // Keep at least first two lines together
    ensureSpace(Math.min(lines.length, 2) * lineH);
    const baselineOffset = cfg.bodyPt * MM_PER_PT * 0.85;

    setColor(mutedInk);
    doc.text('•', x + 0.6, y + baselineOffset);

    setColor(bodyInk);
    for (let i = 0; i < lines.length; i += 1) {
      if (i > 0) ensureSpace(lineH);
      doc.text(lines[i], x + bulletIndent, y + baselineOffset);
      y += lineH;
    }
  };

  const drawSectionHeading = (label: string, x: number = cfg.marginX, width: number = contentWidth) => {
    const headingHeight = cfg.headingPt * MM_PER_PT + 3.2;
    ensureSpace(headingHeight + lineH * 2);

    const text = sanitizePdfText(label.trim());
    doc.setFont(headingFont, 'bold');
    doc.setFontSize(cfg.headingPt);
    setColor(accent);
    const baselineY = y + cfg.headingPt * MM_PER_PT * 0.85;

    if (resume.design.template === 'modern') {
      doc.text(text, x, baselineY);
      const labelW = doc.getTextWidth(text);
      const lineStart = x + labelW + 3;
      if (lineStart < x + width) {
        setDraw(ruleMuted);
        doc.setLineWidth(0.28);
        doc.line(lineStart, baselineY - 1.1, x + width, baselineY - 1.1);
      }
      y += cfg.headingPt * MM_PER_PT + 2.4;
      return;
    }

    doc.text(text, x, baselineY);
    setDraw(resume.design.template === 'classic' ? dividerGray : ruleMuted);
    doc.setLineWidth(0.28);
    doc.line(x, y + cfg.headingPt * MM_PER_PT + 0.9, x + width, y + cfg.headingPt * MM_PER_PT + 0.9);
    y += cfg.headingPt * MM_PER_PT + 2.8;
  };

  const drawContactInlineCentered = (entries: ContactEntry[], startY: number): number => {
    if (entries.length === 0) return startY;
    const contactPt = 8.4;
    const contactLh = contactPt * MM_PER_PT * 1.45;
    doc.setFont(bodyFont, 'normal');
    doc.setFontSize(contactPt);
    const sep = '  ·  ';
    const sepW = doc.getTextWidth(sep);

    // Group entries into centered rows that fit within contentWidth
    const rows: ContactEntry[][] = [];
    let currentRow: ContactEntry[] = [];
    let currentW = 0;

    for (const entry of entries) {
      const w = doc.getTextWidth(entry.label);
      const added = currentRow.length > 0 ? sepW + w : w;
      if (currentRow.length > 0 && currentW + added > contentWidth) {
        rows.push(currentRow);
        currentRow = [entry];
        currentW = w;
      } else {
        currentRow.push(entry);
        currentW += added;
      }
    }
    if (currentRow.length > 0) rows.push(currentRow);

    let cursorY = startY;
    setColor(mutedInk);
    for (const row of rows) {
      const rowWidth = row.reduce(
        (sum, entry, idx) => sum + doc.getTextWidth(entry.label) + (idx > 0 ? sepW : 0),
        0
      );
      let cursorX = cfg.marginX + (contentWidth - rowWidth) / 2;
      const base = cursorY + contactPt * MM_PER_PT * 0.85;
      row.forEach((entry, idx) => {
        if (idx > 0) {
          doc.setTextColor(161, 161, 170);
          doc.text(sep, cursorX, base);
          cursorX += sepW;
        }
        setColor(mutedInk);
        if (entry.href) {
          doc.textWithLink(entry.label, cursorX, base, { url: entry.href });
        } else {
          doc.text(entry.label, cursorX, base);
        }
        cursorX += doc.getTextWidth(entry.label);
      });
      cursorY += contactLh;
    }
    return cursorY;
  };

  // --- Draw Header Masthead ---
  const name = sanitizePdfText(resume.basics.fullName.trim() || 'Your Name');
  const headline = sanitizePdfText(resume.basics.headline.trim());
  const contacts = buildContactEntries(resume.basics);

  if (resume.design.template === 'classic') {
    const namePt = 21;
    doc.setFont(headingFont, 'bold');
    doc.setFontSize(namePt);
    setColor(accent);
    doc.text(name, pageWidth / 2, y + namePt * MM_PER_PT * 0.85, { align: 'center' });
    y += namePt * MM_PER_PT + 1.4;

    if (headline) {
      const headPt = 10.2;
      doc.setFont(bodyFont, 'normal');
      doc.setFontSize(headPt);
      setColor(mutedInk);
      doc.text(headline, pageWidth / 2, y + headPt * MM_PER_PT * 0.85, { align: 'center' });
      y += headPt * MM_PER_PT + 1.6;
    }

    y = drawContactInlineCentered(contacts, y);
    y += 2;
  } else if (resume.design.template === 'modern') {
    const contactPt = 8.2;
    const contactLh = contactPt * MM_PER_PT * 1.42;
    doc.setFont(bodyFont, 'normal');
    doc.setFontSize(contactPt);
    const maxContactW = contacts.reduce((max, c) => Math.max(max, doc.getTextWidth(c.label)), 0);
    const leftMaxW = Math.max(70, contentWidth - Math.min(maxContactW, 74) - 8);

    const namePt = 21.5;
    doc.setFont(headingFont, 'bold');
    doc.setFontSize(namePt);
    setColor(accent);
    const nameLines: string[] = doc.splitTextToSize(name, leftMaxW);
    let leftY = y;
    for (const line of nameLines) {
      doc.text(line, cfg.marginX, leftY + namePt * MM_PER_PT * 0.82);
      leftY += namePt * MM_PER_PT * 1.08;
    }
    if (headline) {
      const headPt = 10.4;
      doc.setFont(bodyFont, 'normal');
      doc.setFontSize(headPt);
      setColor(bodyInk);
      const hLines: string[] = doc.splitTextToSize(headline, leftMaxW);
      leftY += 0.6;
      for (const line of hLines) {
        doc.text(line, cfg.marginX, leftY + headPt * MM_PER_PT * 0.85);
        leftY += headPt * MM_PER_PT * 1.2;
      }
    }

    let rightY = y + 0.5;
    doc.setFont(bodyFont, 'normal');
    doc.setFontSize(contactPt);
    setColor(mutedInk);
    for (const entry of contacts) {
      const w = doc.getTextWidth(entry.label);
      const textX = pageWidth - cfg.marginX - w;
      const base = rightY + contactPt * MM_PER_PT * 0.82;
      if (entry.href) {
        doc.textWithLink(entry.label, textX, base, { url: entry.href });
      } else {
        doc.text(entry.label, textX, base);
      }
      rightY += contactLh;
    }

    y = Math.max(leftY, rightY) + 2.5;
    setDraw(accent);
    doc.setLineWidth(0.5);
    doc.line(cfg.marginX, y, pageWidth - cfg.marginX, y);
    y += 1.2;
  } else {
    // Compact tinted header box
    const padX = 5;
    const padY = 4;
    const namePt = 18;
    const contactPt = 8.1;
    const contactLh = contactPt * MM_PER_PT * 1.38;
    const sep = '  ·  ';
    doc.setFont(bodyFont, 'normal');
    doc.setFontSize(contactPt);
    const sepW = doc.getTextWidth(sep);

    const rows: ContactEntry[][] = [];
    let currentRow: ContactEntry[] = [];
    let currentW = 0;
    const innerW = contentWidth - padX * 2;
    for (const entry of contacts) {
      const w = doc.getTextWidth(entry.label);
      const added = currentRow.length > 0 ? sepW + w : w;
      if (currentRow.length > 0 && currentW + added > innerW) {
        rows.push(currentRow);
        currentRow = [entry];
        currentW = w;
      } else {
        currentRow.push(entry);
        currentW += added;
      }
    }
    if (currentRow.length > 0) rows.push(currentRow);

    const headerH =
      padY * 2 +
      namePt * MM_PER_PT * 1.0 +
      (rows.length > 0 ? 1.8 + rows.length * contactLh : 0);

    doc.setFillColor(accentSoft.r, accentSoft.g, accentSoft.b);
    doc.roundedRect(cfg.marginX, y, contentWidth, headerH, 1.2, 1.2, 'F');

    let innerY = y + padY;
    doc.setFont(headingFont, 'bold');
    doc.setFontSize(namePt);
    setColor(accent);
    doc.text(name, cfg.marginX + padX, innerY + namePt * MM_PER_PT * 0.8);

    if (headline) {
      const headPt = 9.5;
      doc.setFont(bodyFont, 'normal');
      doc.setFontSize(headPt);
      setColor(bodyInk);
      const hw = doc.getTextWidth(headline);
      doc.text(headline, pageWidth - cfg.marginX - padX - hw, innerY + namePt * MM_PER_PT * 0.78);
    }

    innerY += namePt * MM_PER_PT + 1.8;
    doc.setFont(bodyFont, 'normal');
    doc.setFontSize(contactPt);
    for (const row of rows) {
      let cx = cfg.marginX + padX;
      const base = innerY + contactPt * MM_PER_PT * 0.82;
      row.forEach((entry, idx) => {
        if (idx > 0) {
          doc.setTextColor(161, 161, 170);
          doc.text(sep, cx, base);
          cx += sepW;
        }
        setColor(mutedInk);
        if (entry.href) {
          doc.textWithLink(entry.label, cx, base, { url: entry.href });
        } else {
          doc.text(entry.label, cx, base);
        }
        cx += doc.getTextWidth(entry.label);
      });
      innerY += contactLh;
    }

    y += headerH + 1;
  }

  // --- Helpers for section content checks ---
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
          (item) =>
            item.name.trim() ||
            item.description.trim() ||
            item.highlights.some((h) => h.trim())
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

  const drawEducationItems = (x: number, width: number, compactStack = false) => {
    resume.education.forEach((edu, idx) => {
      if (idx > 0) y += cfg.itemGap * 0.85;
      const range = formatDateRange(edu.startDate, edu.endDate);
      const degreeLine = [edu.degree.trim(), edu.field.trim()].filter(Boolean).join(' in ');
      const subParts = compactStack
        ? [degreeLine].filter(Boolean)
        : [degreeLine, edu.location.trim()].filter(Boolean);

      ensureSpace(lineH * 2.2);

      doc.setFont(bodyFont, 'bold');
      doc.setFontSize(cfg.bodyPt);
      setColor(ink);
      const instText = sanitizePdfText(edu.institution.trim() || 'Institution');

      if (!compactStack && range) {
        doc.setFont(bodyFont, 'normal');
        doc.setFontSize(cfg.bodyPt - 0.5);
        const rangeW = doc.getTextWidth(range);
        setColor(mutedInk);
        doc.text(range, x + width - rangeW, y + cfg.bodyPt * MM_PER_PT * 0.85);

        doc.setFont(bodyFont, 'bold');
        doc.setFontSize(cfg.bodyPt);
        setColor(ink);
        const instLines: string[] = doc.splitTextToSize(instText, width - rangeW - 4);
        for (const line of instLines) {
          doc.text(line, x, y + cfg.bodyPt * MM_PER_PT * 0.85);
          y += lineH;
        }
      } else {
        drawWrappedText(instText, x, width, bodyFont, 'bold', cfg.bodyPt, ink, lineH);
      }

      if (subParts.length > 0) {
        drawWrappedText(
          subParts.join(' · '),
          x,
          width,
          bodyFont,
          'normal',
          cfg.bodyPt,
          mutedInk,
          lineH
        );
      }
      if (compactStack && range) {
        drawWrappedText(range, x, width, bodyFont, 'normal', cfg.bodyPt - 0.4, mutedInk, lineH);
      }
      if (edu.details.trim()) {
        drawWrappedText(edu.details.trim(), x, width, bodyFont, 'normal', cfg.bodyPt, bodyInk, lineH);
      }
    });
  };

  const drawSkillGroups = (x: number, width: number) => {
    resume.skills.forEach((group, idx) => {
      const items = group.items.filter((i) => i.trim().length > 0);
      if (!group.category.trim() && items.length === 0) return;
      if (idx > 0) y += 1.2;
      const catLabel = group.category.trim() ? `${group.category.trim()}: ` : '';
      const fullText = sanitizePdfText(`${catLabel}${items.join(', ')}`);

      doc.setFont(bodyFont, 'normal');
      doc.setFontSize(cfg.bodyPt);
      const lines: string[] = doc.splitTextToSize(fullText, width);
      ensureSpace(Math.min(lines.length, 2) * lineH);

      lines.forEach((line, lineIdx) => {
        if (lineIdx > 0) ensureSpace(lineH);
        const baseY = y + cfg.bodyPt * MM_PER_PT * 0.85;
        if (lineIdx === 0 && catLabel) {
          const catSan = sanitizePdfText(catLabel);
          const catTrimmed = catSan.trimEnd();
          doc.setFont(bodyFont, 'bold');
          doc.setFontSize(cfg.bodyPt);
          setColor(ink);
          if (line.startsWith(catTrimmed)) {
            doc.text(catTrimmed, x, baseY);
            const catW = doc.getTextWidth(catTrimmed);
            const rest = line.slice(catTrimmed.length).replace(/^\s+/, '');
            doc.setFont(bodyFont, 'normal');
            setColor(bodyInk);
            doc.text(rest, x + catW + 1.1, baseY);
          } else {
            doc.setFont(bodyFont, 'normal');
            setColor(bodyInk);
            doc.text(line, x, baseY);
          }
        } else {
          doc.setFont(bodyFont, 'normal');
          doc.setFontSize(cfg.bodyPt);
          setColor(bodyInk);
          doc.text(line, x, baseY);
        }
        y += lineH;
      });
    });
  };

  const renderSection = (key: SectionKey, label: string) => {
    if (!sectionHasContent(key)) return;
    y += cfg.sectionGap;
    drawSectionHeading(label);

    if (key === 'summary') {
      drawWrappedText(resume.summary.trim(), cfg.marginX, contentWidth, bodyFont, 'normal', cfg.bodyPt, bodyInk, lineH);
      return;
    }

    if (key === 'experience') {
      resume.experience.forEach((item, idx) => {
        if (idx > 0) y += cfg.itemGap;
        const range = formatDateRange(item.startDate, item.endDate, item.current);
        const metaParts = [item.company.trim(), item.location.trim()].filter(Boolean);
        const bullets = item.bullets.filter((b) => b.trim().length > 0);

        ensureSpace(lineH * (bullets.length > 0 ? 3 : 2));

        let rangeW = 0;
        if (range) {
          doc.setFont(bodyFont, 'normal');
          doc.setFontSize(cfg.bodyPt - 0.5);
          rangeW = doc.getTextWidth(range);
          setColor(mutedInk);
          doc.text(range, pageWidth - cfg.marginX - rangeW, y + cfg.bodyPt * MM_PER_PT * 0.85);
        }

        const roleText = sanitizePdfText(item.role.trim() || 'Role Title');
        drawWrappedText(
          roleText,
          cfg.marginX,
          contentWidth - (rangeW > 0 ? rangeW + 5 : 0),
          bodyFont,
          'bold',
          cfg.bodyPt,
          ink,
          lineH
        );

        if (metaParts.length > 0) {
          drawWrappedText(
            metaParts.join(' · '),
            cfg.marginX,
            contentWidth,
            bodyFont,
            'normal',
            cfg.bodyPt,
            mutedInk,
            lineH
          );
        }

        if (bullets.length > 0) {
          y += 0.9;
          bullets.forEach((b) => drawBulletLine(b.trim(), cfg.marginX, contentWidth));
        }
      });
      return;
    }

    if (key === 'projects') {
      resume.projects.forEach((proj, idx) => {
        if (idx > 0) y += cfg.itemGap;
        const title = sanitizePdfText(proj.name.trim() || 'Project Name');
        const sub = proj.subtitle.trim() ? ` · ${sanitizePdfText(proj.subtitle.trim())}` : '';
        const rightMeta = [proj.url.trim() ? formatUrlDisplay(proj.url) : '', proj.date.trim()]
          .filter(Boolean)
          .join(' · ');

        ensureSpace(lineH * 2);

        let rightW = 0;
        if (rightMeta) {
          doc.setFont(bodyFont, 'normal');
          doc.setFontSize(cfg.bodyPt - 0.5);
          rightW = doc.getTextWidth(rightMeta);
          const rx = pageWidth - cfg.marginX - rightW;
          const base = y + cfg.bodyPt * MM_PER_PT * 0.85;
          if (proj.url.trim()) {
            setColor(accent);
            doc.textWithLink(formatUrlDisplay(proj.url), rx, base, {
              url: formatUrlHref(proj.url),
            });
            if (proj.date.trim()) {
              const sepDate = ` · ${proj.date.trim()}`;
              setColor(mutedInk);
              doc.text(sepDate, rx + doc.getTextWidth(formatUrlDisplay(proj.url)), base);
            }
          } else {
            setColor(mutedInk);
            doc.text(rightMeta, rx, base);
          }
        }

        const availW = contentWidth - (rightW > 0 ? rightW + 5 : 0);
        doc.setFont(bodyFont, 'bold');
        doc.setFontSize(cfg.bodyPt);
        const titleLines: string[] = doc.splitTextToSize(`${title}${sub}`, availW);
        titleLines.forEach((line, lineIdx) => {
          if (lineIdx > 0) ensureSpace(lineH);
          const baseY = y + cfg.bodyPt * MM_PER_PT * 0.85;
          if (lineIdx === 0 && sub && line.startsWith(title)) {
            doc.setFont(bodyFont, 'bold');
            setColor(ink);
            doc.text(title, cfg.marginX, baseY);
            const tw = doc.getTextWidth(title);
            doc.setFont(bodyFont, 'normal');
            setColor(mutedInk);
            doc.text(line.slice(title.length), cfg.marginX + tw, baseY);
          } else {
            doc.setFont(bodyFont, lineIdx === 0 ? 'bold' : 'normal');
            setColor(lineIdx === 0 ? ink : mutedInk);
            doc.text(line, cfg.marginX, baseY);
          }
          y += lineH;
        });

        if (proj.description.trim()) {
          y += 0.5;
          drawWrappedText(
            proj.description.trim(),
            cfg.marginX,
            contentWidth,
            bodyFont,
            'normal',
            cfg.bodyPt,
            bodyInk,
            lineH
          );
        }

        const highlights = proj.highlights.filter((h) => h.trim().length > 0);
        if (highlights.length > 0) {
          y += 0.6;
          highlights.forEach((h) => drawBulletLine(h.trim(), cfg.marginX, contentWidth));
        }
      });
      return;
    }

    if (key === 'education') {
      drawEducationItems(cfg.marginX, contentWidth, false);
      return;
    }

    if (key === 'skills') {
      drawSkillGroups(cfg.marginX, contentWidth);
    }
  };

  const visibleSections = resume.sections.filter((s) => s.visible);
  const shouldPairCompactFooter =
    resume.design.template === 'compact' &&
    visibleSections.some((s) => s.key === 'education') &&
    visibleSections.some((s) => s.key === 'skills') &&
    sectionHasContent('education') &&
    sectionHasContent('skills');

  if (shouldPairCompactFooter) {
    visibleSections
      .filter((s) => s.key !== 'education' && s.key !== 'skills')
      .forEach((s) => renderSection(s.key, s.label));

    const paired = visibleSections.filter((s) => s.key === 'education' || s.key === 'skills');
    const colGap = 9;
    const colW = (contentWidth - colGap) / 2;

    y += cfg.sectionGap;
    ensureSpace(lineH * 5);
    const startY = y;
    let maxEndY = startY;

    paired.forEach((section, index) => {
      y = startY;
      const colX = cfg.marginX + index * (colW + colGap);
      drawSectionHeading(section.label, colX, colW);
      if (section.key === 'education') {
        drawEducationItems(colX, colW, true);
      } else {
        drawSkillGroups(colX, colW);
      }
      if (y > maxEndY) maxEndY = y;
    });

    y = maxEndY;
  } else {
    visibleSections.forEach((s) => renderSection(s.key, s.label));
  }

  return doc;
}

export function getResumePdfFilename(resume: ResumeDocument): string {
  return `${sanitizeFilename(resume.title || resume.basics.fullName || 'resume')}.pdf`;
}

export function downloadResumePdf(resume: ResumeDocument): string {
  const doc = buildResumePdfDocument(resume);
  const filename = getResumePdfFilename(resume);
  const blob = doc.output('blob');
  const url = URL.createObjectURL(blob);

  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.rel = 'noopener';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  // Defer revoke so browsers finish initiating the download inside iframes
  window.setTimeout(() => {
    URL.revokeObjectURL(url);
  }, 5000);

  return filename;
}
