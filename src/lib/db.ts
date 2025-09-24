import { PrismaClient } from '@prisma/client';

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const prisma = globalForPrisma.prisma ?? new PrismaClient();

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma;

export async function getIssuesStats(fromDate: Date, toDate: Date, projectKey?: string | null) {
  const issues = await prisma.issue.findMany({
    where: {
      created: {
        gte: fromDate,
        lte: toDate,
      },
      ...(projectKey && { projectKey }),
    },
  });

  const totalIssues = issues.length;
  const doneIssues = issues.filter(issue => issue.status.toLowerCase().includes('done')).length;
  const donePercentage = totalIssues > 0 ? (doneIssues / totalIssues) * 100 : 0;

  const avgLeadTime = issues
    .filter(issue => issue.leadTimeDays !== null)
    .reduce((sum, issue) => sum + (issue.leadTimeDays || 0), 0) / 
    issues.filter(issue => issue.leadTimeDays !== null).length || 0;

  const avgCycleTime = issues
    .filter(issue => issue.cycleTimeDays !== null)
    .reduce((sum, issue) => sum + (issue.cycleTimeDays || 0), 0) / 
    issues.filter(issue => issue.cycleTimeDays !== null).length || 0;

  const velocity = issues
    .filter(issue => issue.status.toLowerCase().includes('done') && issue.storyPoints)
    .reduce((sum, issue) => sum + (issue.storyPoints || 0), 0);

  const slaBreaches = issues.filter(issue => issue.slaBreach).length;
  const slaBreachPercentage = totalIssues > 0 ? (slaBreaches / totalIssues) * 100 : 0;

  return {
    totalIssues,
    doneIssues,
    donePercentage,
    avgLeadTime,
    avgCycleTime,
    velocity,
    slaBreaches,
    slaBreachPercentage,
  };
}

export async function getIssuesByMonth(fromDate: Date, toDate: Date, projectKey?: string | null) {
  const issues = await prisma.issue.findMany({
    where: {
      created: {
        gte: fromDate,
        lte: toDate,
      },
      ...(projectKey && { projectKey }),
    },
    orderBy: {
      created: 'asc',
    },
  });

  const monthlyData = new Map<string, { created: number; resolved: number }>();
  
  issues.forEach(issue => {
    const month = issue.created.toISOString().substring(0, 7); // YYYY-MM
    if (!monthlyData.has(month)) {
      monthlyData.set(month, { created: 0, resolved: 0 });
    }
    monthlyData.get(month)!.created++;
    
    if (issue.resolved) {
      const resolvedMonth = issue.resolved.toISOString().substring(0, 7);
      if (!monthlyData.has(resolvedMonth)) {
        monthlyData.set(resolvedMonth, { created: 0, resolved: 0 });
      }
      monthlyData.get(resolvedMonth)!.resolved++;
    }
  });

  return Array.from(monthlyData.entries()).map(([month, data]) => ({
    month,
    ...data,
  }));
}

export async function getIssuesByStatus(projectKey?: string | null) {
  const issues = await prisma.issue.groupBy({
    by: ['status'],
    where: {
      ...(projectKey && { projectKey }),
    },
    _count: {
      id: true,
    },
  });

  return issues.map(item => ({
    status: item.status,
    count: item._count.id,
  }));
}

export async function getVelocityByMonth(fromDate: Date, toDate: Date, projectKey?: string | null) {
  const issues = await prisma.issue.findMany({
    where: {
      status: {
        contains: 'Done',
      },
      resolved: {
        gte: fromDate,
        lte: toDate,
      },
      storyPoints: {
        not: null,
      },
      ...(projectKey && { projectKey }),
    },
  });

  const monthlyVelocity = new Map<string, number>();
  
  issues.forEach(issue => {
    if (issue.resolved && issue.storyPoints) {
      const month = issue.resolved.toISOString().substring(0, 7);
      monthlyVelocity.set(month, (monthlyVelocity.get(month) || 0) + issue.storyPoints);
    }
  });

  return Array.from(monthlyVelocity.entries()).map(([month, velocity]) => ({
    month,
    velocity,
  }));
}

export async function getBugsByPriority(projectKey?: string | null) {
  const bugs = await prisma.issue.findMany({
    where: {
      issuetype: {
        contains: 'Bug',
      },
      ...(projectKey && { projectKey }),
    },
  });

  const priorityCounts = new Map<string, number>();
  
  bugs.forEach(bug => {
    const priority = bug.priority || 'None';
    priorityCounts.set(priority, (priorityCounts.get(priority) || 0) + 1);
  });

  return Array.from(priorityCounts.entries()).map(([priority, count]) => ({
    priority,
    count,
  }));
}

export async function getLeadTimeByMonth(fromDate: Date, toDate: Date, projectKey?: string | null) {
  const issues = await prisma.issue.findMany({
    where: {
      created: {
        gte: fromDate,
        lte: toDate,
      },
      leadTimeDays: {
        not: null,
      },
      ...(projectKey && { projectKey }),
    },
  });

  const monthlyLeadTime = new Map<string, number[]>();
  
  issues.forEach(issue => {
    if (issue.leadTimeDays !== null) {
      const month = issue.created.toISOString().substring(0, 7);
      if (!monthlyLeadTime.has(month)) {
        monthlyLeadTime.set(month, []);
      }
      monthlyLeadTime.get(month)!.push(issue.leadTimeDays);
    }
  });

  return Array.from(monthlyLeadTime.entries()).map(([month, leadTimes]) => ({
    month,
    avgLeadTime: leadTimes.reduce((sum, time) => sum + time, 0) / leadTimes.length,
  }));
}
