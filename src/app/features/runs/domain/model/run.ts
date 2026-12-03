import type { Period } from '../../../../shared/domain/model/reporting-period';
export interface Window {
  from: string;
  through: string;
}
export interface Start {
  kind: Period;
  period: Window;
  comparison: Window;
}
export interface Resume {
  id: string;
  expected: string;
  replacement: string | null;
}
export interface Run {
  id: string;
  status:
    'queued' | 'validating' | 'running' | 'blocked' | 'failed' | 'published';
  reason: string | null;
  manifest: string;
}
export function active(status: Run['status']) {
  return ['queued', 'running', 'validating'].includes(status);
}
