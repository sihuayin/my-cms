import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../../prisma/prisma.service';
import { CreateCategoryDto, UpdateCategoryDto } from './dto';
import { slugify } from '@admin/shared';

@Injectable()
export class CategoriesService {
  constructor(private prisma: PrismaService) {}

  async findAll() {
    return this.prisma.category.findMany({
      include: {
        creator: { select: { id: true, email: true, firstName: true, lastName: true } },
        _count: { select: { posts: true } },
      },
      orderBy: { name: 'asc' },
    });
  }

  async findOne(id: string) {
    const category = await this.prisma.category.findUnique({
      where: { id },
      include: {
        creator: { select: { id: true, email: true, firstName: true, lastName: true } },
        _count: { select: { posts: true } },
      },
    });

    if (!category) {
      throw new NotFoundException('Category not found');
    }

    return category;
  }

  async findBySlug(slug: string) {
    const category = await this.prisma.category.findUnique({
      where: { slug },
      include: {
        creator: { select: { id: true, email: true, firstName: true, lastName: true } },
        _count: { select: { posts: true } },
      },
    });

    if (!category) {
      throw new NotFoundException('Category not found');
    }

    return category;
  }

  async create(dto: CreateCategoryDto, creatorId: string) {
    let slug = dto.slug || slugify(dto.name);

    const existingSlug = await this.prisma.category.findUnique({ where: { slug } });
    if (existingSlug) {
      throw new BadRequestException('Slug already in use');
    }

    const existingName = await this.prisma.category.findUnique({ where: { name: dto.name } });
    if (existingName) {
      throw new BadRequestException('Category name already in use');
    }

    return this.prisma.category.create({
      data: {
        name: dto.name,
        slug,
        description: dto.description,
        creatorId,
      },
      include: {
        creator: { select: { id: true, email: true, firstName: true, lastName: true } },
      },
    });
  }

  async update(id: string, dto: UpdateCategoryDto) {
    const category = await this.prisma.category.findUnique({ where: { id } });

    if (!category) {
      throw new NotFoundException('Category not found');
    }

    let slug = dto.slug || category.slug;
    if (dto.name && dto.name !== category.name) {
      const existingName = await this.prisma.category.findUnique({ where: { name: dto.name } });
      if (existingName) {
        throw new BadRequestException('Category name already in use');
      }
    }

    if (dto.slug && dto.slug !== category.slug) {
      const existingSlug = await this.prisma.category.findUnique({ where: { slug: dto.slug } });
      if (existingSlug) {
        throw new BadRequestException('Slug already in use');
      }
      slug = dto.slug;
    }

    return this.prisma.category.update({
      where: { id },
      data: {
        name: dto.name,
        slug,
        description: dto.description,
      },
      include: {
        creator: { select: { id: true, email: true, firstName: true, lastName: true } },
      },
    });
  }

  async remove(id: string) {
    const category = await this.prisma.category.findUnique({
      where: { id },
      include: { _count: { select: { posts: true } } },
    });

    if (!category) {
      throw new NotFoundException('Category not found');
    }

    if (category._count.posts > 0) {
      throw new BadRequestException('Cannot delete category with existing posts');
    }

    await this.prisma.category.delete({ where: { id } });

    return { message: 'Category deleted successfully' };
  }
}
