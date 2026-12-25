import { useCallback, useEffect, useState } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { X } from 'lucide-react';
import { ConfirmDialog } from './components/ConfirmDialog';
import { HistoryPage } from './components/HistoryPage';
import { OverviewPage } from './components/OverviewPage';
import { ScanResultCard } from './components/ScanResultCard';
import {
  EmailScannerPage,
  MessageScannerPage,
  UrlScannerPage,
} from './components/ScannerPages';
import { SecurityGuidePage } from './components/SecurityGuidePage';
import { SettingsPage } from './components/SettingsPage';
import { Sidebar } from './components/Sidebar';
import { Topbar } from './components/Topbar';
import { clearAllScans, deleteScan, fetchAnalytics, fetchMe } from './lib/api';
import { auth, logOut, signInWithGoogle } from './lib/firebase';
import type {
  AnalyticsSummary,
  AppSettings,
  NavSection,
  ScanRecord,
  UserProfile,
} from './types/scamShield';

const AMBIENT_BACKDROP_IMG = '/src/assets/images/glass_backdrop_ambient_1798180757088.jpg';

const INITIAL_SETTINGS: AppSettings = {
  default_message_channel: 'SMS',
  high_risk_alerts: 'true',
  auto_save_history: 'true',
  compact_table_view: 'false',
};

export default function App() {
  const [activeSection, setActiveSection] = useState<NavSection>('overview');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [user, setUser] = useState<UserProfile | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [authError, setAuthError] = useState<string | null>(null);

  const [settings, setSettings] = useState<AppSettings>(INITIAL_SETTINGS);
  const [analytics, setAnalytics] = useState<AnalyticsSummary | null>(null);
  const [analyticsLoading, setAnalyticsLoading] = useState(false);
  const [analyticsError, setAnalyticsError] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [historyRefreshToken, setHistoryRefreshToken] = useState(0);

  const [inspectedScan, setInspectedScan] = useState<ScanRecord | null>(null);
  const [pendingDelete, setPendingDelete] = useState<ScanRecord | null>(null);
  const [clearAllOpen, setClearAllOpen] = useState(false);
  const [actionBusy, setActionBusy] = useState(false);

  const loadWorkspaceData = useCallback(async () => {
    setAnalyticsLoading(true);
    setAnalyticsError(null);
    try {
      const [meRes, analyticsRes] = await Promise.all([fetchMe(), fetchAnalytics()]);
      setUser(meRes.user);
      setSettings(meRes.settings);
      setAnalytics(analyticsRes);
    } catch (err) {
      setAnalyticsError(
        err instanceof Error ? err.message : 'Unable to load dashboard data from the server.',
      );
    } finally {
      setAnalyticsLoading(false);
    }
  }, []);

  const refreshAnalyticsOnly = useCallback(async () => {
    try {
      const data = await fetchAnalytics();
      setAnalytics(data);
    } catch (err) {
      console.error('Failed to refresh analytics:', err);
    }
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setAuthError(null);
      if (!firebaseUser) {
        setUser(null);
        setAnalytics(null);
        setSettings(INITIAL_SETTINGS);
        setAuthLoading(false);
        return;
      }

      setAuthLoading(true);
      await loadWorkspaceData();
      setAuthLoading(false);
    });

    return () => unsubscribe();
  }, [loadWorkspaceData]);

  const handleSignIn = async () => {
    setAuthError(null);
    try {
      await signInWithGoogle();
    } catch (err) {
      const code = (err as { code?: string })?.code;
      if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
        return;
      }
      setAuthError(
        err instanceof Error ? err.message : 'Unable to complete Google sign-in. Please try again.',
      );
    }
  };

  const handleSignOut = async () => {
    setAuthError(null);
    try {
      await logOut();
      setInspectedScan(null);
      setSearchQuery('');
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Unable to sign out right now.');
    }
  };

  const handleScanComplete = (_scan: ScanRecord, saved: boolean) => {
    if (saved) {
      void refreshAnalyticsOnly();
      setHistoryRefreshToken((n) => n + 1);
    }
  };

  const handleConfirmDelete = async () => {
    if (!pendingDelete) return;
    setActionBusy(true);
    try {
      await deleteScan(pendingDelete.id);
      if (inspectedScan?.id === pendingDelete.id) {
        setInspectedScan(null);
      }
      setPendingDelete(null);
      await refreshAnalyticsOnly();
      setHistoryRefreshToken((n) => n + 1);
    } catch (err) {
      setAnalyticsError(err instanceof Error ? err.message : 'Failed to delete scan record.');
      setPendingDelete(null);
    } finally {
      setActionBusy(false);
    }
  };

  const handleConfirmClearAll = async () => {
    setActionBusy(true);
    try {
      await clearAllScans();
      setInspectedScan(null);
      setClearAllOpen(false);
      await refreshAnalyticsOnly();
      setHistoryRefreshToken((n) => n + 1);
    } catch (err) {
      setAnalyticsError(err instanceof Error ? err.message : 'Failed to clear scan history.');
      setClearAllOpen(false);
    } finally {
      setActionBusy(false);
    }
  };

  const highRiskAlerts = (analytics?.recentScans ?? []).filter(
    (s) => s.riskLevel === 'HIGH' || s.riskLevel === 'CRITICAL',
  );

  return (
    <div className="scam-canvas">
      {/* Ambient liquid background for realistic glass refraction */}
      <div className="scam-ambient-layer" aria-hidden="true">
        <img
          src={AMBIENT_BACKDROP_IMG}
          alt=""
          referrerPolicy="no-referrer"
          className="scam-ambient-photo"
        />
        <div className="ambient-orb ambient-orb-one" />
        <div className="ambient-orb ambient-orb-two" />
        <div className="ambient-orb ambient-orb-three" />
      </div>

      {/* Main Layout Shell */}
      <div className="relative z-10 mx-auto flex min-h-screen max-w-[1480px] gap-5 p-3 sm:p-5">
        <Sidebar
          active={activeSection}
          onSelect={(section) => {
            setActiveSection(section);
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          mobileOpen={mobileMenuOpen}
          onCloseMobile={() => setMobileMenuOpen(false)}
          user={user}
          onSignIn={() => void handleSignIn()}
          onSignOut={() => void handleSignOut()}
        />

        <div className="flex min-w-0 flex-1 flex-col gap-5">
          <Topbar
            activeSection={activeSection}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            onSearchSubmit={() => setActiveSection('history')}
            onOpenMobileMenu={() => setMobileMenuOpen(true)}
            user={user}
            authLoading={authLoading}
            onSignIn={() => void handleSignIn()}
            onSignOut={() => void handleSignOut()}
            onNavigate={setActiveSection}
            alerts={highRiskAlerts}
            alertsEnabled={settings.high_risk_alerts !== 'false'}
            onOpenScan={setInspectedScan}
          />

          {authError && (
            <div className="liquid-glass-subtle flex items-center justify-between gap-3 border-[#650D2B]/25 px-4 py-3 text-sm text-[#650D2B]">
              <span>{authError}</span>
              <button
                type="button"
                onClick={() => setAuthError(null)}
                className="rounded-lg p-1 hover:bg-white/60"
                aria-label="Dismiss message"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          )}

          <main className="flex-1 pb-8">
            {activeSection === 'overview' && (
              <OverviewPage
                user={user}
                analytics={analytics}
                loading={analyticsLoading || authLoading}
                error={analyticsError}
                onStartScan={setActiveSection}
                onSignIn={() => void handleSignIn()}
                onOpenScan={setInspectedScan}
                onRetry={() => void loadWorkspaceData()}
              />
            )}

            {activeSection === 'message' && (
              <MessageScannerPage
                user={user}
                defaultChannel={settings.default_message_channel}
                onSignIn={() => void handleSignIn()}
                onScanComplete={handleScanComplete}
                onDeleteScan={setPendingDelete}
                onNavigate={setActiveSection}
              />
            )}

            {activeSection === 'email' && (
              <EmailScannerPage
                user={user}
                onSignIn={() => void handleSignIn()}
                onScanComplete={handleScanComplete}
                onDeleteScan={setPendingDelete}
                onNavigate={setActiveSection}
              />
            )}

            {activeSection === 'url' && (
              <UrlScannerPage
                user={user}
                onSignIn={() => void handleSignIn()}
                onScanComplete={handleScanComplete}
                onDeleteScan={setPendingDelete}
                onNavigate={setActiveSection}
              />
            )}

            {activeSection === 'history' && (
              <HistoryPage
                user={user}
                searchQuery={searchQuery}
                onSearchChange={setSearchQuery}
                compactView={settings.compact_table_view === 'true'}
                refreshToken={historyRefreshToken}
                onSignIn={() => void handleSignIn()}
                onOpenScan={setInspectedScan}
                onRequestDelete={setPendingDelete}
                onRequestClearAll={() => setClearAllOpen(true)}
                onNavigate={setActiveSection}
              />
            )}

            {activeSection === 'guide' && <SecurityGuidePage />}

            {activeSection === 'settings' && (
              <SettingsPage
                user={user}
                settings={settings}
                onSettingsUpdated={setSettings}
                onSignIn={() => void handleSignIn()}
                onSignOut={() => void handleSignOut()}
                onRequestClearAll={() => setClearAllOpen(true)}
              />
            )}
          </main>

          <footer className="flex flex-wrap items-center justify-between gap-2 px-2 pb-2 text-xs text-[#63555B]">
            <span>© {new Date().getFullYear()} Scam Shield · Your Digital Safety, Protected.</span>
            <span>AI risk assessments highlight common patterns and cannot guarantee 100% accuracy.</span>
          </footer>
        </div>
      </div>

      {/* Scan Details Inspection Modal */}
      {inspectedScan && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto p-4 sm:p-8"
          role="dialog"
          aria-modal="true"
          aria-label="Scan details"
        >
          <div
            className="fixed inset-0 bg-[#292329]/28 backdrop-blur-sm"
            onClick={() => setInspectedScan(null)}
            aria-hidden="true"
          />
          <div className="relative z-10 w-full max-w-4xl">
            <div className="mb-3 flex justify-end">
              <button
                type="button"
                onClick={() => setInspectedScan(null)}
                className="liquid-btn-secondary px-4 py-2 text-xs font-medium"
              >
                <X className="h-4 w-4" />
                Close Details
              </button>
            </div>
            <ScanResultCard
              scan={inspectedScan}
              saved={inspectedScan.id > 0}
              onDelete={(scan) => setPendingDelete(scan)}
            />
          </div>
        </div>
      )}

      {/* Delete Single Scan Confirmation */}
      <ConfirmDialog
        open={Boolean(pendingDelete)}
        title="Delete this scan record?"
        description="This analysis will be permanently removed from your PostgreSQL scan history and dashboard totals."
        confirmLabel="Delete Scan"
        busy={actionBusy}
        onConfirm={() => void handleConfirmDelete()}
        onCancel={() => setPendingDelete(null)}
      />

      {/* Clear All History Confirmation */}
      <ConfirmDialog
        open={clearAllOpen}
        title="Clear all scan history?"
        description="Every saved message, email, and URL analysis in your account will be permanently deleted. This action cannot be undone."
        confirmLabel="Clear All"
        busy={actionBusy}
        onConfirm={() => void handleConfirmClearAll()}
        onCancel={() => setClearAllOpen(false)}
      />
    </div>
  );
}
