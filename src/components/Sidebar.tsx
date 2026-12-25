import {
  BookOpen,
  History,
  LayoutDashboard,
  Link2,
  LogIn,
  LogOut,
  Mail,
  MessageSquareText,
  Settings,
  X,
} from 'lucide-react';
import type { NavSection, UserProfile } from '../types/scamShield';

interface SidebarProps {
  active: NavSection;
  onSelect: (section: NavSection) => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  user: UserProfile | null;
  onSignIn: () => void;
  onSignOut: () => void;
}

const NAV_ITEMS: Array<{
  id: NavSection;
  label: string;
  icon: typeof LayoutDashboard;
}> = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'message', label: 'Message Scanner', icon: MessageSquareText },
  { id: 'email', label: 'Email Scanner', icon: Mail },
  { id: 'url', label: 'URL Scanner', icon: Link2 },
  { id: 'history', label: 'Scan History', icon: History },
  { id: 'guide', label: 'Security Guide', icon: BookOpen },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export function BrandShieldMark() {
  return (
    <svg
      width="32"
      height="32"
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className="shrink-0"
    >
      <defs>
        <linearGradient id="shieldMaroonGrad" x1="6" y1="4" x2="30" y2="33" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#8E1C43" />
          <stop offset="55%" stopColor="#650D2B" />
          <stop offset="100%" stopColor="#43071C" />
        </linearGradient>
        <linearGradient id="shieldGlassSheen" x1="9" y1="5" x2="26" y2="20" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.55" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.05" />
        </linearGradient>
      </defs>
      <path
        d="M18 3.2L6.5 7.6V17.4C6.5 24.4 11.4 30.2 18 32.8C24.6 30.2 29.5 24.4 29.5 17.4V7.6L18 3.2Z"
        fill="url(#shieldMaroonGrad)"
      />
      <path
        d="M18 5.4L8.6 9V17.1C8.6 22.8 12.6 27.6 18 30C23.4 27.6 27.4 22.8 27.4 17.1V9L18 5.4Z"
        fill="url(#shieldGlassSheen)"
      />
      <path
        d="M13.6 18.2L16.6 21.2L22.8 14.8"
        stroke="#FFFFFF"
        strokeWidth="2.3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function Sidebar({
  active,
  onSelect,
  mobileOpen,
  onCloseMobile,
  user,
  onSignIn,
  onSignOut,
}: SidebarProps) {
  const handleNav = (section: NavSection) => {
    onSelect(section);
    onCloseMobile();
  };

  const navContent = (
    <div className="flex h-full flex-col justify-between p-5">
      <div className="space-y-8">
        {/* Brand header */}
        <div className="flex items-center justify-between gap-2 px-1">
          <button
            type="button"
            onClick={() => handleNav('overview')}
            className="flex items-center gap-3 text-left whitespace-nowrap shrink-0"
          >
            <BrandShieldMark />
            <span className="font-display text-lg font-semibold tracking-tight text-[#650D2B]">
              SCAM SHIELD
            </span>
          </button>
          <button
            type="button"
            onClick={onCloseMobile}
            className="rounded-xl p-1.5 text-[#63555B] hover:bg-white/60 lg:hidden"
            aria-label="Close navigation menu"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Navigation links */}
        <nav className="space-y-1.5" aria-label="Main navigation">
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
            const isActive = active === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => handleNav(id)}
                className={`relative flex w-full items-center gap-3 rounded-2xl px-3.5 py-2.5 text-sm font-medium transition-all whitespace-nowrap ${
                  isActive
                    ? 'bg-gradient-to-r from-[#650D2B] to-[#7D183B] text-white shadow-[0_10px_22px_-10px_rgba(101,13,43,0.55)]'
                    : 'text-[#4E4248] hover:bg-white/55 hover:text-[#650D2B]'
                }`}
              >
                <Icon className="h-[18px] w-[18px] shrink-0" />
                <span className="truncate">{label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Bottom account card */}
      <div className="border-t liquid-divider pt-4">
        {user ? (
          <div className="flex items-center justify-between gap-2 px-1">
            <div className="flex min-w-0 items-center gap-2.5">
              {user.photoUrl ? (
                <img
                  src={user.photoUrl}
                  alt={user.displayName ?? user.email}
                  referrerPolicy="no-referrer"
                  className="h-9 w-9 shrink-0 rounded-full object-cover border border-white/80"
                />
              ) : (
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#650D2B]/12 text-xs font-semibold text-[#650D2B]">
                  {(user.displayName ?? user.email).slice(0, 1).toUpperCase()}
                </div>
              )}
              <div className="min-w-0">
                <p className="truncate text-xs font-semibold text-[#292329]">
                  {user.displayName || 'Protected Account'}
                </p>
                <p className="truncate text-[11px] text-[#63555B]">{user.email}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={onSignOut}
              className="rounded-xl p-2 text-[#63555B] transition-colors hover:bg-white/70 hover:text-[#650D2B] shrink-0"
              title="Sign out"
              aria-label="Sign out"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={onSignIn}
            className="liquid-btn-primary w-full px-4 py-2.5 text-sm font-medium whitespace-nowrap"
          >
            <LogIn className="h-4 w-4" />
            Sign in with Google
          </button>
        )}
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop persistent crystal sidebar */}
      <aside className="hidden lg:block lg:w-64 lg:shrink-0">
        <div className="liquid-glass-strong sticky top-5 h-[calc(100vh-2.5rem)] overflow-y-auto">
          {navContent}
        </div>
      </aside>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="absolute inset-0 bg-[#292329]/28 backdrop-blur-sm"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="liquid-glass-strong relative z-10 m-3 w-72 max-w-[82vw] h-[calc(100vh-1.5rem)] overflow-y-auto">
            {navContent}
          </aside>
        </div>
      )}
    </>
  );
}
