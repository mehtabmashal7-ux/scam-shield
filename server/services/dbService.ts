import { and, desc, eq, ilike, or, sql } from 'drizzle-orm';
import { db } from '../../src/db/index.ts';
import {
  applicationSettings,
  scans,
  users,
  type ScanMetadata,
  type ScanRecord,
  type UserRecord,
} from '../../src/db/schema.ts';
import { AppError } from '../middleware/errorHandler.ts';
import type { RiskAnalysisResult } from '../utils/validation.ts';

export async function getOrCreateUser(
  uid: string,
  email: string,
  displayName?: string | null,
): Promise<UserRecord> {
  try {
    const result = await db
      .insert(users)
      .values({
        uid,
        email: email || 'unknown@user',
        displayName: displayName ?? null,
      })
      .onConflictDoUpdate({
        target: users.uid,
        set: {
          email: email || 'unknown@user',
          displayName: displayName ?? null,
        },
      })
      .returning();

    if (!result[0]) {
      throw new AppError('Unable to synchronize user profile.', 500);
    }
    return result[0];
  } catch (error) {
    if (error instanceof AppError) throw error;
    console.error('Database user upsert failed:', error);
    throw new AppError('Database query failed. Please try again later.', 500, { cause: error });
  }
}

export async function insertScanRecord(params: {
  userId: number;
  scanType: 'message' | 'email' | 'url';
  scannedContent: string;
  scanMetadata: ScanMetadata;
  analysis: RiskAnalysisResult;
}): Promise<ScanRecord> {
  try {
    const [created] = await db
      .insert(scans)
      .values({
        userId: params.userId,
        scanType: params.scanType,
        scannedContent: params.scannedContent,
        scanMetadata: params.scanMetadata,
        riskLevel: params.analysis.risk_level,
        riskScore: params.analysis.risk_score,
        summary: params.analysis.summary,
        aiExplanation: params.analysis.explanation,
        suspiciousIndicators: params.analysis.suspicious_indicators,
        safetyRecommendations: params.analysis.safety_recommendations,
      })
      .returning();

    if (!created) {
      throw new AppError('Failed to save scan record.', 500);
    }
    return created;
  } catch (error) {
    if (error instanceof AppError) throw error;
    console.error('Database scan insert failed:', error);
    throw new AppError('Failed to save scan result to database.', 500, { cause: error });
  }
}

export async function listUserScans(params: {
  userId: number;
  search?: string;
  type: 'all' | 'message' | 'email' | 'url';
  riskLevel: 'all' | 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  limit: number;
  offset: number;
}): Promise<{ scans: ScanRecord[]; total: number }> {
  try {
    const conditions = [eq(scans.userId, params.userId)];

    if (params.type !== 'all') {
      conditions.push(eq(scans.scanType, params.type));
    }

    if (params.riskLevel !== 'all') {
      conditions.push(eq(scans.riskLevel, params.riskLevel));
    }

    if (params.search && params.search.trim()) {
      const pattern = `%${params.search.trim()}%`;
      const searchCond = or(
        ilike(scans.scannedContent, pattern),
        ilike(scans.summary, pattern),
        ilike(scans.aiExplanation, pattern),
      );
      if (searchCond) {
        conditions.push(searchCond);
      }
    }

    const whereClause = and(...conditions);

    const [rows, countResult] = await Promise.all([
      db
        .select()
        .from(scans)
        .where(whereClause)
        .orderBy(desc(scans.createdAt))
        .limit(params.limit)
        .offset(params.offset),
      db
        .select({ count: sql<number>`count(*)::int` })
        .from(scans)
        .where(whereClause),
    ]);

    return {
      scans: rows,
      total: countResult[0]?.count ?? 0,
    };
  } catch (error) {
    console.error('Database scan listing failed:', error);
    throw new AppError('Failed to load scan history. Please try again later.', 500, { cause: error });
  }
}

export async function getUserScanById(userId: number, scanId: number): Promise<ScanRecord | null> {
  try {
    const [row] = await db
      .select()
      .from(scans)
      .where(and(eq(scans.id, scanId), eq(scans.userId, userId)))
      .limit(1);

    return row ?? null;
  } catch (error) {
    console.error('Database scan lookup failed:', error);
    throw new AppError('Failed to retrieve scan details.', 500, { cause: error });
  }
}

export async function deleteUserScanById(userId: number, scanId: number): Promise<boolean> {
  try {
    const deleted = await db
      .delete(scans)
      .where(and(eq(scans.id, scanId), eq(scans.userId, userId)))
      .returning({ id: scans.id });

    return deleted.length > 0;
  } catch (error) {
    console.error('Database scan delete failed:', error);
    throw new AppError('Failed to delete scan record.', 500, { cause: error });
  }
}

export async function clearAllUserScans(userId: number): Promise<number> {
  try {
    const deleted = await db
      .delete(scans)
      .where(eq(scans.userId, userId))
      .returning({ id: scans.id });

    return deleted.length;
  } catch (error) {
    console.error('Database clear scans failed:', error);
    throw new AppError('Failed to clear scan history.', 500, { cause: error });
  }
}

export interface AnalyticsSummary {
  totalScans: number;
  highRiskCount: number;
  criticalCount: number;
  mediumRiskCount: number;
  lowRiskCount: number;
  averageRiskScore: number;
  scansLast7Days: number;
  riskDistribution: Array<{ name: string; value: number; key: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL' }>;
  typeDistribution: Array<{ name: string; value: number; key: 'message' | 'email' | 'url' }>;
  activityTimeline: Array<{ date: string; label: string; scans: number; highRisk: number }>;
  recentScans: ScanRecord[];
}

export async function getUserAnalytics(userId: number): Promise<AnalyticsSummary> {
  try {
    const [riskCountsRows, typeCountsRows, dailyRows, recentRows, avgRow, last7Row] = await Promise.all([
      db
        .select({
          riskLevel: scans.riskLevel,
          count: sql<number>`count(*)::int`,
        })
        .from(scans)
        .where(eq(scans.userId, userId))
        .groupBy(scans.riskLevel),
      db
        .select({
          scanType: scans.scanType,
          count: sql<number>`count(*)::int`,
        })
        .from(scans)
        .where(eq(scans.userId, userId))
        .groupBy(scans.scanType),
      db
        .select({
          day: sql<string>`to_char(${scans.createdAt} AT TIME ZONE 'UTC', 'YYYY-MM-DD')`,
          total: sql<number>`count(*)::int`,
          highRisk: sql<number>`sum(case when ${scans.riskLevel} in ('HIGH', 'CRITICAL') then 1 else 0 end)::int`,
        })
        .from(scans)
        .where(
          and(
            eq(scans.userId, userId),
            sql`${scans.createdAt} >= (NOW() - INTERVAL '13 days')`,
          ),
        )
        .groupBy(sql`to_char(${scans.createdAt} AT TIME ZONE 'UTC', 'YYYY-MM-DD')`)
        .orderBy(sql`to_char(${scans.createdAt} AT TIME ZONE 'UTC', 'YYYY-MM-DD')`),
      db
        .select()
        .from(scans)
        .where(eq(scans.userId, userId))
        .orderBy(desc(scans.createdAt))
        .limit(6),
      db
        .select({
          total: sql<number>`count(*)::int`,
          avgScore: sql<number>`coalesce(round(avg(${scans.riskScore})), 0)::int`,
        })
        .from(scans)
        .where(eq(scans.userId, userId)),
      db
        .select({
          count: sql<number>`count(*)::int`,
        })
        .from(scans)
        .where(
          and(
            eq(scans.userId, userId),
            sql`${scans.createdAt} >= (NOW() - INTERVAL '7 days')`,
          ),
        ),
    ]);

    const riskMap = new Map<string, number>();
    for (const row of riskCountsRows) {
      riskMap.set(row.riskLevel, row.count);
    }

    const lowRiskCount = riskMap.get('LOW') ?? 0;
    const mediumRiskCount = riskMap.get('MEDIUM') ?? 0;
    const highOnlyCount = riskMap.get('HIGH') ?? 0;
    const criticalCount = riskMap.get('CRITICAL') ?? 0;
    const highRiskCount = highOnlyCount + criticalCount;
    const totalScans = avgRow[0]?.total ?? 0;

    const typeMap = new Map<string, number>();
    for (const row of typeCountsRows) {
      typeMap.set(row.scanType, row.count);
    }

    const dailyMap = new Map<string, { total: number; highRisk: number }>();
    for (const row of dailyRows) {
      dailyMap.set(row.day, { total: row.total, highRisk: row.highRisk });
    }

    const activityTimeline: Array<{ date: string; label: string; scans: number; highRisk: number }> = [];
    const today = new Date();
    for (let i = 13; i >= 0; i--) {
      const d = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate() - i));
      const key = d.toISOString().slice(0, 10);
      const label = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });
      const stats = dailyMap.get(key);
      activityTimeline.push({
        date: key,
        label,
        scans: stats?.total ?? 0,
        highRisk: stats?.highRisk ?? 0,
      });
    }

    return {
      totalScans,
      highRiskCount,
      criticalCount,
      mediumRiskCount,
      lowRiskCount,
      averageRiskScore: avgRow[0]?.avgScore ?? 0,
      scansLast7Days: last7Row[0]?.count ?? 0,
      riskDistribution: [
        { name: 'Low Risk', value: lowRiskCount, key: 'LOW' },
        { name: 'Medium Risk', value: mediumRiskCount, key: 'MEDIUM' },
        { name: 'High Risk', value: highOnlyCount, key: 'HIGH' },
        { name: 'Critical', value: criticalCount, key: 'CRITICAL' },
      ],
      typeDistribution: [
        { name: 'Messages', value: typeMap.get('message') ?? 0, key: 'message' },
        { name: 'Emails', value: typeMap.get('email') ?? 0, key: 'email' },
        { name: 'URLs', value: typeMap.get('url') ?? 0, key: 'url' },
      ],
      activityTimeline,
      recentScans: recentRows,
    };
  } catch (error) {
    console.error('Database analytics aggregation failed:', error);
    throw new AppError('Failed to calculate dashboard analytics.', 500, { cause: error });
  }
}

export const DEFAULT_SETTINGS: Record<string, string> = {
  default_message_channel: 'SMS',
  high_risk_alerts: 'true',
  auto_save_history: 'true',
  compact_table_view: 'false',
};

export async function getUserSettings(userId: number): Promise<Record<string, string>> {
  try {
    const rows = await db
      .select()
      .from(applicationSettings)
      .where(eq(applicationSettings.userId, userId));

    const merged: Record<string, string> = { ...DEFAULT_SETTINGS };
    for (const row of rows) {
      merged[row.settingKey] = row.settingValue;
    }
    return merged;
  } catch (error) {
    console.error('Database settings read failed:', error);
    throw new AppError('Failed to load application settings.', 500, { cause: error });
  }
}

export async function upsertUserSettings(
  userId: number,
  updates: Record<string, string>,
): Promise<Record<string, string>> {
  try {
    const entries = Object.entries(updates);
    if (entries.length > 0) {
      await db.transaction(async (tx) => {
        for (const [key, value] of entries) {
          await tx
            .insert(applicationSettings)
            .values({
              userId,
              settingKey: key,
              settingValue: value,
              updatedAt: new Date(),
            })
            .onConflictDoUpdate({
              target: [applicationSettings.userId, applicationSettings.settingKey],
              set: {
                settingValue: value,
                updatedAt: new Date(),
              },
            });
        }
      });
    }

    return getUserSettings(userId);
  } catch (error) {
    console.error('Database settings update failed:', error);
    throw new AppError('Failed to save application settings.', 500, { cause: error });
  }
}
