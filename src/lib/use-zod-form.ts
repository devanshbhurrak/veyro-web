import {
  useForm as useRHFForm,
  type FieldValues,
  type UseFormProps,
  type UseFormReturn,
} from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

export function useZodForm<TFormValues extends FieldValues>(
  schema: unknown,
  options?: UseFormProps<TFormValues>
): UseFormReturn<TFormValues> {
  return useRHFForm<TFormValues>({
    resolver: (zodResolver as unknown as (schema: unknown) => unknown)(
      schema
    ) as UseFormProps<TFormValues>['resolver'],
    ...options,
  });
}
