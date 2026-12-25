import {
  Activity,
  ArrowRight,
  Link2,
  LogIn,
  Mail,
  MessageSquareText,
  ScanSearch,
  ShieldAlert,
  ShieldCheck,
  ShieldHalf,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { formatDateTime, formatRelativeTime, RISK_META, SCAN_TYPE_LABEL, truncateText } from '../lib/formatters';
import type { AnalyticsSummary, NavSection, ScanRecord, UserProfile } from '../types/scamShield';

const HERO_SHIELD_IMG = '/src/assets/images/hero_liquid_shield_1798180756738.jpg';

const DONUT_COLORS: Record<string, string> = {
  LOW: '#1B6B4D',
  MEDIUM: '#A66316',
  HIGH: '#A8323E',
  CRITICAL: '#650D2B',
};

interface OverviewPageProps {
  user: UserProfile | null;
  analytics: AnalyticsSummary | null;
  loading: boolean;
  error: string | null;
  onStartScan: (section: NavSection) => void;
  onSignIn: () => void;
  onOpenScan: (scan: ScanRecord) => void;
  onRetry: () => void;
}

export function OverviewPage({
  user,
  analytics,
  loading,
  error,
  onStartScan,
  onSignIn,
  onOpenScan,
  onRetry,
}: OverviewPageProps) {
  const totalScans = analytics?.totalScans ?? 0;
  const highRiskCount = analytics?.highRiskCount ?? 0;
  const mediumRiskCount = analytics?.mediumRiskCount ?? 0;
  const lowRiskCount = analytics?.lowRiskCount ?? 0;
  const scansLast7Days = analytics?.scansLast7Days ?? 0;
  const avgScore = analytics?.averageRiskScore ?? 0;

  const nonZeroDistribution = (analytics?.riskDistribution ?? []).filter((d) => d.value > 0);
  const hasTimelineData = (analytics?.activityTimeline ?? []).some((d) => d.scans > 0);

  const statCards = [
    {
      label: 'Total Scans',
      value: user ? totalScans : 0,
      note: user
        ? totalScans === 0
          ? 'No scans saved yet'
          : `${scansLast7Days} in the last 7 days`
        : 'Sign in to track scans',
      icon: ScanSearch,
      color: '#650D2B',
    },
    {
      label: 'High Risk Detected',
      value: user ? highRiskCount : 0,
      note: user
        ? totalScans === 0
          ? 'Awaiting first scan'
          : `${Math.round((highRiskCount / Math.max(totalScans, 1)) * 100)}% of total · ${analytics?.criticalCount ?? 0} critical`
        : 'High & critical threats',
      icon: ShieldAlert,
      color: '#A8323E',
    },
    {
      label: 'Medium Risk',
      value: user ? mediumRiskCount : 0,
      note: user
        ? totalScans === 0
          ? 'Awaiting first scan'
          : `Avg score ${avgScore}/100 overall`
        : 'Needs extra verification',
      icon: ShieldHalf,
      color: '#A66316',
    },
    {
      label: 'Low Risk',
      value: user ? lowRiskCount : 0,
      note: user
        ? totalScans === 0
          ? 'Awaiting first scan'
          : `${Math.round((lowRiskCount / Math.max(totalScans, 1)) * 100)}% of total`
        : 'Minimal indicators found',
      icon: ShieldCheck,
      color: '#1B6B4D',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Premium Hero Section */}
      <section className="liquid-glass overflow-hidden p-6 sm:p-8 lg:p-10">
        <div className="relative grid items-center gap-8 lg:grid-cols-[1.25fr_0.75fr]">
          <div className="space-y-5">
            <p className="text-xs font-semibold tracking-wider text-[#A84D69]">
              Scam Shield Protection Workspace
            </p>
            <h1
              className="font-display text-3xl font-semibold leading-[1.12] tracking-tight text-[#292329] sm:text-4xl lg:text-[2.85rem]"
              style={{ textWrap: 'balance' }}
            >
              Your Digital Safety, Protected.
            </h1>
            <p className="max-w-xl text-base leading-relaxed text-[#63555B]">
              AI-powered protection against online scams and digital fraud. Analyze suspicious
              SMS messages, emails, and links with structured explanations and practical safety steps.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => onStartScan('message')}
                className="liquid-btn-primary px-6 py-3 text-sm font-semibold whitespace-nowrap shrink-0"
              >
                <ScanSearch className="h-4 w-4" />
                Start New Scan
              </button>
              <button
                type="button"
                onClick={() => onStartScan('guide')}
                className="liquid-btn-secondary px-5 py-3 text-sm font-medium whitespace-nowrap shrink-0"
              >
                Security Guide
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>

            {/* Quick scanner launchers */}
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 border-t liquid-divider pt-5 text-xs font-medium text-[#63555B]">
              <button
                type="button"
                onClick={() => onStartScan('message')}
                className="inline-flex items-center gap-1.5 transition-colors hover:text-[#650D2B] whitespace-nowrap"
              >
                <MessageSquareText className="h-3.5 w-3.5 text-[#650D2B]" />
                Message Scanner
              </button>
              <span aria-hidden="true">·</span>
              <button
                type="button"
                onClick={() => onStartScan('email')}
                className="inline-flex items-center gap-1.5 transition-colors hover:text-[#650D2B] whitespace-nowrap"
              >
                <Mail className="h-3.5 w-3.5 text-[#650D2B]" />
                Email Scanner
              </button>
              <span aria-hidden="true">·</span>
              <button
                type="button"
                onClick={() => onStartScan('url')}
                className="inline-flex items-center gap-1.5 transition-colors hover:text-[#650D2B] whitespace-nowrap"
              >
                <Link2 className="h-3.5 w-3.5 text-[#650D2B]" />
                URL Scanner
              </button>
            </div>
          </div>

          {/* Crystal Liquid Shield Artwork */}
          <div className="flex items-center justify-center">
            <div className="relative aspect-square w-full max-w-[280px] overflow-hidden rounded-[28px] border border-white/85 bg-gradient-to-br from-white/75 via-[#F8F3F4]/55 to-[#650D2B]/10 shadow-[0_24px_50px_-18px_rgba(101,13,43,0.22),inset_0_1px_0_rgba(255,255,255,0.95)]">
              <img
                src={HERO_SHIELD_IMG}
                alt="Translucent crystal liquid-glass shield symbolizing digital protection"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Sign-in invitation banner when signed out */}
      {!user && (
        <div className="liquid-glass-subtle flex flex-col items-start justify-between gap-4 p-5 sm:flex-row sm:items-center">
          <div className="space-y-1">
            <h2 className="text-sm font-semibold text-[#292329]">
              Sign in to unlock personal scanning and saved analytics
            </h2>
            <p className="text-xs text-[#63555B]">
              Your message, email, and URL scans are stored securely in PostgreSQL and scoped strictly to your account.
            </p>
          </div>
          <button
            type="button"
            onClick={onSignIn}
            className="liquid-btn-primary px-5 py-2.5 text-xs font-semibold whitespace-nowrap shrink-0"
          >
            <LogIn className="h-4 w-4" />
            Sign in with Google
          </button>
        </div>
      )}

      {error && (
        <div className="liquid-glass-subtle flex flex-col items-start justify-between gap-3 border-[#650D2B]/25 p-4 text-sm text-[#650D2B] sm:flex-row sm:items-center">
          <span>{error}</span>
          <button
            type="button"
            onClick={onRetry}
            className="liquid-btn-secondary px-4 py-1.5 text-xs font-medium whitespace-nowrap shrink-0"
          >
            Retry
          </button>
        </div>
      )}

      {/* Four Liquid Glass Statistic Cards */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="liquid-glass liquid-glass-hover p-5 sm:p-6"
            >
              <div className="relative flex flex-col gap-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-[#63555B]">{card.label}</span>
                  <div
                    className="flex h-9 w-9 items-center justify-center rounded-2xl border border-white/80"
                    style={{
                      backgroundColor: `${card.color}14`,
                      color: card.color,
                    }}
                  >
                    <Icon className="h-[18px] w-[18px]" />
                  </div>
                </div>
                <div>
                  {loading && user ? (
                    <div className="h-9 w-16 rounded-xl bg-white/60" aria-hidden="true" />
                  ) : (
                    <p className="font-mono text-3xl font-semibold tracking-tight tabular-nums text-[#292329]">
                      {card.value}
                    </p>
                  )}
                  <p className="mt-1.5 text-xs text-[#63555B]">{card.note}</p>
                </div>
              </div>
            </div>
          );
        })}
      </section>

      {/* Analytics Charts */}
      <section className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Risk Distribution Donut Chart */}
        <div className="liquid-glass p-6 xl:col-span-5">
          <div className="relative flex h-full flex-col">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h2 className="text-base font-semibold text-[#292329]">Risk Distribution</h2>
                <p className="mt-0.5 text-xs text-[#63555B]">
                  Breakdown across saved PostgreSQL scans
                </p>
              </div>
              <span className="font-mono text-xs tabular-nums text-[#63555B]">
                {totalScans} total
              </span>
            </div>

            {!user || totalScans === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center py-12 text-center">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#650D2B]/8 text-[#650D2B]">
                  <ShieldHalf className="h-6 w-6" />
                </div>
                <p className="mt-3 text-sm font-medium text-[#292329]">No distribution data yet</p>
                <p className="mt-1 max-w-xs text-xs text-[#63555B]">
                  {user
                    ? 'Run your first message, email, or URL scan to populate real risk analytics.'
                    : 'Sign in and analyze content to see your risk distribution.'}
                </p>
              </div>
            ) : (
              <div className="mt-4 flex flex-1 flex-col justify-between gap-4">
                <div className="h-56 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={nonZeroDistribution}
                        dataKey="value"
                        nameKey="name"
                        cx="50%"
                        cy="50%"
                        innerRadius={56}
                        outerRadius={84}
                        paddingAngle={3}
                        stroke="rgba(255,255,255,0.85)"
                        strokeWidth={2}
                      >
                        {nonZeroDistribution.map((entry) => (
                          <Cell
                            key={entry.key}
                            fill={DONUT_COLORS[entry.key] ?? '#650D2B'}
                          />
                        ))}
                      </Pie>
                      <Tooltip
                        contentStyle={{
                          background: 'rgba(255,255,255,0.9)',
                          backdropFilter: 'blur(16px)',
                          borderRadius: '14px',
                          border: '1px solid rgba(101,13,43,0.14)',
                          boxShadow: '0 12px 24px -10px rgba(101,13,43,0.2)',
                          fontSize: '12px',
                        }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>

                <div className="grid grid-cols-2 gap-x-4 gap-y-2 border-t liquid-divider pt-3 text-xs">
                  {(analytics?.riskDistribution ?? []).map((item) => (
                    <div key={item.key} className="flex items-center justify-between gap-2">
                      <span className="flex items-center gap-2 text-[#4E4248]">
                        <span
                          className="h-2.5 w-2.5 rounded-full shrink-0"
                          style={{ backgroundColor: DONUT_COLORS[item.key] }}
                        />
                        {item.name}
                      </span>
                      <span className="font-mono font-semibold tabular-nums text-[#292329]">
                        {item.value}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Scanning Activity Line Chart */}
        <div className="liquid-glass p-6 xl:col-span-7">
          <div className="relative flex h-full flex-col">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h2 className="text-base font-semibold text-[#292329]">Scanning Activity</h2>
                <p className="mt-0.5 text-xs text-[#63555B]">
                  Daily scan volume over the past 14 days
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#650D2B]">
                <Activity className="h-3.5 w-3.5" />
                {scansLast7Days} this week
              </span>
            </div>

            {!user || !hasTimelineData ? (
              <div className="flex flex-1 flex-col items-center justify-center py-12 text-center">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#650D2B]/8 text-[#650D2B]">
                  <Activity className="h-6 w-6" />
                </div>
                <p className="mt-3 text-sm font-medium text-[#292329]">No scanning activity recorded</p>
                <p className="mt-1 max-w-sm text-xs text-[#63555B]">
                  As you scan suspicious content, your daily scan volume and flagged risks will chart here automatically.
                </p>
              </div>
            ) : (
              <div className="mt-5 h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart
                    data={analytics?.activityTimeline ?? []}
                    margin={{ top: 10, right: 12, left: -18, bottom: 0 }}
                  >
                    <defs>
                      <linearGradient id="scansMaroonFill" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#650D2B" stopOpacity={0.28} />
                        <stop offset="95%" stopColor="#650D2B" stopOpacity={0.02} />
                      </linearGradient>
                      <linearGradient id="riskRoseFill" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#A84D69" stopOpacity={0.25} />
                        <stop offset="95%" stopColor="#A84D69" stopOpacity={0.01} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(101,13,43,0.08)" vertical={false} />
                    <XAxis
                      dataKey="label"
                      tick={{ fontSize: 11, fill: '#63555B' }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      allowDecimals={false}
                      tick={{ fontSize: 11, fill: '#63555B' }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip
                      contentStyle={{
                        background: 'rgba(255,255,255,0.92)',
                        backdropFilter: 'blur(16px)',
                        borderRadius: '14px',
                        border: '1px solid rgba(101,13,43,0.14)',
                        boxShadow: '0 12px 24px -10px rgba(101,13,43,0.2)',
                        fontSize: '12px',
                      }}
                    />
                    <Area
                      type="monotone"
                      dataKey="scans"
                      name="Total Scans"
                      stroke="#650D2B"
                      strokeWidth={2.2}
                      fillOpacity={1}
                      fill="url(#scansMaroonFill)"
                    />
                    <Area
                      type="monotone"
                      dataKey="highRisk"
                      name="High & Critical"
                      stroke="#A84D69"
                      strokeWidth={1.8}
                      strokeDasharray="4 4"
                      fillOpacity={1}
                      fill="url(#riskRoseFill)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Recent Activity & Recent Scan History Table */}
      <section className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Recent Scan History Table */}
        <div className="liquid-glass p-6 xl:col-span-8">
          <div className="relative">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b liquid-divider">
              <div>
                <h2 className="text-base font-semibold text-[#292329]">Recent Scan History</h2>
                <p className="mt-0.5 text-xs text-[#63555B]">
                  Latest records saved in your account
                </p>
              </div>
              {user && (
                <button
                  type="button"
                  onClick={() => onStartScan('history')}
                  className="text-xs font-semibold text-[#650D2B] transition-opacity hover:opacity-75 whitespace-nowrap"
                >
                  View all history →
                </button>
              )}
            </div>

            {!user || (analytics?.recentScans ?? []).length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <p className="text-sm font-medium text-[#292329]">
                  {user ? 'Your scan history is empty' : 'Sign in to view saved history'}
                </p>
                <p className="mt-1 max-w-sm text-xs text-[#63555B]">
                  Every completed analysis appears here with its risk score, summary, and safety advice.
                </p>
                <button
                  type="button"
                  onClick={() => (user ? onStartScan('message') : onSignIn())}
                  className="liquid-btn-secondary mt-4 px-5 py-2 text-xs font-medium"
                >
                  {user ? 'Start First Scan' : 'Sign in with Google'}
                </button>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[560px] text-left text-sm">
                  <thead>
                    <tr className="border-b liquid-divider text-[11px] font-semibold text-[#63555B]">
                      <th className="py-3 pr-4">Type</th>
                      <th className="py-3 pr-4">Summary</th>
                      <th className="py-3 pr-4">Risk Level</th>
                      <th className="py-3 pr-4 text-right">Score</th>
                      <th className="py-3 text-right">Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(analytics?.recentScans ?? []).map((scan) => {
                      const meta = RISK_META[scan.riskLevel] ?? RISK_META.MEDIUM;
                      return (
                        <tr
                          key={scan.id}
                          onClick={() => onOpenScan(scan)}
                          className="cursor-pointer border-b liquid-divider transition-colors last:border-b-0 hover:bg-white/45"
                        >
                          <td className="py-3.5 pr-4 text-xs font-medium text-[#4E4248] whitespace-nowrap">
                            {SCAN_TYPE_LABEL[scan.scanType]}
                          </td>
                          <td className="py-3.5 pr-4 text-xs font-medium text-[#292329] max-w-[260px] truncate">
                            {scan.summary}
                          </td>
                          <td className="py-3.5 pr-4 text-xs font-semibold whitespace-nowrap" style={{ color: meta.color }}>
                            {meta.label}
                          </td>
                          <td className="py-3.5 pr-4 text-right font-mono text-xs font-semibold tabular-nums text-[#292329]">
                            {scan.riskScore}
                          </td>
                          <td className="py-3.5 text-right font-mono text-[11px] tabular-nums text-[#63555B] whitespace-nowrap">
                            {formatDateTime(scan.createdAt)}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        {/* Recent Activity Panel */}
        <div className="liquid-glass p-6 xl:col-span-4">
          <div className="relative">
            <div className="border-b liquid-divider pb-4">
              <h2 className="text-base font-semibold text-[#292329]">Recent Activity</h2>
              <p className="mt-0.5 text-xs text-[#63555B]">
                Live updates from completed analyses
              </p>
            </div>

            {!user || (analytics?.recentScans ?? []).length === 0 ? (
              <p className="py-10 text-center text-xs text-[#63555B]">
                No activity recorded yet. Completed scans will appear here chronologically.
              </p>
            ) : (
              <div className="mt-3 space-y-3">
                {(analytics?.recentScans ?? []).slice(0, 5).map((scan) => {
                  const meta = RISK_META[scan.riskLevel] ?? RISK_META.MEDIUM;
                  return (
                    <button
                      key={scan.id}
                      type="button"
                      onClick={() => onOpenScan(scan)}
                      className="flex w-full flex-col gap-1 border-b liquid-divider pb-3 text-left transition-opacity last:border-b-0 last:pb-0 hover:opacity-80"
                    >
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="font-semibold" style={{ color: meta.color }}>
                          {SCAN_TYPE_LABEL[scan.scanType]} · {meta.shortLabel}
                        </span>
                        <span className="font-mono text-[11px] tabular-nums text-[#63555B]">
                          {formatRelativeTime(scan.createdAt)}
                        </span>
                      </div>
                      <p className="text-xs leading-relaxed text-[#4E4248]">
                        {truncateText(scan.summary, 78)}
                      </p>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
