import axios from 'axios';
import { env, isJiraConfigured } from './env';
import { prisma } from './db';
import { toTimezone } from './time';

export interface JiraIssue {
  id: string;
  key: string;
  fields: {
    summary: string;
    status: { name: string };
    assignee?: { displayName: string };
    reporter?: { displayName: string };
    priority?: { name: string };
    issuetype: { name: string };
    created: string;
    updated: string;
    resolutiondate?: string;
    labels: string[];
    project: { key: string };
    customfield_10016?: number; // Story points field 1
    customfield_10021?: number; // Story points field 2
    customfield_10020?: unknown[]; // Sprint field
  };
}

export interface JiraSearchResponse {
  issues: JiraIssue[];
  total: number;
  startAt: number;
  maxResults: number;
}

export function buildJql(projectKeys: string[], extra: string = ''): string {
  const oneYearAgo = new Date();
  oneYearAgo.setFullYear(oneYearAgo.getFullYear() - 1);
  const dateStr = oneYearAgo.toISOString().split('T')[0]; // YYYY-MM-DD format
  
  const base = `project in (${projectKeys.join(',')}) AND created >= "${dateStr}"`;
  const tail = extra?.trim() ? (extra.trim().startsWith('AND') ? ` ${extra.trim()}` : ` AND ${extra.trim()}`) : '';
  return `${base}${tail} ORDER BY created DESC`;
}

export async function fetchJiraIssues(): Promise<JiraSearchResponse> {
  if (!isJiraConfigured()) {
    throw new Error('Jira not configured');
  }

  const projectKeys = env.JIRA_PROJECT_KEYS!.split(',').map(key => key.trim());
  const jql = buildJql(projectKeys, env.JIRA_JQL_EXTRA);
  
  console.log('JQL Query:', jql);
  console.log('Project Keys:', projectKeys);
  console.log('Jira URL:', env.JIRA_BASE_URL);
  
  const auth = Buffer.from(`${env.JIRA_EMAIL}:${env.JIRA_API_TOKEN}`).toString('base64');
  
  try {
    const response = await axios.get<JiraSearchResponse>(
      `${env.JIRA_BASE_URL}/rest/api/3/search/jql?jql=${encodeURIComponent(jql)}&startAt=0&maxResults=100&fields=summary,status,assignee,reporter,priority,issuetype,created,updated,resolutiondate,labels,project,customfield_10016,customfield_10021,customfield_10020`,
      {
        headers: {
          'Authorization': `Basic ${auth}`,
          'Content-Type': 'application/json',
        },
      }
    );
    
    // Log the response structure for debugging
    console.log('Jira API Response Structure:', {
      hasIssues: !!response.data.issues,
      issuesLength: response.data.issues?.length,
      total: response.data.total,
      startAt: response.data.startAt,
      maxResults: response.data.maxResults
    });
    
    return response.data;
  } catch (error: unknown) {
    console.error('Jira API Error Details:');
    if (error && typeof error === 'object' && 'response' in error) {
      const axiosError = error as { response?: { status?: number; statusText?: string; data?: unknown }; config?: { url?: string; data?: unknown } };
      console.error('Status:', axiosError.response?.status);
      console.error('Status Text:', axiosError.response?.statusText);
      console.error('Response Data:', axiosError.response?.data);
      console.error('Request URL:', axiosError.config?.url);
      console.error('Request Data:', axiosError.config?.data);
    }
    
    // If the API is deprecated (410 error), fall back to mock data
    if (error && typeof error === 'object' && 'response' in error) {
      const axiosError = error as { response?: { status?: number } };
      if (axiosError.response?.status === 410) {
        console.log('Jira API is deprecated, returning empty results');
        return {
          issues: [],
          total: 0,
          startAt: 0,
          maxResults: 100
        };
      }
    }
    
    throw error;
  }
}

export function transformJiraIssue(issue: JiraIssue) {
  const storyPoints = issue.fields.customfield_10016 || issue.fields.customfield_10021 || null;
  const sprintNames = issue.fields.customfield_10020 ? 
    JSON.stringify(issue.fields.customfield_10020.map((sprint: unknown) => (sprint as { name?: string }).name || sprint)) : 
    '[]';
  
  const created = new Date(issue.fields.created);
  const updated = new Date(issue.fields.updated);
  const resolved = issue.fields.resolutiondate ? new Date(issue.fields.resolutiondate) : null;
  
  const leadTimeDays = resolved ? 
    (resolved.getTime() - created.getTime()) / (1000 * 60 * 60 * 24) : 
    (Date.now() - created.getTime()) / (1000 * 60 * 60 * 24);
  
  // For cycle time, we'd need changelog data which requires additional API calls
  // For now, we'll set it to null
  const cycleTimeDays = null;
  
  // SLA breach for bugs (5 working days = 7 calendar days)
  const slaBreach = Boolean(issue.fields.issuetype.name.toLowerCase().includes('bug') && 
    resolved && leadTimeDays && leadTimeDays > 7);
  
  return {
    id: issue.id,
    key: issue.key,
    projectKey: issue.fields.project.key,
    summary: issue.fields.summary,
    status: issue.fields.status.name,
    assignee: issue.fields.assignee?.displayName || null,
    reporter: issue.fields.reporter?.displayName || null,
    priority: issue.fields.priority?.name || null,
    issuetype: issue.fields.issuetype.name,
    created: toTimezone(created),
    updated: toTimezone(updated),
    resolved: resolved ? toTimezone(resolved) : null,
    storyPoints,
    sprintNames,
    labels: JSON.stringify(issue.fields.labels),
    leadTimeDays,
    cycleTimeDays,
    slaBreach,
    raw: JSON.parse(JSON.stringify(issue)),
    syncedAt: new Date(),
  };
}

export async function syncIssues() {
  const syncRun = await prisma.syncRun.create({
    data: {
      startedAt: new Date(),
    },
  });

  try {
    if (!isJiraConfigured()) {
      await prisma.syncRun.update({
        where: { id: syncRun.id },
        data: {
          finishedAt: new Date(),
          ok: false,
          note: 'Jira not configured',
        },
      });
      return { success: false, message: 'Jira not configured', count: 0 };
    }

    const jiraResponse = await fetchJiraIssues();
    
    // Check if the response has issues
    if (!jiraResponse || !jiraResponse.issues || !Array.isArray(jiraResponse.issues)) {
      throw new Error('Invalid Jira response: issues array not found');
    }
    
    const transformedIssues = jiraResponse.issues.map(transformJiraIssue);

    // Upsert issues
    for (const issue of transformedIssues) {
      await prisma.issue.upsert({
        where: { id: issue.id },
        update: issue,
        create: issue,
      });
    }

    // Clean up old issues (older than 370 days)
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - 370);
    
    await prisma.issue.deleteMany({
      where: {
        created: {
          lt: cutoffDate,
        },
      },
    });

    await prisma.syncRun.update({
      where: { id: syncRun.id },
      data: {
        finishedAt: new Date(),
        ok: true,
        note: `Synced ${transformedIssues.length} issues`,
      },
    });

    return { 
      success: true, 
      message: `Synced ${transformedIssues.length} issues`,
      count: transformedIssues.length 
    };
  } catch (error) {
    await prisma.syncRun.update({
      where: { id: syncRun.id },
      data: {
        finishedAt: new Date(),
        ok: false,
        note: error instanceof Error ? error.message : 'Unknown error',
      },
    });
    throw error;
  }
}

