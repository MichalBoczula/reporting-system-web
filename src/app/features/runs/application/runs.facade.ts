import { useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import { skipToken } from '@reduxjs/toolkit/query';
import { runState } from '../state/runs.feature';
import { active, type Start, type Resume, type Run } from '../domain/model/run';
import { reportingApi, errorText } from '../../../shared/infrastructure/query';
import type { AppDispatch } from '../../../app.store';
export function useRuns(id: string | null, accountId: string) {
  const dispatch = useDispatch<AppDispatch>();
  const [interval, setInterval] = useState(2000);
  const current = runState.useRunQuery(id ?? skipToken, {
    pollingInterval: interval,
    refetchOnMountOrArgChange: true,
  });
  const run = current.error ? undefined : current.currentData;
  useEffect(() => {
    setInterval((run && !active(run.status)) || current.error ? 0 : 2000);
    if (run?.status === 'published')
      dispatch(reportingApi.util.invalidateTags(['Editions']));
  }, [run?.id, run?.status, current.error, dispatch]);
  const [start, a] = runState.useStartRunMutation();
  const [resume, b] = runState.useResumeRunMutation();
  const attemptSlot = 'reporting.pending-command.' + accountId;
  async function submit(body: Start | Resume) {
    const signature = JSON.stringify(body);
    const previous = JSON.parse(sessionStorage.getItem(attemptSlot) ?? 'null');
    const key: string =
      previous?.signature === signature ? previous.key : crypto.randomUUID();
    sessionStorage.setItem(attemptSlot, JSON.stringify({ signature, key }));
    let result: Run;
    if ('kind' in body) {
      b.reset();
      result = await start({ body, key }).unwrap();
    } else {
      a.reset();
      result = await resume({ body, key }).unwrap();
    }
    sessionStorage.removeItem(attemptSlot);
    await dispatch(runState.util.upsertQueryData('run', result.id, result));
    setInterval(2000);
    return result;
  }
  return {
    run,
    loading: current.isFetching && !run,
    error: current.error ? errorText(current.error) : null,
    submit,
    busy: a.isLoading || b.isLoading,
    commandError: a.error || b.error ? errorText(a.error ?? b.error) : null,
    reload: () => current.refetch(),
  };
}
