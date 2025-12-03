import { NextRequest } from 'next/server';
import prisma from '@/lib/prisma';
import { requireAuth, errorResponse, successResponse, AuthError } from '@/lib/auth';
import { ContractStatus, ContractType } from '@prisma/client';

export async function GET(request: NextRequest) {
  try {
    const authUser = await requireAuth(request);
    const { searchParams } = new URL(request.url);
    
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');
    const status = searchParams.get('status');
    const archived = searchParams.get('archived');
    const skip = (page - 1) * limit;

    // Get user's trade and owner IDs
    const user = await prisma.user.findUnique({
      where: { id: authUser.id },
      include: { trade: true, owner: true },
    });

    const where: any = {
      isDeleted: false,
      isArchived: archived === 'true',
      OR: [
        { tradeId: user?.trade?.id },
        { ownerId: user?.owner?.id },
      ],
    };

    if (status) {
      where.status = status as ContractStatus;
    }

    const [contracts, total] = await Promise.all([
      prisma.job.findMany({
        where,
        skip,
        take: limit,
        include: {
          owner: {
            include: {
              user: {
                select: { firstName: true, lastName: true, email: true, profileImage: true },
              },
            },
          },
          trade: {
            include: {
              user: {
                select: { firstName: true, lastName: true, email: true, profileImage: true },
              },
            },
          },
          siteAddress: true,
          payments: true,
          _count: {
            select: { defects: true, changeRequests: true },
          },
        },
        orderBy: { createdAt: 'desc' },
      }),
      prisma.job.count({ where }),
    ]);

    return successResponse({
      data: contracts,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    if (error instanceof AuthError) {
      return errorResponse(error.message, error.status);
    }
    console.error('List contracts error:', error);
    return errorResponse('Failed to list contracts', 500);
  }
}

export async function POST(request: NextRequest) {
  try {
    const authUser = await requireAuth(request);
    const { jobNickName, contractType = 'ENGLAND_WALES_DOMESTIC' } = await request.json();

    // Get user's trade
    const user = await prisma.user.findUnique({
      where: { id: authUser.id },
      include: { trade: true },
    });

    if (!user?.trade) {
      return errorResponse('Only trades can create contracts', 400);
    }

    const contract = await prisma.job.create({
      data: {
        jobNickName: jobNickName || 'New Contract',
        status: ContractStatus.JOB_DRAFT,
        contractType: contractType as ContractType,
        tradeId: user.trade.id,
        createdById: authUser.id,
      },
      include: {
        trade: {
          include: {
            user: {
              select: { firstName: true, lastName: true, email: true },
            },
          },
        },
      },
    });

    // Create default builder steps
    const steps = ['whoWhere', 'jobDetails', 'payments', 'siteAccess', 'documentsWarranties'];
    await prisma.jobBuilderStep.createMany({
      data: steps.map((code) => ({
        jobId: contract.id,
        code,
        status: 'incomplete',
      })),
    });

    return successResponse(contract, 201);
  } catch (error) {
    if (error instanceof AuthError) {
      return errorResponse(error.message, error.status);
    }
    console.error('Create contract error:', error);
    return errorResponse('Failed to create contract', 500);
  }
}

