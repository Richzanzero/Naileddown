import { Router, Response } from 'express';
import prisma from '../../lib/prisma.js';
import { authenticate, AuthRequest, requireRole } from '../../middleware/auth.js';

const router = Router();

// All pages admin routes require authentication and ROLE_ADMIN
router.use(authenticate);
router.use(requireRole('ROLE_ADMIN'));

// Available page types
const PAGE_TYPES = [
  { value: 'terms', label: 'Terms & Conditions' },
  { value: 'privacy', label: 'Privacy Policy' },
  { value: 'cookies', label: 'Cookie Policy' },
  { value: 'about', label: 'About Us' },
  { value: 'faq', label: 'FAQ' },
  { value: 'contact', label: 'Contact' },
  { value: 'help', label: 'Help Centre' },
  { value: 'refund', label: 'Refund Policy' },
  { value: 'accessibility', label: 'Accessibility Statement' },
  { value: 'data-protection', label: 'Data Protection' },
  { value: 'modern-slavery', label: 'Modern Slavery Statement' },
  { value: 'complaints', label: 'Complaints Procedure' },
  { value: 'other', label: 'Other' },
];

// Get available page types
router.get('/types', async (req: AuthRequest, res: Response) => {
  res.json({ success: true, data: PAGE_TYPES });
});

// List all content pages
router.get('/', async (req: AuthRequest, res: Response) => {
  try {
    const { 
      page = '1', 
      limit = '20', 
      search,
      status,
      pageType,
      sortBy = 'updatedAt',
      sortOrder = 'desc'
    } = req.query;
    
    const skip = (parseInt(page as string) - 1) * parseInt(limit as string);

    const where: any = {};

    if (search) {
      where.OR = [
        { title: { contains: search as string, mode: 'insensitive' } },
        { content: { contains: search as string, mode: 'insensitive' } },
      ];
    }

    if (status) {
      where.status = status;
    }

    if (pageType) {
      where.pageType = pageType;
    }

    const orderBy: any = {};
    orderBy[sortBy as string] = sortOrder;

    const [pages, total] = await Promise.all([
      prisma.contentPage.findMany({
        where,
        skip,
        take: parseInt(limit as string),
        include: {
          lastEditedBy: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
            },
          },
          _count: {
            select: { revisions: true },
          },
        },
        orderBy,
      }),
      prisma.contentPage.count({ where }),
    ]);

    res.json({
      success: true,
      data: pages,
      meta: {
        total,
        page: parseInt(page as string),
        limit: parseInt(limit as string),
        totalPages: Math.ceil(total / parseInt(limit as string)),
      },
    });
  } catch (error) {
    console.error('List content pages error:', error);
    res.status(500).json({ success: false, error: 'Failed to list pages' });
  }
});

// Get single page
router.get('/:id', async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    const page = await prisma.contentPage.findUnique({
      where: { id: parseInt(id) },
      include: {
        lastEditedBy: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
          },
        },
        revisions: {
          orderBy: { version: 'desc' },
          take: 10,
        },
      },
    });

    if (!page) {
      return res.status(404).json({ success: false, error: 'Page not found' });
    }

    res.json({ success: true, data: page });
  } catch (error) {
    console.error('Get content page error:', error);
    res.status(500).json({ success: false, error: 'Failed to get page' });
  }
});

// Get page by slug (for public access check)
router.get('/by-slug/:slug', async (req: AuthRequest, res: Response) => {
  try {
    const { slug } = req.params;

    const page = await prisma.contentPage.findUnique({
      where: { slug },
      include: {
        lastEditedBy: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
          },
        },
      },
    });

    if (!page) {
      return res.status(404).json({ success: false, error: 'Page not found' });
    }

    res.json({ success: true, data: page });
  } catch (error) {
    console.error('Get content page by slug error:', error);
    res.status(500).json({ success: false, error: 'Failed to get page' });
  }
});

// Create page
router.post('/', async (req: AuthRequest, res: Response) => {
  try {
    const {
      title,
      content,
      pageType,
      status = 'DRAFT',
      metaTitle,
      metaDescription,
    } = req.body;

    if (!title || !content || !pageType) {
      return res.status(400).json({ 
        success: false, 
        error: 'Title, content, and page type are required' 
      });
    }

    // Generate slug from title
    let slug = title.toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');

    // Ensure unique slug
    const existingSlug = await prisma.contentPage.findUnique({ where: { slug } });
    if (existingSlug) {
      slug = `${slug}-${Date.now()}`;
    }

    const page = await prisma.contentPage.create({
      data: {
        title,
        slug,
        content,
        pageType,
        status,
        metaTitle,
        metaDescription,
        lastEditedById: req.user!.id,
        publishedAt: status === 'PUBLISHED' ? new Date() : null,
      },
      include: {
        lastEditedBy: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
          },
        },
      },
    });

    // Create initial revision
    await prisma.contentPageRevision.create({
      data: {
        pageId: page.id,
        content,
        version: 1,
        editedById: req.user!.id,
        editNote: 'Initial creation',
      },
    });

    // Log admin action
    await prisma.adminActivityLog.create({
      data: {
        userId: req.user!.id,
        action: 'CREATE_CONTENT_PAGE',
        entityType: 'content_page',
        entityId: page.id,
        details: { title, pageType, status },
      },
    });

    res.status(201).json({ success: true, data: page });
  } catch (error) {
    console.error('Create content page error:', error);
    res.status(500).json({ success: false, error: 'Failed to create page' });
  }
});

// Update page
router.put('/:id', async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const {
      title,
      content,
      pageType,
      status,
      metaTitle,
      metaDescription,
      editNote,
    } = req.body;

    const existingPage = await prisma.contentPage.findUnique({ where: { id: parseInt(id) } });
    if (!existingPage) {
      return res.status(404).json({ success: false, error: 'Page not found' });
    }

    const updateData: any = {
      lastEditedById: req.user!.id,
    };

    if (title !== undefined) {
      updateData.title = title;
      // Update slug only if title changed
      if (title !== existingPage.title) {
        let slug = title.toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/(^-|-$)/g, '');
        const existingSlug = await prisma.contentPage.findFirst({ 
          where: { slug, id: { not: parseInt(id) } } 
        });
        if (existingSlug) {
          slug = `${slug}-${Date.now()}`;
        }
        updateData.slug = slug;
      }
    }
    if (pageType !== undefined) updateData.pageType = pageType;
    if (status !== undefined) {
      updateData.status = status;
      if (status === 'PUBLISHED' && !existingPage.publishedAt) {
        updateData.publishedAt = new Date();
      }
    }
    if (metaTitle !== undefined) updateData.metaTitle = metaTitle;
    if (metaDescription !== undefined) updateData.metaDescription = metaDescription;

    // If content changed, increment version and create revision
    if (content !== undefined && content !== existingPage.content) {
      updateData.content = content;
      updateData.version = existingPage.version + 1;

      // Create revision
      await prisma.contentPageRevision.create({
        data: {
          pageId: parseInt(id),
          content,
          version: existingPage.version + 1,
          editedById: req.user!.id,
          editNote: editNote || null,
        },
      });
    }

    const page = await prisma.contentPage.update({
      where: { id: parseInt(id) },
      data: updateData,
      include: {
        lastEditedBy: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
          },
        },
      },
    });

    // Log admin action
    await prisma.adminActivityLog.create({
      data: {
        userId: req.user!.id,
        action: 'UPDATE_CONTENT_PAGE',
        entityType: 'content_page',
        entityId: parseInt(id),
        details: { updatedFields: Object.keys(updateData), newVersion: page.version },
      },
    });

    res.json({ success: true, data: page });
  } catch (error) {
    console.error('Update content page error:', error);
    res.status(500).json({ success: false, error: 'Failed to update page' });
  }
});

// Delete page
router.delete('/:id', async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    // Delete revisions first
    await prisma.contentPageRevision.deleteMany({ where: { pageId: parseInt(id) } });
    
    // Delete page
    await prisma.contentPage.delete({ where: { id: parseInt(id) } });

    // Log admin action
    await prisma.adminActivityLog.create({
      data: {
        userId: req.user!.id,
        action: 'DELETE_CONTENT_PAGE',
        entityType: 'content_page',
        entityId: parseInt(id),
      },
    });

    res.json({ success: true, message: 'Page deleted successfully' });
  } catch (error) {
    console.error('Delete content page error:', error);
    res.status(500).json({ success: false, error: 'Failed to delete page' });
  }
});

// Get page revisions
router.get('/:id/revisions', async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    const revisions = await prisma.contentPageRevision.findMany({
      where: { pageId: parseInt(id) },
      orderBy: { version: 'desc' },
    });

    res.json({ success: true, data: revisions });
  } catch (error) {
    console.error('Get page revisions error:', error);
    res.status(500).json({ success: false, error: 'Failed to get revisions' });
  }
});

// Restore page to a specific revision
router.post('/:id/revisions/:revisionId/restore', async (req: AuthRequest, res: Response) => {
  try {
    const { id, revisionId } = req.params;

    const revision = await prisma.contentPageRevision.findFirst({
      where: { 
        id: parseInt(revisionId),
        pageId: parseInt(id),
      },
    });

    if (!revision) {
      return res.status(404).json({ success: false, error: 'Revision not found' });
    }

    const currentPage = await prisma.contentPage.findUnique({ where: { id: parseInt(id) } });
    if (!currentPage) {
      return res.status(404).json({ success: false, error: 'Page not found' });
    }

    // Update page with revision content
    const page = await prisma.contentPage.update({
      where: { id: parseInt(id) },
      data: {
        content: revision.content,
        version: currentPage.version + 1,
        lastEditedById: req.user!.id,
      },
    });

    // Create new revision for the restore
    await prisma.contentPageRevision.create({
      data: {
        pageId: parseInt(id),
        content: revision.content,
        version: page.version,
        editedById: req.user!.id,
        editNote: `Restored from version ${revision.version}`,
      },
    });

    // Log admin action
    await prisma.adminActivityLog.create({
      data: {
        userId: req.user!.id,
        action: 'RESTORE_CONTENT_PAGE_REVISION',
        entityType: 'content_page',
        entityId: parseInt(id),
        details: { restoredFromVersion: revision.version, newVersion: page.version },
      },
    });

    res.json({ success: true, data: page });
  } catch (error) {
    console.error('Restore page revision error:', error);
    res.status(500).json({ success: false, error: 'Failed to restore revision' });
  }
});

// Publish/unpublish page
router.post('/:id/publish', async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { publish } = req.body;

    const page = await prisma.contentPage.update({
      where: { id: parseInt(id) },
      data: {
        status: publish ? 'PUBLISHED' : 'DRAFT',
        publishedAt: publish ? new Date() : null,
        lastEditedById: req.user!.id,
      },
    });

    // Log admin action
    await prisma.adminActivityLog.create({
      data: {
        userId: req.user!.id,
        action: publish ? 'PUBLISH_CONTENT_PAGE' : 'UNPUBLISH_CONTENT_PAGE',
        entityType: 'content_page',
        entityId: parseInt(id),
      },
    });

    res.json({ success: true, data: page });
  } catch (error) {
    console.error('Publish content page error:', error);
    res.status(500).json({ success: false, error: 'Failed to update page status' });
  }
});

export default router;

