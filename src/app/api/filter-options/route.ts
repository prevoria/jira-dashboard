import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export async function GET() {
  try {
    // Get all unique values for filter options
    const [projects, statuses, assignees] = await Promise.all([
      prisma.issue.findMany({
        select: { projectKey: true },
        distinct: ['projectKey'],
      }),
      prisma.issue.findMany({
        select: { status: true },
        distinct: ['status'],
      }),
      prisma.issue.findMany({
        select: { assignee: true },
        where: {
          assignee: {
            not: null,
          },
        },
        distinct: ['assignee'],
      }),
    ]);

    return NextResponse.json({
      projects: projects.map(p => p.projectKey),
      statuses: statuses.map(s => s.status),
      assignees: assignees.map(a => a.assignee).filter(Boolean),
    });
  } catch (error) {
    console.error('Filter options error:', error);
    return NextResponse.json({ error: 'Failed to fetch filter options' }, { status: 500 });
  }
}
