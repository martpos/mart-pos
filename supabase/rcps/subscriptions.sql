drop function if exists get_or_create_stripe_customer() cascade;

create or replace function get_or_create_stripe_customer()
returns table (
  business_id uuid,
  user_id uuid,
  user_email text,
  provider_customer_id text
)
language plpgsql
security definer
set search_path = public, extensions, pg_temp
as $$
declare
  v_uid uuid := auth.uid();
  v_owner boolean := false;
begin
  if v_uid is null then
    raise exception 'Not authenticated';
  end if;

  set local row_security = off;

  select exists(select 1 from business where auth_user_id = v_uid)
  into v_owner;

  if not v_owner then
    return query
    with emp as (
      select e.business_id, u.id as user_id, u.email::text as user_email
      from employees e
      join auth.users u on u.id = v_uid
      where e.auth_user_id = v_uid
      limit 1
    ),
    sub as (
      select s.provider_customer_id, s.business_id
      from subscriptions s
      join emp on emp.business_id = s.business_id
      order by s.created_at desc
      limit 1
    )
    select emp.business_id, emp.user_id, emp.user_email, sub.provider_customer_id
    from emp
    left join sub on emp.business_id = sub.business_id;
  else
    return query
    with biz as (
      select b.id as business_id, b.auth_user_id as user_id, u.email::text as user_email
      from business b
      join auth.users u on u.id = b.auth_user_id
      where b.auth_user_id = v_uid
      limit 1
    ),
    sub as (
      select s.provider_customer_id, s.business_id
      from subscriptions s
      join biz on biz.business_id = s.business_id
      order by s.created_at desc
      limit 1
    )
    select biz.business_id, biz.user_id, biz.user_email, sub.provider_customer_id
    from biz
    left join sub on biz.business_id = sub.business_id;
  end if;
end;
$$;

drop function if exists upsert_subscription_stripe(
  timestamptz, timestamptz, uuid, text, text, text, text, text, text, text,
  timestamptz, timestamptz, timestamptz, uuid
) cascade;

create or replace function upsert_subscription_stripe(
  p_current_period_end timestamptz,
  p_current_period_start timestamptz,
  p_plan_id uuid,
  p_provider text,
  p_provider_customer_id text,
  p_provider_price_id text,
  p_provider_product_id text,
  p_provider_subscription_id text,
  p_provider_subscription_item_id text,
  p_status text,
  p_trial_start timestamptz default null,
  p_trial_end timestamptz default null,
  p_canceled_at timestamptz default null,
  p_business_id uuid default null
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_subscription_id uuid;
begin
  if p_business_id is null then
    raise exception '❌ Se requiere business_id para crear la suscripción.';
  end if;

  select id
  into v_subscription_id
  from subscriptions
  where business_id = p_business_id
  limit 1;

  if found then
    update subscriptions
    set
      provider_subscription_id = p_provider_subscription_id,
      provider_subscription_item_id = p_provider_subscription_item_id,
      provider_price_id = p_provider_price_id,
      provider_product_id = p_provider_product_id,
      status = p_status,
      trial_start = coalesce(p_trial_start, subscriptions.trial_start),
      trial_end   = coalesce(p_trial_end, subscriptions.trial_end),
      current_period_start = p_current_period_start,
      current_period_end   = p_current_period_end,
      canceled_at          = p_canceled_at,
      plan_id              = p_plan_id,
      updated_at           = now()
    where business_id = p_business_id
    returning id into v_subscription_id;

    raise notice '🔄 Suscripción actualizada: business_id=%, status=%',
      p_business_id, p_status;
  else
    insert into subscriptions (
      business_id,
      provider,
      provider_customer_id,
      provider_subscription_id,
      provider_subscription_item_id,
      provider_price_id,
      provider_product_id,
      status,
      trial_start,
      trial_end,
      current_period_start,
      current_period_end,
      canceled_at,
      plan_id,
      created_at
    )
    values (
      p_business_id,
      p_provider,
      p_provider_customer_id,
      p_provider_subscription_id,
      p_provider_subscription_item_id,
      p_provider_price_id,
      p_provider_product_id,
      p_status,
      p_trial_start,
      p_trial_end,
      p_current_period_start,
      p_current_period_end,
      p_canceled_at,
      p_plan_id,
      now()
    )
    returning id into v_subscription_id;

    raise notice '🆕 Nueva suscripción creada: business_id=%, status=%',
      p_business_id, p_status;
  end if;

  return v_subscription_id;
end;
$$;

drop function if exists set_subscription_status(text, text) cascade;

create or replace function set_subscription_status(
  p_provider_subscription_id text,
  p_status text
)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  update subscriptions
  set status = p_status,
      updated_at = now()
  where provider_subscription_id = p_provider_subscription_id;

  if not found then
    raise notice '⚠️ No se encontró subscription_id % para actualizar.', p_provider_subscription_id;
  end if;
end;
$$;

drop function if exists record_stripe_trial(text, text, timestamptz, timestamptz) cascade;

create or replace function record_stripe_trial(
  p_provider_subscription_id text,
  p_provider_customer_id text,
  p_trial_start timestamptz,
  p_trial_end timestamptz
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_business_id uuid;
begin
  select business_id
  into v_business_id
  from subscriptions
  where provider_customer_id = p_provider_customer_id
  order by created_at desc
  limit 1;

  if v_business_id is null then
    select business_id
    into v_business_id
    from subscriptions
    where provider_subscription_id = p_provider_subscription_id
    order by created_at desc
    limit 1;
  end if;

  if v_business_id is null then
    raise notice '⚠️ No se encontró business_id para el cliente % ni para la suscripción %',
      p_provider_customer_id, p_provider_subscription_id;
    return;
  end if;

  update subscriptions
  set
    provider = 'stripe',
    provider_customer_id = p_provider_customer_id,
    provider_subscription_id = p_provider_subscription_id,
    status = 'trialing',
    trial_start = p_trial_start,
    trial_end = p_trial_end,
    current_period_start = p_trial_start,
    current_period_end = p_trial_end,
    updated_at = now()
  where business_id = v_business_id;

  raise notice 'Trial registrado con Stripe. business_id=%, trial_end=%', v_business_id, p_trial_end;
end;
$$;

drop function if exists get_subscription(boolean) cascade;

create or replace function get_subscription(
  use_test_mode boolean default false
)
returns table (
  id uuid,
  business_id uuid,
  plan_id uuid,
  plan_name text,
  stripe_product_id text,
  stripe_price_id text,
  provider text,
  provider_customer_id text,
  provider_subscription_id text,
  provider_subscription_item_id text,
  provider_price_id text,
  status text,
  trial_start timestamptz,
  trial_end timestamptz,
  current_period_start timestamptz,
  current_period_end timestamptz,
  canceled_at timestamptz,
  created_at timestamptz,
  updated_at timestamptz,

  last_plan_id uuid,
  last_plan_name text,
  last_status text,
  last_canceled_at timestamptz,
  last_change_type text,
  last_changed_at timestamptz,
  monthly_changes int,
  last_change_month int,
  last_change_year int
)
language plpgsql
security definer
set search_path = public
as $$
begin
  if use_test_mode then
    return query
    select
      s.id,
      s.business_id,
      s.plan_id,
      p.name as plan_name,
      p.stripe_product_id_test as stripe_product_id,
      p.stripe_price_id_test as stripe_price_id,
      s.provider,
      s.provider_customer_id,
      s.provider_subscription_id,
      s.provider_subscription_item_id,
      s.provider_price_id,
      s.status,
      s.trial_start,
      s.trial_end,
      s.current_period_start,
      s.current_period_end,
      s.canceled_at,
      s.created_at,
      s.updated_at,
      s.last_plan_id,
      lp.name as last_plan_name,
      s.last_status,
      s.last_canceled_at,
      sh.change_type as last_change_type,
      sh.changed_at as last_changed_at,
      s.monthly_changes,
      s.last_change_month,
      s.last_change_year
    from subscriptions s
    left join plans p on p.id = s.plan_id
    left join plans lp on lp.id = s.last_plan_id
    left join subscription_history sh on sh.business_id = s.business_id
    join business b on b.id = s.business_id
    where b.auth_user_id = auth.uid()
    order by sh.changed_at desc nulls last, s.updated_at desc
    limit 1;
  else
    return query
    select
      s.id,
      s.business_id,
      s.plan_id,
      p.name as plan_name,
      p.stripe_product_id_prod as stripe_product_id,
      p.stripe_price_id_prod as stripe_price_id,
      s.provider,
      s.provider_customer_id,
      s.provider_subscription_id,
      s.provider_subscription_item_id,
      s.provider_price_id,
      s.status,
      s.trial_start,
      s.trial_end,
      s.current_period_start,
      s.current_period_end,
      s.canceled_at,
      s.created_at,
      s.updated_at,
      s.last_plan_id,
      lp.name as last_plan_name,
      s.last_status,
      s.last_canceled_at,
      sh.change_type as last_change_type,
      sh.changed_at as last_changed_at,
      s.monthly_changes,
      s.last_change_month,
      s.last_change_year
    from subscriptions s
    left join plans p on p.id = s.plan_id
    left join plans lp on lp.id = s.last_plan_id
    left join subscription_history sh on sh.business_id = s.business_id
    join business b on b.id = s.business_id
    where b.auth_user_id = auth.uid()
    order by sh.changed_at desc nulls last, s.updated_at desc
    limit 1;
  end if;
end;
$$;
alter table subscriptions
add column monthly_changes int not null default 0,
add column last_change_month int not null default extract(month from now()),
add column last_change_year int not null default extract(year from now()),
add column if not exists last_changed_at timestamptz;


drop function if exists get_subscription_by_customer(text, boolean) cascade;

create or replace function get_subscription_by_customer(
  p_provider_customer_id text,
  use_test_mode boolean default false
)
returns table (
  id uuid,
  business_id uuid,
  plan_id uuid,
  plan_name text,
  stripe_product_id text,
  stripe_price_id text,
  provider text,
  provider_customer_id text,
  provider_subscription_id text,
  provider_subscription_item_id text,
  provider_price_id text,
  status text,
  trial_start timestamptz,
  trial_end timestamptz,
  current_period_start timestamptz,
  current_period_end timestamptz,
  canceled_at timestamptz,
  created_at timestamptz,
  updated_at timestamptz
)
language plpgsql
security definer
set search_path = public
as $$
begin
  if use_test_mode then
    return query
    select
      s.id,
      s.business_id,
      s.plan_id,
      p.name as plan_name,
      p.stripe_product_id_test as stripe_product_id,  
      p.stripe_price_id_test as stripe_price_id,
      s.provider,
      s.provider_customer_id,
      s.provider_subscription_id,
      s.provider_subscription_item_id,
      s.provider_price_id,
      s.status,
      s.trial_start,
      s.trial_end,
      s.current_period_start,
      s.current_period_end,
      s.canceled_at,
      s.created_at,
      s.updated_at
    from subscriptions s
    left join plans p on p.id = s.plan_id
    where s.provider_customer_id = p_provider_customer_id
    order by s.created_at desc
    limit 1;
  else
    return query
    select
      s.id,
      s.business_id,
      s.plan_id,
      p.name as plan_name,
      p.stripe_product_id_prod as stripe_product_id, 
      p.stripe_price_id_prod as stripe_price_id,
      s.provider,
      s.provider_customer_id,
      s.provider_subscription_id,
      s.provider_subscription_item_id,
      s.provider_price_id,
      s.status,
      s.trial_start,
      s.trial_end,
      s.current_period_start,
      s.current_period_end,
      s.canceled_at,
      s.created_at,
      s.updated_at
    from subscriptions s
    left join plans p on p.id = s.plan_id
    where s.provider_customer_id = p_provider_customer_id
    order by s.created_at desc
    limit 1;
  end if;
end;
$$;


drop function if exists get_monthly_plan_changes(uuid);
create or replace function get_monthly_plan_changes(p_business_id uuid)
returns int
language plpgsql
security definer
set search_path = public
as $$
declare
  changes_count int;
  start_of_month timestamptz;
begin
  start_of_month := date_trunc('month', now());

  select count(*) into changes_count
  from subscription_history
  where business_id = p_business_id
    and changed_at >= start_of_month
    and change_type in ('upgrade', 'downgrade', 'plan_change');

  return changes_count;
end;
$$;
