import { useState } from 'react';
import { useParams } from 'react-router';
import { Button, ErrorBox, Modal } from '../../components/ui';
import { ApiError } from '../../lib/api';
import { StockDialog } from '../inventory/StockDialog';
import { useCategories, useChangeStatus, useProduct, useUpdateProduct } from './api';
import { ProductForm } from './ProductForm';
import { toForm, toRequest, type Category, type Product, type ProductStatus } from './schemas';
import { StatusBadge } from './StatusBadge';

const nextStatuses: Record<ProductStatus, { to: ProductStatus; label: string }[]> = {
  Draft: [{ to: 'Active', label: 'Publish' }, { to: 'Archived', label: 'Archive' }],
  Active: [{ to: 'Draft', label: 'Unpublish' }, { to: 'Archived', label: 'Archive' }],
  Archived: [{ to: 'Draft', label: 'Restore as draft' }],
};

export function ProductEditPage() {
  const { id = '' } = useParams();
  const product = useProduct(id);
  const categories = useCategories();

  if (product.isError) return <ErrorBox error={product.error} onRetry={() => product.refetch()} />;
  if (categories.isError)
    return <ErrorBox error={categories.error} onRetry={() => categories.refetch()} />;
  if (!product.data || !categories.data) return <p className="p-10 text-center">Loading...</p>;

  return (
    <Editor
      key={`${id}-${product.data.version}`}
      product={product.data}
      categories={categories.data}
      onReload={() => product.refetch()}
    />
  );
}

function Editor({ product, categories, onReload }: {
  product: Product;
  categories: Category[];
  onReload: () => void;
}) {
  const update = useUpdateProduct(product.id, product.version);
  const changeStatus = useChangeStatus(product.id, product.version);
  const [initial] = useState(() => toForm(product));
  const [dirty, setDirty] = useState(false);
  const [stockOpen, setStockOpen] = useState(false);

  const conflicted = [update, changeStatus].find(
    (m) => m.error instanceof ApiError && m.error.status === 412);

  return (
    <>
      <div className="my-4 flex flex-wrap items-center gap-3">
        <h1 className="text-2xl font-semibold">{product.name}</h1>
        <StatusBadge status={product.status} />
        <div className="ml-auto flex flex-wrap gap-2">
          <Button onClick={() => setStockOpen(true)}>Manage stock</Button>
          {nextStatuses[product.status].map(({ to, label }) => (
            <Button key={to} disabled={dirty || changeStatus.isPending}
              title={dirty ? 'Save your changes first' : undefined}
              onClick={() => changeStatus.mutate(to)}>
              {label}
            </Button>
          ))}
        </div>
      </div>
      {changeStatus.isError && !conflicted && <ErrorBox error={changeStatus.error} />}

      <ProductForm
        isNew={false}
        initial={initial}
        categories={categories}
        saving={update.isPending}
        error={update.error}
        onDirtyChange={setDirty}
        onSubmit={(values, category) => update.mutate(toRequest(values, category))}
      />

      {stockOpen && <StockDialog productId={product.id} onClose={() => setStockOpen(false)} />}

      {conflicted && (
        <Modal title="This product was modified by someone else" onClose={() => conflicted.reset()}>
          <p className="text-sm text-slate-700">
            Your changes were not saved. Reload to get the latest version and discard your edits,
            or keep editing to copy what you need first.
          </p>
          <div className="mt-6 flex justify-end gap-2">
            <Button onClick={() => conflicted.reset()}>Keep editing</Button>
            <Button primary onClick={onReload}>Reload latest version</Button>
          </div>
        </Modal>
      )}
    </>
  );
}
