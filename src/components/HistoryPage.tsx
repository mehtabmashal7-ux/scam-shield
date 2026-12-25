import { useCallback, useEffect, useState } from 'react';
import {
  Eye,
  History,
  LogIn,
  Search,
  Trash2,
} from 'lucide-react';
import { fetchScans } from '../lib/api';
import { formatDateTime, RISK_META, SCAN_TYPE_LABEL, truncateText } from '../lib/formatters';
import type { NavSection, RiskLevel, ScanRecord, ScanType, UserProfile } from '../types/scamShield';

interface HistoryPageProps {
  user: UserProfile | null;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  compactView: boolean;
  refreshToken: number;
  onSignIn: () => void;
  onOpenScan: (scan: ScanRecord) => void;
  onRequestDelete: (scan: ScanRecord) => void;
  onRequestClearAll: () => void;
  onNavigate: (section: NavSection) => void;
}

const TYPE_FILTERS: Array<{ id: 'all' | ScanType; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'message', label: 'Messages' },
  { id: 'email', label: 'Emails' },
  { id: 'url', label: 'URLs' },
];

export function HistoryPage({
  user,
  searchQuery,
  onSearchChange,
  compactView,
  refreshToken,
  onSignIn,
  onOpenScan,
  onRequestDelete,
  onRequestClearAll,
  onNavigate,
}: HistoryPageProps) {
  const [typeFilter, setTypeFilter] = useState<'all' | ScanType>('all');
  const [riskFilter, setRiskFilter] = useState<'all' | RiskLevel>('all');
  const [scans, setScans] = useState<ScanRecord[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadHistory = useCallback(async () => {
    if (!user) {
      setScans([]);
      setTotal(0);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const data = await fetchScans({
        search: searchQuery,
        type: typeFilter,
        riskLevel: riskFilter,
        limit: 100,
      });
      setScans(data.scans);
      setTotal(data.total);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load scan history.');
    } finally {
      setLoading(false);
    }
  }, [user, searchQuery, typeFilter, riskFilter]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadHistory();
    }, 180);
    return () => window.clearTimeout(timer);
  }, [loadHistory, refreshToken]);

  const rowPad = compactView ? 'py-2.5' : 'py-4';

  return (
    <div className="space-y-6">
      <div className="liquid-glass p-6 sm:p-8">
        <div className="relative space-y-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#A84D69]">
                <History className="h-4 w-4 text-[#650D2B]" />
                Scan History
              </div>
              <h1 className="font-display text-2xl font-semibold tracking-tight text-[#292329] sm:text-3xl">
                Saved Analyses
              </h1>
              <p className="text-sm text-[#63555B]">
                Search, filter, inspect, or remove past scans stored in PostgreSQL.
              </p>
            </div>

            {user && total > 0 && (
              <button
                type="button"
                onClick={onRequestClearAll}
                className="liquid-btn-secondary px-4 py-2 text-xs font-medium text-[#650D2B] whitespace-nowrap shrink-0"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Clear All History
              </button>
            )}
          </div>

          {!user ? (
            <div className="flex flex-col items-center justify-center border-t liquid-divider py-16 text-center">
              <p className="text-base font-medium text-[#292329]">
                Sign in to access your persistent scan history
              </p>
              <p className="mt-1.5 max-w-md text-sm text-[#63555B]">
                Your past message, email, and URL reports are stored privately under your account.
              </p>
              <button
                type="button"
                onClick={onSignIn}
                className="liquid-btn-primary mt-5 px-6 py-2.5 text-sm font-semibold"
              >
                <LogIn className="h-4 w-4" />
                Sign in with Google
              </button>
            </div>
          ) : (
            <>
              {/* Filter bar */}
              <div className="flex flex-col gap-3 border-t liquid-divider pt-5 lg:flex-row lg:items-center lg:justify-between">
                <div className="flex flex-wrap items-center gap-3">
                  <div className="inline-flex items-center gap-1 rounded-2xl border border-white/75 bg-white/45 p-1">
                    {TYPE_FILTERS.map((f) => (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => setTypeFilter(f.id)}
                        className={`rounded-xl px-3 py-1.5 text-xs font-medium transition-all whitespace-nowrap ${
                          typeFilter === f.id
                            ? 'bg-[#650D2B] text-white shadow-sm'
                            : 'text-[#4E4248] hover:text-[#650D2B]'
                        }`}
                      >
                        {f.label}
                      </button>
                    ))}
                  </div>

                  <select
                    value={riskFilter}
                    onChange={(e) => setRiskFilter(e.target.value as 'all' | RiskLevel)}
                    aria-label="Filter by risk level"
                    className="liquid-input h-9 w-auto px-3.5 text-xs font-medium"
                  >
                    <option value="all">All Risk Levels</option>
                    <option value="CRITICAL">Critical Risk</option>
                    <option value="HIGH">High Risk</option>
                    <option value="MEDIUM">Medium Risk</option>
                    <option value="LOW">Low Risk</option>
                  </select>
                </div>

                <div className="flex items-center gap-3">
                  <div className="relative flex-1 lg:w-64">
                    <Search
                      className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#7A6B72]"
                      aria-hidden="true"
                    />
                    <input
                      type="search"
                      value={searchQuery}
                      onChange={(e) => onSearchChange(e.target.value)}
                      placeholder="Filter records..."
                      className="liquid-input h-9 pl-9 pr-3 text-xs"
                    />
                  </div>
                  <span className="font-mono text-xs tabular-nums text-[#63555B] whitespace-nowrap">
                    {total} {total === 1 ? 'record' : 'records'}
                  </span>
                </div>
              </div>

              {error && (
                <div className="rounded-2xl border border-[#650D2B]/25 bg-[#650D2B]/6 px-4 py-3 text-sm text-[#650D2B]">
                  {error}
                </div>
              )}

              {loading ? (
                <div className="space-y-3 py-4">
                  {[1, 2, 3, 4].map((row) => (
                    <div key={row} className="h-12 w-full rounded-2xl bg-white/45" aria-hidden="true" />
                  ))}
                </div>
              ) : scans.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-14 text-center">
                  <p className="text-sm font-medium text-[#292329]">
                    {searchQuery || typeFilter !== 'all' || riskFilter !== 'all'
                      ? 'No scans match your current filters'
                      : 'No scan records yet'}
                  </p>
                  <p className="mt-1 max-w-sm text-xs text-[#63555B]">
                    {searchQuery || typeFilter !== 'all' || riskFilter !== 'all'
                      ? 'Try clearing the search query or selecting different filters.'
                      : 'Run a Message, Email, or URL scan to build your safety log.'}
                  </p>
                  {!(searchQuery || typeFilter !== 'all' || riskFilter !== 'all') && (
                    <button
                      type="button"
                      onClick={() => onNavigate('message')}
                      className="liquid-btn-primary mt-4 px-5 py-2 text-xs font-semibold"
                    >
                      Start New Scan
                    </button>
                  )}
                </div>
              ) : (
                <>
                  {/* Desktop table */}
                  <div className="hidden overflow-x-auto md:block">
                    <table className="w-full min-w-[700px] text-left text-sm">
                      <thead>
                        <tr className="border-b liquid-divider text-[11px] font-semibold text-[#63555B]">
                          <th className="py-3 pr-4">Type</th>
                          <th className="py-3 pr-4">Content & Summary</th>
                          <th className="py-3 pr-4">Risk Level</th>
                          <th className="py-3 pr-4 text-right">Score</th>
                          <th className="py-3 pr-4 text-right">Date & Time</th>
                          <th className="py-3 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {scans.map((scan) => {
                          const meta = RISK_META[scan.riskLevel] ?? RISK_META.MEDIUM;
                          return (
                            <tr
                              key={scan.id}
                              className="border-b liquid-divider transition-colors last:border-b-0 hover:bg-white/45"
                            >
                              <td className={`${rowPad} pr-4 text-xs font-medium text-[#4E4248] whitespace-nowrap`}>
                                {SCAN_TYPE_LABEL[scan.scanType]}
                              </td>
                              <td className={`${rowPad} pr-4 max-w-[300px]`}>
                                <p className="truncate text-xs font-semibold text-[#292329]">
                                  {scan.summary}
                                </p>
                                <p className="mt-0.5 truncate text-[11px] text-[#63555B]">
                                  {truncateText(scan.scannedContent, 85)}
                                </p>
                              </td>
                              <td className={`${rowPad} pr-4 text-xs font-semibold whitespace-nowrap`} style={{ color: meta.color }}>
                                {meta.label}
                              </td>
                              <td className={`${rowPad} pr-4 text-right font-mono text-xs font-semibold tabular-nums text-[#292329]`}>
                                {scan.riskScore}
                              </td>
                              <td className={`${rowPad} pr-4 text-right font-mono text-[11px] tabular-nums text-[#63555B] whitespace-nowrap`}>
                                {formatDateTime(scan.createdAt)}
                              </td>
                              <td className={`${rowPad} text-right whitespace-nowrap`}>
                                <div className="inline-flex items-center gap-1.5">
                                  <button
                                    type="button"
                                    onClick={() => onOpenScan(scan)}
                                    className="inline-flex items-center gap-1 rounded-xl border border-white/75 bg-white/60 px-2.5 py-1.5 text-[11px] font-medium text-[#292329] hover:bg-white"
                                  >
                                    <Eye className="h-3.5 w-3.5 text-[#650D2B]" />
                                    Details
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => onRequestDelete(scan)}
                                    className="inline-flex items-center rounded-xl border border-white/75 bg-white/60 p-1.5 text-[#650D2B] hover:bg-white"
                                    title="Delete scan"
                                    aria-label="Delete scan"
                                  >
                                    <Trash2 className="h-3.5 w-3.5" />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>

                  {/* Mobile cards */}
                  <div className="space-y-3 md:hidden">
                    {scans.map((scan) => {
                      const meta = RISK_META[scan.riskLevel] ?? RISK_META.MEDIUM;
                      return (
                        <div
                          key={scan.id}
                          className="rounded-2xl border border-white/75 bg-white/50 p-4 space-y-2.5"
                        >
                          <div className="flex items-center justify-between gap-2 text-xs">
                            <span className="font-semibold" style={{ color: meta.color }}>
                              {SCAN_TYPE_LABEL[scan.scanType]} · {meta.label}
                            </span>
                            <span className="font-mono font-semibold tabular-nums text-[#292329]">
                              {scan.riskScore}/100
                            </span>
                          </div>
                          <p className="text-sm font-medium text-[#292329]">{scan.summary}</p>
                          <p className="font-mono text-[11px] tabular-nums text-[#63555B]">
                            {formatDateTime(scan.createdAt)}
                          </p>
                          <div className="flex items-center gap-2 pt-1">
                            <button
                              type="button"
                              onClick={() => onOpenScan(scan)}
                              className="liquid-btn-secondary flex-1 py-2 text-xs font-medium"
                            >
                              View Details
                            </button>
                            <button
                              type="button"
                              onClick={() => onRequestDelete(scan)}
                              className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[#650D2B]/20 bg-white/65 text-[#650D2B]"
                              aria-label="Delete scan"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
