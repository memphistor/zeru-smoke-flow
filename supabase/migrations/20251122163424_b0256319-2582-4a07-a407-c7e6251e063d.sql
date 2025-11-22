-- Create ebook_downloads table for lead collection
CREATE TABLE public.ebook_downloads (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  email TEXT NOT NULL,
  full_name TEXT NOT NULL,
  downloaded_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  ip_address TEXT,
  user_agent TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.ebook_downloads ENABLE ROW LEVEL SECURITY;

-- Anyone can insert (public form submission)
CREATE POLICY "Anyone can submit ebook download form"
ON public.ebook_downloads
FOR INSERT
WITH CHECK (true);

-- Create storage bucket for ebook PDF files
INSERT INTO storage.buckets (id, name, public)
VALUES ('ebooks', 'ebooks', true);

-- Allow anyone to read ebooks
CREATE POLICY "Anyone can download ebooks"
ON storage.objects
FOR SELECT
USING (bucket_id = 'ebooks');

-- Create index for email lookups
CREATE INDEX idx_ebook_downloads_email ON public.ebook_downloads(email);
CREATE INDEX idx_ebook_downloads_created_at ON public.ebook_downloads(created_at DESC);