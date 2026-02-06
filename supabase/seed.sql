-- Mock Data

-- Schools
insert into schools (id, name, district, state) values
  ('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'Govt High School, Kampur', 'Nagaon', 'Assam'),
  ('b0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', 'Model School, Raha', 'Nagaon', 'Assam');

-- Note: Users must be created in auth.users first for profiles to reference them.
-- Since we can't seed auth.users easily via SQL without admin API, 
-- this seed file assumes users exist or is for reference.
-- WE will use a "mock mode" in the frontend if Supabase is not connected.
