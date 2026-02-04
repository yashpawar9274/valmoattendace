-- Add is_approved column to profiles for admin approval workflow
ALTER TABLE public.profiles 
ADD COLUMN IF NOT EXISTS is_approved boolean DEFAULT false;

-- Add phone column to profiles if not exists (for phone auth)
ALTER TABLE public.profiles 
ADD COLUMN IF NOT EXISTS phone text;

-- Create index for faster lookups
CREATE INDEX IF NOT EXISTS idx_profiles_is_approved ON public.profiles(is_approved);

-- Update existing profiles to be approved (so existing users aren't locked out)
UPDATE public.profiles SET is_approved = true WHERE is_approved IS NULL OR is_approved = false;