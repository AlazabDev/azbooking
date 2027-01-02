ALTER TABLE public.maintenance_requests
  ADD COLUMN appointment_date date,
  ADD COLUMN appointment_time time without time zone;

CREATE TABLE public.maintenance_appointment_slots (
  appointment_date date NOT NULL,
  appointment_time time without time zone NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT maintenance_appointment_slots_pkey PRIMARY KEY (appointment_date, appointment_time)
);

GRANT SELECT ON public.maintenance_appointment_slots TO anon, authenticated;
GRANT ALL ON public.maintenance_appointment_slots TO service_role;
ALTER TABLE public.maintenance_appointment_slots ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public can view appointment availability"
  ON public.maintenance_appointment_slots
  FOR SELECT TO anon, authenticated
  USING (true);

CREATE OR REPLACE FUNCTION public.validate_maintenance_appointment()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  current_cairo timestamp without time zone;
BEGIN
  IF NEW.service_type NOT IN (
    'السباكة وكشف التسربات',
    'الأعمال الكهربائية',
    'التكييف والتهوية',
    'الدهانات والترميم',
    'النجارة والألوميتال والأقفال',
    'عقد صيانة فرع تجاري',
    'أخرى'
  ) THEN
    RAISE EXCEPTION 'Invalid maintenance service' USING ERRCODE = '22023';
  END IF;

  IF NEW.appointment_date IS NULL AND NEW.appointment_time IS NULL THEN
    RETURN NEW;
  END IF;

  IF NEW.appointment_date IS NULL OR NEW.appointment_time IS NULL THEN
    RAISE EXCEPTION 'Appointment date and time must be selected together' USING ERRCODE = '22023';
  END IF;

  IF EXTRACT(DOW FROM NEW.appointment_date) NOT BETWEEN 0 AND 4 THEN
    RAISE EXCEPTION 'Appointments are available Sunday through Thursday' USING ERRCODE = '22023';
  END IF;

  IF NEW.appointment_time < TIME '09:00'
     OR NEW.appointment_time >= TIME '17:00'
     OR EXTRACT(MINUTE FROM NEW.appointment_time) <> 0
     OR EXTRACT(SECOND FROM NEW.appointment_time) <> 0 THEN
    RAISE EXCEPTION 'Appointment time must be on the hour between 09:00 and 17:00' USING ERRCODE = '22023';
  END IF;

  current_cairo := now() AT TIME ZONE 'Africa/Cairo';
  IF NEW.appointment_date + NEW.appointment_time <= current_cairo THEN
    RAISE EXCEPTION 'Appointment must be in the future' USING ERRCODE = '22023';
  END IF;

  RETURN NEW;
END;
$$;
REVOKE ALL ON FUNCTION public.validate_maintenance_appointment() FROM PUBLIC, anon, authenticated;

CREATE TRIGGER validate_maintenance_appointment_before_write
  BEFORE INSERT OR UPDATE OF appointment_date, appointment_time ON public.maintenance_requests
  FOR EACH ROW EXECUTE FUNCTION public.validate_maintenance_appointment();

CREATE OR REPLACE FUNCTION public.publish_maintenance_appointment_slot()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  IF NEW.appointment_date IS NOT NULL AND NEW.appointment_time IS NOT NULL THEN
    INSERT INTO public.maintenance_appointment_slots (appointment_date, appointment_time)
    VALUES (NEW.appointment_date, NEW.appointment_time);
  END IF;
  RETURN NEW;
END;
$$;
REVOKE ALL ON FUNCTION public.publish_maintenance_appointment_slot() FROM PUBLIC, anon, authenticated;

CREATE TRIGGER publish_maintenance_appointment_slot_after_insert
  AFTER INSERT ON public.maintenance_requests
  FOR EACH ROW EXECUTE FUNCTION public.publish_maintenance_appointment_slot();

ALTER PUBLICATION supabase_realtime ADD TABLE public.maintenance_appointment_slots;