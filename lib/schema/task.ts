import { z } from 'zod';

export const taskSchema = z.object({
  title: z.string().min(1, 'Title is required').max(200, 'Title must be less than 200 characters'),
  description: z.string().optional(),
  priority: z.enum(['urgent', 'high', 'medium', 'low']).default('medium'),
  due_date: z.string().optional(),
  client_id: z.string().optional(),
  policy_id: z.string().optional(),
  status: z.enum(['pending', 'in_progress', 'completed', 'cancelled']).default('pending'),
});

export type TaskFormValues = z.infer<typeof taskSchema>;
