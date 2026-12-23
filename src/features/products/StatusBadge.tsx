import type { ProductStatus } from './schemas';

const colors: Record<ProductStatus, string> = {
  Draft: 'bg-amber-100 text-amber-900',
  Active: 'bg-green-100 text-green-900',
  Archived: 'bg-slate-200 text-slate-700',
};

export function StatusBadge({ status }: { status: ProductStatus }) {
  return <span className={`rounded px-2 py-1 text-xs font-medium ${colors[status]}`}>{status}</span>;
}
