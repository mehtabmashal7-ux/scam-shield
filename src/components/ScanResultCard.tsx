import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Info,
  ShieldAlert,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import { formatDateTime, RISK_META, SCAN_TYPE_LABEL } from '../lib/formatters';
import type { ScanRecord } from '../types/scamShield';

interface ScanResultCardProps {
  scan: ScanRecord;
  saved?: boolean;
  onDelete?: (scan: ScanRecord) => void;
  onOpenHistory?: () => void;
}

export function ScanResultCard({
  scan,
  saved = true,
  onDelete,
  onOpenHistory,
}: ScanResultCardProps) {
  const meta = RISK_META[scan.riskLevel] ?? RISK_META.MEDIUM;
  const clampedScore = Math.max(0, Math.min(100, scan.riskScore));
  const radius = 44;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (clampedScore / 100) * circumference;

  const isLow = scan.riskLevel === 'LOW';
  const urlSignals = scan.scanMetadata?.urlSignals;

  return (
    <div className="liquid-glass p-6 sm:p-8">
      <div className="relative space-y-7">
        {/* Header with score gauge and summary */}
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
            {/* Circular Risk Score Gauge */}
            <div className="relative flex h-28 w-28 shrink-0 items-center justify-center">
              <svg className="h-28 w-28 -rotate-90" viewBox="0 0 108 108" aria-hidden="true">
                <circle
                  cx="54"
                  cy="54"
                  r={radius}
                  fill="none"
                  stroke="rgba(101, 13, 43, 0.1)"
                  strokeWidth="8"
                />
                <circle
                  cx="54"
                  cy="54"
                  r={radius}
                  fill="none"
                  stroke={meta.color}
                  strokeWidth="8"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeDashoffset}
                  style={{ transition: 'stroke-dashoffset 450ms cubic-bezier(0.16, 1, 0.3, 1)' }}
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span
                  className="font-mono text-2xl font-semibold tabular-nums"
                  style={{ color: meta.color }}
                >
                  {clampedScore}
                </span>
                <span className="text-[11px] font-medium text-[#63555B]">of 100</span>
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-medium text-[#63555B]">
                <span className="inline-flex items-center gap-1.5" style={{ color: meta.color }}>
                  {isLow ? (
                    <ShieldCheck className="h-4 w-4 shrink-0" />
                  ) : (
                    <ShieldAlert className="h-4 w-4 shrink-0" />
                  )}
                  <span className="font-semibold tracking-wide">{meta.label}</span>
                </span>
                <span aria-hidden="true">·</span>
                <span>{SCAN_TYPE_LABEL[scan.scanType]} Scan</span>
                {scan.scanMetadata?.channel && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>{scan.scanMetadata.channel}</span>
                  </>
                )}
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1 font-mono tabular-nums">
                  <Clock className="h-3.5 w-3.5" />
                  {formatDateTime(scan.createdAt)}
                </span>
              </div>

              <h3 className="text-xl font-semibold tracking-tight text-[#292329] sm:text-2xl">
                {scan.summary}
              </h3>

              <p className="text-sm text-[#63555B]">
                {meta.description}
                {!saved && ' (Auto-save is off — this scan was not stored in your history.)'}
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            {onOpenHistory && saved && (
              <button
                type="button"
                onClick={onOpenHistory}
                className="liquid-btn-secondary px-4 py-2 text-xs font-medium whitespace-nowrap shrink-0"
              >
                View History
              </button>
            )}
            {onDelete && scan.id > 0 && (
              <button
                type="button"
                onClick={() => onDelete(scan)}
                className="inline-flex items-center gap-1.5 rounded-2xl border border-[#650D2B]/15 bg-white/60 px-3.5 py-2 text-xs font-medium text-[#650D2B] transition-colors hover:bg-white/90 whitespace-nowrap shrink-0"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Delete
              </button>
            )}
          </div>
        </div>

        {/* Hairline divider */}
        <div className="border-t liquid-divider" />

        {/* Submitted content preview */}
        <div className="space-y-2">
          <h4 className="text-xs font-semibold tracking-wide text-[#650D2B]">
            Analyzed Content
          </h4>
          {scan.scanType === 'email' && (scan.scanMetadata?.sender || scan.scanMetadata?.subject) && (
            <div className="flex flex-wrap gap-x-6 gap-y-1 text-xs text-[#63555B]">
              {scan.scanMetadata.sender && (
                <span>
                  <strong className="font-medium text-[#292329]">From:</strong>{' '}
                  <span className="font-mono">{scan.scanMetadata.sender}</span>
                </span>
              )}
              {scan.scanMetadata.subject && (
                <span>
                  <strong className="font-medium text-[#292329]">Subject:</strong>{' '}
                  {scan.scanMetadata.subject}
                </span>
              )}
            </div>
          )}
          <div className="rounded-2xl bg-white/50 px-4 py-3 text-sm leading-relaxed text-[#292329] whitespace-pre-wrap break-words font-sans max-h-48 overflow-y-auto border border-white/70">
            {scan.scannedContent}
          </div>
        </div>

        {/* URL Structural Signals if applicable */}
        {scan.scanType === 'url' && urlSignals && (
          <div className="space-y-3">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h4 className="text-xs font-semibold tracking-wide text-[#650D2B]">
                Structural URL Signals
              </h4>
              <span className="text-xs text-[#63555B]">
                Inspected locally without visiting or opening the link
              </span>
            </div>
            <div className="grid grid-cols-2 gap-x-6 gap-y-3 border-t border-b liquid-divider py-4 sm:grid-cols-4 text-xs">
              <div>
                <p className="text-[#63555B]">Protocol</p>
                <p className="mt-0.5 font-mono font-medium text-[#292329]">{urlSignals.protocol}</p>
              </div>
              <div>
                <p className="text-[#63555B]">Host</p>
                <p className="mt-0.5 font-mono font-medium text-[#292329] truncate" title={urlSignals.hostname}>
                  {urlSignals.hostname}
                </p>
              </div>
              <div>
                <p className="text-[#63555B]">Subdomain Depth</p>
                <p className="mt-0.5 font-mono font-medium tabular-nums text-[#292329]">
                  {urlSignals.subdomainDepth}
                </p>
              </div>
              <div>
                <p className="text-[#63555B]">URL Length</p>
                <p className="mt-0.5 font-mono font-medium tabular-nums text-[#292329]">
                  {urlSignals.urlLength} chars
                </p>
              </div>
              <div>
                <p className="text-[#63555B]">IP-Based Host</p>
                <p className="mt-0.5 font-medium text-[#292329]">
                  {urlSignals.isIpAddress ? 'Yes (unusual)' : 'No'}
                </p>
              </div>
              <div>
                <p className="text-[#63555B]">URL Shortener</p>
                <p className="mt-0.5 font-medium text-[#292329]">
                  {urlSignals.isShortener ? 'Yes (destination hidden)' : 'No'}
                </p>
              </div>
              <div>
                <p className="text-[#63555B]">Punycode / @ Symbol</p>
                <p className="mt-0.5 font-medium text-[#292329]">
                  {urlSignals.hasPunycode || urlSignals.hasAtSymbol ? 'Detected' : 'None detected'}
                </p>
              </div>
              <div>
                <p className="text-[#63555B]">Unusual TLD</p>
                <p className="mt-0.5 font-medium text-[#292329]">
                  {urlSignals.hasSuspiciousTld ? 'Flagged' : 'Standard'}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Two-column Indicators & Recommendations */}
        <div className="grid gap-8 md:grid-cols-2">
          <div className="space-y-3">
            <h4 className="text-xs font-semibold tracking-wide text-[#650D2B]">
              Observed Indicators
            </h4>
            {scan.suspiciousIndicators.length === 0 ? (
              <p className="flex items-start gap-2.5 text-sm leading-relaxed text-[#63555B]">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#1B6B4D]" />
                <span>No strong suspicious indicators were identified in this submission.</span>
              </p>
            ) : (
              <ul className="space-y-2.5">
                {scan.suspiciousIndicators.map((indicator, idx) => (
                  <li
                    key={`${indicator}-${idx}`}
                    className="flex items-start gap-2.5 border-b liquid-divider pb-2.5 text-sm leading-relaxed text-[#292329] last:border-b-0 last:pb-0"
                  >
                    <AlertCircle
                      className="mt-0.5 h-4 w-4 shrink-0"
                      style={{ color: meta.color }}
                    />
                    <span>{indicator}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="space-y-3">
            <h4 className="text-xs font-semibold tracking-wide text-[#650D2B]">
              Recommended Safety Actions
            </h4>
            <ul className="space-y-2.5">
              {scan.safetyRecommendations.map((action, idx) => (
                <li
                  key={`${action}-${idx}`}
                  className="flex items-start gap-2.5 border-b liquid-divider pb-2.5 text-sm leading-relaxed text-[#292329] last:border-b-0 last:pb-0"
                >
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#650D2B]" />
                  <span>{action}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Detailed explanation */}
        <div className="border-t liquid-divider pt-6 space-y-2">
          <h4 className="text-xs font-semibold tracking-wide text-[#650D2B]">
            Detailed Analysis
          </h4>
          <p className="text-sm leading-7 text-[#292329] max-w-[78ch]">
            {scan.aiExplanation}
          </p>
        </div>

        {/* Accuracy disclaimer */}
        <div className="flex items-start gap-2.5 rounded-2xl bg-white/45 px-4 py-3 text-xs leading-relaxed text-[#63555B] border border-white/65">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#A84D69]" />
          <span>
            {scan.scanType === 'url'
              ? 'Pattern-based URL analysis does not visit, load, or sandbox the destination website and cannot conclusively establish whether a website is safe. Always verify unfamiliar links through official channels.'
              : 'AI-assisted scam analysis highlights common fraud patterns and cannot guarantee 100% detection accuracy. When unsure, confirm requests directly using official contact details.'}
          </span>
        </div>
      </div>
    </div>
  );
}
