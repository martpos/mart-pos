drop function if exists get_store_products(
  uuid, text, text, text, product_status, integer, integer
) cascade;

create or replace function get_store_products(
  p_store_id uuid,
  p_search text default null,              -- búsqueda por nombre / SKU / barcode
  p_product_id text default null,          -- búsqueda exacta por ID (uuid::text)
  p_sku text default null,                 -- búsqueda por SKU parcial
  p_status product_status default null,    -- filtro por estado
  p_limit integer default 20,              -- paginación: límite
  p_offset integer default 0               -- paginación: desplazamiento
)
returns table (
  id uuid,
  store_id uuid,
  name text,
  sku text,
  barcode text,
  price numeric,
  cost_price numeric,
  tax numeric,
  status product_status,
  category_id uuid,
  category_name text,
  on_hand numeric,
  created_at timestamptz,
  updated_at timestamptz,
  total_count bigint
)
language plpgsql
security definer
set search_path = public, extensions, pg_temp
as $$
declare
  v_self employees;
  v_store stores;
begin
  set local row_security = off;

  -- 🏬 Validar tienda
  select * into v_store from stores where stores.id = p_store_id limit 1;
  if not found then
    raise exception 'STORE_NOT_FOUND';
  end if;

  if not v_store.is_active then
    raise exception 'STORE_INACTIVE: Cannot view products of inactive store';
  end if;

  -- 👤 Validar empleado actual
  v_self := app.current_employee_in_store(p_store_id);
  if v_self.role not in ('owner', 'admin') then
    raise exception 'ACCESS_DENIED: Solo owner/admin pueden ver productos';
  end if;
  if v_self.role = 'admin' and not v_self.is_active then
    raise exception 'ADMIN_INACTIVE: El administrador está inactivo';
  end if;

  -- ✅ Consulta principal (todas las columnas con alias)
  return query
  select
    p.id,
    p.store_id,
    p.name,
    p.sku,
    p.barcode,
    p.price,
    p.cost_price,
    p.tax,
    p.status,
    p.category_id,
    c.name as category_name,
    coalesce(si.on_hand, 0) as on_hand,
    p.created_at,
    p.updated_at,
    count(p.id) over() as total_count 
  from products p
  left join categories c on c.id = p.category_id
  left join stock_items si on si.product_id = p.id and si.store_id = p_store_id
  where p.store_id = p_store_id
    and (p_product_id is null or p.id::text = trim(p_product_id))
    and (p_sku is null or p.sku ilike '%' || trim(p_sku) || '%')
    and (
      p_search is null or (
        p.name ilike '%' || trim(p_search) || '%'
        or p.sku ilike '%' || trim(p_search) || '%'
        or p.barcode ilike '%' || trim(p_search) || '%'
      )
    )
    and (p_status is null or p.status = p_status)
  order by p.created_at desc
  limit p_limit
  offset p_offset;
end;
$$;


drop function if exists search_products(uuid, text, text) cascade;

create or replace function search_products(
  p_store_id uuid,
  p_term text,
  p_mode text default 'search'  
)
returns table (
  id uuid,
  name text,
  sku text,
  price numeric,
  tax numeric,
  barcode text,
  category text,
  on_hand numeric
)
language plpgsql
security definer
set search_path = public, extensions, pg_temp
as $$
declare
  v_plan json;
  v_max_products int;
begin
  v_plan := get_current_plan(p_store_id);
  v_max_products := (v_plan->>'max_products')::int;

  if v_max_products is null or v_max_products <= 0 then
    v_max_products := 100;
  end if;

  if p_mode = 'scan' then
    return query
    with visible_products as (
      select p.id
      from products p
      where p.store_id = p_store_id
        and p.status = 'active'
      order by p.created_at asc
      limit v_max_products
    )
    select
      p.id,
      p.name,
      p.sku,
      p.price,
      p.tax,
      p.barcode,
      c.name as category,
      coalesce(si.on_hand, 0) as on_hand
    from products p
      join visible_products vp on vp.id = p.id
      left join categories c on c.id = p.category_id
      left join stock_items si on si.product_id = p.id and si.store_id = p_store_id
    where p.barcode = trim(p_term)
    order by p.name;

  else
    return query
    with visible_products as (
      select p.id
      from products p
      where p.store_id = p_store_id
        and p.status = 'active'
      order by p.created_at asc
      limit v_max_products
    )
    select
      p.id,
      p.name,
      p.sku,
      p.price,
      p.tax,
      p.barcode,
      c.name as category,
      coalesce(si.on_hand, 0) as on_hand
    from products p
      join visible_products vp on vp.id = p.id
      left join categories c on c.id = p.category_id
      left join stock_items si on si.product_id = p.id and si.store_id = p_store_id
    where (
      p.name ilike '%' || trim(p_term) || '%'
      or p.sku ilike '%' || trim(p_term) || '%'
      or p.barcode ilike '%' || trim(p_term) || '%'
    )
    order by p.name;
  end if;
end;
$$;

drop function if exists create_product(uuid, text, text, numeric, numeric, numeric, uuid) cascade;
create or replace function create_product(
  p_store_id uuid,
  p_name text,
  p_sku text default null,
  p_price numeric default 0,
  p_cost_price numeric default null,
  p_tax numeric default 0,
  p_category_id uuid default null
)
returns uuid
language plpgsql
security definer
set search_path = public, extensions, pg_temp
as $$
declare
  v_uid uuid := auth.uid();
  v_self employees;
  v_store stores;
  v_business business;
  v_plan json;
  v_pid uuid;
  v_total_products int;
  v_max_products int;
begin
  if v_uid is null then
    raise exception 'NOT_AUTHENTICATED';
  end if;

  set local row_security = off;

  select * into v_store from stores where id = p_store_id limit 1;
  if not found then
    raise exception 'STORE_NOT_FOUND';
  end if;

  if not v_store.is_active then
    raise exception 'STORE_INACTIVE: Cannot create product in inactive store';
  end if;

  select * into v_business
  from business b
  where b.id = v_store.business_id
    and b.auth_user_id = v_uid
  limit 1;

  if v_business.id is null then
    select * into v_self
    from employees e
    where e.auth_user_id = v_uid
      and e.store_id = p_store_id
      and e.is_active = true
    limit 1;

    if not found then
      raise exception 'ACCESS_DENIED: No estás autorizado para crear productos en esta tienda';
    end if;

    if v_self.role not in ('owner', 'admin') then
      raise exception 'ACCESS_DENIED: Solo owner o admin pueden crear productos';
    end if;
  end if;

  v_plan := get_current_plan(p_store_id);
  v_max_products := (v_plan->>'max_products')::int;

  if v_max_products is null or v_max_products <= 0 then
    raise exception 'PLAN_INVALID: No se encontró límite de productos en el plan actual';
  end if;

  select count(*) into v_total_products
  from products p
  join stores s on s.id = p.store_id
  where s.business_id = v_store.business_id;

  if v_total_products >= v_max_products then
    raise exception 'PLAN_LIMIT_REACHED: Has alcanzado el límite máximo de productos (%).', v_max_products;
  end if;

  insert into products (
    store_id,
    category_id,
    name,
    sku,
    price,
    cost_price,
    tax,
    status
  )
  values (
    p_store_id,
    p_category_id,
    p_name,
    p_sku,
    coalesce(p_price, 0),
    p_cost_price,
    coalesce(p_tax, 0),
    'active'
  )
  returning id into v_pid;

  return v_pid;
end;
$$;

drop function if exists edit_product(
  uuid, text, text, uuid, numeric, numeric, text, numeric
) cascade;

create or replace function edit_product(
  p_product_id uuid,
  p_name text default null,
  p_sku text default null,
  p_category_id uuid default null,
  p_price numeric default null,
  p_cost_price numeric default null,
  p_barcode text default null,
  p_tax numeric default null
)
returns json
language plpgsql
security definer
set search_path = public, extensions, pg_temp
as $$
declare
  v_prod products;
  v_store stores;
  v_self employees;
  v_updated int := 0;
begin
  set local row_security = off;

  select * into v_prod from products where id = p_product_id;
  if not found then
    return json_build_object('status', 'error', 'message', 'PRODUCT_NOT_FOUND');
  end if;

  select * into v_store from stores where id = v_prod.store_id;
  if not found then
    return json_build_object('status', 'error', 'message', 'STORE_NOT_FOUND');
  end if;

  if not v_store.is_active then
    return json_build_object('status', 'error', 'message', 'STORE_INACTIVE');
  end if;

  v_self := app.current_employee_in_store(v_store.id);
  if v_self.role not in ('owner', 'admin') or not v_self.is_active then
    return json_build_object('status', 'error', 'message', 'ACCESS_DENIED');
  end if;

  update products
  set
    name = coalesce(p_name, name),
    sku = coalesce(p_sku, sku),
    category_id = coalesce(p_category_id, category_id),
    price = coalesce(p_price, price),
    cost_price = coalesce(p_cost_price, cost_price),
    barcode = coalesce(p_barcode, barcode),
    tax = coalesce(p_tax, tax),
    updated_at = now()
  where id = p_product_id;

  get diagnostics v_updated = row_count;

  if v_updated = 0 then
    return json_build_object('status', 'error', 'message', 'NO_CHANGES_APPLIED');
  end if;

  return json_build_object(
    'status', 'success',
    'message', 'Producto actualizado correctamente',
    'product_id', p_product_id
  );
end;
$$;


drop function if exists delete_product(uuid) cascade;
create or replace function delete_product(p_product_id uuid)
returns void
language plpgsql
security definer
set search_path = public, extensions, pg_temp
as $$
declare
  v_prod products;
  v_store stores;
  v_self employees;
begin
  set local row_security = off;

  select * into v_prod from products where id = p_product_id;
  if not found then
    raise exception 'PRODUCT_NOT_FOUND';
  end if;

  select * into v_store from stores where id = v_prod.store_id;
  if not found then
    raise exception 'STORE_NOT_FOUND';
  end if;

  if not v_store.is_active then
    raise exception 'STORE_INACTIVE: Cannot delete product of inactive store';
  end if;

  v_self := app.current_employee_in_store(v_store.id);

  if v_self.role = 'owner' or (v_self.role = 'admin' and v_self.is_active) then
    delete from products where id = p_product_id;
  else
    raise exception 'ACCESS_DENIED: Only owner/admin can delete products';
  end if;
end;
$$;


drop function if exists toggle_product_status(uuid, boolean) cascade;
create or replace function toggle_product_status(
  p_product_id uuid,
  p_active boolean
)
returns json
language plpgsql
security definer
set search_path = public, extensions, pg_temp
as $$
declare
  v_prod products;
  v_store stores;
  v_self employees;
  v_new_status product_status;
begin
  set local row_security = off;

  select * into v_prod from products where id = p_product_id;
  if not found then
    raise exception 'PRODUCT_NOT_FOUND';
  end if;

  select * into v_store from stores where id = v_prod.store_id;
  if not found then
    raise exception 'STORE_NOT_FOUND';
  end if;

  if not v_store.is_active then
    raise exception 'STORE_INACTIVE: Cannot change product status of inactive store';
  end if;

  v_self := app.current_employee_in_store(v_store.id);

  if v_self.role = 'owner' or (v_self.role = 'admin' and v_self.is_active) then
    v_new_status := case when p_active then 'active' else 'inactive' end;

    update products
    set status = v_new_status,
        updated_at = now()
    where id = p_product_id;

    return json_build_object(
      'product_id', p_product_id,
      'new_status', v_new_status,
      'updated_at', now()
    );
  else
    raise exception 'ACCESS_DENIED: Only owner/admin can change product status';
  end if;
end;
$$;

drop function if exists search_products(uuid, text) cascade;
create or replace function search_products(
  p_store_id uuid,
  p_query text
)
returns setof products
language plpgsql
security definer
set search_path = public, extensions, pg_temp
as $$
declare
  v_self employees;
  v_store stores;
  v_q text := trim(coalesce(p_query, ''));
begin
  set local row_security = off;

  v_self := app.current_employee_in_store(p_store_id);

  select * into v_store from stores where id = p_store_id limit 1;

  if not found then
    raise exception 'STORE_NOT_FOUND';
  end if;

  if not v_store.is_active then
    raise exception 'STORE_INACTIVE: Cannot search products of inactive store';
  end if;

  if v_self.role not in ('owner', 'admin') then
    raise exception 'ACCESS_DENIED: Only owner/admin can search products';
  end if;

  if v_self.role = 'admin' and not v_self.is_active then
    raise exception 'ADMIN_INACTIVE: Inactive admin cannot search products';
  end if;

  if v_q = '' then
    return query
      select * from products
      where store_id = p_store_id
        and (v_self.role = 'owner' or status = 'active')
      order by created_at desc
      limit 50;
  else
    return query
      select * from products
      where store_id = p_store_id
        and (v_self.role = 'owner' or status = 'active')
        and (
          lower(name) like lower('%' || v_q || '%')
          or lower(coalesce(sku, '')) like lower('%' || v_q || '%')
          or lower(coalesce(barcode, '')) like lower('%' || v_q || '%')
        )
      order by created_at desc
      limit 100;
  end if;
end;
$$;