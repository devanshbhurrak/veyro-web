import type { FieldValues, Path, UseFormSetError } from 'react-hook-form';
import { isApiError } from '@/services/api';

const FIELD_ALIASES: Record<string, string> = {
  full_name: 'fullName',
  new_password: 'password',
};

/**
 * Applies backend field errors to the matching form fields. Unknown keys are
 * returned so the caller can surface a general error when appropriate.
 */
export function applyServerFieldErrors<T extends FieldValues>(
  error: unknown,
  setError: UseFormSetError<T>,
  knownFields: readonly Path<T>[]
): string[] {
  if (!isApiError(error) || !error.fieldErrors) return [];

  const unmapped: string[] = [];
  for (const [serverField, messages] of Object.entries(error.fieldErrors)) {
    const field = FIELD_ALIASES[serverField] ?? serverField;
    if (!knownFields.includes(field as Path<T>)) {
      unmapped.push(...messages);
      continue;
    }
    setError(field as Path<T>, {
      type: 'server',
      message: messages[0] ?? 'This value is invalid.',
    });
  }
  return unmapped;
}

export function getFormErrorMessage(error: unknown): string {
  if (isApiError(error)) return error.message;
  if (error instanceof Error && error.message) return error.message;
  return 'Something went wrong. Please try again.';
}
