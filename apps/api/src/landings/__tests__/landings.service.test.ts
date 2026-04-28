import { describe, it, expect, beforeEach, vi } from 'vitest';
import { NotFoundException, ConflictException, UnprocessableEntityException } from '@nestjs/common';
import { LandingsService } from '../landings.service';
import { heroDefaultProps } from '@workspace/shared';

const mockPrisma = {
  landing: {
    findMany: vi.fn(),
    findUnique: vi.fn(),
    findFirst: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    delete: vi.fn(),
  },
};

const now = new Date('2026-01-01T00:00:00.000Z');

const baseLanding = {
  id: '00000000-0000-0000-0000-000000000001',
  slug: 'test-slug',
  title: 'Test Landing',
  status: 'DRAFT',
  blocks: [],
  createdAt: now,
  updatedAt: now,
};

describe('LandingsService', () => {
  let service: LandingsService;

  beforeEach(() => {
    vi.clearAllMocks();
    service = new LandingsService(mockPrisma as never);
  });

  describe('findAll', () => {
    it('returns list of landings', async () => {
      mockPrisma.landing.findMany.mockResolvedValue([baseLanding]);
      const result = await service.findAll();
      expect(result).toHaveLength(1);
      expect(result[0]?.slug).toBe('test-slug');
    });
  });

  describe('findById', () => {
    it('throws NotFoundException for missing landing', async () => {
      mockPrisma.landing.findUnique.mockResolvedValue(null);
      await expect(service.findById('nonexistent')).rejects.toThrow(NotFoundException);
    });

    it('returns landing when found', async () => {
      mockPrisma.landing.findUnique.mockResolvedValue(baseLanding);
      const result = await service.findById(baseLanding.id);
      expect(result.id).toBe(baseLanding.id);
    });
  });

  describe('findBySlug', () => {
    it('throws NotFoundException when not published', async () => {
      mockPrisma.landing.findFirst.mockResolvedValue(null);
      await expect(service.findBySlug('some-slug')).rejects.toThrow(NotFoundException);
    });
  });

  describe('create', () => {
    it('creates landing successfully', async () => {
      mockPrisma.landing.findUnique.mockResolvedValue(null);
      mockPrisma.landing.create.mockResolvedValue(baseLanding);
      const result = await service.create({ title: 'Test', slug: 'test-slug', blocks: [] });
      expect(result.slug).toBe('test-slug');
    });

    it('throws ConflictException when slug is taken', async () => {
      mockPrisma.landing.findUnique.mockResolvedValue(baseLanding);
      await expect(
        service.create({ title: 'Test', slug: 'test-slug', blocks: [] }),
      ).rejects.toThrow(ConflictException);
    });
  });

  describe('publish', () => {
    it('throws UnprocessableEntityException when blocks is empty', async () => {
      mockPrisma.landing.findUnique.mockResolvedValue(baseLanding);
      await expect(service.publish(baseLanding.id)).rejects.toThrow(UnprocessableEntityException);
    });

    it('publishes landing with blocks', async () => {
      const id = '00000000-0000-0000-0000-000000000002';
      const landingWithBlock = {
        ...baseLanding,
        id,
        blocks: [
          { id: '00000000-0000-0000-0000-000000000099', type: 'hero', props: heroDefaultProps },
        ],
      };
      mockPrisma.landing.findUnique.mockResolvedValue(landingWithBlock);
      mockPrisma.landing.update.mockResolvedValue({ ...landingWithBlock, status: 'PUBLISHED' });
      const result = await service.publish(id);
      expect(result.status).toBe('PUBLISHED');
    });
  });

  describe('slug conflict via by-slug', () => {
    it('returns 404 for unpublished slug', async () => {
      mockPrisma.landing.findFirst.mockResolvedValue(null);
      await expect(service.findBySlug('draft-slug')).rejects.toThrow(NotFoundException);
    });
  });
});
