import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const projectKey = searchParams.get('project');

  if (!projectKey) {
    return NextResponse.json({ error: 'Project key is required' }, { status: 400 });
  }

  try {
    // Get all issues for the project
    const issues = await prisma.issue.findMany({
      where: {
        projectKey: projectKey,
      },
    });

    // Count by issue type
    const epicCount = issues.filter(issue => issue.issuetype.toLowerCase().includes('epic')).length;
    const taskCount = issues.filter(issue => issue.issuetype.toLowerCase().includes('task')).length;
    const storyCount = issues.filter(issue => issue.issuetype.toLowerCase().includes('story')).length;
    const bugCount = issues.filter(issue => issue.issuetype.toLowerCase().includes('bug')).length;

    // Count by status
    const statusCounts = issues.reduce((acc, issue) => {
      acc[issue.status] = (acc[issue.status] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    // Count by priority
    const priorityCounts = issues.reduce((acc, issue) => {
      if (issue.priority) {
        acc[issue.priority] = (acc[issue.priority] || 0) + 1;
      }
      return acc;
    }, {} as Record<string, number>);

    // Calculate metrics
    const totalIssues = issues.length;
    const doneIssues = issues.filter(issue => 
      issue.status.toLowerCase().includes('done') || 
      issue.status.toLowerCase().includes('closed') ||
      issue.status.toLowerCase().includes('resolved')
    ).length;
    
    const donePercentage = totalIssues > 0 ? (doneIssues / totalIssues) * 100 : 0;

    // Lead time metrics
    const issuesWithLeadTime = issues.filter(issue => issue.leadTimeDays !== null);
    const avgLeadTime = issuesWithLeadTime.length > 0 
      ? issuesWithLeadTime.reduce((sum, issue) => sum + (issue.leadTimeDays || 0), 0) / issuesWithLeadTime.length
      : 0;

    // Story points
    const totalStoryPoints = issues.reduce((sum, issue) => sum + (issue.storyPoints || 0), 0);
    const completedStoryPoints = issues
      .filter(issue => issue.status.toLowerCase().includes('done') || issue.status.toLowerCase().includes('closed'))
      .reduce((sum, issue) => sum + (issue.storyPoints || 0), 0);

    // SLA breaches
    const slaBreaches = issues.filter(issue => issue.slaBreach).length;
    const slaBreachPercentage = totalIssues > 0 ? (slaBreaches / totalIssues) * 100 : 0;

    return NextResponse.json({
      projectKey,
      totalIssues,
      issueTypeCounts: {
        epics: epicCount,
        tasks: taskCount,
        stories: storyCount,
        bugs: bugCount,
      },
      statusCounts,
      priorityCounts,
      metrics: {
        doneIssues,
        donePercentage,
        avgLeadTime,
        totalStoryPoints,
        completedStoryPoints,
        slaBreaches,
        slaBreachPercentage,
      },
      issues: issues.map(issue => ({
        id: issue.id,
        key: issue.key,
        summary: issue.summary,
        status: issue.status,
        issuetype: issue.issuetype,
        assignee: issue.assignee,
        priority: issue.priority,
        created: issue.created,
        resolved: issue.resolved,
        leadTimeDays: issue.leadTimeDays,
        storyPoints: issue.storyPoints,
      })),
    });
  } catch (error) {
    console.error('Project stats error:', error);
    return NextResponse.json({ error: 'Failed to fetch project stats' }, { status: 500 });
  }
}
