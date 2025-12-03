import { Router, Response } from 'express';
import prisma from '../../lib/prisma.js';
import { authenticate, AuthRequest, requireRole } from '../../middleware/auth.js';

const router = Router();

// All blog admin routes require authentication and ROLE_ADMIN
router.use(authenticate);
router.use(requireRole('ROLE_ADMIN'));

// ============================================
// BLOG CATEGORIES
// ============================================

// List all categories
router.get('/categories', async (req: AuthRequest, res: Response) => {
  try {
    const categories = await prisma.blogCategory.findMany({
      include: {
        _count: {
          select: { posts: true },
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

// Create category
router.post('/categories', async (req: AuthRequest, res: Response) => {
  try {
    const { name, description } = req.body;

    if (!name) {
      return res.status(400).json({ success: false, error: 'Category name is required' });
    }

    // Generate slug from name
    const slug = name.toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');

    // Check if slug exists
    const existing = await prisma.blogCategory.findUnique({ where: { slug } });
    if (existing) {
      return res.status(400).json({ success: false, error: 'Category with this name already exists' });
    }

    const category = await prisma.blogCategory.create({
      data: { name, slug, description },
    });

    // Log admin action
    await prisma.adminActivityLog.create({
      data: {
        userId: req.user!.id,
        action: 'CREATE_BLOG_CATEGORY',
        entityType: 'blog_category',
        entityId: category.id,
      },
    });

    res.status(201).json({ success: true, data: category });
  } catch (error) {
    console.error('Create blog category error:', error);
    res.status(500).json({ success: false, error: 'Failed to create category' });
  }
});

// Update category
router.put('/categories/:id', async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { name, description, isActive } = req.body;

    const updateData: any = {};
    if (name !== undefined) {
      updateData.name = name;
      updateData.slug = name.toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');
    }
    if (description !== undefined) updateData.description = description;
    if (isActive !== undefined) updateData.isActive = isActive;

    const category = await prisma.blogCategory.update({
      where: { id: parseInt(id) },
      data: updateData,
    });

    res.json({ success: true, data: category });
  } catch (error) {
    console.error('Update blog category error:', error);
    res.status(500).json({ success: false, error: 'Failed to update category' });
  }
});

// Delete category
router.delete('/categories/:id', async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    // Check if category has posts
    const postsCount = await prisma.blogPost.count({
      where: { categoryId: parseInt(id) },
    });

    if (postsCount > 0) {
      return res.status(400).json({ 
        success: false, 
        error: `Cannot delete category with ${postsCount} posts. Please move or delete posts first.` 
      });
    }

    await prisma.blogCategory.delete({ where: { id: parseInt(id) } });

    res.json({ success: true, message: 'Category deleted successfully' });
  } catch (error) {
    console.error('Delete blog category error:', error);
    res.status(500).json({ success: false, error: 'Failed to delete category' });
  }
});

// ============================================
// BLOG POSTS
// ============================================

// List all posts with filtering
router.get('/posts', async (req: AuthRequest, res: Response) => {
  try {
    const { 
      page = '1', 
      limit = '20', 
      search,
      status,
      categoryId,
      sortBy = 'createdAt',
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

    if (categoryId) {
      where.categoryId = parseInt(categoryId as string);
    }

    const orderBy: any = {};
    orderBy[sortBy as string] = sortOrder;

    const [posts, total] = await Promise.all([
      prisma.blogPost.findMany({
        where,
        skip,
        take: parseInt(limit as string),
        include: {
          author: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              profileImage: true,
            },
          },
          category: {
            select: {
              id: true,
              name: true,
              slug: true,
            },
          },
        },
        orderBy,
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
    console.error('List blog posts error:', error);
    res.status(500).json({ success: false, error: 'Failed to list posts' });
  }
});

// Get single post
router.get('/posts/:id', async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    const post = await prisma.blogPost.findUnique({
      where: { id: parseInt(id) },
      include: {
        author: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            profileImage: true,
          },
        },
        category: true,
      },
    });

    if (!post) {
      return res.status(404).json({ success: false, error: 'Post not found' });
    }

    res.json({ success: true, data: post });
  } catch (error) {
    console.error('Get blog post error:', error);
    res.status(500).json({ success: false, error: 'Failed to get post' });
  }
});

// Create post
router.post('/posts', async (req: AuthRequest, res: Response) => {
  try {
    const {
      title,
      content,
      excerpt,
      featuredImage,
      status = 'DRAFT',
      categoryId,
      tags,
      metaTitle,
      metaDescription,
    } = req.body;

    if (!title || !content) {
      return res.status(400).json({ success: false, error: 'Title and content are required' });
    }

    // Generate slug from title
    let slug = title.toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');

    // Ensure unique slug
    const existingSlug = await prisma.blogPost.findUnique({ where: { slug } });
    if (existingSlug) {
      slug = `${slug}-${Date.now()}`;
    }

    const post = await prisma.blogPost.create({
      data: {
        title,
        slug,
        content,
        excerpt,
        featuredImage,
        status,
        categoryId: categoryId ? parseInt(categoryId) : null,
        tags,
        metaTitle,
        metaDescription,
        authorId: req.user!.id,
        publishedAt: status === 'PUBLISHED' ? new Date() : null,
      },
      include: {
        author: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
          },
        },
        category: true,
      },
    });

    // Log admin action
    await prisma.adminActivityLog.create({
      data: {
        userId: req.user!.id,
        action: 'CREATE_BLOG_POST',
        entityType: 'blog_post',
        entityId: post.id,
        details: { title, status },
      },
    });

    res.status(201).json({ success: true, data: post });
  } catch (error) {
    console.error('Create blog post error:', error);
    res.status(500).json({ success: false, error: 'Failed to create post' });
  }
});

// Update post
router.put('/posts/:id', async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const {
      title,
      content,
      excerpt,
      featuredImage,
      status,
      categoryId,
      tags,
      metaTitle,
      metaDescription,
    } = req.body;

    const existingPost = await prisma.blogPost.findUnique({ where: { id: parseInt(id) } });
    if (!existingPost) {
      return res.status(404).json({ success: false, error: 'Post not found' });
    }

    const updateData: any = {};
    if (title !== undefined) {
      updateData.title = title;
      // Update slug only if title changed
      if (title !== existingPost.title) {
        let slug = title.toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/(^-|-$)/g, '');
        const existingSlug = await prisma.blogPost.findFirst({ 
          where: { slug, id: { not: parseInt(id) } } 
        });
        if (existingSlug) {
          slug = `${slug}-${Date.now()}`;
        }
        updateData.slug = slug;
      }
    }
    if (content !== undefined) updateData.content = content;
    if (excerpt !== undefined) updateData.excerpt = excerpt;
    if (featuredImage !== undefined) updateData.featuredImage = featuredImage;
    if (status !== undefined) {
      updateData.status = status;
      // Set publishedAt when first published
      if (status === 'PUBLISHED' && !existingPost.publishedAt) {
        updateData.publishedAt = new Date();
      }
    }
    if (categoryId !== undefined) updateData.categoryId = categoryId ? parseInt(categoryId) : null;
    if (tags !== undefined) updateData.tags = tags;
    if (metaTitle !== undefined) updateData.metaTitle = metaTitle;
    if (metaDescription !== undefined) updateData.metaDescription = metaDescription;

    const post = await prisma.blogPost.update({
      where: { id: parseInt(id) },
      data: updateData,
      include: {
        author: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
          },
        },
        category: true,
      },
    });

    // Log admin action
    await prisma.adminActivityLog.create({
      data: {
        userId: req.user!.id,
        action: 'UPDATE_BLOG_POST',
        entityType: 'blog_post',
        entityId: parseInt(id),
        details: { updatedFields: Object.keys(updateData) },
      },
    });

    res.json({ success: true, data: post });
  } catch (error) {
    console.error('Update blog post error:', error);
    res.status(500).json({ success: false, error: 'Failed to update post' });
  }
});

// Delete post
router.delete('/posts/:id', async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    await prisma.blogPost.delete({ where: { id: parseInt(id) } });

    // Log admin action
    await prisma.adminActivityLog.create({
      data: {
        userId: req.user!.id,
        action: 'DELETE_BLOG_POST',
        entityType: 'blog_post',
        entityId: parseInt(id),
      },
    });

    res.json({ success: true, message: 'Post deleted successfully' });
  } catch (error) {
    console.error('Delete blog post error:', error);
    res.status(500).json({ success: false, error: 'Failed to delete post' });
  }
});

// Publish/unpublish post
router.post('/posts/:id/publish', async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { publish } = req.body;

    const post = await prisma.blogPost.update({
      where: { id: parseInt(id) },
      data: {
        status: publish ? 'PUBLISHED' : 'DRAFT',
        publishedAt: publish ? new Date() : null,
      },
    });

    // Log admin action
    await prisma.adminActivityLog.create({
      data: {
        userId: req.user!.id,
        action: publish ? 'PUBLISH_BLOG_POST' : 'UNPUBLISH_BLOG_POST',
        entityType: 'blog_post',
        entityId: parseInt(id),
      },
    });

    res.json({ success: true, data: post });
  } catch (error) {
    console.error('Publish blog post error:', error);
    res.status(500).json({ success: false, error: 'Failed to update post status' });
  }
});

export default router;

