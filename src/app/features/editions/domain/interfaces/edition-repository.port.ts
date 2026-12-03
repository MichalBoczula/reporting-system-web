import type { Period } from '../../../../shared/domain/model/reporting-period';
import type { Edition, Format } from '../model/edition';
export interface EditionRepository {
  list(period: Period | 'all', latest: boolean): Promise<Edition[]>;
  download(edition: Edition, format: Format): Promise<void>;
}
