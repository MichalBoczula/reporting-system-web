import type { Period } from '../../../shared/domain/model/reporting-period';
import { reportingApi, query } from '../../../shared/infrastructure/query';
import type { Edition, Format } from '../domain/model/edition';
import { editions } from '../infrastructure/api/edition-repository';
export const editionState = reportingApi.injectEndpoints({
  endpoints: (build) => ({
    editions: build.query<
      Edition[],
      { period: Period | 'all'; latest: boolean }
    >({
      queryFn: (args) => query(() => editions.list(args.period, args.latest)),
      providesTags: ['Editions'],
    }),
    download: build.mutation<null, { edition: Edition; format: Format }>({
      queryFn: (args) =>
        query(async () => {
          await editions.download(args.edition, args.format);
          return null;
        }),
    }),
  }),
});
