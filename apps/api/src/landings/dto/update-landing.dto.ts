import { createZodDto } from 'nestjs-zod';
import { updateLandingSchema } from '@workspace/shared';

export class UpdateLandingDto extends createZodDto(updateLandingSchema) {}
