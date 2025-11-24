export interface DashboardStats {
  total_clients: number;
  total_policies: number;
  active_policies: number;
  total_payments: number;
  total_collected: number;
  total_deposited: number;
  pending_tasks: number;
  urgent_tasks: number;
}

export interface UpcomingDueDate {
  policy_id: number;
  policy_number: string;
  client_name: string;
  client_id: number;
  due_date: string;
  premium_amount: number;
  days_until_due: number;
}

export interface MonthlyPaymentTotal {
  month_year: string;
  total_amount: number;
  payment_count: number;
}
