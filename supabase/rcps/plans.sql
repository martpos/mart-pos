create table if not exists plans (
  id uuid primary key default uuid_generate_v4(),
  name text unique not null,
  description text,
  monthly_price numeric not null default 0,
  yearly_price numeric,
  stripe_product_id_prod text unique,
  stripe_price_id_prod text unique,
  stripe_yearly_price_id_prod text unique,
  stripe_product_id_test text unique,
  stripe_price_id_test text unique,
  stripe_yearly_price_id_test text unique,
  max_stores int,
  max_cash_registers int,
  max_employees int,
  max_categories int,
  max_products int,
  max_stock_movements int,
  max_sales_per_month int,
  support_level text,
  employee_photo boolean default false,
  product_image boolean default false,
  employee_cards boolean default false,
  watermark_free_receipts boolean default false,
  created_at timestamptz default now()
);

insert into plans (
  name, description, monthly_price, yearly_price,
  max_stores, max_cash_registers, max_employees, max_categories, max_products,
  max_stock_movements, max_sales_per_month, support_level,
  employee_photo, product_image, employee_cards, watermark_free_receipts
)
values
  ('free', 'Plan básico para probar el sistema.', 0, 0,
    1, 1, 1, 5, 50, 500, 100, 'Documentación',
    false, false, false, false),

  ('entrepreneur', 'Para pequeños negocios familiares.', 9.99, 95.90,
    1, 2, 3, 20, 300, 5000, 2000, 'Email 48h',
    false, false, false, false),

  ('pro', 'Ideal para negocios en crecimiento.', 19.99, 191.90,
    2, 5, 10, 100, 20000, null, 50000, 'Email 24h',
    true, true, true, false),

  ('enterprise', 'Para empresas con múltiples sucursales.', 49.99, 479.90,
    5, 15, 30, 500, 50000, null, 200000, 'Chat / Prioritario',
    true, true, true, true);

update plans set
  stripe_product_id_prod = null,
  stripe_price_id_prod = null,
  stripe_yearly_price_id_prod = null
where name = 'free';

update plans set
  stripe_product_id_prod = 'prod_TDjzRoirUJ6OsK',
  stripe_price_id_prod = 'price_1SHIVdRr4w2Na2gnYvSUwmr5',    
  stripe_yearly_price_id_prod = 'price_1SNI6eRr4w2Na2gnQMpVRNi1' 
where name = 'entrepreneur';

-- 🚀 PRO
update plans set
  stripe_product_id_prod = 'prod_TDjzHHG49oRdRZ',
  stripe_price_id_prod = 'price_1SHIVyRr4w2Na2gnqtmH8nyF',       
  stripe_yearly_price_id_prod = 'price_1SNI6wRr4w2Na2gnbrKCrCFX'  
where name = 'pro';

-- 🏢 PREMIUM / ENTERPRISE
update plans set
  stripe_product_id_prod = 'prod_TDk0uEwsxsBSAH',
  stripe_price_id_prod = 'price_1SHIWIRr4w2Na2gnH7YB3WB4',        
  stripe_yearly_price_id_prod = 'price_1SNI5aRr4w2Na2gnFbsjzgxK'   
where name = 'enterprise';


update plans set
  stripe_product_id_test = null,
  stripe_price_id_test = null,
  stripe_yearly_price_id_test = null
where name = 'free';

update plans set
  stripe_product_id_test = 'prod_TDvnNgM5ZJ3kRv',
  stripe_price_id_test = 'price_1SHTvjRr4w2Na2gnngvwzult',
  stripe_yearly_price_id_test = 'price_1SMCW8Rr4w2Na2gnaKxwQ0uU'
where name = 'entrepreneur';

update plans set
  stripe_product_id_test = 'prod_TDvnV0t02voVXc',
  stripe_price_id_test = 'price_1SHTvaRr4w2Na2gnzaV2RWyP',
  stripe_yearly_price_id_test = 'price_1SMCyIRr4w2Na2gnvIpska5w'
where name = 'pro';

update plans set
  stripe_product_id_test = 'prod_TDvnCuVM7vP3i3',
  stripe_price_id_test = 'price_1SHTvqRr4w2Na2gn3K0bKtgi',
  stripe_yearly_price_id_test = 'price_1SMCVFRr4w2Na2gnmw2i5hGe'
where name = 'enterprise';

drop function if exists get_plan_by_price_id(text, boolean) cascade;

create or replace function get_plan_by_price_id(
  p_price_id text,
  use_test_mode boolean default false
)
returns table (
  id uuid,
  name text,
  monthly_price numeric,
  yearly_price numeric,
  stripe_product_id text,
  stripe_price_id text,
  stripe_yearly_price_id text,
  employee_photo boolean,
  product_image boolean,
  employee_cards boolean,
  watermark_free_receipts boolean
)
language plpgsql
security definer
set search_path = public
as $$
begin
  if use_test_mode then
    return query
      select
        p.id,
        p.name,
        p.monthly_price,
        p.yearly_price,
        p.stripe_product_id_test as stripe_product_id,
        p.stripe_price_id_test as stripe_price_id,
        p.stripe_yearly_price_id_test as stripe_yearly_price_id,
        p.employee_photo,
        p.product_image,
        p.employee_cards,
        p.watermark_free_receipts
      from plans p
      where p.stripe_price_id_test = p_price_id
         or p.stripe_yearly_price_id_test = p_price_id
      limit 1;
  else
    return query
      select
        p.id,
        p.name,
        p.monthly_price,
        p.yearly_price,
        p.stripe_product_id_prod as stripe_product_id,
        p.stripe_price_id_prod as stripe_price_id,
        p.stripe_yearly_price_id_prod as stripe_yearly_price_id,
        p.employee_photo,
        p.product_image,
        p.employee_cards,
        p.watermark_free_receipts
      from plans p
      where p.stripe_price_id_prod = p_price_id
         or p.stripe_yearly_price_id_prod = p_price_id
      limit 1;
  end if;
end;
$$;

drop function if exists get_current_plan(uuid) cascade;
create or replace function get_current_plan(
  p_store_id uuid
)
returns json
language plpgsql
security definer
set search_path = public, extensions, pg_temp
as $$
declare
  v_uid uuid := auth.uid();
  v_store stores;
  v_business business;
  v_emp employees;
  v_sub record;
  v_plan record;
  v_business_id uuid;
begin
  if v_uid is null then
    raise exception 'NOT_AUTHENTICATED: No se pudo obtener el usuario autenticado';
  end if;

  set local row_security = off;

  select * into v_store from stores where id = p_store_id limit 1;

  if not found then
    raise exception 'STORE_NOT_FOUND: No se encontró la tienda especificada';
  end if;

  v_business_id := v_store.business_id;

  select * into v_business
  from business b
  where b.id = v_business_id
    and b.auth_user_id = v_uid
  limit 1;

  if v_business.id is null then
    select * into v_emp
    from employees e
    where e.auth_user_id = v_uid
      and e.store_id = p_store_id
      and e.is_active = true
    limit 1;

    if not found then
      raise exception 'ACCESS_DENIED: No tienes permisos para ver el plan de este negocio';
    end if;
  end if;

  select *
  into v_sub
  from subscriptions s
  where s.business_id = v_business_id
    and s.status in ('active', 'trialing', 'past_due', 'free')
  order by s.created_at desc
  limit 1;

  if not found then
    raise exception 'NO_SUBSCRIPTION: No se encontró una suscripción activa para este negocio';
  end if;

  select *
  into v_plan
  from plans p
  where p.id = (v_sub.plan_id)::uuid
  limit 1;

  if not found then
    raise exception 'PLAN_NOT_FOUND: No se encontró el plan asociado a la suscripción';
  end if;

  return json_build_object(
    'id', v_plan.id,
    'name', v_plan.name,
    'description', v_plan.description,
    'monthly_price', v_plan.monthly_price,
    'yearly_price', v_plan.yearly_price,
    'max_stores', v_plan.max_stores,
    'max_cash_registers', v_plan.max_cash_registers,
    'max_employees', v_plan.max_employees,
    'max_categories', v_plan.max_categories,
    'max_products', v_plan.max_products,
    'max_stock_movements', v_plan.max_stock_movements,
    'max_sales_per_month', v_plan.max_sales_per_month,
    'support_level', v_plan.support_level,
    'employee_photo', v_plan.employee_photo,
    'product_image', v_plan.product_image,
    'employee_cards', v_plan.employee_cards,
    'watermark_free_receipts', v_plan.watermark_free_receipts,
    'created_at', v_plan.created_at
  );
end;
$$;

drop function if exists get_current_plan_for_business(uuid) cascade;

create or replace function get_current_plan_for_business(
  p_business_id uuid
)
returns json
language plpgsql
security definer
set search_path = public, extensions, pg_temp
as $$
declare
  v_sub record;
  v_plan record;
begin
  set local row_security = off;

  select *
  into v_sub
  from subscriptions s
  where s.business_id = p_business_id
    and s.status in ('active', 'trialing', 'past_due', 'free')
  order by s.created_at desc
  limit 1;

  if not found then
    raise exception 'NO_SUBSCRIPTION: No se encontró una suscripción activa para este negocio';
  end if;

  select *
  into v_plan
  from plans p
  where p.id = (v_sub.plan_id)::uuid
  limit 1;

  if not found then
    raise exception 'PLAN_NOT_FOUND: No se encontró el plan asociado a la suscripción';
  end if;

  return json_build_object(
    'id', v_plan.id,
    'name', v_plan.name,
    'max_stores', v_plan.max_stores,
    'max_cash_registers', v_plan.max_cash_registers,
    'max_employees', v_plan.max_employees,
    'max_categories', v_plan.max_categories,
    'max_products', v_plan.max_products,
    'max_stock_movements', v_plan.max_stock_movements,
    'max_sales_per_month', v_plan.max_sales_per_month,
    'employee_photo', v_plan.employee_photo,
    'product_image', v_plan.product_image,
    'employee_cards', v_plan.employee_cards,
    'watermark_free_receipts', v_plan.watermark_free_receipts
  );
end;
$$;

drop function if exists get_plan_usage(uuid) cascade;

create or replace function get_plan_usage(
  p_store_id uuid default null  
)
returns json
language plpgsql
security definer
set search_path = public, extensions, pg_temp
as $$
declare
  v_uid uuid := auth.uid();
  v_business_id uuid;
  v_usage json;
  v_month_start timestamptz := date_trunc('month', now());
begin
  if v_uid is null then
    raise exception 'NOT_AUTHENTICATED: Usuario no autenticado';
  end if;

  set local row_security = off;

  if p_store_id is null then
    select id into v_business_id
    from business
    where auth_user_id = v_uid
    limit 1;

    if v_business_id is null then
      select business_id into v_business_id
      from employees
      where auth_user_id = v_uid
        and is_active = true
      limit 1;
    end if;

    if v_business_id is null then
      raise exception 'BUSINESS_NOT_FOUND: No se pudo determinar el negocio del usuario actual';
    end if;
  else
    select s.business_id into v_business_id
    from stores s
    where s.id = p_store_id
    limit 1;

    if v_business_id is null then
      raise exception 'STORE_NOT_FOUND: No se encontró la tienda especificada';
    end if;
  end if;

  v_usage := json_build_object(
    'stores', (
      select count(*) from stores s where s.business_id = v_business_id
    ),
    'cashRegisters', (
      select count(*)
      from cash_registers cr
      join stores s on s.id = cr.store_id
      where s.business_id = v_business_id
        and (p_store_id is null or s.id = p_store_id)
        and cr.is_active = true
    ),
    'employees', (
      select count(*)
      from employees e
      where e.business_id = v_business_id
        and (p_store_id is null or e.store_id = p_store_id)
        and e.is_active = true
    ),
    'categories', (
      select count(*)
      from categories c
      join stores s on s.id = c.store_id
      where s.business_id = v_business_id
        and (p_store_id is null or s.id = p_store_id)
    ),
    'products', (
      select count(*)
      from products p
      join stores s on s.id = p.store_id
      where s.business_id = v_business_id
        and (p_store_id is null or s.id = p_store_id)
    ),
    'stockMovements', (
      select count(*)
      from stock_movements sm
      join stores s on s.id = sm.store_id
      where s.business_id = v_business_id
        and (p_store_id is null or s.id = p_store_id)
    ),
    'monthlySales', (
      select coalesce(sum(sa.grand_total), 0)
      from sales sa
      where sa.business_id = v_business_id
        and (p_store_id is null or sa.store_id = p_store_id)
        and sa.created_at >= v_month_start
    )
  );

  return v_usage;
end;
$$;
