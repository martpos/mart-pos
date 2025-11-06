set search_path = public, extensions, pg_temp;

drop function if exists enforce_cash_register_limit(uuid) cascade;

create or replace function enforce_cash_register_limit(p_business_id uuid)
returns json
language plpgsql
security definer
set search_path = public, extensions, pg_temp
as $$
declare
  v_plan json;
  v_max_registers int;
  v_total int;
  v_disabled int := 0;
begin
  set local row_security = off;

  -- 🔍 Obtener plan actual del negocio
  v_plan := get_current_plan_for_business(p_business_id);
  v_max_registers := (v_plan->>'max_registers')::int;

  -- 📏 Valor por defecto si el plan no tiene límite definido
  if v_max_registers is null or v_max_registers <= 0 then
    v_max_registers := 1;
  end if;

  -- 🧮 Contar cajas activas
  select count(*) into v_total
  from cash_registers cr
  join stores s on s.id = cr.store_id
  where s.business_id = p_business_id
    and cr.is_active = true;

  raise notice '💵 total cajas activas = %, límite = %', v_total, v_max_registers;

  -- 🚫 Desactivar cajas si excede el límite
  if v_total > v_max_registers then
    update cash_registers
    set is_active = false,
        updated_at = now()
    where id in (
      select cr.id
      from cash_registers cr
      join stores s on s.id = cr.store_id
      where s.business_id = p_business_id
        and cr.is_active = true
      order by cr.created_at desc
      limit (v_total - v_max_registers)
    );

    get diagnostics v_disabled = row_count;
    raise notice '🧯 cajas desactivadas = %', v_disabled;
  end if;

  -- ✅ Respuesta
  return json_build_object(
    'status', 'success',
    'max_allowed', v_max_registers,
    'total_before', v_total,
    'deactivated', coalesce(v_disabled, 0),
    'message', format(
      'Se desactivaron %s cajas para cumplir el límite del plan (%s).',
      coalesce(v_disabled, 0), v_max_registers
    )
  );
end;
$$;


drop function if exists get_store_cash_registers(uuid) cascade;

create or replace function get_store_cash_registers(p_store_id uuid)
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
    raise exception 'STORE_NOT_FOUND';
  end if;

  if not v_store.is_active then
    raise exception 'STORE_INACTIVE';
  end if;
  if v_self.role in ('owner', 'admin') then
    if v_self.role = 'admin' and not v_self.is_active then
      raise exception 'ADMIN_INACTIVE';
    end if;

    select json_agg(
      json_build_object(
        'id', c.id,
        'store_id', c.store_id,
        'name', c.name,
        'is_active', c.is_active,
        'created_at', c.created_at,
        'updated_at', c.updated_at
      )
      order by c.created_at desc
    )
    into v_result
    from cash_registers c
    where c.store_id = p_store_id;

  elsif v_self.role = 'cashier' then
    select json_agg(
      json_build_object(
        'id', c.id,
        'store_id', c.store_id,
        'name', c.name,
        'is_active', c.is_active,
        'created_at', null,
        'updated_at', null
      )
      order by c.created_at desc
    )
    into v_result
    from cash_registers c
    where c.store_id = p_store_id
      and c.is_active = true; 

  else
    raise exception 'ACCESS_DENIED';
  end if;

  return v_result;
end;
$$;

drop function if exists create_cash_register(uuid, text, text) cascade;
create or replace function create_cash_register(
  p_store_id uuid,
  p_name text,
  p_pin text
)
returns cash_registers
language plpgsql
security definer
set search_path = public, extensions, pg_temp
as $$
declare
  v_uid uuid := auth.uid();
  v_self employees;
  v_store stores;
  v_business business;
  v_new cash_registers;
  v_plan json;
  v_total_registers int;
  v_max_registers int;
begin
  if v_uid is null then
    raise exception 'NOT_AUTHENTICATED: No se pudo obtener el usuario autenticado';
  end if;

  set local row_security = off;

  select * into v_store from stores where id = p_store_id limit 1;

  if not found then
    raise exception 'STORE_NOT_FOUND';
  end if;

  if not v_store.is_active then
    raise exception 'STORE_INACTIVE: Cannot create cash register in inactive store';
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
      raise exception 'ACCESS_DENIED: No estás autorizado para crear cajas registradoras en esta tienda';
    end if;

    if v_self.role not in ('owner', 'admin') then
      raise exception 'ACCESS_DENIED: Solo owner o admin pueden crear cajas registradoras';
    end if;

    if v_self.role = 'admin' and not v_self.is_active then
      raise exception 'ADMIN_INACTIVE: El administrador no está activo';
    end if;
  end if;

  v_plan := get_current_plan(p_store_id);
  v_max_registers := (v_plan->>'max_cash_registers')::int;

  if v_max_registers is null or v_max_registers <= 0 then
    raise exception 'PLAN_INVALID: El plan actual no define un límite de cajas registradoras válido';
  end if;

  select count(*) into v_total_registers
  from cash_registers cr
  join stores s on s.id = cr.store_id
  where s.business_id = v_store.business_id
    and cr.is_active = true;

  if v_total_registers >= v_max_registers then
    raise exception 'PLAN_LIMIT_REACHED: Has alcanzado el límite máximo de cajas registradoras permitidas (%).', v_max_registers;
  end if;

  insert into cash_registers (store_id, name, pin_hash, is_active)
  values (
    p_store_id,
    p_name,
    crypt(p_pin, gen_salt('bf')), 
    true
  )
  returning * into v_new;

  return v_new;
end;
$$;

drop function if exists edit_cash_register(uuid, text) cascade;
create or replace function edit_cash_register(
  p_cash_register_id uuid,
  p_name text
)
returns cash_registers
language plpgsql
security definer
as $$
declare
  v_self employees;
  v_store stores;
  v_register cash_registers;
begin
  set local row_security = off;

  select * into v_register from cash_registers where id = p_cash_register_id;
  if not found then raise exception 'CASH_REGISTER_NOT_FOUND'; end if;

  select * into v_store from stores where id = v_register.store_id;
  if not v_store.is_active then raise exception 'STORE_INACTIVE'; end if;

  v_self := app.current_employee_in_store(v_store.id);
  if v_self.role not in ('owner', 'admin') then raise exception 'ACCESS_DENIED'; end if;
  if v_self.role = 'admin' and not v_self.is_active then raise exception 'ADMIN_INACTIVE'; end if;

  update cash_registers
  set name = p_name,
      updated_at = now()
  where id = p_cash_register_id
  returning * into v_register;

  return v_register;
end;
$$;


drop function if exists delete_cash_register(uuid) cascade;
create or replace function delete_cash_register(
  p_cash_register_id uuid
)
returns void
language plpgsql
security definer
as $$
declare
  v_self employees;
  v_register cash_registers;
  v_store stores;
begin
  set local row_security = off;

  select * into v_register from cash_registers where id = p_cash_register_id;
  if not found then raise exception 'CASH_REGISTER_NOT_FOUND'; end if;

  select * into v_store from stores where id = v_register.store_id;
  if not v_store.is_active then raise exception 'STORE_INACTIVE'; end if;

  v_self := app.current_employee_in_store(v_store.id);
  if v_self.role not in ('owner', 'admin') then raise exception 'ACCESS_DENIED'; end if;
  if v_self.role = 'admin' and not v_self.is_active then raise exception 'ADMIN_INACTIVE'; end if;

  delete from cash_registers where id = p_cash_register_id;
end;
$$;

drop function if exists toggle_cash_register_status(uuid, boolean) cascade;

create or replace function toggle_cash_register_status(
  p_cash_register_id uuid,
  p_active boolean
)
returns cash_registers
language plpgsql
security definer
set search_path = public, extensions, pg_temp
as $$
declare
  v_self employees;
  v_store stores;
  v_register cash_registers;
  v_plan json;
  v_max_registers int;
  v_total int;
begin
  set local row_security = off;

  -- 🔍 Caja objetivo
  select * into v_register
  from cash_registers
  where id = p_cash_register_id
  limit 1;

  if not found then
    raise exception 'CASH_REGISTER_NOT_FOUND: Cash register does not exist';
  end if;

  -- 🏬 Tienda asociada
  select * into v_store
  from stores
  where id = v_register.store_id;

  if not v_store.is_active then
    raise exception 'STORE_INACTIVE: The store is inactive';
  end if;

  -- 👤 Empleado actual
  v_self := app.current_employee_in_store(v_store.id);

  if v_self.role not in ('owner', 'admin') then
    raise exception 'ACCESS_DENIED: Only owner or admin can toggle cash registers';
  end if;

  if v_self.role = 'admin' and not v_self.is_active then
    raise exception 'ADMIN_INACTIVE: Admin must be active to manage registers';
  end if;

  -- 💳 Obtener plan y límite
  v_plan := get_current_plan(v_store.id);
  v_max_registers := (v_plan->>'max_registers')::int;

  if v_max_registers is null or v_max_registers <= 0 then
    v_max_registers := 1;
  end if;

  -- 🚫 Validar límite si intenta activar
  if p_active = true then
    select count(*) into v_total
    from cash_registers cr
    join stores s on s.id = cr.store_id
    where s.business_id = v_store.business_id
      and cr.is_active = true;

    if v_total >= v_max_registers then
      raise exception 'PLAN_LIMIT_REACHED: No puedes activar más cajas (%).', v_max_registers;
    end if;
  end if;

  -- ✅ Actualizar estado
  update cash_registers
  set is_active = p_active,
      updated_at = now()
  where id = p_cash_register_id
  returning * into v_register;

  raise notice '💵 Caja % actualizada a estado: %', v_register.name, p_active;

  return v_register;
end;
$$;


drop function if exists change_cash_register_pin(uuid, text) cascade;

create or replace function change_cash_register_pin(
  p_cash_register_id uuid,
  p_new_pin text
)
returns cash_registers
language plpgsql
security definer
as $$
declare
  v_self employees;
  v_register cash_registers;
  v_store stores;
begin
  set local row_security = off;

  select * into v_register from cash_registers where id = p_cash_register_id;
  if not found then
    raise exception 'CASH_REGISTER_NOT_FOUND';
  end if;

  select * into v_store from stores where id = v_register.store_id;
  if not v_store.is_active then
    raise exception 'STORE_INACTIVE';
  end if;

  if not v_register.is_active then
    raise exception 'CASH_REGISTER_INACTIVE: cannot change PIN of inactive register';
  end if;

  v_self := app.current_employee_in_store(v_store.id);
  if v_self.role not in ('owner', 'admin') then
    raise exception 'ACCESS_DENIED';
  end if;
  if v_self.role = 'admin' and not v_self.is_active then
    raise exception 'ADMIN_INACTIVE';
  end if;

  update cash_registers
  set pin_hash = crypt(p_new_pin, gen_salt('bf')),
      updated_at = now()
  where id = p_cash_register_id
  returning * into v_register;

  return v_register;
end;
$$;

drop function if exists open_cash_register(uuid) cascade;
create or replace function open_cash_register(
  p_cash_register_id uuid
)
returns void
language plpgsql
security definer
as $$
declare
  v_self employees;
  v_register cash_registers;
  v_store stores;
begin
  set local row_security = off;

  select * into v_register from cash_registers where id = p_cash_register_id;
  if not found then raise exception 'CASH_REGISTER_NOT_FOUND'; end if;
  if not v_register.is_active then raise exception 'CASH_REGISTER_INACTIVE'; end if;

  select * into v_store from stores where id = v_register.store_id;
  if not v_store.is_active then raise exception 'STORE_INACTIVE'; end if;

  v_self := app.current_employee_in_store(v_store.id);
  if v_self.role not in ('owner', 'admin', 'cashier') then
    raise exception 'ACCESS_DENIED';
  end if;

  if (v_self.role in ('admin', 'cashier')) and not v_self.is_active then
    raise exception 'EMPLOYEE_INACTIVE';
  end if;

  insert into cash_sessions (store_id, cash_register_id, opened_by)
  values (v_store.id, p_cash_register_id, v_self.id);
end;
$$;

drop function if exists close_cash_register(uuid) cascade;
create or replace function close_cash_register(
  p_cash_register_id uuid
)
returns void
language plpgsql
security definer
as $$
declare
  v_self employees;
  v_register cash_registers;
  v_store stores;
begin
  set local row_security = off;

  select * into v_register from cash_registers where id = p_cash_register_id;
  if not found then raise exception 'CASH_REGISTER_NOT_FOUND'; end if;

  select * into v_store from stores where id = v_register.store_id;
  if not v_store.is_active then raise exception 'STORE_INACTIVE'; end if;

  v_self := app.current_employee_in_store(v_store.id);
  if v_self.role not in ('owner', 'admin', 'cashier') then
    raise exception 'ACCESS_DENIED';
  end if;

  if (v_self.role in ('admin', 'cashier')) and not v_self.is_active then
    raise exception 'EMPLOYEE_INACTIVE';
  end if;

  update cash_sessions
  set closed_at = now(),
      closed_by = v_self.id
  where cash_register_id = p_cash_register_id
    and closed_at is null;
end;
$$;
