-- ============================================
-- InsuraSync Database Migration Script
-- Run this in Supabase SQL Editor
-- ============================================

-- This file combines all migrations in order
-- You can run this entire file at once, or run individual migration files

-- Migration 001: Profiles Table
-- ============================================
\i 001_create_profiles_table.sql

-- Migration 002: Policies Table
-- ============================================
\i 002_create_policies_table.sql

-- Migration 003: Payments Table
-- ============================================
\i 003_create_payments_table.sql

-- Migration 004: Tasks Table
-- ============================================
\i 004_create_tasks_table.sql

-- Migration 005: Reminders Table
-- ============================================
\i 005_create_reminders_table.sql

-- Migration 006: Views and Functions
-- ============================================
\i 006_create_views_and_functions.sql

-- ============================================
-- Verification Queries
-- ============================================

-- Check all tables exist
SELECT table_name
FROM information_schema.tables
WHERE table_schema = 'public'
  AND table_name IN ('profiles', 'clients', 'policies', 'payments', 'tasks', 'reminders')
ORDER BY table_name;

-- Check RLS is enabled
SELECT tablename, rowsecurity
FROM pg_tables
WHERE schemaname = 'public'
  AND tablename IN ('profiles', 'clients', 'policies', 'payments', 'tasks', 'reminders');

-- ============================================
-- Optional: Sample Data for Testing
-- ============================================

-- Note: Replace 'your-user-id' with actual auth.uid() when testing
-- You can get your user ID by running: SELECT auth.uid();

-- Uncomment below to insert sample data:

/*
-- Sample profile (auto-created by trigger, but you can update)
-- UPDATE public.profiles
-- SET phone = '1234567890', name = 'John Doe'
-- WHERE id = auth.uid();

-- Sample policy types for reference:
-- 'Life Insurance', 'Health Insurance', 'Auto Insurance', 'Home Insurance', 'Business Insurance'

-- Sample task priorities:
-- 'urgent', 'high', 'medium', 'low'

-- Sample payment methods:
-- 'cash', 'bank_transfer', 'cheque', 'online', 'other'
*/
