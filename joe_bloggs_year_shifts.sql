-- Joe Bloggs 1-Year Shift Schedule
-- Daily morning and evening shifts for comprehensive care

-- Morning shifts (8:00 AM - 12:00 PM) for next 365 days
INSERT INTO shifts (id, caregiver_id, client_id, shift_date, start_time, end_time, status, shift_type, hourly_rate, total_hours, notes, created_at, updated_at)
SELECT 
  'shift-joe-morning-' || to_char(generate_series, 'YYYY-MM-DD'),
  '074f354b-1786-4930-95f0-12fecd801d19', -- Sunita Yadav (care team member)
  'client-joe-bloggs',
  generate_series::date,
  '08:00:00'::time,
  '12:00:00'::time,
  'scheduled',
  'morning',
  30.00,
  4.00,
  'Morning care for Joe Bloggs - medication, personal care, meals',
  NOW(),
  NOW()
FROM generate_series('2025-08-28'::date, '2026-08-27'::date, '1 day'::interval);

-- Evening shifts (4:00 PM - 8:00 PM) for next 365 days  
INSERT INTO shifts (id, caregiver_id, client_id, shift_date, start_time, end_time, status, shift_type, hourly_rate, total_hours, notes, created_at, updated_at)
SELECT 
  'shift-joe-evening-' || to_char(generate_series, 'YYYY-MM-DD'),
  '074f354b-1786-4930-95f0-12fecd801d19', -- Sunita Yadav (care team member)
  'client-joe-bloggs',
  generate_series::date,
  '16:00:00'::time,
  '20:00:00'::time,
  'scheduled',
  'evening',
  30.00,
  4.00,
  'Evening care for Joe Bloggs - medication, mobility assistance, companionship',
  NOW(),
  NOW()
FROM generate_series('2025-08-28'::date, '2026-08-27'::date, '1 day'::interval);
