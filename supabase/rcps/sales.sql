drop function if exists create_sale(uuid, uuid, jsonb, payment_method, numeric) cascade;
create or replace function create_sale(
  p_store_id uuid,
  p_cash_session_id uuid,
  p_items jsonb,
  p_method payment_method,
  p_amount numeric
)
returns uuid
language plpgsql
security definer
set search_path = public, extensions, pg_temp
as $$
declare
  v_emp employees;
  v_sess record;
  v_sale uuid;
  v_business uuid;
  v_subtotal numeric := 0;
  v_discount numeric := 0;
  v_tax numeric := 0;
  v_total numeric := 0;
  v_item jsonb;
  v_pid uuid;
  v_qty numeric;
  v_price numeric;
  v_disc numeric;
  v_taxamount numeric;
  v_pname text;
begin
  set local row_security = off;

  v_emp := app.current_employee_in_store(p_store_id);
  if not v_emp.is_active then
    raise exception 'EMPLOYEE_INACTIVE';
  end if;

  select * into v_sess
  from cash_sessions s
  where s.id = p_cash_session_id
    and s.status = 'open'
  limit 1;

  if not found then
    raise exception 'CASH_SESSION_NOT_FOUND_OR_CLOSED';
  end if;

  if v_sess.store_id <> p_store_id then
    raise exception 'INVALID_CASH_SESSION_STORE';
  end if;

  select business_id into v_business
  from stores
  where id = p_store_id
  limit 1;

  if not found then
    raise exception 'STORE_NOT_FOUND';
  end if;

  for v_item in select * from jsonb_array_elements(coalesce(p_items, '[]'::jsonb)) loop
    v_pid := (v_item->>'product_id')::uuid;
    v_qty := coalesce((v_item->>'qty')::numeric, 0);
    v_price := coalesce((v_item->>'unit_price')::numeric, 0);
    v_disc := coalesce((v_item->>'discount')::numeric, 0);
    v_taxamount := coalesce((v_item->>'tax')::numeric, 0);
    v_pname := nullif(v_item->>'name', '');

    v_subtotal := v_subtotal + (v_qty * v_price);
    v_discount := v_discount + v_disc;
    v_tax := v_tax + v_taxamount;
  end loop;

  v_total := v_subtotal - v_discount + v_tax;
  insert into sales (
    business_id,
    store_id,
    cash_register_id,
    cash_session_id,
    employee_id,
    status,
    subtotal,
    discount_total,
    tax_total,
    grand_total,
    currency_code,
    payment_method,
    payment_amount,
    paid_at
  )
  values (
    v_business,
    p_store_id,
    v_sess.cash_register_id,
    p_cash_session_id,
    v_emp.id,
    'completed',
    v_subtotal,
    v_discount,
    v_tax,
    v_total,
    'USD',
    p_method,
    p_amount,
    now()
  )
  returning id into v_sale;

  for v_item in select * from jsonb_array_elements(coalesce(p_items, '[]'::jsonb)) loop
    v_pid := (v_item->>'product_id')::uuid;
    v_qty := coalesce((v_item->>'qty')::numeric, 0);
    v_price := coalesce((v_item->>'unit_price')::numeric, 0);
    v_disc := coalesce((v_item->>'discount')::numeric, 0);
    v_taxamount := coalesce((v_item->>'tax')::numeric, 0);
    v_pname := nullif(v_item->>'name', '');

    insert into sale_items (
      sale_id,
      store_id,
      product_id,
      employee_id,
      name,
      quantity,
      unit_price,
      discount_amount,
      tax_amount
    )
    values (
      v_sale,
      p_store_id,
      v_pid,
      v_emp.id,
      coalesce(v_pname, (select name from products where id = v_pid)),
      v_qty,
      v_price,
      v_disc,
      v_taxamount
    );

    insert into stock_movements (
      store_id,
      product_id,
      type,
      quantity,
      reason,
      ref_table,
      ref_id,
      created_by
    )
    values (
      p_store_id,
      v_pid,
      'out',
      v_qty,
      'sale',
      'sales',
      v_sale,
      v_emp.id
    );
  end loop;

  return v_sale;
end;
$$;



drop function if exists cancel_sale(uuid) cascade;
create or replace function cancel_sale(
  p_sale_id uuid
)
returns void
language plpgsql
security definer
as $$
declare
  v_sale sales;
begin
  select * into v_sale
  from sales
  where id = p_sale_id;

  if v_sale.id is null then
    raise exception 'Sale not found';
  end if;

  if not (app.is_owner(v_sale.business_id) or app.is_admin_in_store(v_sale.store_id)) then
    raise exception 'Only owner/admin can cancel sales';
  end if;

  if v_sale.status = 'canceled' then
    return;
  end if;

  update sales
  set status = 'canceled'
  where id = p_sale_id;

  insert into stock_movements (
    store_id,
    product_id,
    type,
    quantity,
    reason,
    ref_table,
    ref_id,
    created_by
  )
  select
    si.store_id,
    si.product_id,
    'adjust',
    si.quantity,
    'sale_cancel',
    'sales',
    p_sale_id,
    v_sale.employee_id
  from sale_items si
  where si.sale_id = p_sale_id;
end;
$$;

drop function if exists print_sale_receipt(uuid, text) cascade;
create or replace function print_sale_receipt(
  p_sale_id uuid,
  p_format text default 'ticket'
)
returns jsonb
language plpgsql
security definer
as $$
declare
  v_sale record;
  v_items jsonb := '[]'::jsonb;
  v_store record;
  v_emp record;
  v_result jsonb;
begin
  select s.*, e.full_name as employee_name
  into v_sale
  from sales s
  left join employees e on e.id = s.employee_id
  where s.id = p_sale_id;

  if v_sale.id is null then
    raise exception 'Sale not found';
  end if;

  select * into v_store from stores where id = v_sale.store_id;

  select jsonb_agg(
    jsonb_build_object(
      'name', si.name,
      'quantity', si.quantity,
      'unit_price', si.unit_price,
      'discount', si.discount_amount,
      'tax', si.tax_amount,
      'total', (si.quantity * si.unit_price) - si.discount_amount + si.tax_amount
    )
  )
  into v_items
  from sale_items si
  where si.sale_id = p_sale_id;

  v_result := jsonb_build_object(
    'sale', jsonb_build_object(
      'id', v_sale.id,
      'status', v_sale.status,
      'date', v_sale.paid_at,
      'subtotal', v_sale.subtotal,
      'discount_total', v_sale.discount_total,
      'tax_total', v_sale.tax_total,
      'grand_total', v_sale.grand_total,
      'payment_method', v_sale.payment_method,
      'payment_amount', v_sale.payment_amount,
      'currency', v_sale.currency_code
    ),
    'store', jsonb_build_object(
      'name', v_store.name,
      'address', v_store.address,
      'phone', v_store.phone
    ),
    'employee', jsonb_build_object(
      'name', v_sale.employee_name
    ),
    'items', coalesce(v_items, '[]'::jsonb),
    'format', p_format
  );

  return v_result;
end;
$$;

drop function if exists get_monthly_sales_comparison(uuid) cascade;
create or replace function get_monthly_sales_comparison(
  p_store_id uuid
)
returns json
language plpgsql
security definer
set search_path = public, extensions, pg_temp
as $$
declare
  v_current_start timestamptz := date_trunc('month', now());
  v_current_end timestamptz := (date_trunc('month', now()) + interval '1 month') - interval '1 second';
  v_prev_start timestamptz := date_trunc('month', now() - interval '1 month');
  v_prev_end timestamptz := date_trunc('month', now()) - interval '1 second';

  v_total_sales numeric := 0;
  v_products_sold numeric := 0;
  v_profit numeric := 0;
  v_best record;

  v_prev_total_sales numeric := 0;
  v_prev_products_sold numeric := 0;
  v_prev_profit numeric := 0;

  v_sales_change numeric := 0;
  v_products_change numeric := 0;
  v_profit_change numeric := 0;
begin
  set local row_security = off;

  select coalesce(sum(grand_total),0)
  into v_total_sales
  from sales
  where store_id = p_store_id
    and status = 'completed'
    and created_at between v_current_start and v_current_end;
  select coalesce(sum(grand_total),0)
  into v_prev_total_sales
  from sales
  where store_id = p_store_id
    and status = 'completed'
    and created_at between v_prev_start and v_prev_end;

  select coalesce(sum(si.quantity),0)
  into v_products_sold
  from sale_items si
  join sales s on s.id = si.sale_id
  where s.store_id = p_store_id
    and s.status = 'completed'
    and s.created_at between v_current_start and v_current_end;

  select coalesce(sum(si.quantity),0)
  into v_prev_products_sold
  from sale_items si
  join sales s on s.id = si.sale_id
  where s.store_id = p_store_id
    and s.status = 'completed'
    and s.created_at between v_prev_start and v_prev_end;

  select p.name as product_name,
         sum(si.quantity) as total_qty
  into v_best
  from sale_items si
  join products p on p.id = si.product_id
  join sales s on s.id = si.sale_id
  where s.store_id = p_store_id
    and s.status = 'completed'
    and s.created_at between v_current_start and v_current_end
  group by p.name
  order by total_qty desc
  limit 1;

  select coalesce(sum((si.unit_price - coalesce(p.cost_price,0)) * si.quantity),0)
  into v_profit
  from sale_items si
  join products p on p.id = si.product_id
  join sales s on s.id = si.sale_id
  where s.store_id = p_store_id
    and s.status = 'completed'
    and s.created_at between v_current_start and v_current_end;

  select coalesce(sum((si.unit_price - coalesce(p.cost_price,0)) * si.quantity),0)
  into v_prev_profit
  from sale_items si
  join products p on p.id = si.product_id
  join sales s on s.id = si.sale_id
  where s.store_id = p_store_id
    and s.status = 'completed'
    and s.created_at between v_prev_start and v_prev_end;

  v_sales_change := case when v_prev_total_sales > 0 then ((v_total_sales - v_prev_total_sales) / v_prev_total_sales) * 100 else 0 end;
  v_products_change := case when v_prev_products_sold > 0 then ((v_products_sold - v_prev_products_sold) / v_prev_products_sold) * 100 else 0 end;
  v_profit_change := case when v_prev_profit > 0 then ((v_profit - v_prev_profit) / v_prev_profit) * 100 else 0 end;

  return json_build_object(
    'total_sales', json_build_object(
      'value', v_total_sales,
      'change_percent', round(v_sales_change, 1),
      'trend', case when v_sales_change >= 0 then 'Sales are up' else 'Sales are down' end,
      'description', 'Compared to the previous month'
    ),
    'products_sold', json_build_object(
      'value', v_products_sold,
      'change_percent', round(v_products_change, 1),
      'trend', case when v_products_change >= 0 then 'More units sold' else 'Fewer units sold' end,
      'description', 'Compared to the previous month'
    ),
    'best_selling_product', json_build_object(
      'name', coalesce(v_best.product_name, 'No sales'),
      'quantity', coalesce(v_best.total_qty, 0),
      'trend', 'Most popular this month',
      'description', 'Highest inventory turnover'
    ),
    'total_profit', json_build_object(
      'value', v_profit,
      'change_percent', round(v_profit_change, 1),
      'trend', case when v_profit_change >= 0 then 'Positive margin' else 'Profit margin decreased' end,
      'description', 'Calculated over product cost'
    ),
    'period', to_char(v_current_start, 'YYYY-MM')
  );
end;
$$;


drop function if exists get_sales_trend(uuid, text) cascade;
create or replace function get_sales_trend(
  p_store_id uuid,
  p_range text default '30d' 
)
returns table (
  period text,
  total_sales numeric
)
language plpgsql
security definer
set search_path = public, extensions, pg_temp
as $$
declare
  v_start timestamptz;
  v_end timestamptz := now();
  v_group_by text;
begin
  set local row_security = off;

  if p_range = '3m' then
    v_start := date_trunc('day', now() - interval '3 months');
    v_group_by := 'day';
  elsif p_range = '30d' then
    v_start := date_trunc('day', now() - interval '3 months');
    v_group_by := 'day';
  elsif p_range = '7d' then
    v_start := date_trunc('day', now() - interval '7 days');
    v_group_by := 'day';
  elsif p_range = '1d' then
    v_start := date_trunc('hour', now() - interval '24 hours');
    v_group_by := 'hour';
  elsif p_range = '1h' then
    v_start := date_trunc('minute', now() - interval '60 minutes');
    v_group_by := 'minute';
  else
    v_start := date_trunc('day', now() - interval '3 months');
    v_group_by := 'day';
  end if;

  if v_group_by = 'day' then
    return query
    select
      to_char(date_trunc('day', s.created_at), 'YYYY-MM-DD') as period,
      coalesce(sum(s.grand_total), 0) as total_sales
    from sales s
    where s.store_id = p_store_id
      and s.status = 'completed'
      and s.created_at between v_start and v_end
    group by 1
    order by period;

  elsif v_group_by = 'hour' then
    return query
    select
      to_char(date_trunc('hour', s.created_at), 'YYYY-MM-DD HH24:00') as period,
      coalesce(sum(s.grand_total), 0) as total_sales
    from sales s
    where s.store_id = p_store_id
      and s.status = 'completed'
      and s.created_at between v_start and v_end
    group by 1
    order by period;

  elsif v_group_by = 'minute' then
    return query
    select
      to_char(date_trunc('minute', s.created_at), 'HH24:MI') as period,
      coalesce(sum(s.grand_total), 0) as total_sales
    from sales s
    where s.store_id = p_store_id
      and s.status = 'completed'
      and s.created_at between v_start and v_end
    group by 1
    order by period;
  end if;

end;
$$;


drop function if exists get_sales_history(
  uuid, timestamptz, timestamptz, sale_status, uuid, integer, integer, uuid
) cascade;

create or replace function get_sales_history(
  p_store_id uuid,
  p_start_date timestamptz default null,
  p_end_date timestamptz default null,
  p_status sale_status default null,
  p_employee_id uuid default null,
  p_limit integer default 20,
  p_offset integer default 1,
  p_sale_id uuid default null
)
returns table (
  sale_id uuid,
  store_id uuid,
  cash_register_id uuid,
  cash_register_name text,
  created_at timestamptz,
  employee_name text,
  payment_method payment_method,
  subtotal numeric,
  discount numeric,
  tax numeric,
  total numeric,
  status sale_status,
  total_count bigint
)
language plpgsql
security definer
set search_path = public, extensions, pg_temp
as $$
declare
  v_emp employees;
begin
  v_emp := app.current_employee_in_store(p_store_id);

  if v_emp.role not in ('owner', 'admin') then
    raise exception 'Access denied: solo los administradores o propietarios pueden ver el historial de ventas';
  end if;

  return query
  select 
    s.id as sale_id,
    s.store_id,
    s.cash_register_id,
    cr.name as cash_register_name,
    s.created_at,
    e.full_name as employee_name,
    s.payment_method,
    s.subtotal,
    s.discount_total,
    s.tax_total,
    s.grand_total,
    s.status,
    count(*) over() as total_count
  from sales s
  join employees e on e.id = s.employee_id
  left join cash_registers cr on cr.id = s.cash_register_id
  where s.store_id = p_store_id
    and (p_sale_id is null or s.id = p_sale_id)
    and (p_sale_id is not null or (
      (p_start_date is null or s.created_at >= p_start_date)
      and (p_end_date is null or s.created_at < (p_end_date + interval '1 day'))
      and (p_status is null or s.status = p_status)
      and (p_employee_id is null or s.employee_id = p_employee_id)
    ))
  order by s.created_at desc
  limit p_limit
  offset p_offset;
end;
$$;


create or replace function update_sale_status_secure(
  p_store_id uuid,
  p_sale_id uuid,
  p_new_status sale_status,
  p_cash_register_id uuid,
  p_pin text default null
)
returns void
language plpgsql
security definer
set search_path = public, extensions, pg_temp
as $$
declare
  v_emp employees;
  v_sale sales;
  v_register cash_registers;
begin
  v_emp := app.current_employee_in_store(p_store_id);

  if v_emp.role not in ('owner', 'admin', 'cashier') then
    raise exception 'Access denied: solo propietarios, administradores o cajeros pueden realizar esta acción';
  end if;

  select * into v_sale
  from sales s
  where s.id = p_sale_id
    and s.store_id = p_store_id;

  if not found then
    raise exception 'Venta no encontrada';
  end if;

  if v_sale.status = p_new_status then
    raise exception 'La venta ya tiene el estado %', p_new_status;
  end if;

  select * into v_register
  from cash_registers cr
  where cr.id = p_cash_register_id
    and cr.store_id = p_store_id;

  if not found then
    raise exception 'Caja registradora no encontrada o no pertenece a esta tienda';
  end if;

  if v_emp.requieres_pin_cash_register then
    if p_pin is null or length(trim(p_pin)) = 0 then
      raise exception 'Debe proporcionar un PIN para realizar esta acción';
    end if;

    if v_register.pin_hash is null then
      raise exception 'Esta caja no tiene un PIN configurado';
    end if;

    if not (crypt(p_pin, v_register.pin_hash) = v_register.pin_hash) then
      raise exception 'PIN incorrecto';
    end if;
  end if;

  update sales
  set status = p_new_status,
      updated_at = now()
  where id = p_sale_id;

end;
$$;

create or replace function get_sale_by_id(p_sale_id uuid)
returns json
language plpgsql
security definer
set search_path = public, extensions, pg_temp
as $$
declare
  v_sale sales;
  v_store_id uuid;
  v_emp employees;
  v_register cash_registers;
  v_items jsonb;
begin
  set local row_security = off;

  select * into v_sale
  from sales
  where id = p_sale_id
  limit 1;

  if not found then
    raise exception 'SALE_NOT_FOUND';
  end if;

  v_store_id := v_sale.store_id;

  v_emp := app.current_employee_in_store(v_store_id);

  if v_emp.role = 'owner' then
    if v_emp.business_id <> v_sale.business_id then
      raise exception 'ACCESS_DENIED: Owner from another business';
    end if;
  else
    if v_emp.store_id <> v_sale.store_id then
      raise exception 'ACCESS_DENIED: Employee not in this store';
    end if;
  end if;

  select * into v_register
  from cash_registers
  where id = v_sale.cash_register_id
  limit 1;

  select json_agg(
    json_build_object(
      'id', si.id,
      'product_id', si.product_id,
      'name', si.name,
      'quantity', si.quantity,
      'unit_price', si.unit_price,
      'discount_amount', si.discount_amount,
      'tax_amount', si.tax_amount
    )
  )
  into v_items
  from sale_items si
  where si.sale_id = v_sale.id;

  return json_build_object(
    'id', v_sale.id,
    'store_id', v_sale.store_id,
    'business_id', v_sale.business_id,
    'employee', json_build_object(
      'id', v_emp.id,
      'full_name', v_emp.full_name,
      'role', v_emp.role
    ),
    'cash_register', json_build_object(
      'id', v_register.id,
      'name', v_register.name
    ),
    'status', v_sale.status,
    'is_refund', v_sale.is_refund,
    'subtotal', v_sale.subtotal,
    'discount_total', v_sale.discount_total,
    'tax_total', v_sale.tax_total,
    'grand_total', v_sale.grand_total,
    'currency_code', v_sale.currency_code,
    'payment_method', v_sale.payment_method,
    'payment_amount', v_sale.payment_amount,
    'paid_at', v_sale.paid_at,
    'notes', v_sale.notes,
    'created_at', v_sale.created_at,
    'items', coalesce(v_items, '[]'::jsonb)
  );
end;
$$;


drop function if exists get_recent_sales(uuid) cascade;

create or replace function get_recent_sales(p_store_id uuid)
returns table (
  sale_id uuid,
  employee_id uuid,
  employee_name text,
  total numeric,
  payment_method payment_method,
  paid_at timestamptz,
  status sale_status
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
  where id = p_store_id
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
        s.id as sale_id,
        s.employee_id,
        e.full_name as employee_name,
        s.grand_total as total,
        s.payment_method,
        s.paid_at,
        s.status
      from sales s
      left join employees e on e.id = s.employee_id
      where s.store_id = p_store_id
        and s.paid_at::date = current_date
      order by s.paid_at desc
      limit 20;

  else
    return query
      select
        s.id as sale_id,
        s.employee_id,
        e.full_name as employee_name,
        s.grand_total as total,
        s.payment_method,
        s.paid_at,
        s.status
      from sales s
      left join employees e on e.id = s.employee_id
      where s.store_id = p_store_id
        and s.employee_id = v_self.id
        and s.paid_at::date = current_date
      order by s.paid_at desc
      limit 20;
  end if;
end;
$$;