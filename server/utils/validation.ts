import { z } from 'zod';

export const messageScanSchema = z.object({
  message: z
    .string()
    .trim()
    .min(5, 'Please enter at least 5 characters to analyze.')
    .max(10000, 'Message content cannot exceed 10,000 characters.'),
  channel: z
    .enum(['SMS', 'WhatsApp', 'Social Media', 'Other'])
    .optional()
    .default('SMS'),
});

export const emailScanSchema = z.object({
  sender: z
    .string()
    .trim()
    .min(3, 'Please provide a sender address.')
    .max(320, 'Sender address is too long.'),
  subject: z
    .string()
    .trim()
    .min(2, 'Please provide an email subject line.')
    .max(500, 'Email subject is too long.'),
  body: z
    .string()
    .trim()
    .min(5, 'Please provide the email body content.')
    .max(15000, 'Email body cannot exceed 15,000 characters.'),
});

export const urlScanSchema = z.object({
  url: z
    .string()
    .trim()
    .min(4, 'Please enter a valid URL to inspect.')
    .max(2048, 'URL cannot exceed 2,048 characters.'),
});

export const scanQuerySchema = z.object({
  search: z.string().trim().max(200).optional(),
  type: z.enum(['all', 'message', 'email', 'url']).optional().default('all'),
  riskLevel: z
    .enum(['all', 'LOW', 'MEDIUM', 'HIGH', 'CRITICAL'])
    .optional()
    .default('all'),
  limit: z.coerce.number().int().min(1).max(200).optional().default(100),
  offset: z.coerce.number().int().min(0).optional().default(0),
});

export const settingsUpdateSchema = z.object({
  settings: z.record(
    z.enum([
      'default_message_channel',
      'high_risk_alerts',
      'auto_save_history',
      'compact_table_view',
    ]),
    z.string().trim().max(100),
  ),
});

export const riskAnalysisResponseSchema = z.object({
  risk_level: z.enum(['LOW', 'MEDIUM', 'HIGH', 'CRITICAL']),
  risk_score: z.number().int().min(0).max(100),
  summary: z.string().trim().min(5).max(500),
  suspicious_indicators: z.array(z.string().trim().min(1).max(300)).max(15),
  explanation: z.string().trim().min(10).max(4000),
  safety_recommendations: z.array(z.string().trim().min(1).max(300)).min(1).max(12),
});

export type RiskAnalysisResult = z.infer<typeof riskAnalysisResponseSchema>;
export type MessageScanInput = z.infer<typeof messageScanSchema>;
export type EmailScanInput = z.infer<typeof emailScanSchema>;
export type UrlScanInput = z.infer<typeof urlScanSchema>;
