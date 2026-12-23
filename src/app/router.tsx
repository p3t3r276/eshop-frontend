import { createBrowserRouter, Navigate } from 'react-router';
import { ErrorPage } from './ErrorPage';
import { Layout } from './Layout';

// Each page is loaded on demand (code splitting per route)
export const router = createBrowserRouter([
  {
    path: '/login',
    lazy: async () => ({ Component: (await import('../features/auth/LoginPage')).LoginPage }),
    HydrateFallback: () => null,
    ErrorBoundary: ErrorPage,
  },
  {
    path: '/',
    Component: Layout,
    HydrateFallback: () => null,
    ErrorBoundary: ErrorPage,
    children: [
      { index: true, element: <Navigate to="/products" replace /> },
      {
        path: 'products',
        lazy: async () => ({
          Component: (await import('../features/products/ProductListPage')).ProductListPage,
        }),
      },
      {
        path: 'products/new',
        lazy: async () => ({
          Component: (await import('../features/products/ProductCreatePage')).ProductCreatePage,
        }),
      },
      {
        path: 'products/:id',
        lazy: async () => ({
          Component: (await import('../features/products/ProductEditPage')).ProductEditPage,
        }),
      },
      { path: '*', element: <p>Page not found</p> },
    ],
  },
]);
