import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { z } from 'zod';
import { command, request } from '../../lib/api';

const inventorySchema = z.array(
  z.object({ variantId: z.string(), sku: z.string(), quantity: z.number() }));

export function useInventory(productId: string) {
  return useQuery({
    queryKey: ['inventory', productId],
    queryFn: () => request(inventorySchema, `/products/${productId}/inventory`),
    staleTime: 0,
  });
}

export function useAdjustStock(productId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ variantId, delta }: { variantId: string; delta: number }) =>
      command(`/variants/${variantId}/stock-adjustments`, { method: 'POST', body: { delta } }),
    // Runs on failure too: after "Insufficient stock" the user should see the real quantity
    onSettled: () => Promise.all([
      queryClient.invalidateQueries({ queryKey: ['inventory', productId] }),
      queryClient.invalidateQueries({ queryKey: ['products', 'list'] }),
    ]),
  });
}