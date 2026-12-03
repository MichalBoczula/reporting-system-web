import './report-runs.css';
import { useState } from 'react';
import { Alert, Button, MenuItem, TextField } from '@mui/material';
import PlayArrowOutlined from '@mui/icons-material/PlayArrowOutlined';
import { useSearchParams } from 'react-router-dom';
import { useRuns } from '../../application/runs.facade';
import type { Start } from '../../domain/model/run';
import { periods } from '../../../../shared/domain/model/reporting-period';
const year = new Date().getFullYear();
function blank(): Start {
  return {
    kind: 'annual',
    period: { from: year - 1 + '-01', through: year - 1 + '-12' },
    comparison: { from: year - 2 + '-01', through: year - 2 + '-12' },
  };
}
export default function ReportRuns({ accountId }: { accountId: string }) {
  const [params, setParams] = useSearchParams();
  const id = params.get('id');
  const vm = useRuns(id, accountId);
  const [form, setForm] = useState(blank);
  const [lookup, setLookup] = useState('');
  const [replacement, setReplacement] = useState('');
  const [validation, setValidation] = useState('');
  async function start(e: React.FormEvent) {
    e.preventDefault();
    if ([form.period, form.comparison].some((w) => w.from > w.through)) {
      setValidation('Each end month must be on or after its start month.');
      return;
    }
    setValidation('');
    try {
      const run = await vm.submit(form);
      setParams({ id: run.id });
      setReplacement('');
    } catch {
      /* facade exposes command errors */
    }
  }
  async function resume(e: React.FormEvent) {
    e.preventDefault();
    if (!vm.run) return;
    try {
      await vm.submit({
        id: vm.run.id,
        expected: vm.run.manifest,
        replacement: replacement.trim() || null,
      });
      setReplacement('');
    } catch {
      /* retained idempotency key permits retry */
    }
  }
  return (
    <div className="page">
      <header className="page-heading">
        <h1>Report runs</h1>
        <p>Generate a board edition and follow its progress.</p>
      </header>
      <div className="run-grid">
        <section className="panel">
          <h2>Start a report</h2>
          <form onSubmit={start}>
            <TextField
              select
              label="Period type"
              value={form.kind}
              onChange={(e) =>
                setForm({ ...form, kind: e.target.value as Start['kind'] })
              }
            >
              {Object.entries(periods).map(([v, label]) => (
                <MenuItem key={v} value={v}>
                  {label}
                </MenuItem>
              ))}
            </TextField>
            {(['period', 'comparison'] as const).map((k) => (
              <fieldset key={k}>
                <legend>
                  {k === 'period' ? 'Reporting window' : 'Comparison window'}
                </legend>
                <div className="month-fields">
                  {(['from', 'through'] as const).map((f) => (
                    <TextField
                      key={f}
                      required
                      type="month"
                      label={
                        (k === 'period' ? 'Report' : 'Comparison') +
                        (f === 'from' ? ' start' : ' end')
                      }
                      slotProps={{ inputLabel: { shrink: true } }}
                      value={form[k][f]}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          [k]: { ...form[k], [f]: e.target.value },
                        })
                      }
                    />
                  ))}
                </div>
              </fieldset>
            ))}
            {validation && <Alert severity="warning">{validation}</Alert>}
            <Button
              type="submit"
              variant="contained"
              disabled={vm.busy}
              startIcon={<PlayArrowOutlined />}
            >
              Start run
            </Button>
          </form>
        </section>
        <section className="panel">
          <h2>Run status</h2>
          <form
            className="lookup"
            onSubmit={(e) => {
              e.preventDefault();
              if (lookup.trim()) {
                setParams({ id: lookup.trim() });
                setReplacement('');
              }
            }}
          >
            <TextField
              label="Run ID"
              required
              value={lookup}
              onChange={(e) => setLookup(e.target.value)}
            />
            <Button type="submit" variant="outlined">
              Look up
            </Button>
          </form>
          {vm.error && (
            <Alert
              severity="error"
              action={<Button onClick={vm.reload}>Retry</Button>}
            >
              {vm.error}
            </Alert>
          )}
          {vm.loading && <p role="status">Loading run…</p>}
          {vm.run ? (
            <div className="run-detail">
              <div className="run-meta">
                <span className={'status ' + vm.run.status}>
                  {vm.run.status}
                </span>
                <code>{vm.run.id}</code>
              </div>
              {vm.run.reason && (
                <Alert
                  severity={vm.run.status === 'failed' ? 'error' : 'warning'}
                >
                  {vm.run.reason}
                </Alert>
              )}
              {['blocked', 'failed'].includes(vm.run.status) && (
                <form onSubmit={resume}>
                  <TextField
                    label="Replacement manifest SHA-256"
                    required={vm.run.status === 'blocked'}
                    value={replacement}
                    onChange={(e) => setReplacement(e.target.value)}
                    slotProps={{ htmlInput: { pattern: '[a-f0-9]{64}' } }}
                    helperText={
                      vm.run.status === 'blocked'
                        ? 'Enter the digest of the corrected input manifest.'
                        : 'Leave empty to retry the same inputs.'
                    }
                  />
                  <Button
                    type="submit"
                    variant="contained"
                    disabled={!vm.run.manifest || vm.busy}
                  >
                    Resume run
                  </Button>
                </form>
              )}
              {vm.run.status === 'published' && (
                <p>This edition is published.</p>
              )}
            </div>
          ) : (
            !id && (
              <p className="hint">
                Start a report or enter an existing run ID.
              </p>
            )
          )}
        </section>
      </div>
      {vm.commandError && <Alert severity="error">{vm.commandError}</Alert>}
    </div>
  );
}
