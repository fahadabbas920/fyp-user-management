import { z } from 'zod';

export const policySchema = z.object({
  client_id: z.string().min(1, 'Please select a valid client'),
  policy_number: z
    .string()
    .min(1, 'Policy number is required')
    .regex(/^[A-Z0-9-]+$/, 'Policy number must contain only uppercase letters, numbers, and hyphens'),
  policy_type: z.string().min(1, 'Policy type is required'),
  premium_amount: z
    .string()
    .min(1, 'Premium amount is required')
    .refine((val) => !isNaN(Number(val)) && Number(val) > 0, {
      message: 'Premium amount must be greater than 0',
    }),
  coverage_amount: z
    .string()
    .optional()
    .refine(
      (val) => !val || (!isNaN(Number(val)) && Number(val) > 0),
      {
        message: 'Coverage amount must be greater than 0',
      }
    ),
  due_date: z.string().min(1, 'Due date is required'),
  start_date: z.string().min(1, 'Start date is required'),
  end_date: z.string().optional(),
  status: z.enum(['active', 'inactive', 'expired', 'cancelled']).default('active'),
  notes: z.string().optional(),
});

export type PolicyFormValues = z.infer<typeof policySchema>;
