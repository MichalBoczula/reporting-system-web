import createClient from 'openapi-fetch';
import type { paths } from './api-clients/reporting/schema';
import { session } from '@identity';
export const client = createClient<paths>({ baseUrl: '/api/v1' });
client.use({
  async onRequest({ request }) {
    request.headers.set('Authorization', 'Bearer ' + (await session.token()));
    return request;
  },
});
export class ApiFailure extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}
export function ensure<T>(result: {
  data?: T;
  error?: unknown;
  response: Response;
}): T {
  if (result.response.ok && result.data !== undefined) return result.data;
  const detail = (result.error as { detail?: unknown } | undefined)?.detail;
  throw new ApiFailure(
    result.response.status,
    typeof detail === 'string'
      ? detail
      : 'The reporting API could not complete this request.',
  );
}
