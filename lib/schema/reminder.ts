import { z } from 'zod';

export const reminderSchema = z.object({
  reminder_date: z.string().min(1, 'Reminder date is required'),
  type: z.enum(['payment', 'task', 'meeting', 'policy_renewal', 'follow_up', 'other']),
  title: z.string().min(1, 'Title is required').max(200, 'Title must be less than 200 characters'),
  message: z.string().optional(),
  task_id: z.string().optional(),
  policy_id: z.string().optional(),
  client_id: z.string().optional(),
});

export type ReminderFormValues = z.infer<typeof reminderSchema>;
