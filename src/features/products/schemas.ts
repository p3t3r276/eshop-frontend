import { z } from 'zod';

export const statusSchema = z.enum(['Draft', 'Active', 'Archived']);
export type ProductStatus = z.infer<typeof statusSchema>;

export const categorySchema = z.object({
  id: z.string(),
  name: z.string(),
  attributes: z.array(z.object({
    key: z.string(),
    label: z.string(),
    dataType: z.enum(['text', 'number', 'boolean', 'select']),
    options: z.array(z.string()),
  })),
});
export type Category = z.infer<typeof categorySchema>;

export const productListSchema = z.object({
  items: z.array(z.object({
    id: z.string(),
    name: z.string(),
    category: z.string(),
    status: statusSchema,
    priceFrom: z.number().nullable(),
    totalStock: z.number(),
  })),
  page: z.number(),
  pageSize: z.number(),
  totalCount: z.number(),
});

export const productSchema = z.object({
  id: z.string(),
  categoryId: z.string(),
  name: z.string(),
  description: z.string().nullable(),
  status: statusSchema,
  attributes: z.record(z.string(), z.unknown()),
  version: z.number(),
  variants: z.array(z.object({
    id: z.string(),
    sku: z.string(),
    options: z.record(z.string(), z.string()),
    price: z.number(),
    isActive: z.boolean(),
  })),
});
export type Product = z.infer<typeof productSchema>;

export const productFormSchema = z.object({
  categoryId: z.string().min(1, 'Select a category'),
  name: z.string().trim().min(1, 'Name is required').max(200),
  description: z.string().max(2000),
  attributes: z.record(z.string(), z.string()),
  variants: z.array(z.object({
    id: z.string().nullable(),
    sku: z.string().trim().min(1, 'SKU is required').max(64),
    size: z.string(),
    color: z.string(),
    otherOptions: z.record(z.string(), z.string()),
    price: z.number('Enter a price').int('Whole number only').positive('Must be greater than 0'),
    isActive: z.boolean(),
  })).min(1, 'Add at least one variant'),
});
export type ProductFormValues = z.infer<typeof productFormSchema>;

export const newVariant = (): ProductFormValues['variants'][number] =>
  ({ id: null, sku: '', size: '', color: '', otherOptions: {}, price: NaN, isActive: true });

export const emptyForm = (): ProductFormValues =>
  ({ categoryId: '', name: '', description: '', attributes: {}, variants: [newVariant()] });

export function toForm(product: Product): ProductFormValues {
  return {
    categoryId: product.categoryId,
    name: product.name,
    description: product.description ?? '',
    attributes: Object.fromEntries(
      Object.entries(product.attributes).map(([key, value]) => [key, String(value)])),
    variants: product.variants.map(({ id, sku, options, price, isActive }) => {
      const { size = '', color = '', ...otherOptions } = options;
      return { id, sku, size, color, otherOptions, price, isActive };
    }),
  };
}

export function toRequest(values: ProductFormValues, category: Category) {
  const attributes: Record<string, unknown> = {};
  for (const { key, dataType } of category.attributes) {
    const value = values.attributes[key]?.trim();
    if (!value) continue; // empty attributes are not sent
    attributes[key] =
      dataType === 'number' ? Number(value) : dataType === 'boolean' ? value === 'true' : value;

  }

  return {
    name: values.name,
    description: values.description || null,
    attributes,
    variants: values.variants.map(({ size, color, otherOptions, ...variant }) => ({
      ...variant,
      options: {
        ...otherOptions,
        ...(size.trim() && { size }),
        ...(color.trim() && { color }),
      },
    })),
  };
}
export type ProductRequest = ReturnType<typeof toRequest>;
