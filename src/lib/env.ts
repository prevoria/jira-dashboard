import { z } from 'zod';

const envSchema = z.object({
  JIRA_BASE_URL: z.string().url().optional(),
  JIRA_EMAIL: z.string().email().optional(),
  JIRA_API_TOKEN: z.string().optional(),
  JIRA_PROJECT_KEYS: z.string().optional(),
  JIRA_JQL_EXTRA: z.string().optional(),
  DASH_TIMEZONE: z.string().default('Asia/Kolkata'),
  CACHE_TTL_MINUTES: z.coerce.number().default(120),
  DATABASE_URL: z.string().default('file:./dev.db'),
});

export const env = envSchema.parse(process.env);

export const isJiraConfigured = () => {
  return !!(env.JIRA_BASE_URL && env.JIRA_EMAIL && env.JIRA_API_TOKEN && env.JIRA_PROJECT_KEYS);
};
