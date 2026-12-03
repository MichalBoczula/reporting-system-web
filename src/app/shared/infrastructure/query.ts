import { createApi, fakeBaseQuery } from '@reduxjs/toolkit/query/react';
import { ApiFailure } from './reporting-client';
export interface Failure {
  status: number;
  message: string;
}
export async function query<T>(
  action: () => Promise<T>,
): Promise<{ data: T } | { error: Failure }> {
  try {
    return { data: await action() };
  } catch (e) {
    return {
      error: {
        status: e instanceof ApiFailure ? e.status : 0,
        message: e instanceof Error ? e.message : 'Request failed.',
      },
    };
  }
}
export const reportingApi = createApi({
  reducerPath: 'reportingApi',
  baseQuery: fakeBaseQuery<Failure>(),
  tagTypes: ['Editions'],
  endpoints: () => ({}),
});
export function errorText(error: unknown): string {
  const e = error as Partial<Failure> | undefined;
  if (e?.status === 403)
    return 'Your account does not have permission for this action.';
  if (e?.status === 401) return 'Your session has expired. Sign in again.';
  return e?.message || 'The reporting service is unavailable.';
}
