import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Minus, Plus } from 'lucide-react';
import { ConfirmDialog } from './components/ConfirmDialog';
import { ContentEditor } from './components/ContentEditor';
import { DesignPanel } from './components/DesignPanel';
import { ResumePreview } from './components/ResumePreview';
import { ResumesPanel } from './components/ResumesPanel';
import { type EditorTab, TopBar } from './components/TopBar';
import { USER_RESUME_SEED_FLAG } from './data/importedUserResume';
import { getPaperMeta } from './data/sampleResume';
import type { DesignSettings, ResumeDocument, ResumeWorkspaceState } from './types/resume';
import {
  STORAGE_KEY,
  createBlankResume,
  createSampleResume,
  duplicateResume,
  ensureUserResumeSeeded,
  estimatePageFit,
  estimateWordCount,
  generateId,
  loadWorkspaceFromStorage,
} from './utils/resumeLogic';
import { downloadResumePdf } from './utils/exportPdf';

const MIN_ZOOM = 0.4;
const MAX_ZOOM = 1.25;
const ZOOM_STEP = 0.1;

function readInitialWorkspace(): ResumeWorkspaceState {
  if (typeof window === 'undefined') {
    return loadWorkspaceFromStorage(null);
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    const loaded = loadWorkspaceFromStorage(raw);
    const alreadySeeded = window.localStorage.getItem(USER_RESUME_SEED_FLAG) === '1';
    const { workspace, didSeed } = ensureUserResumeSeeded(loaded, alreadySeeded);
    if (didSeed) {
      window.localStorage.setItem(USER_RESUME_SEED_FLAG, '1');
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(workspace));
    }
    return workspace;
  } catch {
    return loadWorkspaceFromStorage(null);
  }
}

export default function App() {
  const [workspace, setWorkspace] = useState<ResumeWorkspaceState>(readInitialWorkspace);
  const [activeTab, setActiveTab] = useState<EditorTab>('content');
  const [mobileView, setMobileView] = useState<'edit' | 'preview'>('edit');
  const [zoomMode, setZoomMode] = useState<'fit' | 'manual'>('fit');
  const [manualZoom, setManualZoom] = useState<number>(0.85);
  const [fitZoom, setFitZoom] = useState<number>(0.85);
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [isExporting, setIsExporting] = useState<boolean>(false);

  const previewViewportRef = useRef<HTMLDivElement>(null);
  const toastTimerRef = useRef<number | null>(null);

  const activeResume = useMemo(
    () => workspace.resumes.find((r) => r.id === workspace.activeId) ?? workspace.resumes[0],
    [workspace]
  );

  const paperMeta = getPaperMeta(activeResume.design.paperSize);
  const wordCount = useMemo(() => estimateWordCount(activeResume), [activeResume]);
  const pageFit = useMemo(() => estimatePageFit(wordCount), [wordCount]);

  // Persist workspace to localStorage whenever it changes
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(workspace));
    } catch {
      // Ignore quota / privacy mode failures cleanly
    }
  }, [workspace]);

  // Compute responsive fit zoom for the preview desk
  useEffect(() => {
    const el = previewViewportRef.current;
    if (!el) return;

    const updateFit = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width <= 0) return;
      const availableWidth = Math.max(240, rect.width - 48);
      const ratio = availableWidth / paperMeta.widthPx;
      setFitZoom(Math.min(1, Math.max(MIN_ZOOM, Number(ratio.toFixed(2)))));
    };

    updateFit();
    const observer = new ResizeObserver(updateFit);
    observer.observe(el);
    return () => observer.disconnect();
  }, [paperMeta.widthPx, mobileView]);

  const effectiveScale = zoomMode === 'fit' ? fitZoom : manualZoom;

  const notify = useCallback((message: string) => {
    setToast(message);
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
    }, 2600);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const updateActiveResume = useCallback(
    (updater: (prev: ResumeDocument) => ResumeDocument) => {
      setWorkspace((prev) => ({
        ...prev,
        resumes: prev.resumes.map((doc) => {
          if (doc.id !== prev.activeId) return doc;
          const updated = updater(doc);
          return { ...updated, updatedAt: new Date().toISOString() };
        }),
      }));
    },
    []
  );

  const handleDesignChange = useCallback(
    (patch: Partial<DesignSettings>) => {
      updateActiveResume((prev) => ({
        ...prev,
        design: { ...prev.design, ...patch },
      }));
    },
    [updateActiveResume]
  );

  const handleDownloadPdf = useCallback(() => {
    setIsExporting(true);
    try {
      const filename = downloadResumePdf(activeResume);
      notify(`Downloaded ${filename}`);
    } catch {
      notify('Could not generate PDF. Please try again.');
    } finally {
      window.setTimeout(() => setIsExporting(false), 250);
    }
  }, [activeResume, notify]);

  const handleCreateBlank = useCallback(() => {
    const blank = createBlankResume(`Resume Draft ${workspace.resumes.length + 1}`);
    setWorkspace((prev) => ({
      activeId: blank.id,
      resumes: [blank, ...prev.resumes],
    }));
    setActiveTab('content');
    setMobileView('edit');
    notify('Started a new blank resume.');
  }, [notify, workspace.resumes.length]);

  const handleLoadSample = useCallback(() => {
    const sample = {
      ...createSampleResume(),
      id: generateId('sample'),
      title: 'Product Designer — Sample',
    };
    setWorkspace((prev) => ({
      activeId: sample.id,
      resumes: [sample, ...prev.resumes],
    }));
    setActiveTab('content');
    notify('Loaded a sample resume.');
  }, [notify]);

  const handleDuplicate = useCallback(
    (id: string) => {
      const target = workspace.resumes.find((r) => r.id === id);
      if (!target) return;
      const copy = duplicateResume(target);
      setWorkspace((prev) => ({
        activeId: copy.id,
        resumes: [copy, ...prev.resumes],
      }));
      notify('Duplicated resume draft.');
    },
    [notify, workspace.resumes]
  );

  const handleConfirmDelete = useCallback(() => {
    if (!pendingDeleteId) return;
    setWorkspace((prev) => {
      if (prev.resumes.length <= 1) return prev;
      const remaining = prev.resumes.filter((r) => r.id !== pendingDeleteId);
      const nextActiveId =
        prev.activeId === pendingDeleteId ? remaining[0].id : prev.activeId;
      return { activeId: nextActiveId, resumes: remaining };
    });
    setPendingDeleteId(null);
    notify('Deleted resume draft.');
  }, [notify, pendingDeleteId]);

  const handleImportResume = useCallback(
    (imported: ResumeDocument) => {
      setWorkspace((prev) => ({
        activeId: imported.id,
        resumes: [imported, ...prev.resumes],
      }));
      setActiveTab('content');
      notify('Imported resume from JSON.');
    },
    [notify]
  );

  const handleZoomAdjust = (delta: number) => {
    setZoomMode('manual');
    const base = zoomMode === 'fit' ? fitZoom : manualZoom;
    const clamped = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, Number((base + delta).toFixed(2))));
    setManualZoom(clamped);
  };

  const pendingDeleteResume = pendingDeleteId
    ? workspace.resumes.find((r) => r.id === pendingDeleteId)
    : undefined;

  return (
    <div className="flex min-h-screen flex-col bg-[#F4F5F7] text-[#18181B]">
      <TopBar
        activeTab={activeTab}
        onSelectTab={(tab) => {
          setActiveTab(tab);
          setMobileView('edit');
        }}
        onDownloadPdf={handleDownloadPdf}
        isExporting={isExporting}
      />

      {/* Mobile Edit / Preview switcher (keeps total sticky height <= 15% of 844px) */}
      <div className="no-print flex items-center justify-center border-b border-[#E2E4E8] bg-white px-4 py-1.5 lg:hidden">
        <div
          role="tablist"
          aria-label="Mobile view mode"
          className="grid w-full max-w-xs grid-cols-2 gap-1 rounded-lg bg-[#F0F1F4] p-0.5"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mobileView === 'edit'}
            onClick={() => setMobileView('edit')}
            className={`rounded-md py-1.5 text-xs font-medium transition-colors ${
              mobileView === 'edit'
                ? 'bg-white text-[#18181B] shadow-sm'
                : 'text-[#52525B] hover:text-[#18181B]'
            }`}
          >
            Edit
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mobileView === 'preview'}
            onClick={() => setMobileView('preview')}
            className={`rounded-md py-1.5 text-xs font-medium transition-colors ${
              mobileView === 'preview'
                ? 'bg-white text-[#18181B] shadow-sm'
                : 'text-[#52525B] hover:text-[#18181B]'
            }`}
          >
            Preview
          </button>
        </div>
      </div>

      {/* Main Split-Pane Studio */}
      <main className="print-reset flex flex-1 flex-col lg:h-[calc(100vh-4rem)] lg:flex-row lg:overflow-hidden">
        {/* Left Editor Rail */}
        <aside
          aria-label="Resume editor"
          className={`no-print studio-scroll w-full shrink-0 border-r border-[#E2E4E8] bg-white lg:h-full lg:w-[440px] lg:overflow-y-auto xl:w-[476px] ${
            mobileView === 'edit' ? 'block' : 'hidden lg:block'
          }`}
        >
          {activeTab === 'content' && (
            <ContentEditor resume={activeResume} onChange={updateActiveResume} />
          )}

          {activeTab === 'design' && (
            <DesignPanel design={activeResume.design} onChange={handleDesignChange} />
          )}

          {activeTab === 'resumes' && (
            <ResumesPanel
              resumes={workspace.resumes}
              activeId={workspace.activeId}
              onSelect={(id) => {
                setWorkspace((prev) => ({ ...prev, activeId: id }));
                notify('Switched active resume.');
              }}
              onCreateBlank={handleCreateBlank}
              onLoadSample={handleLoadSample}
              onDuplicate={handleDuplicate}
              onRequestDelete={(id) => setPendingDeleteId(id)}
              onImportResume={handleImportResume}
              onNotify={notify}
            />
          )}
        </aside>

        {/* Right Live Document Desk */}
        <section
          aria-label="Document preview"
          className={`print-reset flex min-w-0 flex-1 flex-col bg-[#ECEEF2] lg:h-full ${
            mobileView === 'preview' ? 'flex' : 'hidden lg:flex'
          }`}
        >
          {/* Quiet preview desk toolbar */}
          <div className="no-print flex flex-wrap items-center justify-between gap-3 border-b border-[#DFE2E8] bg-[#F4F5F7] px-5 py-2.5 text-xs text-[#52525B]">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 tabular-nums">
              <span className="font-medium text-[#18181B]">{paperMeta.name}</span>
              <span aria-hidden="true" className="text-[#A1A1AA]">·</span>
              <span>{wordCount} words</span>
              <span aria-hidden="true" className="text-[#A1A1AA]">·</span>
              <span>{pageFit.label}</span>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => handleZoomAdjust(-ZOOM_STEP)}
                disabled={effectiveScale <= MIN_ZOOM}
                aria-label="Zoom out preview"
                className="rounded-md p-1 text-[#52525B] transition-colors hover:bg-[#E4E6EB] hover:text-[#18181B] disabled:opacity-35"
              >
                <Minus className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
              <span
                data-testid="zoom-readout"
                className="min-w-[42px] text-center font-mono text-[11px] font-medium text-[#18181B] tabular-nums"
              >
                {Math.round(effectiveScale * 100)}%
              </span>
              <button
                type="button"
                onClick={() => handleZoomAdjust(ZOOM_STEP)}
                disabled={effectiveScale >= MAX_ZOOM}
                aria-label="Zoom in preview"
                className="rounded-md p-1 text-[#52525B] transition-colors hover:bg-[#E4E6EB] hover:text-[#18181B] disabled:opacity-35"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => setZoomMode('fit')}
                className={`ml-1 rounded-md px-2 py-1 text-[11px] font-medium transition-colors ${
                  zoomMode === 'fit'
                    ? 'bg-white text-[#18181B] shadow-sm'
                    : 'text-[#52525B] hover:bg-[#E4E6EB] hover:text-[#18181B]'
                }`}
              >
                Fit
              </button>
            </div>
          </div>

          {/* Scrollable paper canvas */}
          <div
            ref={previewViewportRef}
            className="print-reset studio-scroll flex-1 overflow-auto px-5 py-7 lg:px-8 lg:py-9"
          >
            <ResumePreview
              resume={activeResume}
              scale={effectiveScale}
              onStartEditing={() => {
                setActiveTab('content');
                setMobileView('edit');
                window.setTimeout(() => {
                  const input = document.getElementById('fullName');
                  input?.focus();
                }, 40);
              }}
              onLoadSample={handleLoadSample}
            />
          </div>
        </section>
      </main>

      {/* Non-blocking status toast */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="no-print fixed right-5 bottom-5 z-40 rounded-lg bg-[#18181B] px-4 py-2.5 text-xs font-medium text-white shadow-lg"
        >
          {toast}
        </div>
      )}

      {/* Accessible delete confirmation dialog */}
      <ConfirmDialog
        open={Boolean(pendingDeleteId)}
        title="Delete this resume draft?"
        description={`"${pendingDeleteResume?.title || 'Untitled Resume'}" will be permanently removed from your browser storage.`}
        confirmLabel="Delete Draft"
        destructive
        onConfirm={handleConfirmDelete}
        onCancel={() => setPendingDeleteId(null)}
      />
    </div>
  );
}
