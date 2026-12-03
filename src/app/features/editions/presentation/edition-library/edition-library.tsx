import {
  periods,
  type Period,
} from '../../../../shared/domain/model/reporting-period';
import './edition-library.css';
import { useState } from 'react';
import { Alert, Button, CircularProgress } from '@mui/material';
import FileDownloadOutlined from '@mui/icons-material/FileDownloadOutlined';
import TableChartOutlined from '@mui/icons-material/TableChartOutlined';
import SlideshowOutlined from '@mui/icons-material/SlideshowOutlined';
import LibraryBooksOutlined from '@mui/icons-material/LibraryBooksOutlined';
import { useEditions } from '../../application/editions.facade';
import {
  month,
  titleFor,
  type Edition,
  type Format,
} from '../../domain/model/edition';
function Cover({ edition }: { edition: Edition }) {
  const year = edition.through.slice(0, 4);
  const m = Number(edition.through.slice(5));
  const code =
    edition.kind === 'quarter'
      ? 'Q' + Math.ceil(m / 3)
      : edition.kind === 'half_year'
        ? 'H' + Math.ceil(m / 6)
        : edition.kind === 'annual'
          ? 'FY'
          : 'MY';
  return (
    <div className="cover" aria-hidden="true">
      <div className="back-paper" />
      <div className="paper">
        <div className="paper-top">BOARD REPORT</div>
        <div className="paper-code">
          {code}
          <span>{year}</span>
        </div>
        <div className="paper-lines" />
      </div>
    </div>
  );
}
export default function EditionLibrary() {
  const [period, setPeriod] = useState<Period | 'all'>('all');
  const vm = useEditions(period);
  function save(e: Edition, f: Format) {
    void vm.download({ edition: e, format: f });
  }
  return (
    <div className="page">
      <header className="page-heading">
        <h1>Edition library</h1>
        <p>Financial reports and presentations for the board.</p>
      </header>
      <div className="filters" role="group" aria-label="Reporting period">
        {(['all', ...Object.keys(periods)] as const).map((p) => (
          <button
            key={p}
            aria-pressed={period === p}
            onClick={() => setPeriod(p as Period | 'all')}
          >
            {p === 'all' ? 'All periods' : periods[p as Period]}
          </button>
        ))}
      </div>
      {vm.downloadError && <Alert severity="error">{vm.downloadError}</Alert>}
      {vm.error ? (
        <Alert
          severity="error"
          action={<Button onClick={vm.retry}>Retry</Button>}
        >
          {vm.error}
        </Alert>
      ) : vm.loading ? (
        <div role="status" className="state">
          <CircularProgress size={24} />
          Loading editions…
        </div>
      ) : !vm.latest.length ? (
        <div className="state">
          <LibraryBooksOutlined />
          <h2>No published editions</h2>
          <p>Reports will appear here after publication.</p>
        </div>
      ) : (
        <>
          <section aria-label="Latest editions">
            <div className="section-title">
              <h2>Latest editions</h2>
            </div>
            <div
              className={'cards' + (vm.latest.length === 1 ? ' single' : '')}
            >
              {vm.latest.map((e) => (
                <article className="edition-card" key={e.id}>
                  <div className="card-content">
                    <div className="card-meta">
                      <span className="dot" />
                      Published <span className="meta-divider">
                        /
                      </span> Revision {e.revision}
                    </div>
                    <h3>{titleFor(e)}</h3>
                    <div className="date-range">
                      {month(e.from)} – {month(e.through)}
                    </div>
                    <div className="download-actions">
                      <Button
                        variant="contained"
                        startIcon={<TableChartOutlined />}
                        onClick={() => save(e, 'xlsx')}
                        disabled={vm.downloading}
                      >
                        Excel report
                      </Button>
                      <Button
                        variant="outlined"
                        startIcon={<SlideshowOutlined />}
                        onClick={() => save(e, 'pptx')}
                        disabled={vm.downloading}
                      >
                        PowerPoint
                      </Button>
                    </div>
                  </div>
                  <Cover edition={e} />
                </article>
              ))}
            </div>
          </section>
          <section className="history">
            <div className="section-title">
              <h2>Edition history</h2>
              <span>
                {vm.history.length}{' '}
                {vm.history.length === 1 ? 'edition' : 'editions'}
              </span>
            </div>
            <div className="table-scroll">
              <table>
                <thead>
                  <tr>
                    <th>Report</th>
                    <th>Period</th>
                    <th>Revision</th>
                    <th>Downloads</th>
                  </tr>
                </thead>
                <tbody>
                  {vm.history.map((e) => (
                    <tr key={e.id}>
                      <td>
                        <div className="report-cell">
                          <span className="file-icon">
                            <LibraryBooksOutlined />
                          </span>
                          <span>
                            <strong>{titleFor(e)}</strong>
                            <small>{periods[e.kind]}</small>
                          </span>
                        </div>
                      </td>
                      <td>
                        {month(e.from)} – {month(e.through)}
                      </td>
                      <td>Rev. {e.revision}</td>
                      <td>
                        <div className="table-actions">
                          {(['xlsx', 'pptx'] as const).map((f) => (
                            <Button
                              size="small"
                              key={f}
                              disabled={vm.downloading}
                              aria-label={'Download ' + e.files[f].name}
                              onClick={() => save(e, f)}
                              startIcon={<FileDownloadOutlined />}
                            >
                              {f.toUpperCase()}
                            </Button>
                          ))}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}
    </div>
  );
}
