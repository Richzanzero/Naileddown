import { Router, Response, Request } from 'express';
import prisma from '../lib/prisma.js';

const router = Router();

// ============================================
// PUBLIC BLOG POSTS
// ============================================

// List published blog posts
router.get('/blog', async (req: Request, res: Response) => {
  try {
    const { 
      page = '1', 
      limit = '12',
      categorySlug,
      tag,
    } = req.query;
    
    const skip = (parseInt(page as string) - 1) * parseInt(limit as string);

    const where: any = {
      status: 'PUBLISHED',
    };

    if (categorySlug) {
      where.category = { slug: categorySlug };
    }

    if (tag) {
      where.tags = { array_contains: [tag] };
    }

    const [posts, total] = await Promise.all([
      prisma.blogPost.findMany({
        where,
        skip,
        take: parseInt(limit as string),
        select: {
          id: true,
          uuid: true,
          title: true,
          slug: true,
          excerpt: true,
          featuredImage: true,
          tags: true,
          viewCount: true,
          publishedAt: true,
          author: {
            select: {
              firstName: true,
              lastName: true,
              profileImage: true,
            },
          },
          category: {
            select: {
              name: true,
              slug: true,
            },
          },
        },
        orderBy: { publishedAt: 'desc' },
      }),
      prisma.blogPost.count({ where }),
    ]);

    res.json({
      success: true,
      data: posts,
      meta: {
        total,
        page: parseInt(page as string),
        limit: parseInt(limit as string),
        totalPages: Math.ceil(total / parseInt(limit as string)),
      },
    });
  } catch (error) {
    console.error('List public blog posts error:', error);
    res.status(500).json({ success: false, error: 'Failed to list blog posts' });
  }
});

// Get single published blog post by slug
router.get('/blog/:slug', async (req: Request, res: Response) => {
  try {
    const { slug } = req.params;

    const post = await prisma.blogPost.findFirst({
      where: {
        slug,
        status: 'PUBLISHED',
      },
      include: {
        author: {
          select: {
            firstName: true,
            lastName: true,
            profileImage: true,
          },
        },
        category: {
          select: {
            name: true,
            slug: true,
          },
        },
      },
    });

    if (!post) {
      return res.status(404).json({ success: false, error: 'Post not found' });
    }

    // Increment view count
    await prisma.blogPost.update({
      where: { id: post.id },
      data: { viewCount: { increment: 1 } },
    });

    res.json({ success: true, data: post });
  } catch (error) {
    console.error('Get public blog post error:', error);
    res.status(500).json({ success: false, error: 'Failed to get blog post' });
  }
});

// Get blog categories
router.get('/blog-categories', async (req: Request, res: Response) => {
  try {
    const categories = await prisma.blogCategory.findMany({
      where: { isActive: true },
      include: {
        _count: {
          select: { 
            posts: {
              where: { status: 'PUBLISHED' },
            } as any,
          },
        },
      },
      orderBy: { name: 'asc' },
    });

    res.json({ success: true, data: categories });
  } catch (error) {
    console.error('List blog categories error:', error);
    res.status(500).json({ success: false, error: 'Failed to list categories' });
  }
});

// ============================================
// PUBLIC CONTENT PAGES
// ============================================

// Get published content page by slug
router.get('/pages/:slug', async (req: Request, res: Response) => {
  try {
    const { slug } = req.params;

    const page = await prisma.contentPage.findFirst({
      where: {
        slug,
        status: 'PUBLISHED',
      },
      select: {
        id: true,
        uuid: true,
        title: true,
        slug: true,
        content: true,
        pageType: true,
        metaTitle: true,
        metaDescription: true,
        publishedAt: true,
        updatedAt: true,
      },
    });

    if (!page) {
      return res.status(404).json({ success: false, error: 'Page not found' });
    }

    res.json({ success: true, data: page });
  } catch (error) {
    console.error('Get public content page error:', error);
    res.status(500).json({ success: false, error: 'Failed to get page' });
  }
});

// Get page by type (e.g., terms, privacy)
router.get('/pages/type/:type', async (req: Request, res: Response) => {
  try {
    const { type } = req.params;

    const page = await prisma.contentPage.findFirst({
      where: {
        pageType: type,
        status: 'PUBLISHED',
      },
      select: {
        id: true,
        uuid: true,
        title: true,
        slug: true,
        content: true,
        pageType: true,
        metaTitle: true,
        metaDescription: true,
        publishedAt: true,
        updatedAt: true,
      },
      orderBy: { updatedAt: 'desc' },
    });

    if (!page) {
      return res.status(404).json({ success: false, error: 'Page not found' });
    }

    res.json({ success: true, data: page });
  } catch (error) {
    console.error('Get content page by type error:', error);
    res.status(500).json({ success: false, error: 'Failed to get page' });
  }
});

// ============================================
// PUBLIC SITE SETTINGS
// ============================================

// Get public site settings
router.get('/settings', async (req: Request, res: Response) => {
  try {
    const settings = await prisma.siteSetting.findMany({
      where: { isPublic: true },
      select: {
        key: true,
        value: true,
        type: true,
      },
    });

    // Convert to key-value object
    const settingsMap = settings.reduce((acc: any, setting) => {
      acc[setting.key] = setting.type === 'json' 
        ? JSON.parse(setting.value) 
        : setting.type === 'boolean'
        ? setting.value === 'true'
        : setting.type === 'number'
        ? Number(setting.value)
        : setting.value;
      return acc;
    }, {});

    res.json({ success: true, data: settingsMap });
  } catch (error) {
    console.error('Get public settings error:', error);
    res.status(500).json({ success: false, error: 'Failed to get settings' });
  }
});

// ============================================
// PUBLIC SOCIAL MEDIA LINKS
// ============================================

// Get active social media links (public info only)
router.get('/social-links', async (req: Request, res: Response) => {
  try {
    const configs = await prisma.socialMediaConfig.findMany({
      where: { isActive: true },
      select: {
        platform: true,
        displayName: true,
        profileUrl: true,
      },
      orderBy: { platform: 'asc' },
    });

    res.json({ success: true, data: configs });
  } catch (error) {
    console.error('Get social links error:', error);
    res.status(500).json({ success: false, error: 'Failed to get social links' });
  }
});

export default router;

