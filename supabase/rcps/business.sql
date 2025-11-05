drop function if exists create_business(text, text, text) cascade;
create or replace function create_business(
  p_store_name text default 'Sucursal Principal',
  p_register_name text default 'Caja Principal',
  p_employee_name text default 'Owner'
)
returns json
language plpgsql
security definer
set search_path = public, extensions, pg_temp
as $$
declare
  v_uid uuid := auth.uid();
  v_email text;
  v_business_id uuid;
  v_store_id uuid;
  v_employee_id uuid;
  v_register_id uuid;
  v_exists_employee boolean;
  v_exists_business boolean;
  v_free_plan_id uuid;
  v_subscription_id uuid;
begin
  if v_uid is null then
    raise exception 'Not authenticated';
  end if;

  set local row_security = off;

  select email into v_email from auth.users where id = v_uid;
  if v_email is null then
    raise exception 'Email not found for authenticated user';
  end if;

  select exists(select 1 from business where auth_user_id = v_uid)
  into v_exists_business;
  if v_exists_business then
    raise exception 'User already owns a business';
  end if;

  select exists(select 1 from employees where auth_user_id = v_uid and is_active = true)
  into v_exists_employee;
  if v_exists_employee then
    raise exception 'User is already an employee of another business';
  end if;

  insert into business (auth_user_id, created_at)
  values (v_uid, now())
  returning id into v_business_id;

  insert into stores (business_id, name, default_tax, currency_code, country, is_active, created_at)
  values (
    v_business_id,
    coalesce(p_store_name, 'Sucursal Principal'),
    0.00,
    'USD',
    'US',
    true,
    now()
  )
  returning id into v_store_id;

  insert into employees (
    store_id,
    business_id,
    auth_user_id,
    full_name,
    email,
    role,
    is_active,
    created_at
  )
  values (
    v_store_id,
    v_business_id,
    v_uid,
    coalesce(p_employee_name, 'Owner'),
    v_email,
    'owner',
    true,
    now()
  )
  returning id into v_employee_id;

  insert into cash_registers (store_id, name, is_active, created_at)
  values (
    v_store_id,
    coalesce(p_register_name, 'Caja Principal'),
    true,
    now()
  )
  returning id into v_register_id;

  select id
  into v_free_plan_id
  from plans
  where name = 'free'
  limit 1;

  if v_free_plan_id is null then
    raise exception 'Free plan not found in plans table';
  end if;

  insert into subscriptions (
    business_id,
    provider,
    status,
    plan_id,
    current_period_start,
    current_period_end,
    created_at
  )
  values (
    v_business_id,
    'internal',
    'free',
    v_free_plan_id,
    now(),
    now() + interval '100 years',
    now()
  )
  returning id into v_subscription_id;

  return json_build_object(
    'business_id', v_business_id,
    'store_id', v_store_id,
    'employee_id', v_employee_id,
    'register_id', v_register_id,
    'subscription_id', v_subscription_id,
    'plan', 'Free'
  );
end;
$$;
