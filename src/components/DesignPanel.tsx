import { Check } from 'lucide-react';
import {
  ACCENT_OPTIONS,
  DENSITY_OPTIONS,
  FONT_PAIRING_OPTIONS,
  PAPER_SIZE_OPTIONS,
  TEMPLATE_OPTIONS,
} from '../data/sampleResume';
import type { DesignSettings, TemplateId } from '../types/resume';

interface DesignPanelProps {
  design: DesignSettings;
  onChange: (patch: Partial<DesignSettings>) => void;
}

function TemplateThumbnail({ id, accentHex }: { id: TemplateId; accentHex: string }) {
  return (
    <div
      aria-hidden="true"
      className="h-[88px] w-full rounded-md border border-[#E2E4E8] bg-white p-2.5"
    >
      {id === 'classic' && (
        <div className="flex h-full flex-col">
          <div className="mx-auto h-2 w-12 rounded-sm" style={{ backgroundColor: accentHex }} />
          <div className="mx-auto mt-1 h-1 w-16 rounded-sm bg-[#CBD5E1]" />
          <div className="mt-3 h-1 w-8 rounded-sm" style={{ backgroundColor: accentHex, opacity: 0.7 }} />
          <div className="mt-0.5 h-px w-full bg-[#E2E4E8]" />
          <div className="mt-1.5 h-1 w-full rounded-sm bg-[#E2E8F0]" />
          <div className="mt-1 h-1 w-5/6 rounded-sm bg-[#E2E8F0]" />
          <div className="mt-2.5 h-1 w-7 rounded-sm" style={{ backgroundColor: accentHex, opacity: 0.7 }} />
          <div className="mt-0.5 h-px w-full bg-[#E2E4E8]" />
          <div className="mt-1.5 h-1 w-11/12 rounded-sm bg-[#E2E8F0]" />
        </div>
      )}

      {id === 'modern' && (
        <div className="flex h-full flex-col">
          <div className="flex items-start justify-between border-b pb-1.5" style={{ borderColor: accentHex }}>
            <div>
              <div className="h-2 w-12 rounded-sm" style={{ backgroundColor: accentHex }} />
              <div className="mt-1 h-1 w-8 rounded-sm bg-[#94A3B8]" />
            </div>
            <div className="space-y-0.5">
              <div className="ml-auto h-1 w-7 rounded-sm bg-[#CBD5E1]" />
              <div className="ml-auto h-1 w-5 rounded-sm bg-[#CBD5E1]" />
            </div>
          </div>
          <div className="mt-2.5 flex items-center gap-1.5">
            <div className="h-1 w-7 rounded-sm" style={{ backgroundColor: accentHex }} />
            <div className="h-px flex-1 bg-[#E2E4E8]" />
          </div>
          <div className="mt-1.5 h-1 w-full rounded-sm bg-[#E2E8F0]" />
          <div className="mt-1 h-1 w-4/5 rounded-sm bg-[#E2E8F0]" />
          <div className="mt-2 h-1 w-11/12 rounded-sm bg-[#E2E8F0]" />
        </div>
      )}

      {id === 'compact' && (
        <div className="flex h-full flex-col">
          <div className="rounded-sm px-1.5 py-1" style={{ backgroundColor: `${accentHex}16` }}>
            <div className="flex items-center justify-between">
              <div className="h-1.5 w-10 rounded-sm" style={{ backgroundColor: accentHex }} />
              <div className="h-1 w-6 rounded-sm bg-[#94A3B8]" />
            </div>
            <div className="mt-1 h-1 w-14 rounded-sm bg-[#CBD5E1]" />
          </div>
          <div className="mt-2 h-1 w-full rounded-sm bg-[#E2E8F0]" />
          <div className="mt-1 h-1 w-4/5 rounded-sm bg-[#E2E8F0]" />
          <div className="mt-auto grid grid-cols-2 gap-2 pt-2">
            <div>
              <div className="h-1 w-6 rounded-sm" style={{ backgroundColor: accentHex, opacity: 0.7 }} />
              <div className="mt-1 h-1 w-full rounded-sm bg-[#E2E8F0]" />
            </div>
            <div>
              <div className="h-1 w-6 rounded-sm" style={{ backgroundColor: accentHex, opacity: 0.7 }} />
              <div className="mt-1 h-1 w-full rounded-sm bg-[#E2E8F0]" />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export function DesignPanel({ design, onChange }: DesignPanelProps) {
  const activeAccentHex =
    ACCENT_OPTIONS.find((item) => item.id === design.accent)?.hex ?? '#1E3A5F';

  return (
    <div className="divide-y divide-[#E8EAEF]">
      {/* Templates */}
      <section className="px-5 py-5">
        <h2 className="text-sm font-semibold text-[#18181B]">Template</h2>
        <p className="mt-0.5 text-xs text-[#646873]">
          All three layouts keep clean text order for applicant tracking systems.
        </p>

        <div className="mt-4 grid grid-cols-1 gap-3">
          {TEMPLATE_OPTIONS.map((tpl) => {
            const selected = design.template === tpl.id;
            return (
              <button
                key={tpl.id}
                type="button"
                onClick={() => onChange({ template: tpl.id })}
                aria-pressed={selected}
                className={`grid grid-cols-[112px_1fr] items-center gap-3.5 rounded-xl border p-2.5 text-left transition-colors ${
                  selected
                    ? 'border-[#1E3A5F] bg-[#F5F8FB]'
                    : 'border-[#E2E4E8] bg-white hover:border-[#B5BAC4]'
                }`}
              >
                <TemplateThumbnail id={tpl.id} accentHex={activeAccentHex} />
                <div className="min-w-0 pr-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-[#18181B]">{tpl.name}</span>
                    {selected && (
                      <Check className="h-4 w-4 shrink-0 text-[#1E3A5F]" aria-hidden="true" />
                    )}
                  </div>
                  <p className="mt-1 text-xs leading-snug text-[#52525B]">{tpl.description}</p>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Accent Ink */}
      <section className="px-5 py-5">
        <h2 className="text-sm font-semibold text-[#18181B]">Accent Ink</h2>
        <p className="mt-0.5 text-xs text-[#646873]">
          Applied sparingly to your name, headings, and rules.
        </p>
        <div className="mt-3.5 grid grid-cols-5 gap-2">
          {ACCENT_OPTIONS.map((accent) => {
            const selected = design.accent === accent.id;
            const shortLabel = accent.label.replace('Deep ', '').replace(' Blue', '');
            return (
              <button
                key={accent.id}
                type="button"
                onClick={() => onChange({ accent: accent.id })}
                aria-pressed={selected}
                aria-label={`${accent.label} accent color`}
                className={`flex flex-col items-center justify-center gap-1.5 rounded-lg border px-1.5 py-2.5 text-[11px] font-medium transition-colors ${
                  selected
                    ? 'border-[#1E3A5F] bg-[#F5F8FB] text-[#18181B]'
                    : 'border-[#E2E4E8] bg-white text-[#52525B] hover:border-[#B5BAC4] hover:text-[#18181B]'
                }`}
              >
                <span
                  aria-hidden="true"
                  className="h-4 w-4 rounded-full ring-1 ring-black/15"
                  style={{ backgroundColor: accent.hex }}
                />
                <span className="whitespace-nowrap">{shortLabel}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Typography */}
      <section className="px-5 py-5">
        <h2 className="text-sm font-semibold text-[#18181B]">Typography</h2>
        <div className="mt-3 space-y-2">
          {FONT_PAIRING_OPTIONS.map((pair) => {
            const selected = design.fontPairing === pair.id;
            return (
              <button
                key={pair.id}
                type="button"
                onClick={() => onChange({ fontPairing: pair.id })}
                aria-pressed={selected}
                className={`flex w-full items-center justify-between gap-3 rounded-lg border px-3.5 py-2.5 text-left transition-colors ${
                  selected
                    ? 'border-[#1E3A5F] bg-[#F5F8FB]'
                    : 'border-[#E2E4E8] bg-white hover:border-[#B5BAC4]'
                }`}
              >
                <div>
                  <span
                    className={`block text-sm font-semibold text-[#18181B] ${
                      pair.id === 'sans' ? 'font-sans' : 'font-serif'
                    }`}
                  >
                    {pair.name}
                  </span>
                  <span className="block text-xs text-[#646873]">{pair.detail}</span>
                </div>
                {selected && <Check className="h-4 w-4 shrink-0 text-[#1E3A5F]" aria-hidden="true" />}
              </button>
            );
          })}
        </div>
      </section>

      {/* Paper Size & Density */}
      <section className="space-y-5 px-5 py-5">
        <div>
          <h2 className="text-sm font-semibold text-[#18181B]">Paper Size</h2>
          <div className="mt-2.5 grid grid-cols-2 gap-2.5">
            {PAPER_SIZE_OPTIONS.map((paper) => {
              const selected = design.paperSize === paper.id;
              return (
                <button
                  key={paper.id}
                  type="button"
                  onClick={() => onChange({ paperSize: paper.id })}
                  aria-pressed={selected}
                  className={`rounded-lg border px-3 py-2.5 text-left transition-colors ${
                    selected
                      ? 'border-[#1E3A5F] bg-[#F5F8FB] text-[#18181B]'
                      : 'border-[#E2E4E8] bg-white text-[#52525B] hover:border-[#B5BAC4]'
                  }`}
                >
                  <span className="block text-sm font-semibold">{paper.name}</span>
                  <span className="block text-xs text-[#646873] tabular-nums">
                    {paper.dimensions}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <h2 className="text-sm font-semibold text-[#18181B]">Spacing Density</h2>
          <div className="mt-2.5 grid grid-cols-3 gap-1 rounded-lg bg-[#F0F1F4] p-1">
            {DENSITY_OPTIONS.map((option) => {
              const selected = design.density === option.id;
              return (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => onChange({ density: option.id })}
                  aria-pressed={selected}
                  className={`rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors ${
                    selected
                      ? 'bg-white text-[#18181B] shadow-sm'
                      : 'text-[#52525B] hover:text-[#18181B]'
                  }`}
                >
                  {option.name}
                </button>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
