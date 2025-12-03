import { NextRequest } from 'next/server';
import prisma from '@/lib/prisma';
import { requireAuth, errorResponse, successResponse, AuthError } from '@/lib/auth';

export async function DELETE(
  request: NextRequest,
  { params }: { params: { contractUuid: string; docId: string } }
) {
  try {
    await requireAuth(request);

    const contract = await prisma.job.findUnique({
      where: { uuid: params.contractUuid },
    });

    if (!contract) {
      return errorResponse('Contract not found', 404);
    }

    const currentDocs = (contract.documents as any[]) || [];
    const updatedDocs = currentDocs.filter((d: any) => d.id !== params.docId);

    await prisma.job.update({
      where: { uuid: params.contractUuid },
      data: { documents: updatedDocs },
    });

    return successResponse({ message: 'Document deleted' });
  } catch (error) {
    if (error instanceof AuthError) {
      return errorResponse(error.message, error.status);
    }
    console.error('Delete document error:', error);
    return errorResponse('Failed to delete document', 500);
  }
}

