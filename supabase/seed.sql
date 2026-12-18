-- PulseHub local seed (runs after migrations on `supabase db reset`).
-- Creates one confirmed demo user and 90 days of deterministic sample data for it.
--   email:    demo@pulsehub.local
--   password: pulsehub-demo
-- Do not run this against production: it creates a user with a known password.

do $$
declare
  demo_id constant uuid := '00000000-0000-4000-8000-00000000d3e0';
begin
  if exists (select 1 from auth.users where id = demo_id) then
    raise notice 'Demo user already exists, skipping seed';
    return;
  end if;

  insert into auth.users (
    instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
    raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
    confirmation_token, recovery_token, email_change_token_new, email_change
  ) values (
    '00000000-0000-0000-0000-000000000000', demo_id, 'authenticated', 'authenticated',
    'demo@pulsehub.local', extensions.crypt('pulsehub-demo', extensions.gen_salt('bf')), now(),
    '{"provider":"email","providers":["email"]}',
    '{"app":"pulsehub","full_name":"Demo User","currency":"MYR","timezone":"Asia/Kuala_Lumpur"}',
    now(), now(), '', '', '', ''
  );

  insert into auth.identities (provider_id, user_id, identity_data, provider, last_sign_in_at, created_at, updated_at)
  values (
    demo_id::text, demo_id,
    jsonb_build_object('sub', demo_id::text, 'email', 'demo@pulsehub.local', 'email_verified', true),
    'email', now(), now(), now()
  );

  -- the signup trigger has created the profile, categories and first account
  perform pulsehub_private.generate_demo_data(demo_id, (now() at time zone 'Asia/Kuala_Lumpur')::date);
  update public.profiles set demo_seeded_at = now() where id = demo_id;
end;
$$;
