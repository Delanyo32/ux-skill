import { useEffect, useRef } from "react";

type Props = {
  open: boolean;
  title: string;
  body: string;
  confirmLabel: string;
  onConfirm: () => void;
  onCancel: () => void;
};

// ponytail: native <dialog>. Focus trap, Esc-to-close, backdrop and top-layer
// stacking are free. No modal library, no portal, no focus-lock dep.
export function Confirm({ open, title, body, confirmLabel, onConfirm, onCancel }: Props) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (open && !el.open) el.showModal();
    else if (!open && el.open) el.close();
  }, [open]);

  return (
    // preventDefault on Esc so every close routes through props — the `open`
    // prop stays the single source of truth instead of racing the DOM.
    <dialog ref={ref} onCancel={(e) => { e.preventDefault(); onCancel(); }}>
      <h2>{title}</h2>
      <p>{body}</p>
      <button onClick={onCancel}>Cancel</button>
      <button onClick={onConfirm} autoFocus>{confirmLabel}</button>
    </dialog>
  );
}
