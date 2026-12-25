import type { RiskLevel, ScanType } from '../types/scamShield';

export interface RiskMeta {
  label: string;
  shortLabel: string;
  color: string;
  bgTint: string;
  borderTint: string;
  description: string;
}

export const RISK_META: Record<RiskLevel, RiskMeta> = {
  LOW: {
    label: 'Low Risk',
    shortLabel: 'Low',
    color: '#1B6B4D',
    bgTint: 'rgba(27, 107, 77, 0.08)',
    borderTint: 'rgba(27, 107, 77, 0.22)',
    description: 'Minimal deceptive patterns detected in this submission.',
  },
  MEDIUM: {
    label: 'Medium Risk',
    shortLabel: 'Medium',
    color: '#A66316',
    bgTint: 'rgba(166, 99, 22, 0.09)',
    borderTint: 'rgba(166, 99, 22, 0.24)',
    description: 'Some cautious indicators warrant independent verification.',
  },
  HIGH: {
    label: 'High Risk',
    shortLabel: 'High',
    color: '#A8323E',
    bgTint: 'rgba(168, 50, 62, 0.1)',
    borderTint: 'rgba(168, 50, 62, 0.26)',
    description: 'Strong fraud or phishing patterns detected. Exercise high caution.',
  },
  CRITICAL: {
    label: 'Critical Risk',
    shortLabel: 'Critical',
    color: '#650D2B',
    bgTint: 'rgba(101, 13, 43, 0.12)',
    borderTint: 'rgba(101, 13, 43, 0.32)',
    description: 'Severe scam indicators detected. Avoid replying, clicking, or paying.',
  },
};

export const SCAN_TYPE_LABEL: Record<ScanType, string> = {
  message: 'Message',
  email: 'Email',
  url: 'URL',
};

export function formatDateTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function formatRelativeTime(iso: string): string {
  const date = new Date(iso);
  const diffMs = Date.now() - date.getTime();
  if (Number.isNaN(diffMs) || diffMs < 0) return 'Just now';

  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;

  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;

  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;

  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export function truncateText(text: string, max = 72): string {
  const single = text.replace(/\s+/g, ' ').trim();
  if (single.length <= max) return single;
  return `${single.slice(0, max - 1)}…`;
}
