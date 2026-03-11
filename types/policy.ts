export type PolicyStatus = 'active' | 'inactive' | 'expired' | 'cancelled';

export type PolicyType =
  | 'Life Insurance'
  | 'Health Insurance'
  | 'Auto Insurance'
  | 'Home Insurance'
  | 'Business Insurance'
  | 'Travel Insurance'
  | 'Other';

export interface Policy {
  id: number;
  client_id: number;
  user_id: string;
  policy_number: string;
  policy_type: string;
  premium_amount: number;
  coverage_amount?: number;
  due_date: string;
  start_date: string;
  end_date?: string;
  status: PolicyStatus;
  notes?: string;
  created_at: string;
  updated_at: string;
}

export interface PolicyFormData {
  client_id: string;
  policy_number: string;
  policy_type: string;
  premium_amount: string;
  coverage_amount?: string;
  due_date: string;
  start_date: string;
  end_date?: string;
  status?: PolicyStatus;
  notes?: string;
}

export interface PolicyWithClient extends Policy {
  client_name: string;
  client_phone: string;
  client_email?: string;
}
