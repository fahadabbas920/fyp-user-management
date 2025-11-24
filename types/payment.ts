export type PaymentStatus = 'collected' | 'deposited' | 'pending' | 'failed' | 'refunded';

export type PaymentMethod = 'cash' | 'bank_transfer' | 'cheque' | 'online' | 'other' | '';

export interface Payment {
  id: number;
  policy_id: number;
  client_id: number;
  user_id: string;
  amount: number;
  payment_date: string;
  payment_method?: PaymentMethod;
  transaction_reference?: string;
  status: PaymentStatus;
  notes?: string;
  created_at: string;
  updated_at: string;
}

export interface PaymentFormData {
  policy_id: string;
  client_id: string;
  amount: string;
  payment_date: string;
  payment_method?: PaymentMethod | null;
  transaction_reference?: string;
  status?: PaymentStatus;
  notes?: string;
}

export interface PaymentWithDetails extends Payment {
  policy_number: string;
  client_name: string;
  premium_amount: number;
}
