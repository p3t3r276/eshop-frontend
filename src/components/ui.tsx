import { useEffect, useRef, type ComponentProps, type ReactNode } from 'react';
import { errorMessage } from '../lib/api';

export const inputClass =
  'w-full rounded border border-slate-300 bg-white px-3 py-2 text-sm disabled:bg-slate-100';

export function Button({ primary, ...props }: ComponentProps<'button'> & { primary?: boolean }) {
  const color = primary
    ? 'bg-slate-900 text-white hover:bg-slate-700'
    : 'border border-slate-300 bg-white hover:bg-slate-100';
  return (
    <button
      type="button"
      {...props}
      className={`rounded px-3 py-2 text-sm font-medium disabled:opacity-50 ${color}`}
    />
  );
}

export function Field({ label, error, children }: {
  label: string;
  error?: string;
  children: ReactNode;
}) {
  return (
    <label className="block text-sm">
      <span className="mb-1 block font-medium">{label}</span>
      {children}
      {error && <span role="alert" className="mt-1 block text-red-700">{error}</span>}
    </label>
  );
}

export function ErrorBox({ error, onRetry }: { error: unknown; onRetry?: () => void }) {
  return (
    <div role="alert" className="my-4 rounded border border-red-300 bg-red-50 p-4 text-sm text-red-800">
      <p>{errorMessage(error)}</p>
      {onRetry && <button type="button" className="mt-2 underline" onClick={onRetry}>Try again</button>}
    </div>
  );
}

export function Modal({ title, onClose, children }: {
  title: string;
  onClose: () => void;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    return () => dialog.close();
  }, []);

  return (
    <dialog
      ref={ref}
      onCancel={(e) => { e.preventDefault(); onClose(); }}
      className="m-auto w-full max-w-lg rounded-lg p-6 backdrop:bg-black/40"
    >
      <h2 className="mb-4 text-lg font-semibold">{title}</h2>
      {children}
    </dialog>
  );
}
