import { z } from 'zod';

// Mirrors tenancy.CreateWorkspace: 1–160 characters after trimming.
export const workspaceSchema = z.object({
  name: z.string().trim().min(1, 'Enter a workspace name.').max(160, 'Use at most 160 characters.'),
  slug: z
    .string()
    .trim()
    .max(60, 'Use at most 60 characters.')
    .regex(
      /^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$/,
      'Use lowercase letters, digits and hyphens, starting and ending with a letter or digit.'
    )
    .or(z.literal('')),
});

export type WorkspaceFormData = z.infer<typeof workspaceSchema>;
