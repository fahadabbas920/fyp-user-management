import { z } from 'zod';

export const paymentSchema = z.object({
  policy_id: z.string().min(1, 'Please select a valid policy'),
  client_id: z.string().min(1, 'Please select a valid client'),
  amount: z
    .string()
    .min(1, 'Amount is required')
    .refine((val) => !isNaN(Number(val)) && Number(val) > 0, {
      message: 'Amount must be greater than 0',
    }),
  payment_date: z.string().min(1, 'Payment date is required'),
  payment_method: z
    .enum(['cash', 'bank_transfer', 'cheque', 'online', 'other', ''])
    .optional()
    .nullable(),
  transaction_reference: z.string().optional(),
  status: z.enum(['collected', 'deposited', 'pending', 'failed', 'refunded']).default('collected'),
  notes: z.string().optional(),
});

export type PaymentFormValues = z.infer<typeof paymentSchema>;
