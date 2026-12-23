import { useState } from 'react';
import { useNavigate } from 'react-router';
import { ErrorBox } from '../../components/ui';
import { useCategories, useCreateProduct } from './api';
import { ProductForm } from './ProductForm';
import { emptyForm, toRequest } from './schemas';

export function ProductCreatePage() {
  const navigate = useNavigate();
  const categories = useCategories();
  const create = useCreateProduct();
  const [initial] = useState(emptyForm);

  if (categories.isPending) return <p className="p-10 text-center">Loading...</p>;
  if (categories.isError)
    return <ErrorBox error={categories.error} onRetry={() => categories.refetch()} />;

  return (
    <>
      <h1 className="my-4 text-2xl font-semibold">New product</h1>
      <ProductForm
        isNew
        initial={initial}
        categories={categories.data}
        saving={create.isPending}
        error={create.error}
        onSubmit={(values, category) =>
          create.mutate(
            { categoryId: category.id, ...toRequest(values, category) },
            { onSuccess: ({ id }) => navigate(`/products/${id}`, { replace: true }) },
          )}
      />
    </>
  );
}
