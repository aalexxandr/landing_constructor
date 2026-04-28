import { createZodDto } from 'nestjs-zod';
import { createLandingSchema } from '@workspace/shared';

export class CreateLandingDto extends createZodDto(createLandingSchema) {}
