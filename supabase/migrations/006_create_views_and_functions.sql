-- Create a view for dashboard statistics
CREATE OR REPLACE VIEW public.dashboard_stats AS
SELECT
  c.user_id,
  COUNT(DISTINCT c.id) as total_clients,
  COUNT(DISTINCT p.id) as total_policies,
  COUNT(DISTINCT CASE WHEN p.status = 'active' THEN p.id END) as active_policies,
  COUNT(DISTINCT pay.id) as total_payments,
  COALESCE(SUM(CASE WHEN pay.status = 'collected' THEN pay.amount ELSE 0 END), 0) as total_collected,
  COALESCE(SUM(CASE WHEN pay.status = 'deposited' THEN pay.amount ELSE 0 END), 0) as total_deposited,
  COUNT(DISTINCT CASE WHEN t.status = 'pending' THEN t.id END) as pending_tasks,
  COUNT(DISTINCT CASE WHEN t.priority = 'urgent' AND t.status != 'completed' THEN t.id END) as urgent_tasks
FROM public.clients c
LEFT JOIN public.policies p ON c.id = p.client_id
LEFT JOIN public.payments pay ON p.id = pay.policy_id
LEFT JOIN public.tasks t ON c.user_id = t.user_id
GROUP BY c.user_id;

-- Create function to get upcoming due dates
CREATE OR REPLACE FUNCTION public.get_upcoming_due_dates(days_ahead INTEGER DEFAULT 7)
RETURNS TABLE (
  policy_id UUID,
  policy_number TEXT,
  client_name TEXT,
  client_id UUID,
  due_date DATE,
  premium_amount DECIMAL,
  days_until_due INTEGER
) AS $$
BEGIN
  RETURN QUERY
  SELECT
    p.id,
    p.policy_number,
    c.full_name,
    c.id,
    p.due_date,
    p.premium_amount,
    (p.due_date - CURRENT_DATE)::INTEGER as days_until_due
  FROM public.policies p
  JOIN public.clients c ON p.client_id = c.id
  WHERE p.user_id = auth.uid()
    AND p.status = 'active'
    AND p.due_date BETWEEN CURRENT_DATE AND CURRENT_DATE + days_ahead
  ORDER BY p.due_date ASC;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create function to get payment history for a policy
CREATE OR REPLACE FUNCTION public.get_policy_payment_history(policy_uuid UUID)
RETURNS TABLE (
  payment_id UUID,
  amount DECIMAL,
  payment_date DATE,
  payment_method TEXT,
  status TEXT,
  transaction_reference TEXT,
  notes TEXT
) AS $$
BEGIN
  RETURN QUERY
  SELECT
    p.id,
    p.amount,
    p.payment_date,
    p.payment_method,
    p.status,
    p.transaction_reference,
    p.notes
  FROM public.payments p
  WHERE p.policy_id = policy_uuid
    AND p.user_id = auth.uid()
  ORDER BY p.payment_date DESC;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create function to get monthly payment totals
CREATE OR REPLACE FUNCTION public.get_monthly_payment_totals(months_back INTEGER DEFAULT 6)
RETURNS TABLE (
  month_year TEXT,
  total_amount DECIMAL,
  payment_count BIGINT
) AS $$
BEGIN
  RETURN QUERY
  SELECT
    TO_CHAR(payment_date, 'Mon YYYY') as month_year,
    SUM(amount) as total_amount,
    COUNT(*) as payment_count
  FROM public.payments
  WHERE user_id = auth.uid()
    AND payment_date >= CURRENT_DATE - (months_back || ' months')::INTERVAL
    AND status IN ('collected', 'deposited')
  GROUP BY TO_CHAR(payment_date, 'YYYY-MM'), TO_CHAR(payment_date, 'Mon YYYY')
  ORDER BY TO_CHAR(payment_date, 'YYYY-MM') ASC;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create function to auto-generate reminders for upcoming due dates
CREATE OR REPLACE FUNCTION public.create_payment_reminders()
RETURNS INTEGER AS $$
DECLARE
  reminder_count INTEGER := 0;
  policy_record RECORD;
BEGIN
  -- Create reminders for policies due in 7 days that don't have a reminder yet
  FOR policy_record IN
    SELECT p.id, p.policy_number, p.due_date, p.user_id, c.full_name as client_name
    FROM public.policies p
    JOIN public.clients c ON p.client_id = c.id
    WHERE p.status = 'active'
      AND p.due_date = CURRENT_DATE + INTERVAL '7 days'
      AND NOT EXISTS (
        SELECT 1 FROM public.reminders r
        WHERE r.policy_id = p.id
          AND r.type = 'payment'
          AND r.reminder_date::DATE = p.due_date - INTERVAL '7 days'
      )
  LOOP
    INSERT INTO public.reminders (user_id, policy_id, reminder_date, type, title, message)
    VALUES (
      policy_record.user_id,
      policy_record.id,
      policy_record.due_date - INTERVAL '7 days',
      'payment',
      'Payment Due in 7 Days',
      'Policy ' || policy_record.policy_number || ' for ' || policy_record.client_name || ' is due on ' || policy_record.due_date
    );
    reminder_count := reminder_count + 1;
  END LOOP;

  RETURN reminder_count;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
