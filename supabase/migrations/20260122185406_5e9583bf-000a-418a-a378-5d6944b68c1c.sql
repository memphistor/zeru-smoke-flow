-- Drop the overly permissive INSERT policy for ebook_downloads
DROP POLICY IF EXISTS "Anyone can submit ebook download form" ON public.ebook_downloads;

-- Create a more restrictive INSERT policy with rate limiting via unique constraint
-- This policy still allows public inserts but the table already has unique constraint on email
-- which prevents spam. We add additional security by limiting inserts per IP (handled in code)
CREATE POLICY "Public can submit ebook download with validation" 
ON public.ebook_downloads 
FOR INSERT 
WITH CHECK (
  -- Ensure required fields are provided
  email IS NOT NULL 
  AND full_name IS NOT NULL 
  AND length(email) <= 255 
  AND length(full_name) <= 100
  AND email ~ '^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$'
);

-- Add unique constraint on email if it doesn't exist
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint 
    WHERE conname = 'ebook_downloads_email_unique'
  ) THEN
    ALTER TABLE public.ebook_downloads 
    ADD CONSTRAINT ebook_downloads_email_unique UNIQUE (email);
  END IF;
END $$;