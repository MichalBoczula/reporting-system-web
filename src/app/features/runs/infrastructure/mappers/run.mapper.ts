import type { components } from '../../../../shared/infrastructure/api-clients/reporting/schema';
import type { Run, Start, Window } from '../../domain/model/run';
const windowDto = (w: Window) => ({
  from_month: w.from,
  through_month: w.through,
});
export const startDto = (s: Start) => ({
  kind: s.kind,
  period: windowDto(s.period),
  comparison: windowDto(s.comparison),
});
export function mapRun(
  raw: components['schemas']['Run'],
  headers: Headers,
): Run {
  return {
    id: raw.run_id,
    status: raw.status,
    reason: raw.reason,
    manifest: headers.get('X-Manifest-Hash') ?? '',
  };
}
