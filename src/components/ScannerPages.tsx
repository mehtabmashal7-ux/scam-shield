import { useState } from 'react';
import {
  AlertCircle,
  Eraser,
  Info,
  Link2,
  Loader2,
  LogIn,
  Mail,
  MessageSquareText,
  ScanSearch,
} from 'lucide-react';
import { scanEmail, scanMessage, scanUrl } from '../lib/api';
import type { NavSection, ScanRecord, UserProfile } from '../types/scamShield';
import { ScanResultCard } from './ScanResultCard';

const MESSAGE_CHANNELS: Array<'SMS' | 'WhatsApp' | 'Social Media' | 'Other'> = [
  'SMS',
  'WhatsApp',
  'Social Media',
  'Other',
];

interface ScannerSharedProps {
  user: UserProfile | null;
  onSignIn: () => void;
  onScanComplete: (scan: ScanRecord, saved: boolean) => void;
  onDeleteScan: (scan: ScanRecord) => void;
  onNavigate: (section: NavSection) => void;
}

interface MessageScannerProps extends ScannerSharedProps {
  defaultChannel: string;
}

export function MessageScannerPage({
  user,
  defaultChannel,
  onSignIn,
  onScanComplete,
  onDeleteScan,
  onNavigate,
}: MessageScannerProps) {
  const initialChannel = MESSAGE_CHANNELS.includes(
    defaultChannel as (typeof MESSAGE_CHANNELS)[number],
  )
    ? (defaultChannel as (typeof MESSAGE_CHANNELS)[number])
    : 'SMS';

  const [channel, setChannel] = useState<'SMS' | 'WhatsApp' | 'Social Media' | 'Other'>(initialChannel);
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{ scan: ScanRecord; saved: boolean } | null>(null);

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!user) {
      setError('Please sign in with Google before analyzing messages.');
      return;
    }

    const trimmed = message.trim();
    if (trimmed.length < 5) {
      setError('Please enter at least 5 characters of message text to analyze.');
      return;
    }

    setBusy(true);
    try {
      const data = await scanMessage({ message: trimmed, channel });
      setResult(data);
      onScanComplete(data.scan, data.saved);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to analyze message right now.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="liquid-glass p-6 sm:p-8">
        <div className="relative space-y-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#A84D69]">
                <MessageSquareText className="h-4 w-4 text-[#650D2B]" />
                AI Message Scanner
              </div>
              <h1 className="font-display text-2xl font-semibold tracking-tight text-[#292329] sm:text-3xl">
                Inspect suspicious messages before replying
              </h1>
              <p className="max-w-2xl text-sm text-[#63555B]">
                Paste an SMS, WhatsApp note, social media DM, or unknown text. Scam Shield checks
                for urgency tactics, impersonation, OTP requests, and payment traps.
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                setMessage(
                  'URGENT: Your parcel delivery failed due to an unpaid $2.95 fee. Confirm your card details within 12 hours at http://parcel-fee-verify.example to avoid return.',
                )
              }
              className="liquid-btn-secondary px-4 py-2 text-xs font-medium whitespace-nowrap shrink-0"
            >
              Load example
            </button>
          </div>

          <form onSubmit={handleAnalyze} className="space-y-5">
            {/* Channel segmented selector */}
            <div className="space-y-2">
              <label className="block text-xs font-semibold text-[#4E4248]">Message Source</label>
              <div className="inline-flex flex-wrap items-center gap-1 rounded-2xl border border-white/75 bg-white/45 p-1">
                {MESSAGE_CHANNELS.map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setChannel(item)}
                    className={`rounded-xl px-3.5 py-1.5 text-xs font-medium transition-all whitespace-nowrap ${
                      channel === item
                        ? 'bg-[#650D2B] text-white shadow-sm'
                        : 'text-[#4E4248] hover:text-[#650D2B]'
                    }`}
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>

            {/* Textarea */}
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <label htmlFor="message-input" className="text-xs font-semibold text-[#4E4248]">
                  Message Text
                </label>
                <span className="font-mono text-xs tabular-nums text-[#63555B]">
                  {message.length.toLocaleString()} / 10,000
                </span>
              </div>
              <textarea
                id="message-input"
                value={message}
                onChange={(e) => setMessage(e.target.value.slice(0, 10000))}
                rows={7}
                placeholder="Paste the suspicious SMS, WhatsApp, or social media message here..."
                className="liquid-input resize-y p-4 text-sm leading-relaxed"
              />
            </div>

            {error && (
              <div className="flex items-start gap-2.5 rounded-2xl border border-[#650D2B]/25 bg-[#650D2B]/6 px-4 py-3 text-sm text-[#650D2B]">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <button
                type="button"
                onClick={() => {
                  setMessage('');
                  setError(null);
                  setResult(null);
                }}
                disabled={busy || (!message && !result)}
                className="liquid-btn-secondary px-4 py-2.5 text-sm font-medium whitespace-nowrap"
              >
                <Eraser className="h-4 w-4" />
                Clear
              </button>

              {user ? (
                <button
                  type="submit"
                  disabled={busy}
                  className="liquid-btn-primary px-6 py-2.5 text-sm font-semibold whitespace-nowrap"
                >
                  {busy ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Analyzing message...
                    </>
                  ) : (
                    <>
                      <ScanSearch className="h-4 w-4" />
                      Analyze Message
                    </>
                  )}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onSignIn}
                  className="liquid-btn-primary px-6 py-2.5 text-sm font-semibold whitespace-nowrap"
                >
                  <LogIn className="h-4 w-4" />
                  Sign in to Analyze
                </button>
              )}
            </div>
          </form>

          {busy && (
            <div className="scan-shimmer relative overflow-hidden rounded-2xl border border-white/75 bg-white/45 p-4 text-xs text-[#63555B]">
              Evaluating text for manipulation patterns, impersonation cues, and fraud indicators...
            </div>
          )}
        </div>
      </div>

      {result && (
        <ScanResultCard
          scan={result.scan}
          saved={result.saved}
          onDelete={(scan) => {
            onDeleteScan(scan);
            setResult(null);
          }}
          onOpenHistory={() => onNavigate('history')}
        />
      )}
    </div>
  );
}

export function EmailScannerPage({
  user,
  onSignIn,
  onScanComplete,
  onDeleteScan,
  onNavigate,
}: ScannerSharedProps) {
  const [sender, setSender] = useState('');
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{ scan: ScanRecord; saved: boolean } | null>(null);

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!user) {
      setError('Please sign in with Google before analyzing emails.');
      return;
    }

    if (sender.trim().length < 3) {
      setError('Please provide the sender email address.');
      return;
    }
    if (subject.trim().length < 2) {
      setError('Please provide the email subject line.');
      return;
    }
    if (body.trim().length < 5) {
      setError('Please paste the email body content.');
      return;
    }

    setBusy(true);
    try {
      const data = await scanEmail({
        sender: sender.trim(),
        subject: subject.trim(),
        body: body.trim(),
      });
      setResult(data);
      onScanComplete(data.scan, data.saved);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to analyze email right now.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="liquid-glass p-6 sm:p-8">
        <div className="relative space-y-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#A84D69]">
                <Mail className="h-4 w-4 text-[#650D2B]" />
                Email Scanner
              </div>
              <h1 className="font-display text-2xl font-semibold tracking-tight text-[#292329] sm:text-3xl">
                Verify sender credibility and phishing cues
              </h1>
              <p className="max-w-2xl text-sm text-[#63555B]">
                Submit the sender address, subject line, and message body to assess credential
                requests, fake prize claims, urgency pressure, and payment demands.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setSender('security-alerts@paypa1-resolution.example');
                setSubject('Final Notice: Account Access Suspended Today');
                setBody(
                  'Dear Customer,\n\nWe detected unusual sign-in attempts. Verify your password and billing card immediately within 24 hours to prevent permanent account closure.',
                );
              }}
              className="liquid-btn-secondary px-4 py-2 text-xs font-medium whitespace-nowrap shrink-0"
            >
              Load example
            </button>
          </div>

          <form onSubmit={handleAnalyze} className="space-y-5">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-1.5">
                <label htmlFor="email-sender" className="text-xs font-semibold text-[#4E4248]">
                  Sender Address
                </label>
                <input
                  id="email-sender"
                  type="text"
                  value={sender}
                  onChange={(e) => setSender(e.target.value.slice(0, 320))}
                  placeholder="e.g. billing@company-domain.com"
                  className="liquid-input h-11 px-4 text-sm font-mono"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="email-subject" className="text-xs font-semibold text-[#4E4248]">
                  Email Subject
                </label>
                <input
                  id="email-subject"
                  type="text"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value.slice(0, 500))}
                  placeholder="e.g. Action required: verify your invoice"
                  className="liquid-input h-11 px-4 text-sm"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <label htmlFor="email-body" className="text-xs font-semibold text-[#4E4248]">
                  Email Body
                </label>
                <span className="font-mono text-xs tabular-nums text-[#63555B]">
                  {body.length.toLocaleString()} / 15,000
                </span>
              </div>
              <textarea
                id="email-body"
                value={body}
                onChange={(e) => setBody(e.target.value.slice(0, 15000))}
                rows={7}
                placeholder="Paste the full text of the suspicious email..."
                className="liquid-input resize-y p-4 text-sm leading-relaxed"
              />
            </div>

            {error && (
              <div className="flex items-start gap-2.5 rounded-2xl border border-[#650D2B]/25 bg-[#650D2B]/6 px-4 py-3 text-sm text-[#650D2B]">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <button
                type="button"
                onClick={() => {
                  setSender('');
                  setSubject('');
                  setBody('');
                  setError(null);
                  setResult(null);
                }}
                disabled={busy || (!sender && !subject && !body && !result)}
                className="liquid-btn-secondary px-4 py-2.5 text-sm font-medium whitespace-nowrap"
              >
                <Eraser className="h-4 w-4" />
                Clear
              </button>

              {user ? (
                <button
                  type="submit"
                  disabled={busy}
                  className="liquid-btn-primary px-6 py-2.5 text-sm font-semibold whitespace-nowrap"
                >
                  {busy ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Analyzing email...
                    </>
                  ) : (
                    <>
                      <ScanSearch className="h-4 w-4" />
                      Analyze Email
                    </>
                  )}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onSignIn}
                  className="liquid-btn-primary px-6 py-2.5 text-sm font-semibold whitespace-nowrap"
                >
                  <LogIn className="h-4 w-4" />
                  Sign in to Analyze
                </button>
              )}
            </div>
          </form>

          {busy && (
            <div className="scan-shimmer relative overflow-hidden rounded-2xl border border-white/75 bg-white/45 p-4 text-xs text-[#63555B]">
              Inspecting sender domain signals, urgency language, credential demands, and phishing cues...
            </div>
          )}
        </div>
      </div>

      {result && (
        <ScanResultCard
          scan={result.scan}
          saved={result.saved}
          onDelete={(scan) => {
            onDeleteScan(scan);
            setResult(null);
          }}
          onOpenHistory={() => onNavigate('history')}
        />
      )}
    </div>
  );
}

export function UrlScannerPage({
  user,
  onSignIn,
  onScanComplete,
  onDeleteScan,
  onNavigate,
}: ScannerSharedProps) {
  const [url, setUrl] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{ scan: ScanRecord; saved: boolean } | null>(null);

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!user) {
      setError('Please sign in with Google before analyzing URLs.');
      return;
    }

    if (url.trim().length < 4) {
      setError('Please enter a valid web address or URL to analyze.');
      return;
    }

    setBusy(true);
    try {
      const data = await scanUrl({ url: url.trim() });
      setResult(data);
      onScanComplete(data.scan, data.saved);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to analyze URL right now.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="liquid-glass p-6 sm:p-8">
        <div className="relative space-y-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#A84D69]">
                <Link2 className="h-4 w-4 text-[#650D2B]" />
                URL Scanner
              </div>
              <h1 className="font-display text-2xl font-semibold tracking-tight text-[#292329] sm:text-3xl">
                Inspect link structure safely without visiting it
              </h1>
              <p className="max-w-2xl text-sm text-[#63555B]">
                Checks domain lookalikes, nested subdomains, IP-based hosts, unusual characters,
                punycode, and URL shorteners strictly via pattern analysis.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setUrl('http://secure-login.micros0ft-verify.example.xyz/account/reset')}
              className="liquid-btn-secondary px-4 py-2 text-xs font-medium whitespace-nowrap shrink-0"
            >
              Load example
            </button>
          </div>

          <div className="flex items-start gap-2.5 rounded-2xl border border-white/75 bg-white/45 px-4 py-3 text-xs leading-relaxed text-[#63555B]">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#A84D69]" />
            <span>
              Scam Shield never visits, fetches, or opens submitted links. Pattern-based structural
              analysis highlights risky characteristics but cannot conclusively establish whether a website is safe.
            </span>
          </div>

          <form onSubmit={handleAnalyze} className="space-y-5">
            <div className="space-y-1.5">
              <label htmlFor="url-input" className="text-xs font-semibold text-[#4E4248]">
                Suspicious URL
              </label>
              <input
                id="url-input"
                type="text"
                value={url}
                onChange={(e) => setUrl(e.target.value.slice(0, 2048))}
                placeholder="https://example.com/path"
                className="liquid-input h-12 px-4 text-sm font-mono"
              />
            </div>

            {error && (
              <div className="flex items-start gap-2.5 rounded-2xl border border-[#650D2B]/25 bg-[#650D2B]/6 px-4 py-3 text-sm text-[#650D2B]">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <button
                type="button"
                onClick={() => {
                  setUrl('');
                  setError(null);
                  setResult(null);
                }}
                disabled={busy || (!url && !result)}
                className="liquid-btn-secondary px-4 py-2.5 text-sm font-medium whitespace-nowrap"
              >
                <Eraser className="h-4 w-4" />
                Clear
              </button>

              {user ? (
                <button
                  type="submit"
                  disabled={busy}
                  className="liquid-btn-primary px-6 py-2.5 text-sm font-semibold whitespace-nowrap"
                >
                  {busy ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Inspecting URL...
                    </>
                  ) : (
                    <>
                      <ScanSearch className="h-4 w-4" />
                      Analyze URL
                    </>
                  )}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onSignIn}
                  className="liquid-btn-primary px-6 py-2.5 text-sm font-semibold whitespace-nowrap"
                >
                  <LogIn className="h-4 w-4" />
                  Sign in to Analyze
                </button>
              )}
            </div>
          </form>

          {busy && (
            <div className="scan-shimmer relative overflow-hidden rounded-2xl border border-white/75 bg-white/45 p-4 text-xs text-[#63555B]">
              Examining URL syntax, subdomain structure, host patterns, and impersonation signals...
            </div>
          )}
        </div>
      </div>

      {result && (
        <ScanResultCard
          scan={result.scan}
          saved={result.saved}
          onDelete={(scan) => {
            onDeleteScan(scan);
            setResult(null);
          }}
          onOpenHistory={() => onNavigate('history')}
        />
      )}
    </div>
  );
}
