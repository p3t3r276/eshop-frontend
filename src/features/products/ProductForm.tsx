import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect } from 'react';
import { useFieldArray, useForm, useWatch, type FieldPath } from 'react-hook-form';
import { Button, ErrorBox, Field, inputClass } from '../../components/ui';
import { ApiError } from '../../lib/api';
import { newVariant, productFormSchema, type Category, type ProductFormValues } from './schemas';

type Props = {
  initial: ProductFormValues;
  categories: Category[];
  isNew: boolean;
  saving: boolean;
  error: unknown;
  onDirtyChange?: (dirty: boolean) => void;
  onSubmit: (values: ProductFormValues, category: Category) => void;
};

export function ProductForm(props: Props) {
  const { initial, categories, isNew, saving, error, onDirtyChange, onSubmit } = props;
  const form = useForm<ProductFormValues>({
    resolver: zodResolver(productFormSchema),
    defaultValues: initial,
  });
  const { register, control, setError, formState: { errors, isDirty } } = form;
  const variants = useFieldArray({ control, name: 'variants', keyName: 'key' });
  const categoryId = useWatch({ control, name: 'categoryId' });
  const category = categories.find((c) => c.id === categoryId);

  useEffect(() => onDirtyChange?.(isDirty), [isDirty, onDirtyChange]);

  useEffect(() => {
    if (!(error instanceof ApiError)) return;
    for (const [path, message] of Object.entries(error.fieldErrors))
      setError(path as FieldPath<ProductFormValues>, { message });
  }, [error, setError]);

  const showError = error && !(error instanceof ApiError && error.status === 412);

  return (
    <form noValidate className="space-y-6 rounded border border-slate-200 bg-white p-6"
      onSubmit={form.handleSubmit((values) => category && onSubmit(values, category))}>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Name" error={errors.name?.message}>
          <input className={inputClass} {...register('name')} />
        </Field>
        <Field label="Category" error={errors.categoryId?.message}>
          <select className={inputClass} disabled={!isNew}
            value={categoryId} onChange={(e) => {
              form.setValue('categoryId', e.target.value, { shouldDirty: true, shouldValidate: true });
              form.setValue('attributes', {});
            }}>
            <option value="">Select a category</option>
            {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </Field>
      </div>

      <Field label="Description" error={errors.description?.message}>
        <textarea rows={3} className={inputClass} {...register('description')} />
      </Field>

      {category && (
        <fieldset key={category.id} className="grid gap-4 sm:grid-cols-2">
          <legend className="mb-2 font-semibold">Attributes</legend>
          {category.attributes.map((attr) => {
            const field = register(`attributes.${attr.key}`);
            return (
              <Field key={attr.key} label={attr.label}>
                {attr.dataType === 'select' || attr.dataType === 'boolean' ? (
                  <select className={inputClass} {...field}>
                    <option value="">Not set</option>
                    {attr.dataType === 'boolean'
                      ? <><option value="true">Yes</option><option value="false">No</option></>
                      : attr.options.map((o) => <option key={o}>{o}</option>)}
                  </select>
                ) : (
                  <input className={inputClass} step="any"
                    type={attr.dataType === 'number' ? 'number' : 'text'} {...field} />
                )}
              </Field>
            );
          })}
        </fieldset>
      )}
      {errors.attributes && (
        <p role="alert" className="text-sm text-red-700">{String(errors.attributes.message ?? '')}</p>
      )}

      <section>
        <h2 className="mb-2 font-semibold">Variants</h2>
        <div className="space-y-3">
          {variants.fields.map((field, i) => {
            const rowErrors = errors.variants?.[i];
            return (
              <div key={field.key} className="grid items-start gap-3 rounded bg-slate-50 p-3 sm:grid-cols-5">
                <Field label="SKU" error={rowErrors?.sku?.message}>
                  <input className={inputClass} {...register(`variants.${i}.sku`)} />
                </Field>
                <Field label="Size">
                  <input className={inputClass} {...register(`variants.${i}.size`)} />
                </Field>
                <Field label="Color">
                  <input className={inputClass} {...register(`variants.${i}.color`)} />
                </Field>
                <Field label="Price (VND)" error={rowErrors?.price?.message}>
                  <input type="number" min="1" className={inputClass}
                    {...register(`variants.${i}.price`, { valueAsNumber: true })} />
                </Field>
                <div className="space-y-2 text-sm sm:pt-8">
                  <label className="flex items-center gap-2">
                    <input type="checkbox" {...register(`variants.${i}.isActive`)} /> For sale
                  </label>
                  {field.id === null && variants.fields.length > 1 && (
                    <button type="button" className="underline" onClick={() => variants.remove(i)}>
                      Remove
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
        <div className="mt-3">
          <Button onClick={() => variants.append(newVariant())}>Add variant</Button>
        </div>
      </section>

      {showError ? <ErrorBox error={error} /> : null}
      <Button primary type="submit" disabled={saving || (!isNew && !isDirty)}>
        {saving ? 'Saving...' : 'Save'}
      </Button>
    </form>
  );
}
