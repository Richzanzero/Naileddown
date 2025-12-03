import prisma from '@/lib/prisma';
import { errorResponse, successResponse } from '@/lib/auth';

export async function GET() {
  try {
    const skills = await prisma.skill.findMany({
      orderBy: { skillName: 'asc' },
    });

    return successResponse(skills);
  } catch (error) {
    console.error('List skills error:', error);
    return errorResponse('Failed to list skills', 500);
  }
}

