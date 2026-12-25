-- Scam Shield initial PostgreSQL schema migration
-- Matches src/db/schema.ts (managed via Drizzle Kit)

CREATE TABLE IF NOT EXISTS "users" (
  "id" serial PRIMARY KEY NOT NULL,
  "uid" text NOT NULL UNIQUE,
  "email" text NOT NULL,
  "display_name" text,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL
);

CREATE TABLE IF NOT EXISTS "scans" (
  "id" serial PRIMARY KEY NOT NULL,
  "user_id" integer NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
  "scan_type" text NOT NULL,
  "scanned_content" text NOT NULL,
  "scan_metadata" jsonb DEFAULT '{}'::jsonb NOT NULL,
  "risk_level" text NOT NULL,
  "risk_score" integer NOT NULL,
  "summary" text NOT NULL,
  "ai_explanation" text NOT NULL,
  "suspicious_indicators" jsonb DEFAULT '[]'::jsonb NOT NULL,
  "safety_recommendations" jsonb DEFAULT '[]'::jsonb NOT NULL,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL
);

CREATE INDEX IF NOT EXISTS "scans_user_created_idx" ON "scans" ("user_id", "created_at");
CREATE INDEX IF NOT EXISTS "scans_user_type_idx" ON "scans" ("user_id", "scan_type");
CREATE INDEX IF NOT EXISTS "scans_user_risk_idx" ON "scans" ("user_id", "risk_level");

CREATE TABLE IF NOT EXISTS "application_settings" (
  "id" serial PRIMARY KEY NOT NULL,
  "user_id" integer NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
  "setting_key" text NOT NULL,
  "setting_value" text NOT NULL,
  "updated_at" timestamp with time zone DEFAULT now() NOT NULL
);

CREATE UNIQUE INDEX IF NOT EXISTS "app_settings_user_key_uidx"
  ON "application_settings" ("user_id", "setting_key");
