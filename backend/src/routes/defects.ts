import { Router, Response } from 'express';
import prisma from '../lib/prisma.js';
import { authenticate, AuthRequest } from '../middleware/auth.js';
import { DefectStatus } from '@prisma/client';

const router = Router();

// List defects for a contract
router.get('/job/:jobUuid', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const { jobUuid } = req.params;

    const job = await prisma.job.findUnique({
      where: { uuid: jobUuid },
    });

    if (!job) {
      return res.status(404).json({ error: { message: 'Contract not found' } });
    }

    const defects = await prisma.defect.findMany({
      where: {
        jobId: job.id,
        repOfId: null, // Only top-level defects
      },
      include: {
        addedBy: {
          select: { firstName: true, lastName: true, email: true, profileImage: true },
        },
        replies: {
          include: {
            addedBy: {
              select: { firstName: true, lastName: true, email: true, profileImage: true },
            },
          },
          orderBy: { createdAt: 'asc' },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    res.json(defects);
  } catch (error) {
    console.error('List defects error:', error);
    res.status(500).json({ error: { message: 'Failed to list defects' } });
  }
});

// Get single defect
router.get('/:id', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    const defect = await prisma.defect.findFirst({
      where: {
        OR: [
          { id: parseInt(id) || 0 },
          { uuid: id },
        ],
      },
      include: {
        addedBy: {
          select: { firstName: true, lastName: true, email: true, profileImage: true },
        },
        job: {
          select: { uuid: true, jobNickName: true },
        },
        replies: {
          include: {
            addedBy: {
              select: { firstName: true, lastName: true, email: true, profileImage: true },
            },
          },
          orderBy: { createdAt: 'asc' },
        },
      },
    });

    if (!defect) {
      return res.status(404).json({ error: { message: 'Defect not found' } });
    }

    res.json(defect);
  } catch (error) {
    console.error('Get defect error:', error);
    res.status(500).json({ error: { message: 'Failed to get defect' } });
  }
});

// Create defect
router.post('/', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const { jobId, jobUuid, note, images, noticedAt } = req.body;

    let targetJobId = jobId;

    if (jobUuid && !jobId) {
      const job = await prisma.job.findUnique({ where: { uuid: jobUuid } });
      if (!job) {
        return res.status(404).json({ error: { message: 'Contract not found' } });
      }
      targetJobId = job.id;
    }

    const defect = await prisma.defect.create({
      data: {
        jobId: targetJobId,
        addedById: req.user!.id,
        note,
        images,
        noticedAt: noticedAt ? new Date(noticedAt) : new Date(),
      },
      include: {
        addedBy: {
          select: { firstName: true, lastName: true, email: true, profileImage: true },
        },
      },
    });

    // Notify the other party
    const job = await prisma.job.findUnique({
      where: { id: targetJobId },
      include: { owner: true, trade: true },
    });

    if (job) {
      const user = await prisma.user.findUnique({
        where: { id: req.user!.id },
        include: { owner: true, trade: true },
      });

      const isOwner = job.ownerId === user?.owner?.id;
      const notifyUserId = isOwner ? job.trade?.userId : job.owner?.userId;

      if (notifyUserId) {
        await prisma.notification.create({
          data: {
            type: 'new_defect',
            description: `A new defect has been reported on "${job.jobNickName}"`,
            link: `/contracts/${job.uuid}/defects`,
            actionedById: req.user!.id,
            actionedToId: notifyUserId,
            jobId: job.id,
          },
        });
      }
    }

    res.status(201).json(defect);
  } catch (error) {
    console.error('Create defect error:', error);
    res.status(500).json({ error: { message: 'Failed to create defect' } });
  }
});

// Reply to defect
router.post('/:id/reply', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { note, images } = req.body;

    const parentDefect = await prisma.defect.findUnique({
      where: { id: parseInt(id) },
      include: { job: true },
    });

    if (!parentDefect) {
      return res.status(404).json({ error: { message: 'Defect not found' } });
    }

    const reply = await prisma.defect.create({
      data: {
        jobId: parentDefect.jobId,
        addedById: req.user!.id,
        note,
        images,
        repOfId: parentDefect.id,
      },
      include: {
        addedBy: {
          select: { firstName: true, lastName: true, email: true, profileImage: true },
        },
      },
    });

    // Notify the defect creator
    if (parentDefect.addedById !== req.user!.id) {
      await prisma.notification.create({
        data: {
          type: 'defect_reply',
          description: `New reply on your defect report`,
          link: `/contracts/${parentDefect.job.uuid}/defects/${parentDefect.uuid}`,
          actionedById: req.user!.id,
          actionedToId: parentDefect.addedById,
          jobId: parentDefect.jobId,
        },
      });
    }

    res.status(201).json(reply);
  } catch (error) {
    console.error('Reply to defect error:', error);
    res.status(500).json({ error: { message: 'Failed to reply to defect' } });
  }
});

// Update defect status
router.put('/:id/status', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!Object.values(DefectStatus).includes(status)) {
      return res.status(400).json({ error: { message: 'Invalid status' } });
    }

    const defect = await prisma.defect.update({
      where: { id: parseInt(id) },
      data: { status },
      include: {
        job: true,
        addedBy: {
          select: { id: true, firstName: true, lastName: true },
        },
      },
    });

    // Notify the defect creator
    if (defect.addedById !== req.user!.id) {
      await prisma.notification.create({
        data: {
          type: `defect_${status.toLowerCase()}`,
          description: `Your defect report has been ${status.toLowerCase()}`,
          link: `/contracts/${defect.job.uuid}/defects/${defect.uuid}`,
          actionedById: req.user!.id,
          actionedToId: defect.addedById,
          jobId: defect.jobId,
        },
      });
    }

    res.json(defect);
  } catch (error) {
    console.error('Update defect status error:', error);
    res.status(500).json({ error: { message: 'Failed to update defect status' } });
  }
});

// Delete defect
router.delete('/:id', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    const defect = await prisma.defect.findUnique({
      where: { id: parseInt(id) },
    });

    if (!defect) {
      return res.status(404).json({ error: { message: 'Defect not found' } });
    }

    // Only creator or admin can delete
    if (defect.addedById !== req.user!.id && !req.user!.roles.includes('ROLE_ADMIN')) {
      return res.status(403).json({ error: { message: 'Unauthorized' } });
    }

    // Delete replies first
    await prisma.defect.deleteMany({
      where: { repOfId: parseInt(id) },
    });

    await prisma.defect.delete({
      where: { id: parseInt(id) },
    });

    res.json({ message: 'Defect deleted successfully' });
  } catch (error) {
    console.error('Delete defect error:', error);
    res.status(500).json({ error: { message: 'Failed to delete defect' } });
  }
});

export default router;

