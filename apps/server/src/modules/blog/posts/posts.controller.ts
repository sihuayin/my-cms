import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { PostsService } from './posts.service';
import { CreatePostDto, UpdatePostDto, PostListQueryDto } from './dto';
import { JwtAuthGuard, RolesGuard, PermissionsGuard, Roles, Permissions, CurrentUser } from '../../../common/guards';

@ApiTags('Posts')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard, PermissionsGuard)
@Controller('posts')
export class PostsController {
  constructor(private postsService: PostsService) {}

  @Get()
  @Permissions('blog:read')
  @ApiOperation({ summary: 'Get all posts (paginated)' })
  findAll(@Query() query: PostListQueryDto) {
    return this.postsService.findAll(query);
  }

  @Get(':id')
  @Permissions('blog:read')
  @ApiOperation({ summary: 'Get post by ID' })
  findOne(@Param('id') id: string) {
    return this.postsService.findOne(id);
  }

  @Get('slug/:slug')
  @Permissions('blog:read')
  @ApiOperation({ summary: 'Get post by slug' })
  findBySlug(@Param('slug') slug: string) {
    return this.postsService.findBySlug(slug);
  }

  @Post()
  @Roles('ADMIN', 'EDITOR')
  @Permissions('blog:create')
  @ApiOperation({ summary: 'Create new post' })
  create(
    @Body() dto: CreatePostDto,
    @CurrentUser('id') userId: string,
  ) {
    return this.postsService.create(dto, userId);
  }

  @Patch(':id')
  @Roles('ADMIN', 'EDITOR')
  @Permissions('blog:update')
  @ApiOperation({ summary: 'Update post' })
  update(
    @Param('id') id: string,
    @Body() dto: UpdatePostDto,
    @CurrentUser('id') userId: string,
    @CurrentUser('role') role: any,
  ) {
    return this.postsService.update(id, dto, userId, role.name);
  }

  @Delete(':id')
  @Roles('ADMIN', 'EDITOR')
  @Permissions('blog:delete')
  @ApiOperation({ summary: 'Delete post' })
  remove(
    @Param('id') id: string,
    @CurrentUser('id') userId: string,
    @CurrentUser('role') role: any,
  ) {
    return this.postsService.remove(id, userId, role.name);
  }

  @Post(':id/publish')
  @Roles('ADMIN', 'EDITOR')
  @Permissions('blog:publish')
  @ApiOperation({ summary: 'Publish a draft post' })
  publish(
    @Param('id') id: string,
    @CurrentUser('id') userId: string,
    @CurrentUser('role') role: any,
  ) {
    return this.postsService.publish(id, userId, role.name);
  }

  @Post(':id/archive')
  @Roles('ADMIN', 'EDITOR')
  @Permissions('blog:archive')
  @ApiOperation({ summary: 'Archive a post' })
  archive(
    @Param('id') id: string,
    @CurrentUser('id') userId: string,
    @CurrentUser('role') role: any,
  ) {
    return this.postsService.archive(id, userId, role.name);
  }
}
