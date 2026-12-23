import { Link, Navigate, Outlet } from 'react-router';
import { Button, ErrorBox } from '../components/ui';
import { useLogout, useMe } from '../features/auth/api';

export function Layout() {
  const me = useMe();
  const logout = useLogout();

  if (me.isPending) return <p className="p-10 text-center text-slate-500">Loading...</p>;
  if (me.isError) return <ErrorBox error={me.error} onRetry={() => me.refetch()} />;
  if (!me.data) return <Navigate to="/login" replace />;

  return (
    <>
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between p-4">
          <Link to="/products" className="text-lg font-semibold">Eshop Admin</Link>
          <div className="flex items-center gap-3 text-sm">
            <span className="text-slate-600">{me.data.email}</span>
            <Button onClick={() => logout.mutate()} disabled={logout.isPending}>Log out</Button>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-5xl p-4">
        <Outlet />
      </main>
    </>
  );
}
