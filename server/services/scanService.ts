import type { ScanRecord } from '../../src/db/schema.ts';
import { AppError } from '../middleware/errorHandler.ts';
import { analyzeUrlStructure } from '../utils/urlParser.ts';
import type { EmailScanInput, MessageScanInput, UrlScanInput } from '../utils/validation.ts';
import { getUserSettings, insertScanRecord } from './dbService.ts';
import {
  analyzeEmailWithGemini,
  analyzeMessageWithGemini,
  analyzeUrlWithGemini,
} from './geminiService.ts';

export async function performMessageScan(
  userId: number,
  input: MessageScanInput,
): Promise<{ scan: ScanRecord; saved: boolean }> {
  const analysis = await analyzeMessageWithGemini(input.channel, input.message);
  const settings = await getUserSettings(userId);
  const shouldSave = settings['auto_save_history'] !== 'false';

  if (shouldSave) {
    const scan = await insertScanRecord({
      userId,
      scanType: 'message',
      scannedContent: input.message,
      scanMetadata: { channel: input.channel },
      analysis,
    });
    return { scan, saved: true };
  }

  return {
    saved: false,
    scan: {
      id: -Date.now(),
      userId,
      scanType: 'message',
      scannedContent: input.message,
      scanMetadata: { channel: input.channel },
      riskLevel: analysis.risk_level,
      riskScore: analysis.risk_score,
      summary: analysis.summary,
      aiExplanation: analysis.explanation,
      suspiciousIndicators: analysis.suspicious_indicators,
      safetyRecommendations: analysis.safety_recommendations,
      createdAt: new Date(),
    },
  };
}

export async function performEmailScan(
  userId: number,
  input: EmailScanInput,
): Promise<{ scan: ScanRecord; saved: boolean }> {
  const analysis = await analyzeEmailWithGemini(input.sender, input.subject, input.body);
  const settings = await getUserSettings(userId);
  const shouldSave = settings['auto_save_history'] !== 'false';
  const combinedContent = `From: ${input.sender}\nSubject: ${input.subject}\n\n${input.body}`;

  if (shouldSave) {
    const scan = await insertScanRecord({
      userId,
      scanType: 'email',
      scannedContent: combinedContent,
      scanMetadata: { sender: input.sender, subject: input.subject },
      analysis,
    });
    return { scan, saved: true };
  }

  return {
    saved: false,
    scan: {
      id: -Date.now(),
      userId,
      scanType: 'email',
      scannedContent: combinedContent,
      scanMetadata: { sender: input.sender, subject: input.subject },
      riskLevel: analysis.risk_level,
      riskScore: analysis.risk_score,
      summary: analysis.summary,
      aiExplanation: analysis.explanation,
      suspiciousIndicators: analysis.suspicious_indicators,
      safetyRecommendations: analysis.safety_recommendations,
      createdAt: new Date(),
    },
  };
}

export async function performUrlScan(
  userId: number,
  input: UrlScanInput,
): Promise<{ scan: ScanRecord; saved: boolean }> {
  const parsed = analyzeUrlStructure(input.url);
  if (!parsed && !/^[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/.test(input.url)) {
    throw new AppError(
      'Please enter a valid web address or URL (for example, https://example.com).',
      400,
    );
  }

  const targetUrl = parsed?.normalizedUrl ?? input.url.trim();
  const analysis = await analyzeUrlWithGemini(targetUrl, parsed?.signals ?? null);
  const settings = await getUserSettings(userId);
  const shouldSave = settings['auto_save_history'] !== 'false';

  if (shouldSave) {
    const scan = await insertScanRecord({
      userId,
      scanType: 'url',
      scannedContent: targetUrl,
      scanMetadata: parsed ? { urlSignals: parsed.signals } : {},
      analysis,
    });
    return { scan, saved: true };
  }

  return {
    saved: false,
    scan: {
      id: -Date.now(),
      userId,
      scanType: 'url',
      scannedContent: targetUrl,
      scanMetadata: parsed ? { urlSignals: parsed.signals } : {},
      riskLevel: analysis.risk_level,
      riskScore: analysis.risk_score,
      summary: analysis.summary,
      aiExplanation: analysis.explanation,
      suspiciousIndicators: analysis.suspicious_indicators,
      safetyRecommendations: analysis.safety_recommendations,
      createdAt: new Date(),
    },
  };
}
