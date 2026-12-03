import { reportingApi, query } from '../../../shared/infrastructure/query';
import { runs } from '../infrastructure/api/run-repository';
import type { Run, Start, Resume } from '../domain/model/run';
export const runState = reportingApi.injectEndpoints({
  endpoints: (build) => ({
    run: build.query<Run, string>({
      queryFn: (id) => query(() => runs.get(id)),
    }),
    startRun: build.mutation<Run, { body: Start; key: string }>({
      queryFn: ({ body, key }) => query(() => runs.start(body, key)),
    }),
    resumeRun: build.mutation<Run, { body: Resume; key: string }>({
      queryFn: ({ body, key }) => query(() => runs.resume(body, key)),
    }),
  }),
});
