import {
  Inject,
  Injectable,
  NotFoundException,
  ConflictException,
  UnprocessableEntityException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import {
  blockSchema,
  Landing,
  LandingListItem,
  CreateLandingInput,
  UpdateLandingInput,
  ErrorCodes,
} from '@workspace/shared';
import { z } from 'zod';

@Injectable()
export class LandingsService {
  constructor(@Inject(PrismaService) private readonly prisma: PrismaService) {}

  async findAll(): Promise<LandingListItem[]> {
    const landings = await this.prisma.landing.findMany({
      select: {
        id: true,
        slug: true,
        title: true,
        status: true,
        createdAt: true,
        updatedAt: true,
      },
      orderBy: { updatedAt: 'desc' },
    });

    return landings.map((l) => ({
      ...l,
      createdAt: l.createdAt.toISOString(),
      updatedAt: l.updatedAt.toISOString(),
    }));
  }

  async findById(id: string): Promise<Landing> {
    const landing = await this.prisma.landing.findUnique({ where: { id } });
    if (!landing) {
      throw new NotFoundException({
        code: ErrorCodes.LANDING_NOT_FOUND,
        message: `Landing ${id} not found`,
      });
    }
    return this.mapToLanding(landing);
  }

  async findBySlug(slug: string): Promise<Landing> {
    const landing = await this.prisma.landing.findFirst({
      where: { slug, status: 'PUBLISHED' },
    });
    if (!landing) {
      throw new NotFoundException({
        code: ErrorCodes.LANDING_NOT_FOUND,
        message: `Landing "${slug}" not found or not published`,
      });
    }
    return this.mapToLanding(landing);
  }

  async create(data: CreateLandingInput): Promise<Landing> {
    await this.assertSlugAvailable(data.slug);
    try {
      const landing = await this.prisma.landing.create({
        data: {
          slug: data.slug,
          title: data.title,
          blocks: data.blocks,
        },
      });
      return this.mapToLanding(landing);
    } catch (err) {
      this.handlePrismaError(err);
      throw err;
    }
  }

  async update(id: string, data: UpdateLandingInput): Promise<Landing> {
    await this.findById(id);
    if (data.slug) {
      await this.assertSlugAvailable(data.slug, id);
    }
    try {
      const landing = await this.prisma.landing.update({
        where: { id },
        data: {
          ...(data.title && { title: data.title }),
          ...(data.slug && { slug: data.slug }),
          ...(data.blocks !== undefined && { blocks: data.blocks }),
        },
      });
      return this.mapToLanding(landing);
    } catch (err) {
      this.handlePrismaError(err);
      throw err;
    }
  }

  async publish(id: string): Promise<Landing> {
    const landing = await this.findById(id);
    if (landing.blocks.length === 0) {
      throw new UnprocessableEntityException({
        code: ErrorCodes.CANNOT_PUBLISH_EMPTY,
        message: 'Cannot publish a landing with no blocks',
      });
    }
    const updated = await this.prisma.landing.update({
      where: { id },
      data: { status: 'PUBLISHED' },
    });
    return this.mapToLanding(updated);
  }

  async unpublish(id: string): Promise<Landing> {
    await this.findById(id);
    const updated = await this.prisma.landing.update({
      where: { id },
      data: { status: 'DRAFT' },
    });
    return this.mapToLanding(updated);
  }

  async remove(id: string): Promise<void> {
    await this.findById(id);
    await this.prisma.landing.delete({ where: { id } });
  }

  private async assertSlugAvailable(slug: string, excludeId?: string) {
    const existing = await this.prisma.landing.findUnique({ where: { slug } });
    if (existing && existing.id !== excludeId) {
      throw new ConflictException({
        code: ErrorCodes.SLUG_TAKEN,
        message: `Slug "${slug}" is already taken`,
      });
    }
  }

  private mapToLanding(raw: {
    id: string;
    slug: string;
    title: string;
    status: string;
    blocks: unknown;
    createdAt: Date;
    updatedAt: Date;
  }): Landing {
    const parsed = z.array(blockSchema).safeParse(raw.blocks);
    if (!parsed.success) {
      throw new UnprocessableEntityException({
        code: ErrorCodes.VALIDATION_FAILED,
        message: 'Stored blocks do not match the current schema',
        details: parsed.error.flatten(),
      });
    }
    const blocks = parsed.data;
    return {
      id: raw.id,
      slug: raw.slug,
      title: raw.title,
      status: raw.status as Landing['status'],
      blocks,
      createdAt: raw.createdAt.toISOString(),
      updatedAt: raw.updatedAt.toISOString(),
    };
  }

  private handlePrismaError(err: unknown) {
    if (
      typeof err === 'object' &&
      err !== null &&
      'code' in err &&
      (err as { code: string }).code === 'P2002'
    ) {
      throw new ConflictException({
        code: ErrorCodes.SLUG_TAKEN,
        message: 'Slug is already taken',
      });
    }
  }
}
