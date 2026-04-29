import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  HttpCode,
  HttpStatus,
  Inject,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiParam } from '@nestjs/swagger';
import { LandingsService } from './landings.service';
import { CreateLandingDto } from './dto/create-landing.dto';
import { UpdateLandingDto } from './dto/update-landing.dto';

@ApiTags('landings')
@Controller('landings')
export class LandingsController {
  constructor(@Inject(LandingsService) private readonly landingsService: LandingsService) {}

  @Get()
  @ApiOperation({ summary: 'List all landings (without blocks)' })
  @ApiResponse({ status: 200, description: 'Array of landing list items' })
  findAll() {
    return this.landingsService.findAll();
  }

  @Get('by-slug/:slug')
  @ApiOperation({ summary: 'Get published landing by slug' })
  @ApiParam({ name: 'slug', description: 'Landing slug' })
  @ApiResponse({ status: 200, description: 'Landing with blocks' })
  @ApiResponse({ status: 404, description: 'Not found or not published' })
  findBySlug(@Param('slug') slug: string) {
    return this.landingsService.findBySlug(slug);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get landing by id (for editor)' })
  @ApiParam({ name: 'id', description: 'Landing UUID' })
  @ApiResponse({ status: 200, description: 'Full landing with blocks' })
  @ApiResponse({ status: 404, description: 'Not found' })
  findOne(@Param('id') id: string) {
    return this.landingsService.findById(id);
  }

  @Post()
  @ApiOperation({ summary: 'Create a new landing' })
  @ApiResponse({ status: 201, description: 'Created landing' })
  @ApiResponse({ status: 409, description: 'Slug already taken' })
  create(@Body() dto: CreateLandingDto) {
    return this.landingsService.create(dto);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Partially update a landing' })
  @ApiParam({ name: 'id', description: 'Landing UUID' })
  @ApiResponse({ status: 200, description: 'Updated landing' })
  update(@Param('id') id: string, @Body() dto: UpdateLandingDto) {
    return this.landingsService.update(id, dto);
  }

  @Post(':id/publish')
  @ApiOperation({ summary: 'Publish a landing' })
  @ApiParam({ name: 'id', description: 'Landing UUID' })
  @ApiResponse({ status: 200, description: 'Published landing' })
  @ApiResponse({ status: 422, description: 'Cannot publish empty landing' })
  publish(@Param('id') id: string) {
    return this.landingsService.publish(id);
  }

  @Post(':id/unpublish')
  @ApiOperation({ summary: 'Unpublish a landing (set to DRAFT)' })
  @ApiParam({ name: 'id', description: 'Landing UUID' })
  @ApiResponse({ status: 200, description: 'Unpublished landing' })
  unpublish(@Param('id') id: string) {
    return this.landingsService.unpublish(id);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete a landing' })
  @ApiParam({ name: 'id', description: 'Landing UUID' })
  @ApiResponse({ status: 204, description: 'Deleted' })
  remove(@Param('id') id: string) {
    return this.landingsService.remove(id);
  }
}
