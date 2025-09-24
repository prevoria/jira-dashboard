import { NextRequest, NextResponse } from 'next/server';
import { 
  getIssuesStats, 
  getIssuesByMonth, 
  getIssuesByStatus, 
  getVelocityByMonth, 
  getBugsByPriority, 
  getLeadTimeByMonth 
} from '@/lib/db';
import { getStartOfDay365DaysAgo, getEndOfToday } from '@/lib/time';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const from = searchParams.get('from') ? new Date(searchParams.get('from')!) : getStartOfDay365DaysAgo();
    const to = searchParams.get('to') ? new Date(searchParams.get('to')!) : getEndOfToday();
    const project = searchParams.get('project');
    
    const [
      stats,
      issuesByMonth,
      issuesByStatus,
      velocityByMonth,
      bugsByPriority,
      leadTimeByMonth,
    ] = await Promise.all([
      getIssuesStats(from, to, project),
      getIssuesByMonth(from, to, project),
      getIssuesByStatus(project),
      getVelocityByMonth(from, to, project),
      getBugsByPriority(project),
      getLeadTimeByMonth(from, to, project),
    ]);
    
    return NextResponse.json({
      stats,
      issuesByMonth,
      issuesByStatus,
      velocityByMonth,
      bugsByPriority,
      leadTimeByMonth,
    });
  } catch (error) {
    console.error('Stats API error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch stats' },
      { status: 500 }
    );
  }
}
