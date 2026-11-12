import type { ApiError } from '@/services/api/errors';

export class ApiErrorClass extends Error {
  status: number;
  code: string;
  fieldErrors?: Record<string, string[]>;
  requestId?: string;
  retryable: boolean;

  constructor(apiError: ApiError) {
    super(apiError.message);
    this.name = 'ApiError';
    this.status = apiError.status;
    this.code = apiError.code;
    this.fieldErrors = apiError.fieldErrors;
    this.requestId = apiError.requestId;
    this.retryable = apiError.retryable;
  }
}

export function isApiError(error: unknown): error is ApiErrorClass {
  return error instanceof ApiErrorClass;
}
