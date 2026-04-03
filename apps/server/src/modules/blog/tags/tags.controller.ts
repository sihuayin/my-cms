import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { TagsService } from './tags.service';
import { CreateTagDto, UpdateTagDto } from './dto';
import { JwtAuthGuard, RolesGuard, PermissionsGuard, Roles, Permissions, CurrentUser } from '../../../common/guards';

@ApiTags('Tags')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard, PermissionsGuard)
@Controller('tags')
export class TagsController {
  constructor(private tagsService: TagsService) {}

  @Get()
  @Permissions('tag:read')
  @ApiOperation({ summary: 'Get all tags' })
  findAll() {
    return this.tagsService.findAll();
  }

  @Get(':id')
  @Permissions('tag:read')
  @ApiOperation({ summary: 'Get tag by ID' })
  findOne(@Param('id') id: string) {
    return this.tagsService.findOne(id);
  }

  @Get('slug/:slug')
  @Permissions('tag:read')
  @ApiOperation({ summary: 'Get tag by slug' })
  findBySlug(@Param('slug') slug: string) {
    return this.tagsService.findBySlug(slug);
  }

  @Post()
  @Roles('ADMIN', 'EDITOR')
  @Permissions('tag:create')
  @ApiOperation({ summary: 'Create new tag' })
  create(
    @Body() dto: CreateTagDto,
    @CurrentUser('id') userId: string,
  ) {
    return this.tagsService.create(dto, userId);
  }

  @Patch(':id')
  @Roles('ADMIN', 'EDITOR')
  @Permissions('tag:update')
  @ApiOperation({ summary: 'Update tag' })
  update(
    @Param('id') id: string,
    @Body() dto: UpdateTagDto,
  ) {
    return this.tagsService.update(id, dto);
  }

  @Delete(':id')
  @Roles('ADMIN')
  @Permissions('tag:delete')
  @ApiOperation({ summary: 'Delete tag' })
  remove(@Param('id') id: string) {
    return this.tagsService.remove(id);
  }
}
