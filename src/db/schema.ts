import { relations } from 'drizzle-orm';
import {
  index,
  integer,
  jsonb,
  pgTable,
  serial,
  text,
  timestamp,
  uniqueIndex,
} from 'drizzle-orm/pg-core';

export interface ScanMetadata {
  channel?: string;
  sender?: string;
  subject?: string;
  urlSignals?: {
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
  };
}

export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  uid: text('uid').notNull().unique(),
  email: text('email').notNull(),
  displayName: text('display_name'),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
});

export const scans = pgTable(
  'scans',
  {
    id: serial('id').primaryKey(),
    userId: integer('user_id')
      .references(() => users.id, { onDelete: 'cascade' })
      .notNull(),
    scanType: text('scan_type').notNull(),
    scannedContent: text('scanned_content').notNull(),
    scanMetadata: jsonb('scan_metadata').$type<ScanMetadata>().notNull().default({}),
    riskLevel: text('risk_level').notNull(),
    riskScore: integer('risk_score').notNull(),
    summary: text('summary').notNull(),
    aiExplanation: text('ai_explanation').notNull(),
    suspiciousIndicators: jsonb('suspicious_indicators').$type<string[]>().notNull().default([]),
    safetyRecommendations: jsonb('safety_recommendations').$type<string[]>().notNull().default([]),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    index('scans_user_created_idx').on(table.userId, table.createdAt),
    index('scans_user_type_idx').on(table.userId, table.scanType),
    index('scans_user_risk_idx').on(table.userId, table.riskLevel),
  ],
);

export const applicationSettings = pgTable(
  'application_settings',
  {
    id: serial('id').primaryKey(),
    userId: integer('user_id')
      .references(() => users.id, { onDelete: 'cascade' })
      .notNull(),
    settingKey: text('setting_key').notNull(),
    settingValue: text('setting_value').notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex('app_settings_user_key_uidx').on(table.userId, table.settingKey),
  ],
);

export const usersRelations = relations(users, ({ many }) => ({
  scans: many(scans),
  settings: many(applicationSettings),
}));

export const scansRelations = relations(scans, ({ one }) => ({
  user: one(users, {
    fields: [scans.userId],
    references: [users.id],
  }),
}));

export const applicationSettingsRelations = relations(applicationSettings, ({ one }) => ({
  user: one(users, {
    fields: [applicationSettings.userId],
    references: [users.id],
  }),
}));

export type UserRecord = typeof users.$inferSelect;
export type ScanRecord = typeof scans.$inferSelect;
export type ApplicationSettingRecord = typeof applicationSettings.$inferSelect;
