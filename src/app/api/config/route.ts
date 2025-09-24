import { NextResponse } from 'next/server';
import { env, isJiraConfigured } from '@/lib/env';

export async function GET() {
  try {
    return NextResponse.json({
      isConfigured: isJiraConfigured(),
      jiraBaseUrl: env.JIRA_BASE_URL,
      jiraEmail: env.JIRA_EMAIL,
      jiraApiToken: env.JIRA_API_TOKEN ? '***' : undefined,
      jiraProjectKeys: env.JIRA_PROJECT_KEYS,
      jiraJqlExtra: env.JIRA_JQL_EXTRA,
      dashTimezone: env.DASH_TIMEZONE,
    });
  } catch (error) {
    console.error('Config API error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch configuration' },
      { status: 500 }
    );
  }
}
