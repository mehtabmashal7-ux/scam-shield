export type ScanType = 'message' | 'email' | 'url';
export type RiskLevel = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';

export type NavSection =
  | 'overview'
  | 'message'
  | 'email'
  | 'url'
  | 'history'
  | 'guide'
  | 'settings';

export interface UrlSignals {
  protocol: string;
  hostname: string;
  isIpAddress: boolean;
  subdomainDepth: number;
  hasAtSymbol: boolean;
  hasPunycode: boolean;
  isShortener: boolean;
  hasSuspiciousTld: boolean;
  unusualCharCount: number;
  urlLength: number;
  queryParamCount: number;
}

export interface ScanMetadata {
  channel?: string;
  sender?: string;
  subject?: string;
  urlSignals?: UrlSignals;
}

export interface ScanRecord {
  id: number;
  userId: number;
  scanType: ScanType;
  scannedContent: string;
  scanMetadata: ScanMetadata;
  riskLevel: RiskLevel;
  riskScore: number;
  summary: string;
  aiExplanation: string;
  suspiciousIndicators: string[];
  safetyRecommendations: string[];
  createdAt: string;
}

export interface AnalyticsSummary {
  totalScans: number;
  highRiskCount: number;
  criticalCount: number;
  mediumRiskCount: number;
  lowRiskCount: number;
  averageRiskScore: number;
  scansLast7Days: number;
  riskDistribution: Array<{ name: string; value: number; key: RiskLevel }>;
  typeDistribution: Array<{ name: string; value: number; key: ScanType }>;
  activityTimeline: Array<{ date: string; label: string; scans: number; highRisk: number }>;
  recentScans: ScanRecord[];
}

export interface AppSettings {
  default_message_channel: string;
  high_risk_alerts: string;
  auto_save_history: string;
  compact_table_view: string;
}

export interface UserProfile {
  id: number;
  uid: string;
  email: string;
  displayName: string | null;
  photoUrl: string | null;
  createdAt: string;
}
