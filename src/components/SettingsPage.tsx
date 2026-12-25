import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  LogIn,
  LogOut,
  Save,
  Settings,
  Trash2,
} from 'lucide-react';
import { updateSettings } from '../lib/api';
import type { AppSettings, UserProfile } from '../types/scamShield';

interface SettingsPageProps {
  user: UserProfile | null;
  settings: AppSettings;
  onSettingsUpdated: (settings: AppSettings) => void;
  onSignIn: () => void;
  onSignOut: () => void;
  onRequestClearAll: () => void;
}

function ToggleRow({
  label,
  description,
  checked,
  onChange,
}: {
  label: string;
  description: string;
  checked: boolean;
  onChange: (next: boolean) => void;
}) {
  return (
    <div className="flex items-start justify-between gap-4 border-b liquid-divider py-4 last:border-b-0">
      <div className="space-y-0.5">
        <p className="text-sm font-semibold text-[#292329]">{label}</p>
        <p className="text-xs leading-relaxed text-[#63555B]">{description}</p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative mt-0.5 inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors ${
          checked ? 'bg-[#650D2B]' : 'bg-[#650D2B]/18'
        }`}
      >
        <span
          className={`inline-block h-4 w-4 transform rounded-full bg-white shadow-sm transition-transform ${
            checked ? 'translate-x-6' : 'translate-x-1'
          }`}
        />
      </button>
    </div>
  );
}

export function SettingsPage({
  user,
  settings,
  onSettingsUpdated,
  onSignIn,
  onSignOut,
  onRequestClearAll,
}: SettingsPageProps) {
  const [draft, setDraft] = useState<AppSettings>(settings);
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setDraft(settings);
  }, [settings]);

  const handleSave = async () => {
    if (!user) return;
    setSaving(true);
    setError(null);
    setSavedNotice(false);
    try {
      const updated = await updateSettings(draft);
      onSettingsUpdated(updated);
      setSavedNotice(true);
      window.setTimeout(() => setSavedNotice(false), 3000);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save settings.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="liquid-glass p-6 sm:p-8">
        <div className="relative space-y-6">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#A84D69]">
              <Settings className="h-4 w-4 text-[#650D2B]" />
              Settings
            </div>
            <h1 className="font-display text-2xl font-semibold tracking-tight text-[#292329] sm:text-3xl">
              Workspace Preferences
            </h1>
            <p className="text-sm text-[#63555B]">
              Customize how Scam Shield saves history, presents alerts, and defaults your scanners.
            </p>
          </div>

          {!user ? (
            <div className="flex flex-col items-center justify-center border-t liquid-divider py-14 text-center">
              <p className="text-sm font-medium text-[#292329]">
                Sign in to save personal preferences
              </p>
              <p className="mt-1 max-w-sm text-xs text-[#63555B]">
                Your settings are stored securely in PostgreSQL and synced across sessions.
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
              <div className="border-t liquid-divider pt-4">
                <div className="flex flex-col gap-3 border-b liquid-divider py-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="space-y-0.5">
                    <p className="text-sm font-semibold text-[#292329]">Default Message Source</p>
                    <p className="text-xs text-[#63555B]">
                      Pre-selected channel when opening the Message Scanner.
                    </p>
                  </div>
                  <select
                    value={draft.default_message_channel}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        default_message_channel: e.target.value,
                      }))
                    }
                    className="liquid-input h-10 w-full px-3.5 text-xs font-medium sm:w-44"
                  >
                    <option value="SMS">SMS</option>
                    <option value="WhatsApp">WhatsApp</option>
                    <option value="Social Media">Social Media</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <ToggleRow
                  label="Auto-save scan history"
                  description="Store completed message, email, and URL analyses in PostgreSQL so they appear in History and Dashboard analytics."
                  checked={draft.auto_save_history === 'true'}
                  onChange={(checked) =>
                    setDraft((prev) => ({ ...prev, auto_save_history: checked ? 'true' : 'false' }))
                  }
                />

                <ToggleRow
                  label="High-risk alert bell"
                  description="Surface recent High and Critical risk scans inside the top-bar notification panel."
                  checked={draft.high_risk_alerts === 'true'}
                  onChange={(checked) =>
                    setDraft((prev) => ({ ...prev, high_risk_alerts: checked ? 'true' : 'false' }))
                  }
                />

                <ToggleRow
                  label="Compact history table"
                  description="Reduce vertical row padding in Scan History to show more entries at once."
                  checked={draft.compact_table_view === 'true'}
                  onChange={(checked) =>
                    setDraft((prev) => ({ ...prev, compact_table_view: checked ? 'true' : 'false' }))
                  }
                />
              </div>

              {error && (
                <div className="rounded-2xl border border-[#650D2B]/25 bg-[#650D2B]/6 px-4 py-3 text-sm text-[#650D2B]">
                  {error}
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                <div className="min-h-[20px]">
                  {savedNotice && (
                    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#1B6B4D]">
                      <CheckCircle2 className="h-4 w-4" />
                      Preferences saved to your account.
                    </span>
                  )}
                </div>

                <button
                  type="button"
                  onClick={handleSave}
                  disabled={saving}
                  className="liquid-btn-primary px-6 py-2.5 text-sm font-semibold whitespace-nowrap"
                >
                  <Save className="h-4 w-4" />
                  {saving ? 'Saving...' : 'Save Preferences'}
                </button>
              </div>
            </>
          )}
        </div>
      </div>

      {user && (
        <div className="liquid-glass p-6 sm:p-8">
          <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-1">
              <h2 className="text-base font-semibold text-[#292329]">Account & Data Controls</h2>
              <p className="text-xs text-[#63555B]">
                Signed in as <strong className="font-medium text-[#292329]">{user.email}</strong>.
                Removing history permanently deletes saved scan records from PostgreSQL.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={onRequestClearAll}
                className="liquid-btn-secondary px-4 py-2 text-xs font-medium text-[#650D2B] whitespace-nowrap"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Clear History
              </button>
              <button
                type="button"
                onClick={onSignOut}
                className="liquid-btn-secondary px-4 py-2 text-xs font-medium whitespace-nowrap"
              >
                <LogOut className="h-3.5 w-3.5" />
                Sign Out
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
