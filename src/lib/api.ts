import type {
  AnalyticsSummary,
  AppSettings,
  RiskLevel,
  ScanRecord,
  ScanType,
  UserProfile,
} from '../types/scamShield';
import { authFetch } from './firebase';

async function parseJsonResponse<T>(res: Response): Promise<T> {
  let payload: unknown = null;
  try {
    payload = await res.json();
  } catch {
    if (!res.ok) {
      throw new Error(`Request failed (${res.status}). Please try again.`);
    }
    throw new Error('Received an unexpected empty response from the server.');
  }

  if (!res.ok) {
    const errorMessage =
      payload && typeof payload === 'object' && 'error' in payload && typeof (payload as { error: unknown }).error === 'string'
        ? (payload as { error: string }).error
        : `Request failed (${res.status}). Please try again.`;
    throw new Error(errorMessage);
  }

  return payload as T;
}

export async function fetchMe(): Promise<{ user: UserProfile; settings: AppSettings }> {
  const res = await authFetch('/api/me');
  return parseJsonResponse(res);
}

export async function fetchAnalytics(): Promise<AnalyticsSummary> {
  const res = await authFetch('/api/analytics');
  const data = await parseJsonResponse<{ analytics: AnalyticsSummary }>(res);
  return data.analytics;
}

export async function fetchScans(params: {
  search?: string;
  type?: 'all' | ScanType;
  riskLevel?: 'all' | RiskLevel;
  limit?: number;
  offset?: number;
}): Promise<{ scans: ScanRecord[]; total: number }> {
  const qs = new URLSearchParams();
  if (params.search && params.search.trim()) qs.set('search', params.search.trim());
  if (params.type && params.type !== 'all') qs.set('type', params.type);
  if (params.riskLevel && params.riskLevel !== 'all') qs.set('riskLevel', params.riskLevel);
  if (params.limit) qs.set('limit', String(params.limit));
  if (params.offset) qs.set('offset', String(params.offset));
  const queryStr = qs.toString();
  const res = await authFetch(`/api/scans${queryStr ? `?${queryStr}` : ''}`);
  return parseJsonResponse(res);
}

export async function fetchScanById(id: number): Promise<ScanRecord> {
  const res = await authFetch(`/api/scans/${id}`);
  const data = await parseJsonResponse<{ scan: ScanRecord }>(res);
  return data.scan;
}

export async function scanMessage(payload: {
  message: string;
  channel: 'SMS' | 'WhatsApp' | 'Social Media' | 'Other';
}): Promise<{ scan: ScanRecord; saved: boolean }> {
  const res = await authFetch('/api/scans/message', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return parseJsonResponse(res);
}

export async function scanEmail(payload: {
  sender: string;
  subject: string;
  body: string;
}): Promise<{ scan: ScanRecord; saved: boolean }> {
  const res = await authFetch('/api/scans/email', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return parseJsonResponse(res);
}

export async function scanUrl(payload: {
  url: string;
}): Promise<{ scan: ScanRecord; saved: boolean }> {
  const res = await authFetch('/api/scans/url', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return parseJsonResponse(res);
}

export async function deleteScan(id: number): Promise<void> {
  const res = await authFetch(`/api/scans/${id}`, { method: 'DELETE' });
  await parseJsonResponse(res);
}

export async function clearAllScans(): Promise<{ deletedCount: number }> {
  const res = await authFetch('/api/scans', { method: 'DELETE' });
  return parseJsonResponse(res);
}

export async function updateSettings(settings: Partial<AppSettings>): Promise<AppSettings> {
  const res = await authFetch('/api/settings', {
    method: 'PUT',
    body: JSON.stringify({ settings }),
  });
  const data = await parseJsonResponse<{ settings: AppSettings }>(res);
  return data.settings;
}
