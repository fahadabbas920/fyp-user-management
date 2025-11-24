import { z } from 'zod';

export const profileSchema = z.object({
  name: z.string().min(1, 'Name is required').max(100, 'Name must be less than 100 characters'),
  email: z.string().email('Invalid email address'),
  phone: z
    .string()
    .optional()
    .refine((val) => !val || /^\d{10,15}$/.test(val), {
      message: 'Phone number must be 10-15 digits',
    }),
});

export type ProfileFormValues = z.infer<typeof profileSchema>;
