import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { z } from 'zod';

const querySchema = z.object({
  page: z.coerce.number().min(1).default(1),
  pageSize: z.coerce.number().min(1).max(100).default(20),
  q: z.string().optional(),
  project: z.string().optional(),
  status: z.string().optional(),
  assignee: z.string().optional(),
  label: z.string().optional(),
  from: z.string().optional(),
  to: z.string().optional(),
});

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const params = querySchema.parse(Object.fromEntries(searchParams));
    
    const { page, pageSize, q, project, status, assignee, label, from, to } = params;
    
    const where: Record<string, unknown> = {};
    
    if (q) {
      where.OR = [
        { summary: { contains: q, mode: 'insensitive' } },
        { key: { contains: q, mode: 'insensitive' } },
      ];
    }
    
    if (project) {
      where.projectKey = { in: project.split(',') };
    }
    
    if (status) {
      where.status = { in: status.split(',') };
    }
    
    if (assignee) {
      where.assignee = { in: assignee.split(',') };
    }
    
    if (label) {
      where.labels = { contains: label };
    }
    
    if (from || to) {
      where.created = {} as Record<string, Date>;
      if (from) (where.created as Record<string, Date>).gte = new Date(from);
      if (to) (where.created as Record<string, Date>).lte = new Date(to);
    }
    
    const [issues, total] = await Promise.all([
      prisma.issue.findMany({
        where,
        skip: (page - 1) * pageSize,
        take: pageSize,
        orderBy: { created: 'desc' },
      }),
      prisma.issue.count({ where }),
    ]);
    
    return NextResponse.json({
      issues,
      total,
      page,
      pageSize,
      totalPages: Math.ceil(total / pageSize),
    });
  } catch (error) {
    console.error('Issues API error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch issues' },
      { status: 500 }
    );
  }
}
