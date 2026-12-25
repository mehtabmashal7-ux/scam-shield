import { useEffect, useRef, useState } from 'react';
import {
  Bell,
  LogIn,
  LogOut,
  Menu,
  Search,
  Settings,
  ShieldAlert,
} from 'lucide-react';
import { formatRelativeTime, RISK_META, truncateText } from '../lib/formatters';
import type { NavSection, ScanRecord, UserProfile } from '../types/scamShield';

interface TopbarProps {
  activeSection: NavSection;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onSearchSubmit: (q: string) => void;
  onOpenMobileMenu: () => void;
  user: UserProfile | null;
  authLoading: boolean;
  onSignIn: () => void;
  onSignOut: () => void;
  onNavigate: (section: NavSection) => void;
  alerts: ScanRecord[];
  alertsEnabled: boolean;
  onOpenScan: (scan: ScanRecord) => void;
}

export function Topbar({
  searchQuery,
  onSearchChange,
  onSearchSubmit,
  onOpenMobileMenu,
  user,
  authLoading,
  onSignIn,
  onSignOut,
  onNavigate,
  alerts,
  alertsEnabled,
  onOpenScan,
}: TopbarProps) {
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const notifRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutside = (event: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(event.target as Node)) {
        setNotifOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(event.target as Node)) {
        setProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const visibleAlerts = alertsEnabled ? alerts : [];

  return (
    <header className="liquid-glass-subtle relative z-30 flex items-center justify-between gap-3 px-4 py-3 sm:px-5">
      {/* Left: Mobile menu + functional search */}
      <div className="flex min-w-0 flex-1 items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border border-white/75 bg-white/60 text-[#650D2B] transition-colors hover:bg-white lg:hidden"
          aria-label="Open navigation menu"
        >
          <Menu className="h-5 w-5" />
        </button>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            onSearchSubmit(searchQuery);
          }}
          className="relative w-full max-w-md"
        >
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#7A6B72]"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search saved scans, links, or summaries..."
            className="liquid-input h-10 pl-10 pr-4 text-sm"
            aria-label="Search scan history"
          />
        </form>
      </div>

      {/* Right: Notifications & Profile */}
      <div className="flex shrink-0 items-center gap-2 sm:gap-2.5">
        {/* Notifications dropdown */}
        <div className="relative" ref={notifRef}>
          <button
            type="button"
            onClick={() => {
              setNotifOpen((prev) => !prev);
              setProfileOpen(false);
            }}
            className="relative inline-flex h-10 w-10 items-center justify-center rounded-2xl border border-white/75 bg-white/55 text-[#4E4248] transition-colors hover:bg-white hover:text-[#650D2B]"
            aria-label="High-risk alerts"
          >
            <Bell className="h-[18px] w-[18px]" />
            {user && visibleAlerts.length > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#650D2B] px-1 text-[10px] font-semibold tabular-nums text-white">
                {visibleAlerts.length > 9 ? '9+' : visibleAlerts.length}
              </span>
            )}
          </button>

          {notifOpen && (
            <div className="liquid-glass-strong absolute right-0 mt-2 w-80 p-4 sm:w-96 z-40">
              <div className="relative">
                <div className="flex items-center justify-between border-b liquid-divider pb-2.5">
                  <h3 className="text-sm font-semibold text-[#292329]">Risk Alerts</h3>
                  <span className="text-xs text-[#63555B]">
                    {visibleAlerts.length} recent
                  </span>
                </div>

                {!user ? (
                  <p className="py-6 text-center text-xs text-[#63555B]">
                    Sign in to view high-risk alerts from your saved scans.
                  </p>
                ) : !alertsEnabled ? (
                  <div className="py-5 text-center text-xs text-[#63555B]">
                    High-risk alerts are paused in Settings.
                  </div>
                ) : visibleAlerts.length === 0 ? (
                  <p className="py-6 text-center text-xs text-[#63555B]">
                    No high or critical risk scans detected yet.
                  </p>
                ) : (
                  <div className="mt-2 max-h-72 space-y-1 overflow-y-auto">
                    {visibleAlerts.map((scan) => {
                      const meta = RISK_META[scan.riskLevel];
                      return (
                        <button
                          key={scan.id}
                          type="button"
                          onClick={() => {
                            setNotifOpen(false);
                            onOpenScan(scan);
                          }}
                          className="flex w-full items-start gap-2.5 rounded-2xl p-2.5 text-left transition-colors hover:bg-white/65"
                        >
                          <ShieldAlert
                            className="mt-0.5 h-4 w-4 shrink-0"
                            style={{ color: meta.color }}
                          />
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-xs font-semibold text-[#292329]">
                              {truncateText(scan.summary, 64)}
                            </p>
                            <p className="mt-0.5 text-[11px] text-[#63555B]">
                              {meta.shortLabel} · Score {scan.riskScore} ·{' '}
                              {formatRelativeTime(scan.createdAt)}
                            </p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* User profile control */}
        {authLoading ? (
          <div className="h-10 w-24 rounded-2xl bg-white/50" aria-hidden="true" />
        ) : user ? (
          <div className="relative" ref={profileRef}>
            <button
              type="button"
              onClick={() => {
                setProfileOpen((prev) => !prev);
                setNotifOpen(false);
              }}
              className="flex h-10 items-center gap-2.5 rounded-2xl border border-white/80 bg-white/60 pl-1.5 pr-3 transition-colors hover:bg-white/85 whitespace-nowrap shrink-0"
              aria-label="User profile menu"
            >
              {user.photoUrl ? (
                <img
                  src={user.photoUrl}
                  alt={user.displayName ?? user.email}
                  referrerPolicy="no-referrer"
                  className="h-7 w-7 rounded-full object-cover"
                />
              ) : (
                <div className="flex h-7 w-7 items-center justify-center rounded-full bg-[#650D2B] text-xs font-semibold text-white">
                  {(user.displayName ?? user.email).slice(0, 1).toUpperCase()}
                </div>
              )}
              <span className="hidden max-w-[130px] truncate text-xs font-medium text-[#292329] sm:inline">
                {user.displayName || user.email}
              </span>
            </button>

            {profileOpen && (
              <div className="liquid-glass-strong absolute right-0 mt-2 w-60 p-3 z-40">
                <div className="relative space-y-2">
                  <div className="border-b liquid-divider px-2 pb-2.5 pt-1">
                    <p className="truncate text-sm font-semibold text-[#292329]">
                      {user.displayName || 'Scam Shield User'}
                    </p>
                    <p className="truncate text-xs text-[#63555B]">{user.email}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setProfileOpen(false);
                      onNavigate('settings');
                    }}
                    className="flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left text-xs font-medium text-[#292329] hover:bg-white/70"
                  >
                    <Settings className="h-4 w-4 text-[#650D2B]" />
                    Preferences & Settings
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setProfileOpen(false);
                      onSignOut();
                    }}
                    className="flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left text-xs font-medium text-[#650D2B] hover:bg-white/70"
                  >
                    <LogOut className="h-4 w-4" />
                    Sign Out
                  </button>
                </div>
              </div>
            )}
          </div>
        ) : (
          <button
            type="button"
            onClick={onSignIn}
            className="liquid-btn-primary h-10 px-4 text-xs font-medium whitespace-nowrap shrink-0"
          >
            <LogIn className="h-3.5 w-3.5" />
            <span>Sign In</span>
          </button>
        )}
      </div>
    </header>
  );
}
