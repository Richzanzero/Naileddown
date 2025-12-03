import prisma from '@/lib/prisma';
import { errorResponse, successResponse } from '@/lib/auth';

export async function GET() {
  try {
    const categories = await prisma.category.findMany({
      orderBy: { name: 'asc' },
    });

    return successResponse(categories);
  } catch (error) {
    console.error('List categories error:', error);
    return errorResponse('Failed to list categories', 500);
  }
}

