import {
  client,
  ensure,
} from '../../../../shared/infrastructure/reporting-client';
import type { RunRepository } from '../../domain/interfaces/run-repository.port';
import { mapRun, startDto } from '../mappers/run.mapper';
export const runs: RunRepository = {
  async get(id) {
    const r = await client.GET('/runs/{run_id}', {
      params: { path: { run_id: id } },
    });
    return mapRun(ensure(r), r.response.headers);
  },
  async start(body, key) {
    const r = await client.POST('/runs', {
      body: startDto(body),
      params: { header: { 'Idempotency-Key': key } },
    });
    return mapRun(ensure(r), r.response.headers);
  },
  async resume(body, key) {
    const r = await client.POST('/runs/{run_id}/resume', {
      body: {
        expected_manifest: body.expected,
        replacement_manifest: body.replacement,
      },
      params: { header: { 'Idempotency-Key': key }, path: { run_id: body.id } },
    });
    return mapRun(ensure(r), r.response.headers);
  },
};
