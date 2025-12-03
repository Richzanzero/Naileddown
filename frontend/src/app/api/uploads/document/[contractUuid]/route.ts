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
    const label = formData.get('label') as string | null;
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

    const uploadDir = path.join(process.cwd(), 'public/uploads/documents');
    if (!existsSync(uploadDir)) {
      await mkdir(uploadDir, { recursive: true });
    }

    const ext = path.extname(file.name);
    const filename = `${uuidv4()}${ext}`;
    const filepath = path.join(uploadDir, filename);

    await writeFile(filepath, buffer);

    const filePath = `/uploads/documents/${filename}`;

    // Update contract documents JSON
    const currentDocs = (contract.documents as any[]) || [];
    const newDoc = {
      id: uuidv4(),
      fileName: filePath,
      originalName: file.name,
      label: label || file.name,
      description,
      uploadedAt: new Date().toISOString(),
    };

    await prisma.job.update({
      where: { uuid: params.contractUuid },
      data: {
        documents: [...currentDocs, newDoc],
      },
    });

    return successResponse(newDoc);
  } catch (error) {
    if (error instanceof AuthError) {
      return errorResponse(error.message, error.status);
    }
    console.error('Upload document error:', error);
    return errorResponse('Failed to upload document', 500);
  }
}

