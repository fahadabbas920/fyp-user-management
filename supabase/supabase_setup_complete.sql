-- ============================================
-- InsuraSync - Complete Database Setup
-- Run this entire file in Supabase SQL Editor
-- ============================================
-- NOTE: This matches your existing clients table with BIGINT IDs
-- ============================================

-- Enable UUID extension (for user_id references)
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================
-- UTILITY FUNCTIONS
-- ============================================

-- Create update_updated_at_column function (used by all tables)
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- ============================================
-- PROFILES TABLE
-- ============================================

CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own profile" ON public.profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can insert own profile" ON public.profiles FOR INSERT WITH CHECK (auth.uid() = id);
CREATE POLICY "Users can update own profile" ON public.profiles FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "Users can delete own profile" ON public.profiles FOR DELETE USING (auth.uid() = id);

CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Auto-create profile on user signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, name, email)
  VALUES (NEW.id, COALESCE(NEW.raw_user_meta_data->>'name', 'User'), NEW.email);
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

-- ============================================
-- POLICIES TABLE (BIGINT IDs to match clients)
-- ============================================

CREATE TABLE IF NOT EXISTS public.policies (
  id BIGSERIAL PRIMARY KEY,
  client_id BIGINT REFERENCES public.clients(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  policy_number TEXT UNIQUE NOT NULL,
  policy_type TEXT NOT NULL,
  premium_amount DECIMAL(10,2) NOT NULL CHECK (premium_amount > 0),
  coverage_amount DECIMAL(10,2),
  due_date DATE NOT NULL,
  start_date DATE NOT NULL DEFAULT CURRENT_DATE,
  end_date DATE,
  status TEXT DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'expired', 'cancelled')),
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_policies_client_id ON public.policies(client_id);
CREATE INDEX idx_policies_user_id ON public.policies(user_id);
CREATE INDEX idx_policies_status ON public.policies(status);
CREATE INDEX idx_policies_due_date ON public.policies(due_date);

ALTER TABLE public.policies ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own policies" ON public.policies FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own policies" ON public.policies FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own policies" ON public.policies FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own policies" ON public.policies FOR DELETE USING (auth.uid() = user_id);

CREATE TRIGGER update_policies_updated_at
  BEFORE UPDATE ON public.policies FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================
-- PAYMENTS TABLE (BIGINT IDs to match clients/policies)
-- ============================================

CREATE TABLE IF NOT EXISTS public.payments (
  id BIGSERIAL PRIMARY KEY,
  policy_id BIGINT REFERENCES public.policies(id) ON DELETE CASCADE NOT NULL,
  client_id BIGINT REFERENCES public.clients(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  amount DECIMAL(10,2) NOT NULL CHECK (amount > 0),
  payment_date DATE NOT NULL DEFAULT CURRENT_DATE,
  payment_method TEXT CHECK (payment_method IN ('cash', 'bank_transfer', 'cheque', 'online', 'other')),
  transaction_reference TEXT,
  status TEXT DEFAULT 'collected' CHECK (status IN ('collected', 'deposited', 'pending', 'failed', 'refunded')),
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_payments_policy_id ON public.payments(policy_id);
CREATE INDEX idx_payments_client_id ON public.payments(client_id);
CREATE INDEX idx_payments_user_id ON public.payments(user_id);
CREATE INDEX idx_payments_payment_date ON public.payments(payment_date);
CREATE INDEX idx_payments_status ON public.payments(status);

ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own payments" ON public.payments FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own payments" ON public.payments FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own payments" ON public.payments FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own payments" ON public.payments FOR DELETE USING (auth.uid() = user_id);

CREATE TRIGGER update_payments_updated_at
  BEFORE UPDATE ON public.payments FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================
-- TASKS TABLE (BIGINT IDs to match clients/policies)
-- ============================================

CREATE TABLE IF NOT EXISTS public.tasks (
  id BIGSERIAL PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  client_id BIGINT REFERENCES public.clients(id) ON DELETE SET NULL,
  policy_id BIGINT REFERENCES public.policies(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  description TEXT,
  priority TEXT DEFAULT 'medium' CHECK (priority IN ('urgent', 'high', 'medium', 'low')),
  due_date DATE,
  completed_at TIMESTAMP WITH TIME ZONE,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'in_progress', 'completed', 'cancelled')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_tasks_user_id ON public.tasks(user_id);
CREATE INDEX idx_tasks_client_id ON public.tasks(client_id);
CREATE INDEX idx_tasks_policy_id ON public.tasks(policy_id);
CREATE INDEX idx_tasks_priority ON public.tasks(priority);
CREATE INDEX idx_tasks_status ON public.tasks(status);
CREATE INDEX idx_tasks_due_date ON public.tasks(due_date);

ALTER TABLE public.tasks ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own tasks" ON public.tasks FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own tasks" ON public.tasks FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own tasks" ON public.tasks FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own tasks" ON public.tasks FOR DELETE USING (auth.uid() = user_id);

CREATE TRIGGER update_tasks_updated_at
  BEFORE UPDATE ON public.tasks FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================
-- REMINDERS TABLE (BIGINT IDs to match other tables)
-- ============================================

CREATE TABLE IF NOT EXISTS public.reminders (
  id BIGSERIAL PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  task_id BIGINT REFERENCES public.tasks(id) ON DELETE CASCADE,
  policy_id BIGINT REFERENCES public.policies(id) ON DELETE CASCADE,
  client_id BIGINT REFERENCES public.clients(id) ON DELETE CASCADE,
  reminder_date TIMESTAMP WITH TIME ZONE NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('payment', 'task', 'meeting', 'policy_renewal', 'follow_up', 'other')),
  title TEXT NOT NULL,
  message TEXT,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'sent', 'dismissed', 'completed')),
  notification_sent BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_reminders_user_id ON public.reminders(user_id);
CREATE INDEX idx_reminders_task_id ON public.reminders(task_id);
CREATE INDEX idx_reminders_policy_id ON public.reminders(policy_id);
CREATE INDEX idx_reminders_client_id ON public.reminders(client_id);
CREATE INDEX idx_reminders_reminder_date ON public.reminders(reminder_date);
CREATE INDEX idx_reminders_status ON public.reminders(status);
CREATE INDEX idx_reminders_type ON public.reminders(type);

ALTER TABLE public.reminders ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own reminders" ON public.reminders FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own reminders" ON public.reminders FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own reminders" ON public.reminders FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own reminders" ON public.reminders FOR DELETE USING (auth.uid() = user_id);

CREATE TRIGGER update_reminders_updated_at
  BEFORE UPDATE ON public.reminders FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================
-- DASHBOARD VIEW
-- ============================================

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

-- ============================================
-- UTILITY FUNCTIONS
-- ============================================

-- Function: Get Upcoming Due Dates
CREATE OR REPLACE FUNCTION public.get_upcoming_due_dates(days_ahead INTEGER DEFAULT 7)
RETURNS TABLE (
  policy_id BIGINT,
  policy_number TEXT,
  client_name TEXT,
  client_id BIGINT,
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

-- Function: Get Payment History for a Policy
CREATE OR REPLACE FUNCTION public.get_policy_payment_history(policy_id_param BIGINT)
RETURNS TABLE (
  payment_id BIGINT,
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
  WHERE p.policy_id = policy_id_param
    AND p.user_id = auth.uid()
  ORDER BY p.payment_date DESC;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function: Get Monthly Payment Totals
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

-- Function: Auto-generate Reminders for Upcoming Due Dates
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

-- ============================================
-- VERIFICATION QUERIES
-- ============================================

-- Check all tables exist
SELECT 'Tables Created:' as status;
SELECT table_name
FROM information_schema.tables
WHERE table_schema = 'public'
  AND table_name IN ('profiles', 'clients', 'policies', 'payments', 'tasks', 'reminders')
ORDER BY table_name;

-- Check RLS is enabled (should all return 't')
SELECT 'RLS Status:' as status;
SELECT tablename, rowsecurity
FROM pg_tables
WHERE schemaname = 'public'
  AND tablename IN ('profiles', 'clients', 'policies', 'payments', 'tasks', 'reminders')
ORDER BY tablename;

-- Check indexes
SELECT 'Indexes Created:' as status;
SELECT tablename, indexname
FROM pg_indexes
WHERE schemaname = 'public'
  AND tablename IN ('profiles', 'clients', 'policies', 'payments', 'tasks', 'reminders')
ORDER BY tablename, indexname;

-- ============================================
-- SUCCESS MESSAGE
-- ============================================

DO $$
BEGIN
  RAISE NOTICE '============================================';
  RAISE NOTICE 'InsuraSync Database Setup Complete!';
  RAISE NOTICE '============================================';
  RAISE NOTICE 'Tables created: profiles, policies, payments, tasks, reminders';
  RAISE NOTICE 'RLS policies: Enabled on all tables';
  RAISE NOTICE 'Functions created: 4 utility functions';
  RAISE NOTICE 'Views created: dashboard_stats';
  RAISE NOTICE '============================================';
  RAISE NOTICE 'Next steps:';
  RAISE NOTICE '1. Install picker: npx expo install @react-native-picker/picker';
  RAISE NOTICE '2. Run: npm start';
  RAISE NOTICE '3. Test the app!';
  RAISE NOTICE '============================================';
END $$;
