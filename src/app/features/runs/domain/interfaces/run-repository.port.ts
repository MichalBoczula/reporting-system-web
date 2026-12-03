import type { Run, Start, Resume } from '../model/run';
export interface RunRepository {
  get(id: string): Promise<Run>;
  start(body: Start, key: string): Promise<Run>;
  resume(body: Resume, key: string): Promise<Run>;
}
