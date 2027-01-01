CREATE TABLE public.maintenance_requests (
  id uuid PRIMARY KEY,
  full_name text NOT NULL,
  phone text NOT NULL,
  email text,
  location text NOT NULL,
  property_type text NOT NULL,
  service_type text NOT NULL,
  urgency text NOT NULL DEFAULT 'normal',
  problem_details text,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT maintenance_requests_name_length CHECK (char_length(full_name) BETWEEN 2 AND 120),
  CONSTRAINT maintenance_requests_phone_length CHECK (char_length(phone) BETWEEN 7 AND 25),
  CONSTRAINT maintenance_requests_email_length CHECK (email IS NULL OR char_length(email) <= 255),
  CONSTRAINT maintenance_requests_location_length CHECK (char_length(location) BETWEEN 2 AND 160),
  CONSTRAINT maintenance_requests_problem_length CHECK (problem_details IS NULL OR char_length(problem_details) <= 1200),
  CONSTRAINT maintenance_requests_urgency_valid CHECK (urgency IN ('normal', 'urgent')),
  CONSTRAINT maintenance_requests_property_valid CHECK (property_type IN ('residential', 'commercial', 'other'))
);
GRANT INSERT ON public.maintenance_requests TO anon;
GRANT ALL ON public.maintenance_requests TO service_role;
ALTER TABLE public.maintenance_requests ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public can submit maintenance requests" ON public.maintenance_requests FOR INSERT TO anon WITH CHECK (true);