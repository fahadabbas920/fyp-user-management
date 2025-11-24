export type ReminderType = 'payment' | 'task' | 'meeting' | 'policy_renewal' | 'follow_up' | 'other';

export type ReminderStatus = 'pending' | 'sent' | 'dismissed' | 'completed';

export interface Reminder {
  id: number;
  user_id: string;
  task_id?: number;
  policy_id?: number;
  client_id?: number;
  reminder_date: string;
  type: ReminderType;
  title: string;
  message?: string;
  status: ReminderStatus;
  notification_sent: boolean;
  created_at: string;
  updated_at: string;
}

export interface ReminderFormData {
  reminder_date: string;
  type: ReminderType;
  title: string;
  message?: string;
  task_id?: string;
  policy_id?: string;
  client_id?: string;
}

export interface ReminderWithDetails extends Reminder {
  client_name?: string;
  policy_number?: string;
  task_title?: string;
}
