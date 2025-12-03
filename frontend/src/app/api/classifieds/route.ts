import { NextRequest } from 'next/server';
import prisma from '@/lib/prisma';
import { optionalAuth, requireAuth, errorResponse, successResponse, AuthError } from '@/lib/auth';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');
    const type = searchParams.get('type');
    const budget = searchParams.get('budget');
    const timeline = searchParams.get('timeline');
    const search = searchParams.get('search');
    const skip = (page - 1) * limit;

    const where: any = { status: 'active' };
    if (type) where.type = type;
    if (budget) where.budget = budget;
    if (timeline) where.timeline = timeline;
    if (search) {
      where.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { details: { contains: search, mode: 'insensitive' } },
      ];
    }

    const [classifieds, total] = await Promise.all([
      prisma.classified.findMany({
        where,
        skip,
        take: limit,
        include: {
          user: {
            select: { firstName: true, lastName: true, profileImage: true },
          },
          _count: {
            select: { quotes: true, interests: true },
          },
        },
        orderBy: { createdAt: 'desc' },
      }),
      prisma.classified.count({ where }),
    ]);

    return successResponse({
      data: classifieds,
      meta: { total, page, limit, totalPages: Math.ceil(total / limit) },
    });
  } catch (error) {
    console.error('List classifieds error:', error);
    return errorResponse('Failed to list classifieds', 500);
  }
}

export async function POST(request: NextRequest) {
  try {
    const authUser = await requireAuth(request);
    const { title, type, details, budget, timeline, address, images, documents } = await request.json();

    const classified = await prisma.classified.create({
      data: {
        userId: authUser.id,
        title,
        type,
        details,
        budget,
        timeline,
        address,
        images,
        documents,
      },
    });

    return successResponse(classified, 201);
  } catch (error) {
    if (error instanceof AuthError) {
      return errorResponse(error.message, error.status);
    }
    console.error('Create classified error:', error);
    return errorResponse('Failed to create classified', 500);
  }
}

