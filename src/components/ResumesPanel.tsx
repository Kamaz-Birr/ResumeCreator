import { useRef, useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  Circle,
  Copy,
  Download,
  FilePlus2,
  Trash2,
  Upload,
} from 'lucide-react';
import type { ResumeDocument } from '../types/resume';
import {
  computeReadinessChecklist,
  estimatePageFit,
  estimateWordCount,
  exportResumeJson,
  formatRelativeDate,
  parseResumeImportJson,
  sanitizeFilename,
} from '../utils/resumeLogic';

interface ResumesPanelProps {
  resumes: ResumeDocument[];
  activeId: string;
  onSelect: (id: string) => void;
  onCreateBlank: () => void;
  onLoadSample: () => void;
  onDuplicate: (id: string) => void;
  onRequestDelete: (id: string) => void;
  onImportResume: (resume: ResumeDocument) => void;
  onNotify: (message: string) => void;
}

export function ResumesPanel({
  resumes,
  activeId,
  onSelect,
  onCreateBlank,
  onLoadSample,
  onDuplicate,
  onRequestDelete,
  onImportResume,
  onNotify,
}: ResumesPanelProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [importError, setImportError] = useState<string | null>(null);

  const activeResume = resumes.find((r) => r.id === activeId) ?? resumes[0];
  const checklist = activeResume ? computeReadinessChecklist(activeResume) : [];

  const handleExportJson = () => {
    if (!activeResume) return;
    const blob = new Blob([exportResumeJson(activeResume)], {
      type: 'application/json;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${sanitizeFilename(activeResume.title)}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    onNotify('Exported JSON backup.');
  };

  const handleImportFile = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    setImportError(null);

    try {
      const text = await file.text();
      const result = parseResumeImportJson(text);
      if (!result.ok) {
        setImportError(result.error);
        return;
      }
      onImportResume(result.resume);
    } catch {
      setImportError('Unable to read that file. Please select a valid JSON backup.');
    }
  };

  return (
    <div className="divide-y divide-[#E8EAEF]">
      {/* Quick create actions */}
      <section className="px-5 py-5">
        <h2 className="text-sm font-semibold text-[#18181B]">Saved Drafts</h2>
        <p className="mt-0.5 text-xs text-[#646873]">
          Stored locally in this browser. Keep tailored versions for different roles.
        </p>

        <div className="mt-4 grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={onCreateBlank}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#1E3A5F] px-3 py-2 text-xs font-medium text-white transition-colors hover:bg-[#162D4A]"
          >
            <FilePlus2 className="h-3.5 w-3.5" aria-hidden="true" />
            Start Blank
          </button>
          <button
            type="button"
            onClick={onLoadSample}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#D4D7DD] bg-white px-3 py-2 text-xs font-medium text-[#27272A] transition-colors hover:bg-[#F4F5F7]"
          >
            <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
            Load Sample
          </button>
        </div>

        <ul className="mt-4 divide-y divide-[#ECEEF2]">
          {resumes.map((doc) => {
            const isActive = doc.id === activeId;
            const words = estimateWordCount(doc);
            const fit = estimatePageFit(words);
            return (
              <li key={doc.id} className="flex items-center justify-between gap-2 py-3">
                <button
                  type="button"
                  onClick={() => onSelect(doc.id)}
                  aria-current={isActive ? 'true' : undefined}
                  className="min-w-0 flex-1 text-left"
                >
                  <span
                    className={`block truncate text-sm ${
                      isActive ? 'font-semibold text-[#1E3A5F]' : 'font-medium text-[#18181B]'
                    }`}
                  >
                    {doc.title || 'Untitled Resume'}
                  </span>
                  <span className="mt-0.5 block text-xs text-[#646873] tabular-nums">
                    {isActive ? 'Active · ' : ''}
                    {fit.label} · Updated {formatRelativeDate(doc.updatedAt)}
                  </span>
                </button>
                <div className="flex shrink-0 items-center gap-0.5">
                  <button
                    type="button"
                    onClick={() => onDuplicate(doc.id)}
                    aria-label={`Duplicate '${doc.title || 'Untitled Resume'}'`}
                    className="rounded-md p-1.5 text-[#646873] hover:bg-[#F4F5F7] hover:text-[#18181B]"
                  >
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onRequestDelete(doc.id)}
                    disabled={resumes.length <= 1}
                    aria-label={`Delete '${doc.title || 'Untitled Resume'}'`}
                    className="rounded-md p-1.5 text-[#646873] hover:bg-[#FEE2E2] hover:text-[#B91C1C] disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-[#646873]"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      </section>

      {/* Readiness checklist (factual checks only, no arbitrary scores) */}
      <section className="px-5 py-5">
        <h2 className="text-sm font-semibold text-[#18181B]">Content Checklist</h2>
        <p className="mt-0.5 text-xs text-[#646873]">
          Quick review for the active resume before exporting to PDF.
        </p>

        <ul className="mt-3.5 space-y-2.5">
          {checklist.map((item) => (
            <li key={item.id} className="flex items-start gap-2.5">
              {item.passed ? (
                <CheckCircle2
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#1E4638]"
                  aria-hidden="true"
                />
              ) : (
                <Circle
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#A1A1AA]"
                  aria-hidden="true"
                />
              )}
              <div className="min-w-0">
                <p
                  className={`text-xs font-medium ${
                    item.passed ? 'text-[#18181B]' : 'text-[#52525B]'
                  }`}
                >
                  {item.label}
                </p>
                <p className="text-xs text-[#646873] tabular-nums">{item.detail}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      {/* JSON Backup */}
      <section className="px-5 py-5">
        <h2 className="text-sm font-semibold text-[#18181B]">Backup & Transfer</h2>
        <p className="mt-0.5 text-xs text-[#646873]">
          Save your resume as JSON to restore it later or move between browsers.
        </p>

        <div className="mt-3.5 grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={handleExportJson}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#D4D7DD] bg-white px-3 py-2 text-xs font-medium text-[#27272A] transition-colors hover:bg-[#F4F5F7]"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            Export JSON
          </button>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#D4D7DD] bg-white px-3 py-2 text-xs font-medium text-[#27272A] transition-colors hover:bg-[#F4F5F7]"
          >
            <Upload className="h-3.5 w-3.5" aria-hidden="true" />
            Import JSON
          </button>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept="application/json,.json"
          onChange={handleImportFile}
          className="sr-only"
          aria-label="Import resume JSON file"
        />

        {importError && (
          <p role="alert" className="mt-2.5 text-xs text-[#B91C1C]">
            {importError}
          </p>
        )}
      </section>
    </div>
  );
}
