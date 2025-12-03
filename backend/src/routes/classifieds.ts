import { Router, Response } from 'express';
import prisma from '../lib/prisma.js';
import { authenticate, AuthRequest, optionalAuth } from '../middleware/auth.js';

const router = Router();

// List all classifieds (for trades to browse)
router.get('/', optionalAuth, async (req: AuthRequest, res: Response) => {
  try {
    const { page = '1', limit = '20', type, budget, timeline, search } = req.query;
    const skip = (parseInt(page as string) - 1) * parseInt(limit as string);

    const where: any = {
      status: 'active',
    };

    if (type) where.type = type;
    if (budget) where.budget = budget;
    if (timeline) where.timeline = timeline;
    if (search) {
      where.OR = [
        { title: { contains: search as string, mode: 'insensitive' } },
        { details: { contains: search as string, mode: 'insensitive' } },
      ];
    }

    const [classifieds, total] = await Promise.all([
      prisma.classified.findMany({
        where,
        skip,
        take: parseInt(limit as string),
        include: {
          user: {
            select: { firstName: true, lastName: true, profileImage: true },
          },
          _count: {
            select: { quotes: true, interests: true },
          },
        },
        orderBy: { createdAt: 'desc' },
      }),
      prisma.classified.count({ where }),
    ]);

    res.json({
      data: classifieds,
      meta: {
        total,
        page: parseInt(page as string),
        limit: parseInt(limit as string),
        totalPages: Math.ceil(total / parseInt(limit as string)),
      },
    });
  } catch (error) {
    console.error('List classifieds error:', error);
    res.status(500).json({ error: { message: 'Failed to list classifieds' } });
  }
});

// Get user's own classifieds (for customers)
router.get('/my', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const classifieds = await prisma.classified.findMany({
      where: { userId: req.user!.id },
      include: {
        quotes: {
          include: {
            user: {
              select: { firstName: true, lastName: true, email: true, profileImage: true },
              include: {
                trade: {
                  select: { companyName: true, tradeName: true },
                },
              },
            },
          },
        },
        interests: {
          include: {
            user: {
              select: { firstName: true, lastName: true, email: true, profileImage: true },
            },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    res.json(classifieds);
  } catch (error) {
    console.error('Get my classifieds error:', error);
    res.status(500).json({ error: { message: 'Failed to get classifieds' } });
  }
});

// Get classifieds user has quoted on
router.get('/quoted', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const quotes = await prisma.classifiedQuote.findMany({
      where: { userId: req.user!.id },
      include: {
        classified: {
          include: {
            user: {
              select: { firstName: true, lastName: true, profileImage: true },
            },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    res.json(quotes);
  } catch (error) {
    console.error('Get quoted classifieds error:', error);
    res.status(500).json({ error: { message: 'Failed to get quoted classifieds' } });
  }
});

// Get classifieds user has shown interest in
router.get('/interested', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const interests = await prisma.classifiedInterest.findMany({
      where: { userId: req.user!.id },
      include: {
        classified: {
          include: {
            user: {
              select: { firstName: true, lastName: true, profileImage: true },
            },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    res.json(interests);
  } catch (error) {
    console.error('Get interested classifieds error:', error);
    res.status(500).json({ error: { message: 'Failed to get interested classifieds' } });
  }
});

// Get single classified
router.get('/:id', optionalAuth, async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    const classified = await prisma.classified.findFirst({
      where: {
        OR: [
          { id: parseInt(id) || 0 },
          { uuid: id },
        ],
      },
      include: {
        user: {
          select: { firstName: true, lastName: true, profileImage: true },
        },
        quotes: req.user ? {
          where: { userId: req.user.id },
        } : false,
        interests: req.user ? {
          where: { userId: req.user.id },
        } : false,
      },
    });

    if (!classified) {
      return res.status(404).json({ error: { message: 'Classified not found' } });
    }

    res.json(classified);
  } catch (error) {
    console.error('Get classified error:', error);
    res.status(500).json({ error: { message: 'Failed to get classified' } });
  }
});

// Create classified
router.post('/', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const { title, type, details, budget, timeline, address, images, documents } = req.body;

    const classified = await prisma.classified.create({
      data: {
        userId: req.user!.id,
        title,
        type,
        details,
        budget,
        timeline,
        address,
        images,
        documents,
      },
    });

    res.status(201).json(classified);
  } catch (error) {
    console.error('Create classified error:', error);
    res.status(500).json({ error: { message: 'Failed to create classified' } });
  }
});

// Update classified
router.put('/:id', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { title, type, details, budget, timeline, address, images, documents, status } = req.body;

    const classified = await prisma.classified.findUnique({
      where: { id: parseInt(id) },
    });

    if (!classified || classified.userId !== req.user!.id) {
      return res.status(403).json({ error: { message: 'Unauthorized' } });
    }

    const updated = await prisma.classified.update({
      where: { id: parseInt(id) },
      data: {
        title,
        type,
        details,
        budget,
        timeline,
        address,
        images,
        documents,
        status,
      },
    });

    res.json(updated);
  } catch (error) {
    console.error('Update classified error:', error);
    res.status(500).json({ error: { message: 'Failed to update classified' } });
  }
});

// Delete classified
router.delete('/:id', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    const classified = await prisma.classified.findUnique({
      where: { id: parseInt(id) },
    });

    if (!classified || classified.userId !== req.user!.id) {
      return res.status(403).json({ error: { message: 'Unauthorized' } });
    }

    await prisma.classified.delete({
      where: { id: parseInt(id) },
    });

    res.json({ message: 'Classified deleted successfully' });
  } catch (error) {
    console.error('Delete classified error:', error);
    res.status(500).json({ error: { message: 'Failed to delete classified' } });
  }
});

// Register interest in classified
router.post('/:id/interest', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    const interest = await prisma.classifiedInterest.create({
      data: {
        classifiedId: parseInt(id),
        userId: req.user!.id,
      },
    });

    res.status(201).json(interest);
  } catch (error: any) {
    if (error.code === 'P2002') {
      return res.status(400).json({ error: { message: 'Already registered interest' } });
    }
    console.error('Register interest error:', error);
    res.status(500).json({ error: { message: 'Failed to register interest' } });
  }
});

// Submit quote
router.post('/:id/quote', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { quote } = req.body;

    // Check if already quoted
    const existing = await prisma.classifiedQuote.findFirst({
      where: {
        classifiedId: parseInt(id),
        userId: req.user!.id,
      },
    });

    if (existing) {
      return res.status(400).json({ error: { message: 'Already submitted a quote' } });
    }

    const classifiedQuote = await prisma.classifiedQuote.create({
      data: {
        classifiedId: parseInt(id),
        userId: req.user!.id,
        quote,
      },
    });

    // Notify the classified owner
    const classified = await prisma.classified.findUnique({
      where: { id: parseInt(id) },
    });

    if (classified) {
      await prisma.notification.create({
        data: {
          type: 'quote_received',
          description: `You received a new quote on "${classified.title}"`,
          link: `/classifieds/${classified.uuid}`,
          actionedById: req.user!.id,
          actionedToId: classified.userId,
        },
      });
    }

    res.status(201).json(classifiedQuote);
  } catch (error) {
    console.error('Submit quote error:', error);
    res.status(500).json({ error: { message: 'Failed to submit quote' } });
  }
});

// Accept quote
router.put('/quotes/:quoteId/accept', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const { quoteId } = req.params;

    const quote = await prisma.classifiedQuote.findUnique({
      where: { id: parseInt(quoteId) },
      include: { classified: true },
    });

    if (!quote || quote.classified.userId !== req.user!.id) {
      return res.status(403).json({ error: { message: 'Unauthorized' } });
    }

    const updated = await prisma.classifiedQuote.update({
      where: { id: parseInt(quoteId) },
      data: { status: 'accepted' },
    });

    // Update classified status
    await prisma.classified.update({
      where: { id: quote.classifiedId },
      data: { status: 'closed' },
    });

    // Notify the trade
    await prisma.notification.create({
      data: {
        type: 'quote_accepted',
        description: `Your quote was accepted for "${quote.classified.title}"`,
        link: `/classifieds/${quote.classified.uuid}`,
        actionedById: req.user!.id,
        actionedToId: quote.userId,
      },
    });

    res.json(updated);
  } catch (error) {
    console.error('Accept quote error:', error);
    res.status(500).json({ error: { message: 'Failed to accept quote' } });
  }
});

// Reject quote
router.put('/quotes/:quoteId/reject', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const { quoteId } = req.params;

    const quote = await prisma.classifiedQuote.findUnique({
      where: { id: parseInt(quoteId) },
      include: { classified: true },
    });

    if (!quote || quote.classified.userId !== req.user!.id) {
      return res.status(403).json({ error: { message: 'Unauthorized' } });
    }

    const updated = await prisma.classifiedQuote.update({
      where: { id: parseInt(quoteId) },
      data: { status: 'rejected' },
    });

    res.json(updated);
  } catch (error) {
    console.error('Reject quote error:', error);
    res.status(500).json({ error: { message: 'Failed to reject quote' } });
  }
});

export default router;

