import { editionState } from '../state/editions.feature';
import type { Period } from '../../../shared/domain/model/reporting-period';
import { errorText } from '../../../shared/infrastructure/query';
export function useEditions(period: Period | 'all') {
  const latest = editionState.useEditionsQuery({ period, latest: true });
  const history = editionState.useEditionsQuery({ period, latest: false });
  const [download, action] = editionState.useDownloadMutation();
  return {
    latest: latest.currentData ?? [],
    history: history.currentData ?? [],
    loading:
      (!latest.currentData && latest.isFetching) ||
      (!history.currentData && history.isFetching),
    error:
      latest.error || history.error
        ? errorText(latest.error ?? history.error)
        : null,
    retry() {
      void latest.refetch();
      void history.refetch();
    },
    download,
    downloading: action.isLoading,
    downloadError: action.error ? errorText(action.error) : null,
  };
}
