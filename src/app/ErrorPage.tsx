export function ErrorPage() {
  return (
    <main className="mx-auto max-w-lg p-10 text-center">
      <h1 className="text-xl font-semibold">Something went wrong</h1>
      <p className="mt-2 text-slate-600">Reload the page. If it keeps happening, try again later.</p>
      <a className="mt-4 inline-block underline" href="/products">Back to products</a>
    </main>
  );
}
