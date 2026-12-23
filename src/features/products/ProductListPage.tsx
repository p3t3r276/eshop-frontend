import { Fragment, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { Button, ErrorBox, inputClass } from '../../components/ui';
import { useCategories, useProducts } from './api';
import { statusSchema } from './schemas';
import { StatusBadge } from './StatusBadge';

const price = new Intl.NumberFormat('en-US');

export function ProductListPage() {
  const [params, setParams] = useSearchParams();
  const products = useProducts(params.toString());
  const categories = useCategories();

  function setFilter(key: string, value: string) {
    setParams((current) => {
      const next = new URLSearchParams(current);
      if (value) next.set(key, value);
      else next.delete(key);
      if (key !== 'page') next.delete('page');
      return next;
    }, { replace: key === 'q' });
  }

  return (
    <>
      <div className="my-4 flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Products</h1>
        <Link to="/products/new" className="rounded bg-slate-900 px-3 py-2 text-sm font-medium text-white">
          New product
        </Link>
      </div>

      <div className="mb-4 grid gap-3 sm:grid-cols-3">
        <SearchBox value={params.get('q') ?? ''} onChange={(value) => setFilter('q', value)} />
        <select aria-label="Category" className={inputClass} value={params.get('categoryId') ?? ''}
          onChange={(e) => setFilter('categoryId', e.target.value)}>
          <option value="">All categories</option>
          {categories.data?.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        <select aria-label="Status" className={inputClass} value={params.get('status') ?? ''}
          onChange={(e) => setFilter('status', e.target.value)}>
          <option value="">All statuses</option>
          {statusSchema.options.map((s) => <option key={s}>{s}</option>)}
        </select>
      </div>

      {products.isPending && <Skeleton />}
      {products.isError && <ErrorBox error={products.error} onRetry={() => products.refetch()} />}
      {products.data?.items.length === 0 && (
        <p className="rounded border border-dashed border-slate-300 p-10 text-center text-slate-600">
          No products match these filters.
        </p>
      )}
      {products.data && products.data.items.length > 0 && (
        <div className={`overflow-x-auto rounded border border-slate-200 bg-white ${
          products.isPlaceholderData ? 'opacity-60' : ''}`}>
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-100">
              <tr>
                <th className="p-3">Name</th>
                <th className="p-3">Category</th>
                <th className="p-3">Status</th>
                <th className="p-3 text-right">Price from (VND)</th>
                <th className="p-3 text-right">Stock</th>
              </tr>
            </thead>
            <tbody>
              {products.data.items.map((p) => (
                <tr key={p.id} className="border-t border-slate-200">
                  <td className="p-3">
                    <Link className="font-medium underline" to={`/products/${p.id}`}>{p.name}</Link>
                  </td>
                  <td className="p-3">{p.category}</td>
                  <td className="p-3"><StatusBadge status={p.status} /></td>
                  <td className="p-3 text-right">{p.priceFrom === null ? '-' : price.format(p.priceFrom)}</td>
                  <td className="p-3 text-right">{p.totalStock === 0 ? 'Out of stock' : p.totalStock}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {products.data && (
        <Pagination
          page={products.data.page}
          totalPages={Math.ceil(products.data.totalCount / products.data.pageSize)}
          totalCount={products.data.totalCount}
          onChange={(page) => setFilter('page', String(page))}
        />
      )}
    </>
  );
}

function Pagination({ page, totalPages, totalCount, onChange }: {
  page: number;
  totalPages: number;
  totalCount: number;
  onChange: (page: number) => void;
}) {
  const pages = Array.from({ length: totalPages }, (_, i) => i + 1)
    .filter((n) => n === 1 || n === totalPages || Math.abs(n - page) <= 1);

  return (
    <nav aria-label="Pages" className="mt-4 flex flex-wrap items-center gap-2 text-sm">
      <span className="mr-auto text-slate-600">{totalCount} products</span>
      <Button disabled={page <= 1} onClick={() => onChange(page - 1)}>Previous</Button>
      {pages.map((n, i) => (
        <Fragment key={n}>
          {i > 0 && n - pages[i - 1] > 1 && <span>...</span>}
          <Button primary={n === page} aria-label={`Page ${n}`}
            aria-current={n === page ? 'page' : undefined} onClick={() => onChange(n)}>
            {n}
          </Button>
        </Fragment>
      ))}
      <Button disabled={page >= totalPages} onClick={() => onChange(page + 1)}>Next</Button>
    </nav>
  );
}

function SearchBox({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  const [text, setText] = useState(value);

  useEffect(() => {
    if (text.trim() === value) return;
    const timer = setTimeout(() => onChange(text.trim()), 300);
    return () => clearTimeout(timer);
  });

  return (
    <input type="search" aria-label="Search" placeholder="Search by name or SKU"
      className={inputClass} value={text} onChange={(e) => setText(e.target.value)} />
  );
}

function Skeleton() {
  return (
    <div role="status" aria-label="Loading products" className="space-y-2">
      {[1, 2, 3, 4, 5].map((n) => <div key={n} className="h-11 animate-pulse rounded bg-slate-200" />)}
    </div>
  );
}
