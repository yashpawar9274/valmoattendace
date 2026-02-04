-- Enable realtime for attendance table for live updates
ALTER PUBLICATION supabase_realtime ADD TABLE public.attendance;

-- Enable realtime for leaves table
ALTER PUBLICATION supabase_realtime ADD TABLE public.leaves;

-- Enable realtime for profiles table (for admin approval updates)
ALTER PUBLICATION supabase_realtime ADD TABLE public.profiles;