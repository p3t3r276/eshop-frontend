import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { z } from 'zod';
import { command, request } from '../../lib/api';
import {
  categorySchema, productListSchema, productSchema, type ProductRequest, type ProductStatus,
} from './schemas';

export function useCategories() {
  return useQuery({
    queryKey: ['categories'],
    queryFn: () => request(z.array(categorySchema), '/categories'),
    staleTime: 60 * 60_000,
  });
}

export function useProducts(search: string) {
  return useQuery({
    queryKey: ['products', 'list', search],
    queryFn: () => request(productListSchema, `/products?${search}`),
    placeholderData: keepPreviousData,
  });
}

export function useProduct(id: string) {
  return useQuery({
    queryKey: ['products', 'detail', id],
    queryFn: () => request(productSchema, `/products/${id}`),
    staleTime: Infinity,
    gcTime: 0,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
  });
}

export function useCreateProduct() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: ProductRequest & { categoryId: string }) =>
      request(z.object({ id: z.string() }), '/products', { method: 'POST', body }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['products'] }),
  });
}

export function useUpdateProduct(id: string, version: number) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: ProductRequest) =>
      command(`/products/${id}`, { method: 'PUT', body, version }),
    onSuccess: () => Promise.all([
      queryClient.invalidateQueries({ queryKey: ['products'] }),
      queryClient.invalidateQueries({ queryKey: ['inventory', id] }),
    ]),
  });
}

export function useChangeStatus(id: string, version: number) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (status: ProductStatus) =>
      command(`/products/${id}/status`, { method: 'PUT', body: { status }, version }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['products'] }),
  });
}
