import { Router, Response } from 'express';
import prisma from '../lib/prisma.js';
import { authenticate, AuthRequest } from '../middleware/auth.js';
import { ContractStatus, ContractType } from '@prisma/client';

const router = Router();

// List contracts for current user
router.get('/', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const { page = '1', limit = '20', status, archived } = req.query;
    const skip = (parseInt(page as string) - 1) * parseInt(limit as string);

    // Get user's trade and owner IDs
    const user = await prisma.user.findUnique({
      where: { id: req.user!.id },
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
        take: parseInt(limit as string),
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

    res.json({
      data: contracts,
      meta: {
        total,
        page: parseInt(page as string),
        limit: parseInt(limit as string),
        totalPages: Math.ceil(total / parseInt(limit as string)),
      },
    });
  } catch (error) {
    console.error('List contracts error:', error);
    res.status(500).json({ error: { message: 'Failed to list contracts' } });
  }
});

// Get contract by ID
router.get('/:id', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    const contract = await prisma.job.findFirst({
      where: {
        OR: [
          { id: parseInt(id) || 0 },
          { uuid: id },
        ],
      },
      include: {
        owner: {
          include: {
            user: {
              select: { id: true, uuid: true, firstName: true, lastName: true, email: true, phoneNo: true, profileImage: true },
            },
            addresses: true,
          },
        },
        trade: {
          include: {
            user: {
              select: { id: true, uuid: true, firstName: true, lastName: true, email: true, phoneNo: true, profileImage: true },
            },
            addresses: true,
            business: true,
          },
        },
        ownerAddress: true,
        tradeAddress: true,
        siteAddress: true,
        payments: { orderBy: { dateDue: 'asc' } },
        warranties: true,
        workExclusions: true,
        accessSchedules: true,
        defects: { orderBy: { createdAt: 'desc' } },
        changeRequests: { orderBy: { createdAt: 'desc' } },
        terminationNotices: { orderBy: { createdAt: 'desc' } },
        tradeSignature: true,
        ownerSignature: true,
        builderSteps: true,
        priceBreakdowns: {
          include: { pricesForWork: true },
        },
        jobMedia: true,
        conversation: true,
      },
    });

    if (!contract) {
      return res.status(404).json({ error: { message: 'Contract not found' } });
    }

    // Check access
    const user = await prisma.user.findUnique({
      where: { id: req.user!.id },
      include: { trade: true, owner: true },
    });

    const hasAccess =
      contract.tradeId === user?.trade?.id ||
      contract.ownerId === user?.owner?.id ||
      req.user!.roles.includes('ROLE_ADMIN');

    if (!hasAccess) {
      return res.status(403).json({ error: { message: 'Unauthorized' } });
    }

    res.json(contract);
  } catch (error) {
    console.error('Get contract error:', error);
    res.status(500).json({ error: { message: 'Failed to get contract' } });
  }
});

// Create draft contract
router.post('/', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const { jobNickName, contractType = 'ENGLAND_WALES_DOMESTIC' } = req.body;

    // Get user's trade
    const user = await prisma.user.findUnique({
      where: { id: req.user!.id },
      include: { trade: true },
    });

    if (!user?.trade) {
      return res.status(400).json({ error: { message: 'Only trades can create contracts' } });
    }

    const contract = await prisma.job.create({
      data: {
        jobNickName: jobNickName || 'New Contract',
        status: ContractStatus.JOB_DRAFT,
        contractType: contractType as ContractType,
        tradeId: user.trade.id,
        createdById: req.user!.id,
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

    res.status(201).json(contract);
  } catch (error) {
    console.error('Create contract error:', error);
    res.status(500).json({ error: { message: 'Failed to create contract' } });
  }
});

// Update contract name
router.put('/:id/name', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { jobNickName } = req.body;

    const contract = await prisma.job.update({
      where: { id: parseInt(id) },
      data: { jobNickName },
    });

    res.json(contract);
  } catch (error) {
    console.error('Update contract name error:', error);
    res.status(500).json({ error: { message: 'Failed to update contract name' } });
  }
});

// Set contract owner (homeowner/customer)
router.put('/:id/owner', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { ownerId, ownerData, inviteEmail } = req.body;

    let owner;

    if (ownerId) {
      // Existing owner
      owner = await prisma.owner.findUnique({ where: { id: ownerId } });
    } else if (ownerData) {
      // Create new owner
      const existingUser = await prisma.user.findUnique({ where: { email: ownerData.email } });
      
      if (existingUser) {
        owner = await prisma.owner.findUnique({ where: { userId: existingUser.id } });
        if (!owner) {
          owner = await prisma.owner.create({
            data: {
              userId: existingUser.id,
              contactName: ownerData.firstName,
              contactSurname: ownerData.lastName,
              contactEmail: ownerData.email,
            },
          });
        }
      }
    }

    const contract = await prisma.job.update({
      where: { id: parseInt(id) },
      data: { ownerId: owner?.id },
      include: {
        owner: {
          include: {
            user: {
              select: { firstName: true, lastName: true, email: true },
            },
          },
        },
      },
    });

    res.json(contract);
  } catch (error) {
    console.error('Set contract owner error:', error);
    res.status(500).json({ error: { message: 'Failed to set contract owner' } });
  }
});

// Update contract details (work scope, exclusions)
router.post('/:id/details', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { worksDescription, workDescriptionArray, workExclusions } = req.body;

    // Update job
    await prisma.job.update({
      where: { id: parseInt(id) },
      data: {
        worksDescription,
        workDescriptionArray,
      },
    });

    // Update work exclusions
    if (workExclusions) {
      await prisma.workExclusion.deleteMany({ where: { jobId: parseInt(id) } });
      
      if (workExclusions.length > 0) {
        await prisma.workExclusion.createMany({
          data: workExclusions.map((ex: any) => ({
            jobId: parseInt(id),
            description: ex.description || ex,
          })),
        });
      }
    }

    const contract = await prisma.job.findUnique({
      where: { id: parseInt(id) },
      include: { workExclusions: true },
    });

    res.json(contract);
  } catch (error) {
    console.error('Update contract details error:', error);
    res.status(500).json({ error: { message: 'Failed to update contract details' } });
  }
});

// Update payment schedule
router.post('/:id/payments', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { paymentType, totalCostInc, totalCostExc, totalTaxContent, payments } = req.body;

    // Update job totals
    await prisma.job.update({
      where: { id: parseInt(id) },
      data: {
        paymentType,
        totalCostInc,
        totalCostExc,
        totalTaxContent,
      },
    });

    // Replace payments
    await prisma.payment.deleteMany({ where: { jobId: parseInt(id) } });

    if (payments && payments.length > 0) {
      await prisma.payment.createMany({
        data: payments.map((p: any) => ({
          jobId: parseInt(id),
          paymentType: p.paymentType,
          description: p.description,
          costInc: p.costInc,
          costExc: p.costExc,
          taxContent: p.taxContent || 0,
          dateDue: p.dateDue ? new Date(p.dateDue) : null,
        })),
      });
    }

    const contract = await prisma.job.findUnique({
      where: { id: parseInt(id) },
      include: { payments: { orderBy: { dateDue: 'asc' } } },
    });

    res.json(contract);
  } catch (error) {
    console.error('Update payments error:', error);
    res.status(500).json({ error: { message: 'Failed to update payments' } });
  }
});

// Update contract period/dates
router.post('/:id/period', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const {
      startDate,
      completionDate,
      durationInterval,
      durationPeriod,
      datesAreProvisional,
      datesAreEstimates,
      extensionDays,
    } = req.body;

    const contract = await prisma.job.update({
      where: { id: parseInt(id) },
      data: {
        startDate: startDate ? new Date(startDate) : null,
        completionDate: completionDate ? new Date(completionDate) : null,
        durationInterval,
        durationPeriod,
        datesAreProvisional,
        datesAreEstimates,
        extensionDays,
      },
    });

    res.json(contract);
  } catch (error) {
    console.error('Update period error:', error);
    res.status(500).json({ error: { message: 'Failed to update contract period' } });
  }
});

// Update site access
router.post('/:id/access', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { accessSchedules } = req.body;

    // Replace access schedules
    await prisma.accessSchedule.deleteMany({ where: { jobId: parseInt(id) } });

    if (accessSchedules && accessSchedules.length > 0) {
      await prisma.accessSchedule.createMany({
        data: accessSchedules.map((a: any) => ({
          jobId: parseInt(id),
          fromTime: a.fromTime,
          toTime: a.toTime,
          days: a.days,
          isIncluded: a.isIncluded ?? true,
          specificDate: a.specificDate ? new Date(a.specificDate) : null,
        })),
      });
    }

    const contract = await prisma.job.findUnique({
      where: { id: parseInt(id) },
      include: { accessSchedules: true },
    });

    res.json(contract);
  } catch (error) {
    console.error('Update access error:', error);
    res.status(500).json({ error: { message: 'Failed to update site access' } });
  }
});

// Update addresses
router.post('/:id/addresses', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { ownerAddress, tradeAddress, siteAddress } = req.body;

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
      where: { id: parseInt(id) },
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

    res.json(contract);
  } catch (error) {
    console.error('Update addresses error:', error);
    res.status(500).json({ error: { message: 'Failed to update addresses' } });
  }
});

// Update insurances
router.post('/:id/insurances', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { tradeInsurancesArray, clientInsurancesArray } = req.body;

    const contract = await prisma.job.update({
      where: { id: parseInt(id) },
      data: {
        tradeInsurancesArray,
        clientInsurancesArray,
      },
    });

    res.json(contract);
  } catch (error) {
    console.error('Update insurances error:', error);
    res.status(500).json({ error: { message: 'Failed to update insurances' } });
  }
});

// Update warranties
router.post('/:id/warranties', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { warranties } = req.body;

    // Replace warranties
    await prisma.jobWarranty.deleteMany({ where: { jobId: parseInt(id) } });

    if (warranties && warranties.length > 0) {
      await prisma.jobWarranty.createMany({
        data: warranties.map((w: any) => ({
          jobId: parseInt(id),
          description: w.description,
          conditions: w.conditions,
          fileName: w.fileName,
        })),
      });
    }

    const contract = await prisma.job.findUnique({
      where: { id: parseInt(id) },
      include: { warranties: true },
    });

    res.json(contract);
  } catch (error) {
    console.error('Update warranties error:', error);
    res.status(500).json({ error: { message: 'Failed to update warranties' } });
  }
});

// Update builder step
router.post('/:id/steps', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { code, status } = req.body;

    const step = await prisma.jobBuilderStep.upsert({
      where: {
        jobId_code: {
          jobId: parseInt(id),
          code,
        },
      },
      update: { status },
      create: {
        jobId: parseInt(id),
        code,
        status,
      },
    });

    res.json(step);
  } catch (error) {
    console.error('Update step error:', error);
    res.status(500).json({ error: { message: 'Failed to update builder step' } });
  }
});

// Submit contract for acceptance
router.put('/:id/submit', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    const contract = await prisma.job.update({
      where: { id: parseInt(id) },
      data: { status: ContractStatus.JOB_FOR_ACCEPTANCE },
    });

    // Create notification for customer
    if (contract.ownerId) {
      const owner = await prisma.owner.findUnique({
        where: { id: contract.ownerId },
        include: { user: true },
      });

      if (owner) {
        await prisma.notification.create({
          data: {
            type: 'contract_new',
            description: `You have a new contract "${contract.jobNickName}" to review`,
            link: `/contracts/${contract.uuid}`,
            actionedById: req.user!.id,
            actionedToId: owner.userId,
            jobId: contract.id,
          },
        });
      }
    }

    res.json(contract);
  } catch (error) {
    console.error('Submit contract error:', error);
    res.status(500).json({ error: { message: 'Failed to submit contract' } });
  }
});

// Sign contract
router.post('/:id/sign', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { signature, printedName, title } = req.body;

    const contract = await prisma.job.findUnique({
      where: { id: parseInt(id) },
      include: { trade: true, owner: true },
    });

    if (!contract) {
      return res.status(404).json({ error: { message: 'Contract not found' } });
    }

    const user = await prisma.user.findUnique({
      where: { id: req.user!.id },
      include: { trade: true, owner: true },
    });

    const isOwner = contract.ownerId === user?.owner?.id;
    const isTrade = contract.tradeId === user?.trade?.id;

    // Create signature
    const sig = await prisma.signature.create({
      data: {
        userId: req.user!.id,
        jobId: contract.id,
        signature,
        printedName,
        title,
      },
    });

    let newStatus = contract.status;

    if (isOwner) {
      // Customer signing
      await prisma.job.update({
        where: { id: contract.id },
        data: {
          ownerSignatureId: sig.id,
          ownerSignedOn: new Date(),
          status: ContractStatus.CONTRACT_CLIENT_SIGNED,
        },
      });
      newStatus = ContractStatus.CONTRACT_CLIENT_SIGNED;
    } else if (isTrade) {
      // Trade signing - check if customer already signed
      if (contract.ownerSignatureId) {
        await prisma.job.update({
          where: { id: contract.id },
          data: {
            tradeSignatureId: sig.id,
            tradeSignedOn: new Date(),
            contractSignedOn: new Date(),
            status: ContractStatus.CONTRACT_BOTH_SIGNED,
          },
        });
        newStatus = ContractStatus.CONTRACT_BOTH_SIGNED;
      } else {
        await prisma.job.update({
          where: { id: contract.id },
          data: {
            tradeSignatureId: sig.id,
            tradeSignedOn: new Date(),
            status: ContractStatus.CONTRACT_TRADE_SIGNED,
          },
        });
        newStatus = ContractStatus.CONTRACT_TRADE_SIGNED;
      }
    }

    res.json({ signature: sig, newStatus });
  } catch (error) {
    console.error('Sign contract error:', error);
    res.status(500).json({ error: { message: 'Failed to sign contract' } });
  }
});

// Mark contract complete (trade)
router.put('/:id/complete', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { completionNote } = req.body;

    const contract = await prisma.job.update({
      where: { id: parseInt(id) },
      data: {
        status: ContractStatus.CONTRACT_TRADE_MARKED_COMPLETE,
        actualCompletionDate: new Date(),
        completionNote,
      },
    });

    res.json(contract);
  } catch (error) {
    console.error('Complete contract error:', error);
    res.status(500).json({ error: { message: 'Failed to mark contract complete' } });
  }
});

// Confirm completion (customer)
router.put('/:id/confirm-complete', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    const contract = await prisma.job.update({
      where: { id: parseInt(id) },
      data: {
        status: ContractStatus.JOB_COMPLETE,
      },
    });

    res.json(contract);
  } catch (error) {
    console.error('Confirm complete error:', error);
    res.status(500).json({ error: { message: 'Failed to confirm completion' } });
  }
});

// Cancel contract
router.put('/:id/cancel', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    const contract = await prisma.job.update({
      where: { id: parseInt(id) },
      data: { status: ContractStatus.CONTRACT_CANCEL },
    });

    res.json(contract);
  } catch (error) {
    console.error('Cancel contract error:', error);
    res.status(500).json({ error: { message: 'Failed to cancel contract' } });
  }
});

// Archive contract
router.put('/:id/archive', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    const contract = await prisma.job.update({
      where: { id: parseInt(id) },
      data: { isArchived: true, status: ContractStatus.JOB_ARCHIVED },
    });

    res.json(contract);
  } catch (error) {
    console.error('Archive contract error:', error);
    res.status(500).json({ error: { message: 'Failed to archive contract' } });
  }
});

// Delete contract (soft delete)
router.delete('/:id', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    await prisma.job.update({
      where: { id: parseInt(id) },
      data: { isDeleted: true },
    });

    res.json({ message: 'Contract deleted successfully' });
  } catch (error) {
    console.error('Delete contract error:', error);
    res.status(500).json({ error: { message: 'Failed to delete contract' } });
  }
});

// Send termination notice
router.post('/:id/termination', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { description } = req.body;

    const notice = await prisma.terminationNotice.create({
      data: {
        jobId: parseInt(id),
        triggeredById: req.user!.id,
        description,
      },
    });

    await prisma.job.update({
      where: { id: parseInt(id) },
      data: { status: ContractStatus.CONTRACT_TERMINATION_NOTICE },
    });

    res.json(notice);
  } catch (error) {
    console.error('Send termination error:', error);
    res.status(500).json({ error: { message: 'Failed to send termination notice' } });
  }
});

// Confirm termination
router.put('/:id/termination/:tid/confirm', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const { id, tid } = req.params;

    await prisma.terminationNotice.update({
      where: { id: parseInt(tid) },
      data: {
        status: 'confirmed',
        confirmedAt: new Date(),
      },
    });

    const contract = await prisma.job.update({
      where: { id: parseInt(id) },
      data: { status: ContractStatus.CONTRACT_TERMINATED },
    });

    res.json(contract);
  } catch (error) {
    console.error('Confirm termination error:', error);
    res.status(500).json({ error: { message: 'Failed to confirm termination' } });
  }
});

// Cancel termination
router.put('/:id/termination/:tid/cancel', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const { id, tid } = req.params;

    await prisma.terminationNotice.update({
      where: { id: parseInt(tid) },
      data: { status: 'cancelled' },
    });

    const contract = await prisma.job.update({
      where: { id: parseInt(id) },
      data: { status: ContractStatus.CONTRACT_BOTH_SIGNED },
    });

    res.json(contract);
  } catch (error) {
    console.error('Cancel termination error:', error);
    res.status(500).json({ error: { message: 'Failed to cancel termination' } });
  }
});

// Create change request
router.post('/:id/change-requests', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { changeAction, descClientIni, descTrade, price, commDate, completionDate } = req.body;

    const changeRequest = await prisma.changeRequest.create({
      data: {
        jobId: parseInt(id),
        addedById: req.user!.id,
        changeAction,
        descClientIni,
        descTrade,
        price,
        commDate: commDate ? new Date(commDate) : null,
        completionDate: completionDate ? new Date(completionDate) : null,
      },
    });

    res.status(201).json(changeRequest);
  } catch (error) {
    console.error('Create change request error:', error);
    res.status(500).json({ error: { message: 'Failed to create change request' } });
  }
});

// Get change requests for contract
router.get('/:id/change-requests', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    const changeRequests = await prisma.changeRequest.findMany({
      where: { jobId: parseInt(id) },
      include: {
        addedBy: {
          select: { firstName: true, lastName: true, email: true },
        },
        rejectedBy: {
          select: { firstName: true, lastName: true, email: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    res.json(changeRequests);
  } catch (error) {
    console.error('Get change requests error:', error);
    res.status(500).json({ error: { message: 'Failed to get change requests' } });
  }
});

// Update change request
router.put('/change-requests/:crId', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const { crId } = req.params;
    const { status, descTrade, descReject } = req.body;

    const changeRequest = await prisma.changeRequest.update({
      where: { id: parseInt(crId) },
      data: {
        status,
        descTrade,
        descReject,
        rejectedById: status === 'reject' ? req.user!.id : undefined,
        isCompleted: status === 'cr_completed',
      },
    });

    res.json(changeRequest);
  } catch (error) {
    console.error('Update change request error:', error);
    res.status(500).json({ error: { message: 'Failed to update change request' } });
  }
});

export default router;

