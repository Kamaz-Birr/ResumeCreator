import { Download } from 'lucide-react';

export type EditorTab = 'content' | 'design' | 'resumes';

interface TopBarProps {
  activeTab: EditorTab;
  onSelectTab: (tab: EditorTab) => void;
  onDownloadPdf: () => void;
  isExporting?: boolean;
}

const NAV_ITEMS: Array<{ id: EditorTab; label: string }> = [
  { id: 'content', label: 'Content' },
  { id: 'design', label: 'Design' },
  { id: 'resumes', label: 'Resumes' },
];

export function TopBar({
  activeTab,
  onSelectTab,
  onDownloadPdf,
  isExporting = false,
}: TopBarProps) {
  return (
    <header className="no-print sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-[#E2E4E8] bg-white px-4 sm:px-5 lg:gap-8 lg:px-7">
      {/* Zone 1: Single wordmark element */}
      <a
        href="#top"
        onClick={(event) => {
          event.preventDefault();
          onSelectTab('content');
        }}
        className="font-display shrink-0 whitespace-nowrap text-[21px] font-semibold tracking-tight text-[#18181B] sm:text-[22px]"
      >
        Folio
      </a>

      {/* Zone 2: Clean single-line text navigation tabs */}
      <nav
        aria-label="Workspace sections"
        className="flex h-full items-center gap-4 sm:gap-7"
      >
        {NAV_ITEMS.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`relative flex h-full shrink-0 items-center whitespace-nowrap text-sm font-medium transition-colors duration-150 ${
                isActive
                  ? 'text-[#18181B]'
                  : 'text-[#646873] hover:text-[#18181B]'
              }`}
            >
              {item.label}
              {isActive && (
                <span
                  aria-hidden="true"
                  className="absolute right-0 bottom-0 left-0 h-[2px] bg-[#1E3A5F]"
                />
              )}
            </button>
          );
        })}
      </nav>

      {/* Zone 3: Single primary action */}
      <div className="shrink-0">
        <button
          type="button"
          onClick={onDownloadPdf}
          disabled={isExporting}
          className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-lg bg-[#1E3A5F] px-3 py-2 text-sm font-medium text-white transition-colors duration-150 hover:bg-[#162D4A] disabled:opacity-65 sm:px-4"
        >
          <Download className="h-4 w-4" aria-hidden="true" />
          <span className="hidden sm:inline">
            {isExporting ? 'Generating...' : 'Download PDF'}
          </span>
          <span className="sm:hidden">{isExporting ? '...' : 'PDF'}</span>
        </button>
      </div>
    </header>
  );
}
