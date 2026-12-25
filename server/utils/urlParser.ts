import type { ScanMetadata } from '../../src/db/schema.ts';

const KNOWN_SHORTENERS = new Set([
  'bit.ly',
  'tinyurl.com',
  't.co',
  'goo.gl',
  'ow.ly',
  'is.gd',
  'buff.ly',
  'rebrand.ly',
  'cutt.ly',
  'shorturl.at',
  'tiny.cc',
  'rb.gy',
  'lnkd.in',
  's.id',
  'v.gd',
]);

const HIGH_RISK_TLDS = new Set([
  'zip',
  'mov',
  'xyz',
  'top',
  'click',
  'link',
  'gq',
  'tk',
  'ml',
  'cf',
  'ga',
  'work',
  'rest',
  'buzz',
  'cfd',
  'icu',
  'shop',
  'loan',
  'support',
  'cam',
]);

export type UrlStructuralSignals = NonNullable<ScanMetadata['urlSignals']>;

export interface ParsedUrlResult {
  normalizedUrl: string;
  signals: UrlStructuralSignals;
}

function isIpLiteral(hostname: string): boolean {
  const bareHost = hostname.replace(/^\[|\]$/g, '');
  const ipv4Regex = /^(\d{1,3}\.){3}\d{1,3}$/;
  if (ipv4Regex.test(bareHost)) {
    return true;
  }
  return bareHost.includes(':');
}

export function analyzeUrlStructure(rawInput: string): ParsedUrlResult | null {
  const trimmed = rawInput.trim();
  if (!trimmed) {
    return null;
  }

  const candidate = /^[a-zA-Z][a-zA-Z\d+.-]*:\/\//.test(trimmed)
    ? trimmed
    : `https://${trimmed}`;

  let parsed: URL;
  try {
    parsed = new URL(candidate);
  } catch {
    return null;
  }

  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    return {
      normalizedUrl: trimmed,
      signals: {
        protocol: parsed.protocol,
        hostname: parsed.hostname || 'unknown',
        isIpAddress: false,
        subdomainDepth: 0,
        hasAtSymbol: trimmed.includes('@'),
        hasPunycode: trimmed.toLowerCase().includes('xn--'),
        isShortener: false,
        hasSuspiciousTld: false,
        unusualCharCount: (trimmed.match(/[^a-zA-Z0-9\-._~:/?#[\]@!$&'()*+,;=%]/g) ?? []).length,
        urlLength: trimmed.length,
        queryParamCount: 0,
      },
    };
  }

  const hostname = parsed.hostname.toLowerCase();
  const labels = hostname.split('.').filter(Boolean);
  const ipFlag = isIpLiteral(hostname);
  const tld = labels.length >= 2 ? labels[labels.length - 1] : '';
  const subdomainDepth = ipFlag ? 0 : Math.max(0, labels.length - 2);
  const isShortener = KNOWN_SHORTENERS.has(hostname) || KNOWN_SHORTENERS.has(hostname.replace(/^www\./, ''));
  const hasPunycode = hostname.includes('xn--') || labels.some((l) => l.startsWith('xn--'));
  const hasAtSymbol = trimmed.includes('@');
  const unusualCharCount = (trimmed.match(/[^a-zA-Z0-9\-._~:/?#[\]@!$&'()*+,;=%]/g) ?? []).length;

  return {
    normalizedUrl: parsed.toString(),
    signals: {
      protocol: parsed.protocol,
      hostname,
      isIpAddress: ipFlag,
      subdomainDepth,
      hasAtSymbol,
      hasPunycode,
      isShortener,
      hasSuspiciousTld: HIGH_RISK_TLDS.has(tld),
      unusualCharCount,
      urlLength: trimmed.length,
      queryParamCount: Array.from(parsed.searchParams.keys()).length,
    },
  };
}
