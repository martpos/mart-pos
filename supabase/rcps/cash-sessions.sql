drop function if exists public.get_pos_context(uuid, uuid);

create or replace function public.get_pos_context(
  p_store_id uuid,
  p_cash_register_id uuid default null
)
returns jsonb
language plpgsql
security definer
set search_path = public, app, extensions, pg_temp
as $$
declare
  v_store record;
  v_emp record;
  v_registers jsonb;
  v_active_register record;
  v_open_session jsonb;
begin
  select jsonb_agg(to_jsonb(s)) -> 0 into v_store
  from public.get_user_stores() s
  where s.id = p_store_id;

  if v_store is null then
    raise exception 'STORE_NOT_FOUND: La tienda no existe o no pertenece al usuario actual';
  end if;

  select * into v_emp
  from public.current_employee_in_store(p_store_id);

  if v_emp.id is null then
    raise exception 'UNAUTHORIZED: Empleado no encontrado o no autorizado en esta tienda';
  end if;

  select jsonb_agg(to_jsonb(c)) into v_registers
  from public.get_cash_registers_by_employee(p_store_id) c;

  if v_registers is null then
    v_registers := '[]'::jsonb;
  end if;

  if p_cash_register_id is not null then
    select to_jsonb(r.*) into v_active_register
    from jsonb_to_recordset(v_registers) as r(id uuid, name text, store_id uuid, is_active boolean, created_at timestamptz)
    where r.id = p_cash_register_id;

    begin
      select public.get_open_cash_session(p_store_id, p_cash_register_id)
      into v_open_session;
    exception when others then
      v_open_session := '{}'::jsonb;
    end;
  end if;

  return jsonb_build_object(
    'store', v_store,
    'employee', to_jsonb(v_emp),
    'registers', v_registers,
    'active_register', v_active_register,
    'open_session', coalesce(v_open_session, '{}'::jsonb)
  );
end;
$$;


drop function if exists public.get_open_cash_session(uuid, uuid);

create or replace function public.get_open_cash_session(
  p_store_id uuid,
  p_cash_register_id uuid
)
returns jsonb
language plpgsql
security definer
set search_path = public, app, extensions, pg_temp
as $$
declare
  v_emp employees;
  v_register cash_registers;
  v_session record;
begin
  set local row_security = off;

  select * into v_emp
  from app.current_employee_in_store(p_store_id);

  if v_emp.id is null then
    raise exception 'UNAUTHORIZED: employee not found or not part of this store';
  end if;

  if not v_emp.is_active then
    raise exception 'EMPLOYEE_INACTIVE: employee is inactive';
  end if;

  select * into v_register
  from public.cash_registers
  where id = p_cash_register_id
    and store_id = p_store_id
    and is_active = true;

  if not found then
    raise exception 'CASH_REGISTER_NOT_FOUND: cash register does not exist or inactive';
  end if;

  select cs.*, e.full_name as opened_by_name, e.role as opened_by_role
  into v_session
  from public.cash_sessions cs
  join public.employees e on e.id = cs.opened_by_employee_id
  where cs.cash_register_id = p_cash_register_id
    and cs.status = 'open'
  order by cs.opened_at desc
  limit 1;

  if not found then
    return jsonb_build_object(
      'status', 'no_open_session',
      'message', 'No open session found for this cash register',
      'cash_register_id', p_cash_register_id,
      'store_id', p_store_id
    );
  end if;

  return jsonb_build_object(
    'status', 'open',
    'session_id', v_session.id,
    'cash_register_id', v_session.cash_register_id,
    'store_id', v_session.store_id,
    'opened_by_employee_id', v_session.opened_by_employee_id,
    'opened_by_name', v_session.opened_by_name,
    'opened_by_role', v_session.opened_by_role,
    'opened_at', v_session.opened_at,
    'opening_cash', v_session.opening_cash,
    'notes', v_session.notes
  );
end;
$$;



drop function if exists open_cash_session(uuid, numeric, text) cascade;

create or replace function open_cash_session(
  p_cash_register_id uuid,
  p_opening_cash numeric,
  p_pin text default null
)
returns uuid
language plpgsql
security definer
set search_path = public, app, extensions, pg_temp
as $$
declare
  v_store uuid;
  v_session uuid;
  v_emp employees;
  v_register cash_registers;
begin
  set local row_security = off;

  select *
  into v_register
  from public.cash_registers
  where id = p_cash_register_id
    and is_active = true;

  if not found then
    raise exception 'CASH_REGISTER_NOT_FOUND: Cash register not found or inactive';
  end if;

  v_store := v_register.store_id;

  select * into v_emp
  from app.current_employee_in_store(v_store);

  if v_emp.id is null then
    raise exception 'UNAUTHORIZED: Employee not found or not part of this store';
  end if;

  if not v_emp.is_active then
    raise exception 'EMPLOYEE_INACTIVE: Employee is inactive';
  end if;

  if v_emp.requieres_pin_cash_register and v_register.pin_hash is not null then
    if p_pin is null then
      raise exception 'PIN_REQUIRED: This employee must provide a cash register PIN';
    end if;

    if not crypt(p_pin, v_register.pin_hash) = v_register.pin_hash then
      raise exception 'INVALID_PIN: Incorrect PIN provided';
    end if;
  end if;

  if exists (
    select 1
    from public.cash_sessions
    where cash_register_id = p_cash_register_id
      and status = 'open'
  ) then
    raise exception 'SESSION_ALREADY_OPEN: There is already an open session for this register';
  end if;

  insert into public.cash_sessions (
    store_id,
    cash_register_id,
    opened_by_employee_id,
    opening_cash,
    status
  )
  values (
    v_store,
    p_cash_register_id,
    v_emp.id,
    coalesce(p_opening_cash, 0),
    'open'
  )
  returning id into v_session;

  return v_session;
end;
$$;




drop function if exists public.close_cash_session(uuid, numeric, text) cascade;

create or replace function public.close_cash_session(
  p_session_id uuid,
  p_closing_cash numeric,
  p_pin text default null
)
returns void
language plpgsql
security definer
set search_path = public, app, extensions, pg_temp
as $$
declare
  v_store uuid;
  v_emp employees;
  v_session cash_sessions;
  v_register cash_registers;
begin
  set local row_security = off;

  select * into v_session
  from public.cash_sessions
  where id = p_session_id
    and status = 'open';

  if not found then
    raise exception 'SESSION_NOT_FOUND: Session not found or already closed';
  end if;

  select * into v_register
  from public.cash_registers
  where id = v_session.cash_register_id;

  if not found then
    raise exception 'REGISTER_NOT_FOUND: Cash register not found';
  end if;

  v_store := v_register.store_id;

  select * into v_emp
  from app.current_employee_in_store(v_store);

  if v_emp.id is null then
    raise exception 'UNAUTHORIZED: Employee not found or not part of this store';
  end if;

  if v_emp.requieres_pin_cash_register and v_register.pin_hash is not null then
    if p_pin is null then
      raise exception 'PIN_REQUIRED: A PIN is required to close this cash register';
    end if;

    if crypt(p_pin, v_register.pin_hash) <> v_register.pin_hash then
      raise exception 'INVALID_PIN: Incorrect PIN provided';
    end if;
  end if;

  update public.cash_sessions
  set
    status = 'closed',
    closed_at = now(),
    closed_by_employee_id = v_emp.id,
    closing_cash = coalesce(p_closing_cash, 0)
  where id = p_session_id
    and status = 'open';

  if not found then
    raise exception 'SESSION_ALREADY_CLOSED: Session was already closed';
  end if;

end;
$$;

alter table public.cash_sessions
drop constraint if exists uq_open_session;

create unique index if not exists uq_open_session_open_only
on public.cash_sessions (cash_register_id)
where (status = 'open');



drop function if exists public.get_cash_registers_by_employee(uuid);

create or replace function public.get_cash_registers_by_employee(
  p_store_id uuid
)
returns table(
  id uuid,
  name text,
  is_active boolean,
  store_id uuid,
  created_at timestamptz
)
language plpgsql
security definer
set search_path = public, app, extensions, pg_temp
as $$
declare
  v_emp employees;
begin
  select * into v_emp
  from app.current_employee_in_store(p_store_id);

  if v_emp.id is null then
    raise exception 'UNAUTHORIZED: empleado no encontrado o sin permisos';
  end if;

  return query
  select
    c.id,
    c.name,
    c.is_active,
    c.store_id,
    c.created_at
  from public.cash_registers c
  where c.store_id = v_emp.store_id
    and c.is_active = true   
  order by c.created_at asc;
end;
$$;