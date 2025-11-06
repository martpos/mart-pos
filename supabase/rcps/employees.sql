drop function if exists enforce_employee_limit(uuid) cascade;

drop function if exists toggle_employee_status(uuid) cascade;

create or replace function toggle_employee_status(p_employee_id uuid)
returns json
language plpgsql
security definer
set search_path = public, extensions, pg_temp
as $$
declare
  v_self employees;
  v_target employees;
  v_new_status boolean;
  v_any_store uuid;
  v_plan json;
  v_max_employees int;
  v_total int;
begin
  set local row_security = off;

  -- 🔍 Empleado objetivo
  select * into v_target
  from employees
  where id = p_employee_id
  limit 1;

  if not found then
    raise exception 'EMPLOYEE_NOT_FOUND: Employee does not exist';
  end if;

  -- 👤 Empleado actual (quien ejecuta)
  v_self := app.current_employee_in_store(v_target.store_id);

  if v_self.role <> 'owner' then
    raise exception 'ACCESS_DENIED: Only owner can activate or deactivate employees';
  end if;

  if v_target.role = 'owner' then
    raise exception 'INVALID_ACTION: An owner cannot be deactivated';
  end if;

  -- 🧱 Obtener una tienda del negocio (para usar get_current_plan)
  select id into v_any_store
  from stores
  where business_id = v_target.business_id
  limit 1;

  if v_any_store is null then
    raise exception 'BUSINESS_HAS_NO_STORE: No se encontró tienda asociada al negocio';
  end if;

  -- 💳 Obtener plan del negocio
  v_plan := get_current_plan(v_any_store);
  v_max_employees := (v_plan->>'max_employees')::int;

  if v_max_employees is null or v_max_employees <= 0 then
    v_max_employees := 1;
  end if;

  -- 🧩 Determinar nuevo estado
  v_new_status := not v_target.is_active;

  -- 🚫 Si intenta activar pero ya está al límite → bloquear
  if v_new_status = true then
    select count(*) into v_total
    from employees
    where business_id = v_target.business_id
      and is_active = true;

    if v_total >= v_max_employees then
      raise exception 'PLAN_LIMIT_REACHED: No puedes activar más empleados (%).', v_max_employees;
    end if;
  end if;

  -- ✅ Actualizar estado
  update employees
  set is_active = v_new_status,
      updated_at = now()
  where id = p_employee_id;

  -- 📦 Retornar respuesta JSON
  return json_build_object(
    'employee_id', v_target.id,
    'full_name', v_target.full_name,
    'new_status', case when v_new_status then 'active' else 'inactive' end,
    'message', case
      when v_new_status then 'EMPLOYEE_REACTIVATED: Employee reactivated successfully'
      else 'EMPLOYEE_DEACTIVATED: Employee deactivated successfully'
    end
  );
end;
$$;


create or replace function enforce_employee_limit(p_business_id uuid)
returns json
language plpgsql
security definer
set search_path = public, extensions, pg_temp
as $$
declare
  v_plan json;
  v_max_employees int;
  v_total int;
  v_disabled int := 0;
begin
  set local row_security = off;

  v_plan := get_current_plan_for_business(p_business_id);
  v_max_employees := (v_plan->>'max_employees')::int;

  if v_max_employees is null or v_max_employees <= 0 then
    v_max_employees := 1; 
  end if;

  select count(*) into v_total
  from employees
  where business_id = p_business_id
    and is_active = true;

  raise notice '👥 total activos = %, límite = %', v_total, v_max_employees;

  if v_total > v_max_employees then
    update employees
    set is_active = false,
        updated_at = now()
    where id in (
      select id
      from employees
      where business_id = p_business_id
        and is_active = true
        and role <> 'owner'
      order by created_at desc
      limit (v_total - v_max_employees)
    );

    get diagnostics v_disabled = row_count;
    raise notice '🚫 desactivados = %', v_disabled;
  end if;

  return json_build_object(
    'status', 'success',
    'max_allowed', v_max_employees,
    'total_before', v_total,
    'deactivated', coalesce(v_disabled, 0),
    'message', format(
      'Se desactivaron %s empleados para cumplir el límite del plan (%s).',
      coalesce(v_disabled, 0), v_max_employees
    )
  );
end;
$$;



create or replace function current_employee_in_store(p_store_id uuid)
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


drop function if exists invite_employee(uuid, text, employee_role, text, uuid) cascade;
create or replace function invite_employee(
  p_store_id uuid,
  p_email text,
  p_role employee_role,
  p_full_name text,
  p_auth_user_id uuid default null
)
returns uuid
language plpgsql
security definer
set search_path = public, extensions, pg_temp
as $$
declare
  v_uid uuid := auth.uid();
  v_store stores;
  v_business business;
  v_emp_id uuid;
  v_plan json;
  v_total_employees int;
  v_max_employees int;
  v_exists boolean;
begin
  if v_uid is null then
    raise exception 'NOT_AUTHENTICATED: No se pudo obtener el usuario autenticado';
  end if;

  set local row_security = off;

  select * into v_store
  from stores
  where id = p_store_id
  limit 1;

  if not found then
    raise exception 'STORE_NOT_FOUND: La tienda no existe';
  end if;

  if not v_store.is_active then
    raise exception 'STORE_INACTIVE: No se puede invitar empleados a una tienda inactiva';
  end if;

  select * into v_business
  from business b
  where b.id = v_store.business_id
    and b.auth_user_id = v_uid
  limit 1;

  if v_business.id is null then
    raise exception 'ACCESS_DENIED: Solo el dueño del negocio puede invitar empleados';
  end if;

  v_plan := get_current_plan(p_store_id);
  v_max_employees := (v_plan->>'max_employees')::int;

  if v_max_employees is null or v_max_employees <= 0 then
    raise exception 'PLAN_INVALID: El plan actual no define un límite de empleados válido';
  end if;

  select count(*) into v_total_employees
  from employees e
  where e.business_id = v_store.business_id
    and e.is_active = true;

  if v_total_employees >= v_max_employees then
    raise exception 'PLAN_LIMIT_REACHED: Has alcanzado el límite máximo de empleados (%).', v_max_employees;
  end if;

  select exists(
    select 1
    from employees e
    where e.store_id = p_store_id
      and (
        lower(e.email) = lower(p_email)
        or (p_auth_user_id is not null and e.auth_user_id = p_auth_user_id)
      )
      and e.is_active = true
  ) into v_exists;

  if v_exists then
    raise exception 'EMPLOYEE_EXISTS: Ya existe un empleado activo con este correo o usuario en la tienda';
  end if;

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
    p_store_id,
    v_store.business_id,
    p_auth_user_id,
    p_full_name,
    lower(p_email),
    p_role,
    true,
    now()
  )
  returning id into v_emp_id;

  return v_emp_id;
end;
$$;


drop function if exists update_employee_role(uuid, employee_role) cascade;
create or replace function update_employee_role(
  p_employee_id uuid,
  p_role employee_role
)
returns void
language plpgsql
security definer
set search_path = public, extensions, pg_temp
as $$
declare
  v_self employees;
  v_target employees;
begin
  set local row_security = off;

  select * into v_target
  from employees
  where id = p_employee_id;

  if not found then
    raise exception 'EMPLOYEE_NOT_FOUND: Employee does not exist';
  end if;

  v_self := app.current_employee_in_store(v_target.store_id);

  if v_self.role <> 'owner' then
    raise exception 'ACCESS_DENIED: Only owner can update employee roles';
  end if;

  if v_self.id = v_target.id then
    raise exception 'INVALID_ACTION: An owner cannot change their own role';
  end if;

  update employees
  set role = p_role,
      updated_at = now()
  where id = p_employee_id;
end;
$$;


drop function if exists enforce_employee_limit(uuid) cascade;

create or replace function enforce_employee_limit(p_business_id uuid)
returns json
language plpgsql
security definer
set search_path = public, extensions, pg_temp
as $$
declare
  v_plan json;
  v_max_employees int;
  v_total int;
  v_disabled int := 0;
begin
  set local row_security = off;

  v_plan := get_current_plan_for_business(p_business_id);
  v_max_employees := (v_plan->>'max_employees')::int;

  if v_max_employees is null or v_max_employees <= 0 then
    v_max_employees := 1; 
  end if;

  select count(*) into v_total
  from employees
  where business_id = p_business_id
    and is_active = true;

  if v_total > v_max_employees then
    update employees
    set is_active = false,
        updated_at = now()
    where id in (
      select id
      from employees
      where business_id = p_business_id
        and is_active = true
        and role <> 'owner'
      order by created_at desc
      offset v_max_employees
    );

    get diagnostics v_disabled = row_count;
  end if;

  return json_build_object(
    'status', 'success',
    'max_allowed', v_max_employees,
    'total_before', v_total,
    'deactivated', coalesce(v_disabled, 0),
    'message', format(
      'Se desactivaron %s empleados para cumplir el límite del plan (%s).',
      coalesce(v_disabled, 0), v_max_employees
    )
  );
end;
$$;

drop function if exists get_employee_for_edit(uuid) cascade;
create or replace function get_employee_for_edit(p_employee_id uuid)
returns json
language plpgsql
security definer
set search_path = public, extensions, pg_temp
as $$
declare
  v_self employees;
  v_target employees;
  v_result json;
begin
  set local row_security = off;

  select * into v_target
  from employees
  where id = p_employee_id
  limit 1;

  if not found then
    raise exception 'EMPLOYEE_NOT_FOUND: Employee does not exist';
  end if;

  v_self := app.current_employee_in_store(v_target.store_id);

  if v_self.role <> 'owner' then
    raise exception 'ACCESS_DENIED: Only owner can edit employee data';
  end if;

  if v_target.role = 'owner' then
    raise exception 'INVALID_ACTION: Cannot edit another owner record';
  end if;

  select json_build_object(
    'id', v_target.id,
    'full_name', v_target.full_name,
    'email', v_target.email,
    'phone_number', v_target.phone_number,
    'second_phone_number', v_target.second_phone_number,
    'requieres_pin_cash_register', v_target.requieres_pin_cash_register,
    'role', v_target.role,
    'is_active', v_target.is_active,
    'store_id', v_target.store_id,
    'business_id', v_target.business_id
  )
  into v_result;

  return v_result;
end;
$$;


drop function if exists update_employee_data(uuid, text, text, text, boolean) cascade;
create or replace function update_employee_data(
  p_employee_id uuid,
  p_full_name text,
  p_phone text,
  p_second_phone text,
  p_requieres_pin boolean
)
returns json
language plpgsql
security definer
set search_path = public, extensions, pg_temp
as $$
declare
  v_self employees;
  v_target employees;
  v_updated employees;
begin
  set local row_security = off;

  select * into v_target
  from employees
  where id = p_employee_id
  limit 1;

  if not found then
    raise exception 'EMPLOYEE_NOT_FOUND: Employee does not exist';
  end if;

  v_self := app.current_employee_in_store(v_target.store_id);

  if v_self.role <> 'owner' and v_self.id <> v_target.id then
    raise exception 'ACCESS_DENIED: Only owner or the employee themselves can update data';
  end if;

  if v_target.role = 'owner' and v_self.id <> v_target.id then
    raise exception 'INVALID_ACTION: Cannot modify another owner record';
  end if;

  update employees
  set 
    full_name = coalesce(p_full_name, full_name),
    phone_number = coalesce(p_phone, phone_number),
    second_phone_number = coalesce(p_second_phone, second_phone_number),
    requieres_pin_cash_register = coalesce(p_requieres_pin, requieres_pin_cash_register),
    updated_at = now()
  where id = p_employee_id
  returning * into v_updated;

  return json_build_object(
    'id', v_updated.id,
    'full_name', v_updated.full_name,
    'phone_number', v_updated.phone_number,
    'second_phone_number', v_updated.second_phone_number,
    'requieres_pin_cash_register', v_updated.requieres_pin_cash_register,
    'updated_at', v_updated.updated_at
  );
end;
$$;

drop function if exists check_employee_exists_with_role(uuid, text) cascade;
create or replace function check_employee_exists_with_role(
  p_store_id uuid,
  p_email text
)
returns table (
  already_exists boolean,
  existing_role employee_role,
  current_user_role employee_role
)
language plpgsql
security definer
set search_path = public, extensions, pg_temp
as $$
declare
  v_uid uuid := auth.uid();
  v_store stores;
  v_business business;
  v_emp employees;
  v_plan json;
  v_total_employees int;
  v_max_employees int;
begin
  if v_uid is null then
    raise exception 'NOT_AUTHENTICATED: Usuario no autenticado';
  end if;

  set local row_security = off;

  select * into v_store
  from stores
  where id = p_store_id
  limit 1;

  if not found then
    raise exception 'STORE_NOT_FOUND: La tienda no existe';
  end if;

  select * into v_business
  from business b
  where b.id = v_store.business_id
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
      raise exception 'ACCESS_DENIED: No estás autorizado para consultar esta información';
    end if;
  end if;

  v_plan := get_current_plan(p_store_id);
  v_max_employees := (v_plan->>'max_employees')::int;

  if v_max_employees is null or v_max_employees <= 0 then
    raise exception 'PLAN_INVALID: El plan actual no define un límite de empleados válido';
  end if;

  select count(*) into v_total_employees
  from employees e
  where e.business_id = v_store.business_id
    and e.is_active = true;

  if v_total_employees >= v_max_employees then
    raise exception 'PLAN_LIMIT_REACHED: Has alcanzado el límite máximo de empleados permitidos (%).', v_max_employees;
  end if;

  return query
  select
    exists(
      select 1
      from employees e
      where e.store_id = p_store_id
        and lower(e.email) = lower(p_email)
        and e.is_active = true
    ) as already_exists,

    (
      select e.role
      from employees e
      where e.store_id = p_store_id
        and lower(e.email) = lower(p_email)
        and e.is_active = true
      limit 1
    ) as existing_role,

    (
      select e.role
      from employees e
      where e.auth_user_id = v_uid
        and e.business_id = v_store.business_id
        and e.is_active = true
      limit 1
    ) as current_user_role;
end;
$$;

drop function if exists accept_invitation(uuid, employee_role, text) cascade;
create or replace function accept_invitation(
  p_store_id uuid,
  p_role employee_role,
  p_full_name text default 'Empleado'
)
returns uuid
language plpgsql
security definer
set search_path = public, extensions, pg_temp
as $$
declare
  v_uid uuid := auth.uid();
  v_store stores;
  v_business business;
  v_email text;
  v_sub record;
  v_plan record;
  v_total_employees int;
  v_max_employees int;
  v_exists_same_store boolean;
  v_employee_id uuid;
begin
  if v_uid is null then
    raise exception 'NOT_AUTHENTICATED: Usuario no autenticado';
  end if;

  set local row_security = off;

  select * into v_store from stores where id = p_store_id limit 1;
  if not found then
    raise exception 'STORE_NOT_FOUND: La tienda no existe';
  end if;

  if not v_store.is_active then
    raise exception 'STORE_INACTIVE: No se puede aceptar invitación en una tienda inactiva';
  end if;

  select * into v_business
  from business b
  where b.id = v_store.business_id
  limit 1;

  if v_business.id is null then
    raise exception 'BUSINESS_NOT_FOUND: No se encontró el negocio asociado a la tienda';
  end if;

  select email into v_email from auth.users where id = v_uid;
  if v_email is null then
    raise exception 'EMAIL_NOT_FOUND: No se pudo obtener el correo del usuario autenticado';
  end if;

  select exists(
    select 1 from employees
    where store_id = p_store_id
      and lower(email) = lower(v_email)
  ) into v_exists_same_store;

  if v_exists_same_store then
    raise exception 'EMPLOYEE_EXISTS: Ya existe un empleado con este correo en esta tienda';
  end if;

  select *
  into v_sub
  from subscriptions s
  where s.business_id = v_store.business_id
    and s.status in ('active', 'trialing', 'past_due', 'free')
  order by s.created_at desc
  limit 1;

  if not found then
    raise exception 'NO_SUBSCRIPTION: No se encontró una suscripción activa para este negocio';
  end if;

  select *
  into v_plan
  from plans p
  where p.id = v_sub.plan_id
  limit 1;

  if not found then
    raise exception 'PLAN_NOT_FOUND: No se encontró el plan asociado a la suscripción';
  end if;

  v_max_employees := coalesce(v_plan.max_employees, 0);

  if v_max_employees <= 0 then
    raise exception 'PLAN_INVALID: El plan actual no define un límite de empleados válido';
  end if;

  select count(*) into v_total_employees
  from employees e
  where e.business_id = v_store.business_id
    and e.is_active = true;

  if v_total_employees >= v_max_employees then
    raise exception 'PLAN_LIMIT_REACHED: Se alcanzó el límite máximo de empleados permitidos (%).', v_max_employees;
  end if;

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
    p_store_id,
    v_store.business_id,
    v_uid,
    coalesce(p_full_name, 'Empleado'),
    lower(v_email),
    p_role,
    true,
    now()
  )
  returning id into v_employee_id;

  return v_employee_id;
end;
$$;



drop function if exists get_store_employees(uuid) cascade;
create or replace function get_store_employees(p_store_id uuid)
returns table (
  id uuid,
  full_name text,
  email text,
  role employee_role,
  phone_number text,
  photo text,
  is_active boolean,
  requieres_pin_cash_register boolean,
  created_at timestamptz
)
language plpgsql
security definer
set search_path = public, app, extensions, pg_temp
as $$
declare
  v_self employees;
  v_store stores;
begin
  set local row_security = off;

  v_self := app.current_employee_in_store(p_store_id);

  select * into v_store
  from stores
  where stores.id = p_store_id
  limit 1;

  if not found then
    raise exception 'Store not found';
  end if;

  if not v_store.is_active then
    raise exception 'Store is deactivated';
  end if;

  if not v_self.is_active then
    raise exception 'Employee is inactive';
  end if;
  if v_self.role = 'owner' then
    return query
      select
        e.id,
        e.full_name,
        e.email,
        e.role,
        e.phone_number,
        e.photo_url as photo,
        e.is_active,
        e.requieres_pin_cash_register,
        e.created_at
      from employees e
      where e.store_id = p_store_id
      order by e.created_at;

  elsif v_self.role = 'admin' then
    return query
      select
        e.id,
        e.full_name,
        e.email,
        e.role,
        e.phone_number,
        e.photo_url as photo,
        e.is_active,
        e.requieres_pin_cash_register,
        e.created_at
      from employees e
      where e.store_id = p_store_id
        and e.is_active = true
      order by e.created_at;

  elsif v_self.role = 'cashier' then
    return query
      select
        null::uuid as id,
        e.full_name,
        null::text as email,
        e.role,
        null::text as phone_number,
        null::text as photo,
        e.is_active,
        e.requieres_pin_cash_register,
        null::timestamptz as created_at
      from employees e
      where e.store_id = p_store_id
        and e.is_active = true
      order by e.created_at;

  else
    raise exception 'Invalid role';
  end if;
end;
$$;