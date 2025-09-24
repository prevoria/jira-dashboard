import { NextResponse } from 'next/server';
import { syncIssues } from '@/lib/jira';

export async function POST() {
  try {
    const result = await syncIssues();
    return NextResponse.json(result);
  } catch (error) {
    console.error('Sync error:', error);
    return NextResponse.json(
      { 
        success: false, 
        message: error instanceof Error ? error.message : 'Unknown error' 
      },
      { status: 500 }
    );
  }
}
