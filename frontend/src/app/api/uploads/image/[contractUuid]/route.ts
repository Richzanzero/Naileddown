import { NextRequest } from 'next/server';
import { writeFile, mkdir } from 'fs/promises';
import { existsSync } from 'fs';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';
import prisma from '@/lib/prisma';
import { requireAuth, errorResponse, successResponse, AuthError } from '@/lib/auth';

export async function POST(
  request: NextRequest,
  { params }: { params: { contractUuid: string } }
) {
  try {
    await requireAuth(request);
    const formData = await request.formData();
    const file = formData.get('file') as File | null;
    const description = formData.get('description') as string | null;

    if (!file) {
      return errorResponse('No file uploaded', 400);
    }

    const contract = await prisma.job.findUnique({
      where: { uuid: params.contractUuid },
    });

    if (!contract) {
      return errorResponse('Contract not found', 404);
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    const uploadDir = path.join(process.cwd(), 'public/uploads/images');
    if (!existsSync(uploadDir)) {
      await mkdir(uploadDir, { recursive: true });
    }

    const ext = path.extname(file.name);
    const filename = `${uuidv4()}${ext}`;
    const filepath = path.join(uploadDir, filename);

    await writeFile(filepath, buffer);

    const filePath = `/uploads/images/${filename}`;

    // Create job media record
    const media = await prisma.jobMedia.create({
      data: {
        jobId: contract.id,
        fileName: filePath,
        pictureName: file.name,
        description,
      },
    });

    // Also update images JSON
    const currentImages = (contract.images as any[]) || [];
    await prisma.job.update({
      where: { uuid: params.contractUuid },
      data: {
        images: [...currentImages, { id: media.id, url: filePath, description }],
      },
    });

    return successResponse({ id: media.id, url: filePath, description });
  } catch (error) {
    if (error instanceof AuthError) {
      return errorResponse(error.message, error.status);
    }
    console.error('Upload image error:', error);
    return errorResponse('Failed to upload image', 500);
  }
}

