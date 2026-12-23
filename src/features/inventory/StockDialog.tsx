import { useState } from 'react';
import { Button, ErrorBox, inputClass, Modal } from '../../components/ui';
import { useAdjustStock, useInventory } from './api';

export function StockDialog({ productId, onClose }: { productId: string; onClose: () => void }) {
  const inventory = useInventory(productId);

  return (
    <Modal title="Manage stock" onClose={onClose}>
      <p className="mb-4 text-sm text-slate-600">
        Enter the change, not the total: 20 adds stock, -3 removes it.
      </p>
      {inventory.isPending && <p>Loading...</p>}
      {inventory.isError && <ErrorBox error={inventory.error} onRetry={() => inventory.refetch()} />}
      {inventory.data?.map((item) => <StockRow key={item.variantId} productId={productId} {...item} />)}
      <div className="mt-6 text-right"><Button onClick={onClose}>Close</Button></div>
    </Modal>
  );
}

function StockRow({ productId, variantId, sku, quantity }: {
  productId: string;
  variantId: string;
  sku: string;
  quantity: number;
}) {
  const adjust = useAdjustStock(productId);
  const [text, setText] = useState('');
  const delta = Number(text);
  const valid = Number.isInteger(delta) && delta !== 0;

  return (
    <form className="border-t border-slate-200 py-3"
      onSubmit={(e) => {
        e.preventDefault();
        if (valid) adjust.mutate({ variantId, delta }, { onSuccess: () => setText('') });
      }}>
      <div className="flex items-center gap-3 text-sm">
        <span className="flex-1 font-medium">{sku}</span>
        <span>In stock: {quantity}</span>
        <div className="w-24">
          <input type="number" step="1" aria-label={`Change for ${sku}`} className={inputClass}
            value={text} onChange={(e) => setText(e.target.value)} />
        </div>
        <Button type="submit" disabled={!valid || adjust.isPending}>Apply</Button>
      </div>
      {adjust.isError && <ErrorBox error={adjust.error} />}
    </form>
  );
}
