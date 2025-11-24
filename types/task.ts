export type TaskPriority = 'urgent' | 'high' | 'medium' | 'low';

export type TaskStatus = 'pending' | 'in_progress' | 'completed' | 'cancelled';

export interface Task {
  id: number;
  user_id: string;
  client_id?: number;
  policy_id?: number;
  title: string;
  description?: string;
  priority: TaskPriority;
  due_date?: string;
  completed_at?: string;
  status: TaskStatus;
  created_at: string;
  updated_at: string;
}

export interface TaskFormData {
  title: string;
  description?: string;
  priority: TaskPriority;
  due_date?: string;
  client_id?: string;
  policy_id?: string;
  status?: TaskStatus;
}

export interface TaskWithRelations extends Task {
  client_name?: string;
  policy_number?: string;
}
