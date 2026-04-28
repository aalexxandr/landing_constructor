export const ErrorCodes = {
  VALIDATION_FAILED: 'VALIDATION_FAILED',
  LANDING_NOT_FOUND: 'LANDING_NOT_FOUND',
  SLUG_TAKEN: 'SLUG_TAKEN',
  CANNOT_PUBLISH_EMPTY: 'CANNOT_PUBLISH_EMPTY',
  INVALID_SLUG_FORMAT: 'INVALID_SLUG_FORMAT',
} as const;

export type ErrorCode = (typeof ErrorCodes)[keyof typeof ErrorCodes];
