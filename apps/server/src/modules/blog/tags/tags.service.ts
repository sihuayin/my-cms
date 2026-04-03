import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../../prisma/prisma.service';
import { CreateTagDto, UpdateTagDto } from './dto';
import { slugify } from '@admin/shared';

@Injectable()
export class TagsService {
  constructor(private prisma: PrismaService) {}

  async findAll() {
    return this.prisma.tag.findMany({
      include: {
        creator: { select: { id: true, email: true, firstName: true, lastName: true } },
        _count: { select: { posts: true } },
      },
      orderBy: { name: 'asc' },
    });
  }

  async findOne(id: string) {
    const tag = await this.prisma.tag.findUnique({
      where: { id },
      include: {
        creator: { select: { id: true, email: true, firstName: true, lastName: true } },
        _count: { select: { posts: true } },
      },
    });

    if (!tag) {
      throw new NotFoundException('Tag not found');
    }

    return tag;
  }

  async findBySlug(slug: string) {
    const tag = await this.prisma.tag.findUnique({
      where: { slug },
      include: {
        creator: { select: { id: true, email: true, firstName: true, lastName: true } },
        _count: { select: { posts: true } },
      },
    });

    if (!tag) {
      throw new NotFoundException('Tag not found');
    }

    return tag;
  }

  async create(dto: CreateTagDto, creatorId: string) {
    let slug = dto.slug || slugify(dto.name);

    const existingSlug = await this.prisma.tag.findUnique({ where: { slug } });
    if (existingSlug) {
      throw new BadRequestException('Slug already in use');
    }

    const existingName = await this.prisma.tag.findUnique({ where: { name: dto.name } });
    if (existingName) {
      throw new BadRequestException('Tag name already in use');
    }

    return this.prisma.tag.create({
      data: { name: dto.name, slug, creatorId },
      include: {
        creator: { select: { id: true, email: true, firstName: true, lastName: true } },
      },
    });
  }

  async update(id: string, dto: UpdateTagDto) {
    const tag = await this.prisma.tag.findUnique({ where: { id } });

    if (!tag) {
      throw new NotFoundException('Tag not found');
    }

    let slug = dto.slug || tag.slug;
    if (dto.name && dto.name !== tag.name) {
      const existingName = await this.prisma.tag.findUnique({ where: { name: dto.name } });
      if (existingName) {
        throw new BadRequestException('Tag name already in use');
      }
    }

    if (dto.slug && dto.slug !== tag.slug) {
      const existingSlug = await this.prisma.tag.findUnique({ where: { slug: dto.slug } });
      if (existingSlug) {
        throw new BadRequestException('Slug already in use');
      }
      slug = dto.slug;
    }

    return this.prisma.tag.update({
      where: { id },
      data: { name: dto.name, slug },
      include: {
        creator: { select: { id: true, email: true, firstName: true, lastName: true } },
      },
    });
  }

  async remove(id: string) {
    const tag = await this.prisma.tag.findUnique({
      where: { id },
      include: { _count: { select: { posts: true } } },
    });

    if (!tag) {
      throw new NotFoundException('Tag not found');
    }

    if (tag._count.posts > 0) {
      throw new BadRequestException('Cannot delete tag with existing posts');
    }

    await this.prisma.tag.delete({ where: { id } });

    return { message: 'Tag deleted successfully' };
  }
}
