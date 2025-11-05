drop function if exists create_store(uuid, text, numeric, text, text, text) cascade;
create or replace function create_store(
  p_business_id uuid,
  p_name text,
  p_default_tax numeric default 0.00,
  p_currency_code text default 'USD',
  p_country text default 'US',
  p_city text default null
)
returns uuid
language plpgsql
security definer
as $$
declare
  v_store_id uuid;
begin
  if not app.is_owner_in_store(p_business_id) then
    raise exception 'Only owner can create stores';
  end if;

  insert into stores (
    business_id,
    name,
    default_tax,
    currency_code,
    country,
    city,
    is_active
  )
  values (
    p_business_id,
    p_name,
    coalesce(p_default_tax,0.00),
    coalesce(p_currency_code,'USD'),
    coalesce(p_country,'US'),
    p_city,
    true
  )
  returning id into v_store_id;

  insert into cash_registers (store_id, name, is_active)
  values (v_store_id, 'Caja Principal', true);

  return v_store_id;
end;
$$;

drop function if exists edit_store(
  uuid, text, text, text, text, text, numeric, text
) cascade;
create or replace function edit_store(
  p_store_id uuid,
  p_name text default null,
  p_address text default null,
  p_phone text default null,
  p_logo_url text default null,
  p_legal_name text default null,
  p_default_tax numeric default null,
  p_currency_code text default null
)
returns json
language plpgsql
security definer
set search_path = public, extensions, pg_temp
as $$
declare
  v_self employees;
  v_store stores;
  v_updated stores;
begin
  set local row_security = off;

  v_self := app.current_employee_in_store(p_store_id);

  select * into v_store
  from stores
  where id = p_store_id
  limit 1;

  if not found then
    raise exception 'Store not found';
  end if;

  if not v_store.is_active then
    raise exception 'Cannot edit a deactivated store';
  end if;

  if v_self.role <> 'owner' then
    raise exception 'Access denied: only owner can edit this store';
  end if;

  if not v_self.is_active then
    raise exception 'Employee is inactive';
  end if;

  update stores
  set
    name = coalesce(p_name, name),
    address = coalesce(p_address, address),
    phone = coalesce(p_phone, phone),
    logo_url = coalesce(p_logo_url, logo_url),
    legal_name = coalesce(p_legal_name, legal_name),
    default_tax = coalesce(p_default_tax, default_tax),
    currency_code = coalesce(p_currency_code, currency_code),
    updated_at = now()
  where id = p_store_id
  returning * into v_updated;

  return json_build_object(
    'id', v_updated.id,
    'name', v_updated.name,
    'address', v_updated.address,
    'phone', v_updated.phone,
    'logo_url', v_updated.logo_url,
    'legal_name', v_updated.legal_name,
    'currency_code', v_updated.currency_code,
    'default_tax', v_updated.default_tax,
    'is_active', v_updated.is_active,
    'updated_at', v_updated.updated_at
  );
end;
$$;


drop function if exists toggle_store_active(uuid, boolean) cascade;
create or replace function toggle_store_active(
  p_store_id uuid,
  p_active boolean
)
returns json
language plpgsql
security definer
set search_path = public, extensions, pg_temp
as $$
declare
  v_self employees;
  v_store stores;
  v_updated stores;
begin
  set local row_security = off;

  v_self := app.current_employee_in_store(p_store_id);

  select * into v_store
  from stores
  where id = p_store_id
  limit 1;

  if not found then
    raise exception 'Store not found';
  end if;

  if v_self.role <> 'owner' then
    raise exception 'Access denied: only owner can activate or deactivate a store';
  end if;

  if v_store.is_active = p_active then
    if p_active then
      raise exception 'Store is already active';
    else
      raise exception 'Store is already deactivated';
    end if;
  end if;

  update stores
  set is_active = p_active,
      updated_at = now()
  where id = p_store_id
  returning * into v_updated;

  return json_build_object(
    'id', v_updated.id,
    'is_active', v_updated.is_active,
    'updated_at', v_updated.updated_at
  );
end;
$$;

drop function if exists get_store_by_id(uuid) cascade;
create or replace function get_store_by_id(p_store_id uuid)
returns json
language plpgsql
security definer
set search_path = public, extensions, pg_temp
as $$
declare
  v_self employees;
  v_store stores;
  v_result json;
begin
  set local row_security = off;

  v_self := app.current_employee_in_store(p_store_id);

  select * into v_store
  from stores
  where id = p_store_id
  limit 1;

  if not found then
    raise exception 'Store not found';
  end if;

  if not v_store.is_active then
    raise exception 'STORE_DEACTIVATED';
  end if;

  if v_self.role in ('owner','admin') then
    select json_build_object(
      'id', s.id,
      'name', s.name,
      'logo_url', s.logo_url,
      'currency_code', s.currency_code,
      'default_tax', s.default_tax,
      'address', s.address,
      'phone', s.phone,
      'legal_name', s.legal_name,
      'tax_id', s.tax_id,
      'is_active', s.is_active,
      'created_at', s.created_at,
      'current_user_role', v_self.role
    )
    into v_result
    from stores s
    where s.id = p_store_id;

  elsif v_self.role = 'cashier' then
    select json_build_object(
      'id', s.id,
      'name', s.name,
      'logo_url', s.logo_url,
      'address', s.address,
      'phone', s.phone,
      'currency_code', s.currency_code,
      'default_tax', null,
      'legal_name', null,
      'tax_id', null,
      'is_active', s.is_active,
      'created_at', null,
      'current_user_role', v_self.role
    )
    into v_result
    from stores s
    where s.id = p_store_id;

  else
    raise exception 'Invalid role';
  end if;

  return v_result;
end;
$$;

drop function if exists get_user_stores() cascade;
create or replace function get_user_stores()
returns setof stores
language plpgsql
security definer
set search_path = public, extensions, pg_temp
as $$
declare
  v_uid uuid := auth.uid();
begin
  if v_uid is null then
    raise exception 'Not authenticated';
  end if;

  set local row_security = off;

  return query
  select distinct s.*
  from stores s
  where
    s.business_id in (
      select b.id from business b where b.auth_user_id = v_uid
    )
    or
    s.id in (
      select e.store_id
      from employees e
      join stores sx on sx.id = e.store_id
      where e.auth_user_id = v_uid
        and e.is_active = true
        and sx.is_active = true
    )
  order by s.created_at desc;
end;
$$;