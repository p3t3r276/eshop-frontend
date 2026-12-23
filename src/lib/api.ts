import type { ZodType } from 'zod';

type Problem = { title?: string; errors?: Record<string, string[]> };

export class ApiError extends Error {
  status: number;
  fieldErrors: Record<string, string>;

  constructor(status: number, problem: Problem) {
    super(problem.title ?? `Request failed (${status})`);
    this.status = status;
    this.fieldErrors = Object.fromEntries(
      Object.entries(problem.errors ?? {}).map(([key, messages]) => [toFormPath(key), messages[0]]),
    );
  }
}

function toFormPath(key: string) {
  return key
    .replace(/\[(\d+)\]/g, '.$1')
    .split('.')
    .map((part) => part.charAt(0).toLowerCase() + part.slice(1))
    .join('.');
}

type Options = { method?: string; body?: unknown; version?: number };

async function send(path: string, { method = 'GET', body, version }: Options) {
  const headers: Record<string, string> = {};
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (version !== undefined) headers['If-Match'] = `"${version}"`;

  let res: Response;
  try {
    res = await fetch(`/api/v1${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new ApiError(0, { title: 'Cannot reach the server. Check your connection.' });
  }
  if (!res.ok) throw new ApiError(res.status, await res.json().catch(() => ({})));
  return res;
}

export async function request<T>(schema: ZodType<T>, path: string, options: Options = {}) {
  const res = await send(path, options);
  return schema.parse(await res.json());
}

export async function command(path: string, options: Options) {
  await send(path, options);
}

export const errorMessage = (error: unknown) =>
  error instanceof ApiError ? error.message : 'Something went wrong';
