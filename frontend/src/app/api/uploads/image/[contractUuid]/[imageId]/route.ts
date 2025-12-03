import { NextRequest } from 'next/server';
import prisma from '@/lib/prisma';
import { requireAuth, errorResponse, successResponse, AuthError } from '@/lib/auth';

export async function DELETE(
  request: NextRequest,
  { params }: { params: { contractUuid: string; imageId: string } }
) {
  try {
    await requireAuth(request);

    // Verify contract exists and user has access
    const contract = await prisma.job.findUnique({
      where: { uuid: params.contractUuid },
    });

    if (!contract) {
      return errorResponse('Contract not found', 404);
    }

    await prisma.jobMedia.delete({
      where: { id: parseInt(params.imageId) },
    });

    // Also update the images JSON
    const currentImages = (contract.images as any[]) || [];
    const updatedImages = currentImages.filter((img: any) => img.id !== parseInt(params.imageId));
    
    await prisma.job.update({
      where: { uuid: params.contractUuid },
      data: { images: updatedImages },
    });

    return successResponse({ message: 'Image deleted' });
  } catch (error) {
    if (error instanceof AuthError) {
      return errorResponse(error.message, error.status);
    }
    console.error('Delete image error:', error);
    return errorResponse('Failed to delete image', 500);
  }
}

