create schema if not exists app;

create or replace function app.current_employee()
returns employees
language sql stable
as $$
  select e.*
  from employees e
  where e.auth_user_id = auth.uid()
    and e.is_active = true
  limit 1;
$$;


create or replace function app.is_owner_in_store(p_store uuid)
returns boolean
language sql stable
as $$
  select exists(
    select 1
    from employees e
    where e.store_id = p_store
      and e.auth_user_id = auth.uid()
      and e.role = 'owner'
      and e.is_active
  );
$$;


create or replace function app.is_admin_in_store(p_store uuid)
returns boolean
language sql stable
as $$
  select exists(
    select 1
    from employees e
    where e.store_id = p_store
      and e.auth_user_id = auth.uid()
      and e.role = 'admin'
      and e.is_active
  );
$$;


create or replace function app.is_cashier_in_store(p_store uuid)
returns boolean
language sql stable
as $$
  select exists(
    select 1
    from employees e
    where e.store_id = p_store
      and e.auth_user_id = auth.uid()
      and e.role = 'cashier'
      and e.is_active
  );
$$;


create or replace function app.touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;


create or replace function app.apply_stock_movement()
returns trigger
language plpgsql
as $$
begin
  insert into stock_items (store_id, product_id, on_hand)
  values (new.store_id, new.product_id, 0)
  on conflict (store_id, product_id) do nothing;
  if new.type = 'in' then
    update stock_items
      set on_hand = on_hand + new.quantity,
          updated_at = now()
      where store_id = new.store_id
        and product_id = new.product_id;
  elsif new.type = 'out' then
    update stock_items
      set on_hand = on_hand - new.quantity,
          updated_at = now()
      where store_id = new.store_id
        and product_id = new.product_id;
  elsif new.type = 'adjust' then
    update stock_items
      set on_hand = on_hand + new.quantity,
          updated_at = now()
      where store_id = new.store_id
        and product_id = new.product_id;
  end if;

  return new;
end;
$$;

create or replace function app.current_employee_in_store(p_store_id uuid)
returns employees
language plpgsql
security definer
set search_path = public, extensions, pg_temp
as $$
declare
  v_uid uuid := auth.uid();
  v_store stores;
  v_emp employees;
  v_is_owner boolean := false;
  v_owner_email text;
begin
  if v_uid is null then
    raise exception 'Not authenticated';
  end if;

  set local row_security = off;

  select * into v_store
  from stores s
  where s.id = p_store_id
  limit 1;

  if not found then
    raise exception 'Store not found';
  end if;

  select * into v_emp
  from employees e
  where e.auth_user_id = v_uid
    and e.store_id = p_store_id
  limit 1;
  if found and not v_emp.is_active then
    raise exception 'EMPLOYEE_DEACTIVATED';
  end if;

  if not found then
    select exists(
      select 1
      from business b
      where b.id = v_store.business_id
        and b.auth_user_id = v_uid
    ) into v_is_owner;

    if v_is_owner then
      select email into v_owner_email from auth.users where id = v_uid;

      select 
        uuid_generate_v4() as id,
        p_store_id as store_id,
        v_store.business_id as business_id,
        v_uid as auth_user_id,
        'Owner (virtual)' as full_name,
        v_owner_email as email,
        'owner'::employee_role as role,
        null as phone_number,
        null as second_phone_number,
        null as photo_url,
        true as is_active,
        now() as created_at,
        now() as updated_at
      into v_emp;
    else
      raise exception 'Access denied: user not part of this store';
    end if;
  end if;

  return v_emp;
end;
$$;
