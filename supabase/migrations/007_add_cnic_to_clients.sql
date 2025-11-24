-- Migration: Add CNIC field to clients table
-- CNIC (Computerized National Identity Card) - Pakistani national ID

-- Add CNIC column to clients table
ALTER TABLE public.clients
ADD COLUMN IF NOT EXISTS cnic TEXT;

-- Add comment to document the field
COMMENT ON COLUMN public.clients.cnic IS 'Pakistani CNIC (13 digits without dashes, e.g., 1234567890123)';

-- Optionally add a check constraint to ensure CNIC format (13 digits)
-- Uncomment the following line if you want to enforce the format at database level
-- ALTER TABLE public.clients ADD CONSTRAINT cnic_format_check CHECK (cnic IS NULL OR cnic ~ '^\d{13}$');
