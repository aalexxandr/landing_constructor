import { createZodDto } from 'nestjs-zod';
import { landingSchema, landingListItemSchema } from '@workspace/shared';

export class LandingResponseDto extends createZodDto(landingSchema) {}
export class LandingListItemDto extends createZodDto(landingListItemSchema) {}
