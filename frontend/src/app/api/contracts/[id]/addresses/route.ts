import { NextRequest } from 'next/server';
import prisma from '@/lib/prisma';
import { requireAuth, errorResponse, successResponse, AuthError } from '@/lib/auth';

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await requireAuth(request);
    const { ownerAddress, tradeAddress, siteAddress } = await request.json();

    const createOrUpdateAddress = async (data: any, type: string) => {
      if (!data) return null;
      
      return prisma.contractAddress.create({
        data: {
          type,
          addressLine1: data.addressLine1,
          addressLine2: data.addressLine2,
          addressLine3: data.addressLine3,
          addressTown: data.addressTown,
          addressState: data.addressState,
          addressCountry: data.addressCountry || 'United Kingdom',
          addressPostcode: data.addressPostcode,
          latitude: data.latitude,
          longitude: data.longitude,
        },
      });
    };

    const [ownerAddr, tradeAddr, siteAddr] = await Promise.all([
      createOrUpdateAddress(ownerAddress, 'owner'),
      createOrUpdateAddress(tradeAddress, 'trade'),
      createOrUpdateAddress(siteAddress, 'site'),
    ]);

    const contract = await prisma.job.update({
      where: { id: parseInt(params.id) },
      data: {
        ownerAddressId: ownerAddr?.id,
        tradeAddressId: tradeAddr?.id,
        siteAddressId: siteAddr?.id,
        postcode: siteAddress?.addressPostcode,
      },
      include: {
        ownerAddress: true,
        tradeAddress: true,
        siteAddress: true,
      },
    });

    return successResponse(contract);
  } catch (error) {
    if (error instanceof AuthError) {
      return errorResponse(error.message, error.status);
    }
    console.error('Update addresses error:', error);
    return errorResponse('Failed to update addresses', 500);
  }
}

