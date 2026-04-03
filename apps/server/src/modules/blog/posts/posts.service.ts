import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../../../prisma/prisma.service';
import { CreatePostDto, UpdatePostDto, PostListQueryDto } from './dto';
import { slugify } from '@admin/shared';

// Post status constants
const PostStatus = {
  DRAFT: 'DRAFT',
  PUBLISHED: 'PUBLISHED',
  ARCHIVED: 'ARCHIVED',
} as const;

@Injectable()
export class PostsService {
  constructor(private prisma: PrismaService) {}

  async findAll(query: PostListQueryDto) {
    const { page = 1, limit = 20, status, categoryId, tagId, authorId, search } = query;
    const skip = (page - 1) * limit;

    const where: any = {};

    if (status) {
      where.status = status;
    }

    if (categoryId) {
      where.categoryId = categoryId;
    }

    if (tagId) {
      where.tags = { some: { tagId } };
    }

    if (authorId) {
      where.authorId = authorId;
    }

    if (search) {
      where.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { excerpt: { contains: search, mode: 'insensitive' } },
      ];
    }

    const [data, total] = await Promise.all([
      this.prisma.post.findMany({
        where,
        skip,
        take: limit,
        include: {
          author: { select: { id: true, email: true, firstName: true, lastName: true } },
          category: true,
          tags: { include: { tag: true } },
        },
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.post.count({ where }),
    ]);

    return {
      data: data.map((post) => ({
        ...post,
        tags: post.tags.map((pt) => pt.tag),
      })),
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findOne(id: string) {
    const post = await this.prisma.post.findUnique({
      where: { id },
      include: {
        author: { select: { id: true, email: true, firstName: true, lastName: true } },
        category: true,
        tags: { include: { tag: true } },
      },
    });

    if (!post) {
      throw new NotFoundException('Post not found');
    }

    return {
      ...post,
      tags: post.tags.map((pt) => pt.tag),
    };
  }

  async findBySlug(slug: string) {
    const post = await this.prisma.post.findUnique({
      where: { slug },
      include: {
        author: { select: { id: true, email: true, firstName: true, lastName: true } },
        category: true,
        tags: { include: { tag: true } },
      },
    });

    if (!post) {
      throw new NotFoundException('Post not found');
    }

    return {
      ...post,
      tags: post.tags.map((pt) => pt.tag),
    };
  }

  async create(dto: CreatePostDto, authorId: string) {
    // Generate unique slug
    let slug = slugify(dto.title);
    const existingSlug = await this.prisma.post.findUnique({ where: { slug } });
    if (existingSlug) {
      slug = `${slug}-${Date.now()}`;
    }

    const post = await this.prisma.post.create({
      data: {
        title: dto.title,
        slug,
        excerpt: dto.excerpt,
        content: dto.content,
        featuredImage: dto.featuredImage,
        status: dto.status || PostStatus.DRAFT,
        publishedAt: dto.status === PostStatus.PUBLISHED ? new Date() : undefined,
        authorId,
        categoryId: dto.categoryId,
        tags: dto.tagIds
          ? {
              create: dto.tagIds.map((tagId) => ({ tagId })),
            }
          : undefined,
      },
      include: {
        author: { select: { id: true, email: true, firstName: true, lastName: true } },
        category: true,
        tags: { include: { tag: true } },
      },
    });

    return {
      ...post,
      tags: post.tags.map((pt) => pt.tag),
    };
  }

  async update(id: string, dto: UpdatePostDto, userId: string, userRole: string) {
    const post = await this.prisma.post.findUnique({ where: { id } });

    if (!post) {
      throw new NotFoundException('Post not found');
    }

    // Check ownership (editors can only update their own posts)
    if (userRole !== 'ADMIN' && post.authorId !== userId) {
      throw new ForbiddenException('You can only update your own posts');
    }

    // Generate new slug if title changed
    let slug = post.slug;
    if (dto.title && dto.title !== post.title) {
      slug = slugify(dto.title);
      const existingSlug = await this.prisma.post.findUnique({ where: { slug } });
      if (existingSlug && existingSlug.id !== id) {
        slug = `${slug}-${Date.now()}`;
      }
    }

    // Handle status change to published
    let publishedAt = post.publishedAt;
    if (dto.status === PostStatus.PUBLISHED && post.status !== PostStatus.PUBLISHED) {
      publishedAt = new Date();
    }

    // Update tags if provided
    if (dto.tagIds !== undefined) {
      await this.prisma.postTag.deleteMany({ where: { postId: id } });
    }

    const updatedPost = await this.prisma.post.update({
      where: { id },
      data: {
        title: dto.title,
        slug,
        excerpt: dto.excerpt,
        content: dto.content,
        featuredImage: dto.featuredImage,
        status: dto.status,
        publishedAt,
        categoryId: dto.categoryId,
        ...(dto.tagIds !== undefined && dto.tagIds.length > 0
          ? {
              tags: {
                create: dto.tagIds.map((tagId) => ({ tagId })),
              },
            }
          : {}),
      },
      include: {
        author: { select: { id: true, email: true, firstName: true, lastName: true } },
        category: true,
        tags: { include: { tag: true } },
      },
    });

    return {
      ...updatedPost,
      tags: updatedPost.tags.map((pt) => pt.tag),
    };
  }

  async remove(id: string, userId: string, userRole: string) {
    const post = await this.prisma.post.findUnique({ where: { id } });

    if (!post) {
      throw new NotFoundException('Post not found');
    }

    if (userRole !== 'ADMIN' && post.authorId !== userId) {
      throw new ForbiddenException('You can only delete your own posts');
    }

    await this.prisma.post.delete({ where: { id } });

    return { message: 'Post deleted successfully' };
  }

  async publish(id: string, userId: string, userRole: string) {
    const post = await this.prisma.post.findUnique({ where: { id } });

    if (!post) {
      throw new NotFoundException('Post not found');
    }

    if (userRole !== 'ADMIN' && post.authorId !== userId) {
      throw new ForbiddenException('You can only publish your own posts');
    }

    const updatedPost = await this.prisma.post.update({
      where: { id },
      data: { status: PostStatus.PUBLISHED, publishedAt: new Date() },
      include: {
        author: { select: { id: true, email: true, firstName: true, lastName: true } },
        category: true,
        tags: { include: { tag: true } },
      },
    });

    return {
      ...updatedPost,
      tags: updatedPost.tags.map((pt) => pt.tag),
    };
  }

  async archive(id: string, userId: string, userRole: string) {
    const post = await this.prisma.post.findUnique({ where: { id } });

    if (!post) {
      throw new NotFoundException('Post not found');
    }

    if (userRole !== 'ADMIN' && post.authorId !== userId) {
      throw new ForbiddenException('You can only archive your own posts');
    }

    const updatedPost = await this.prisma.post.update({
      where: { id },
      data: { status: PostStatus.ARCHIVED },
      include: {
        author: { select: { id: true, email: true, firstName: true, lastName: true } },
        category: true,
        tags: { include: { tag: true } },
      },
    });

    return {
      ...updatedPost,
      tags: updatedPost.tags.map((pt) => pt.tag),
    };
  }
}
