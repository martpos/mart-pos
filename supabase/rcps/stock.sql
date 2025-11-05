drop function if exists add_stock(uuid, uuid, numeric, numeric) cascade;

create or replace function add_stock(
  p_store uuid,
  p_product uuid,
  p_qty numeric,
  p_cost numeric default null
)
returns uuid
language plpgsql
security definer
set search_path = public, extensions, pg_temp
as $$
declare
  v_emp employees;
  v_id uuid;
begin
  v_emp := app.current_employee_in_store(p_store);

  if v_emp.id is null then
    raise exception 'ACCESS_DENIED: Employee not found in store';
  end if;

  insert into stock_movements (
    store_id,
    product_id,
    type,
    quantity,
    unit_cost,
    reason,
    created_by
  )
  values (
    p_store,
    p_product,
    'in',
    p_qty,
    p_cost,
    'manual_add',
    v_emp.id
  )
  returning id into v_id;

  return v_id;
end;
$$;

drop function if exists remove_stock(uuid, uuid, numeric, text) cascade;

create or replace function remove_stock(
  p_store uuid,
  p_product uuid,
  p_qty numeric,
  p_reason text default null
)
returns uuid
language plpgsql
security definer
set search_path = public, extensions, pg_temp
as $$
declare
  v_emp employees;
  v_id uuid;
begin
  v_emp := app.current_employee_in_store(p_store);

  if v_emp.id is null then
    raise exception 'ACCESS_DENIED: Employee not found in store';
  end if;

  if not (v_emp.role = 'owner' or v_emp.role = 'admin') then
    raise exception 'ACCESS_DENIED: Only owner/admin can remove stock';
  end if;

  insert into stock_movements (
    store_id,
    product_id,
    type,
    quantity,
    unit_cost,
    reason,
    created_by
  )
  values (
    p_store,
    p_product,
    'out',
    p_qty,
    null,
    coalesce(p_reason, 'manual_remove'),
    v_emp.id
  )
  returning id into v_id;

  return v_id;
end;
$$;

create or replace function get_stock(
  p_store uuid,
  p_product uuid
)
returns numeric
language plpgsql
security definer
set search_path = public, extensions, pg_temp
as $$
declare
  v_self employees;
  v_stock numeric;
begin
  v_self := app.current_employee_in_store(p_store);
  if v_self.id is null then
    raise exception 'ACCESS_DENIED: employee not found in store';
  end if;

  select on_hand into v_stock
  from stock_items
  where store_id = p_store
    and product_id = p_product;

  return coalesce(v_stock, 0);
end;
$$;

drop function if exists add_product_stock(uuid, uuid, uuid, integer, text) cascade;

create or replace function add_product_stock(
  p_product_id uuid,
  p_store_id uuid,
  p_cash_register_id uuid,
  p_units integer default 3,
  p_pin text default null
)
returns json
language plpgsql
security definer
set search_path = public, extensions, pg_temp
as $$
declare
  v_self employees;
  v_store stores;
  v_product products;
  v_register cash_registers;
  v_hash text;
  v_movement_id uuid;
  v_new_stock numeric;
begin
  set local row_security = off;

  select * into v_store from stores where id = p_store_id;
  if not found then
    raise exception 'STORE_NOT_FOUND';
  end if;
  if not v_store.is_active then
    raise exception 'STORE_DEACTIVATED';
  end if;

  v_self := app.current_employee_in_store(p_store_id);
  if v_self.id is null then
    raise exception 'EMPLOYEE_NOT_FOUND';
  end if;
  if not v_self.is_active then
    raise exception 'EMPLOYEE_INACTIVE';
  end if;

  select * into v_product from products where id = p_product_id and store_id = p_store_id;
  if not found then
    raise exception 'PRODUCT_NOT_FOUND';
  end if;

  select * into v_register from cash_registers where id = p_cash_register_id;
  if not found then
    raise exception 'REGISTER_NOT_FOUND';
  end if;

  if v_self.requieres_pin_cash_register then
    if p_pin is null or length(trim(p_pin)) < 4 then
      raise exception 'PIN_REQUIRED';
    end if;

    select pin_hash into v_hash from cash_registers where id = p_cash_register_id;
    if v_hash is null then
      raise exception 'REGISTER_NO_PIN';
    end if;
    if crypt(p_pin, v_hash) <> v_hash then
      raise exception 'INVALID_PIN';
    end if;
  end if;

  v_movement_id := add_stock(p_store_id, p_product_id, p_units, null);

  v_new_stock := get_stock(p_store_id, p_product_id);

  return json_build_object(
    'success', true,
    'message', format('Stock increased by %s units for product %s', p_units, v_product.name),
    'movement_id', v_movement_id,
    'product', json_build_object(
      'id', v_product.id,
      'name', v_product.name,
      'new_stock', v_new_stock
    ),
    'employee', json_build_object(
      'id', v_self.id,
      'full_name', v_self.full_name,
      'role', v_self.role
    ),
    'store', json_build_object(
      'id', v_store.id,
      'name', v_store.name
    )
  );
end;
$$;

drop function if exists get_stock_movements(
  uuid, text, timestamptz, timestamptz, uuid, numeric, numeric, integer, integer
) cascade;

create or replace function get_stock_movements(
  p_store_id uuid,
  p_type text default null,
  p_from_date timestamptz default null,
  p_to_date timestamptz default null,
  p_product_id uuid default null,
  p_min_qty numeric default null,
  p_max_qty numeric default null,
  p_limit integer default 10,
  p_offset integer default 0
)
returns table (
  id uuid,
  store_id uuid,
  product_id uuid,
  date timestamptz,
  type movement_type,
  quantity numeric,
  unit_cost numeric,
  reason text,
  ref_table text,
  ref_id uuid,
  created_by uuid,
  created_at timestamptz,
  total_count bigint
)
language plpgsql
security definer
set search_path = public, extensions, pg_temp
as $$
declare
  v_self employees;
begin
  set local row_security = off;

  v_self := app.current_employee_in_store(p_store_id);

  if v_self.role not in ('owner', 'admin') then
    raise exception 'ACCESS_DENIED: Only owner or admin can view stock movements';
  end if;

  if not v_self.is_active then
    raise exception 'Employee is inactive';
  end if;

  return query
  with filtered as (
    select
      sm.id,
      sm.store_id,
      sm.product_id,
      sm.date,
      sm.type,
      sm.quantity,
      sm.unit_cost,
      sm.reason,
      sm.ref_table,
      sm.ref_id,
      sm.created_by,
      sm.created_at
    from stock_movements sm
    where sm.store_id = p_store_id
      and (p_type is null or sm.type = p_type::movement_type)
      and (p_from_date is null or sm.date >= p_from_date)
      and (p_to_date is null or sm.date <= p_to_date)
      and (p_product_id is null or sm.product_id = p_product_id)
      and (p_min_qty is null or sm.quantity >= p_min_qty)
      and (p_max_qty is null or sm.quantity <= p_max_qty)
  ),
  counted as (
    select count(*) as total from filtered
  )
  select
    f.id,
    f.store_id,
    f.product_id,
    f.date,
    f.type,
    f.quantity,
    f.unit_cost,
    f.reason,
    f.ref_table,
    f.ref_id,
    f.created_by,
    f.created_at,
    c.total as total_count
  from filtered f, counted c
  order by f.date desc
  limit p_limit
  offset p_offset;
end;
$$;