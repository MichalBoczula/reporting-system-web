import {
  client,
  ensure,
} from '../../../../shared/infrastructure/reporting-client';
import type { EditionRepository } from '../../domain/interfaces/edition-repository.port';
import { mapEdition } from '../mappers/edition.mapper';
export const editions: EditionRepository = {
  async list(period, latest) {
    return ensure(
      await client.GET('/editions', {
        params: {
          query: { latest, period_type: period === 'all' ? undefined : period },
        },
      }),
    ).editions.map(mapEdition);
  },
  async download(edition, format) {
    const blob = ensure(
      await client.GET('/editions/{edition_id}/files/{format}', {
        params: { path: { edition_id: edition.id, format } },
        parseAs: 'blob',
      }),
    );
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = edition.files[format].name;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  },
};
