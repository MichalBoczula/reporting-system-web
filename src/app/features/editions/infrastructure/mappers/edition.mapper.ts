import type { components } from '../../../../shared/infrastructure/api-clients/reporting/schema';
import type { Edition } from '../../domain/model/edition';
export function mapEdition(e: components['schemas']['Edition']): Edition {
  return {
    id: e.edition_id,
    name: e.name,
    kind: e.period_type,
    from: e.period.from_month,
    through: e.period.through_month,
    revision: e.revision,
    files: { xlsx: { name: e.xlsx.name }, pptx: { name: e.pptx.name } },
  };
}
