import {
  periods,
  type Period,
} from '../../../../shared/domain/model/reporting-period';
export type Format = 'xlsx' | 'pptx';
export interface Edition {
  id: string;
  name: string;
  kind: Period;
  from: string;
  through: string;
  revision: number;
  files: Record<Format, { name: string }>;
}
export function month(value: string) {
  return new Intl.DateTimeFormat('en', {
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(value + '-01T00:00:00Z'));
}
export function titleFor(e: Edition) {
  return e.name === e.kind + '-' + e.from + '-' + e.through
    ? periods[e.kind] + ' board report'
    : e.name;
}
