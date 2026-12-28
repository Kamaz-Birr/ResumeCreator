import { useEffect, useRef } from 'react';

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  description: string;
  confirmLabel: string;
  cancelLabel?: string;
  destructive?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel,
  cancelLabel = 'Cancel',
  destructive = false,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  if (!open) return null;

  return (
    <dialog
      ref={dialogRef}
      onCancel={(event) => {
        event.preventDefault();
        onCancel();
      }}
      className="fixed inset-0 m-auto w-[min(92vw,420px)] rounded-xl border border-[#E2E4E8] bg-white p-6 text-[#18181B] shadow-xl backdrop:bg-[#18181B]/35"
    >
      <h2 className="text-lg font-semibold tracking-tight text-[#18181B]">{title}</h2>
      <p className="mt-2 text-sm leading-relaxed text-[#52525B]">{description}</p>
      <div className="mt-6 flex items-center justify-end gap-3">
        <button
          type="button"
          onClick={onCancel}
          className="whitespace-nowrap rounded-lg border border-[#D4D7DD] bg-white px-4 py-2 text-sm font-medium text-[#27272A] transition-colors hover:bg-[#F4F5F7]"
        >
          {cancelLabel}
        </button>
        <button
          type="button"
          onClick={onConfirm}
          className={`whitespace-nowrap rounded-lg px-4 py-2 text-sm font-medium text-white transition-colors ${
            destructive
              ? 'bg-[#B91C1C] hover:bg-[#991B1B]'
              : 'bg-[#1E3A5F] hover:bg-[#162D4A]'
          }`}
        >
          {confirmLabel}
        </button>
      </div>
    </dialog>
  );
}
