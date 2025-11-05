alter table business enable row level security;
create policy sel_business_owner
on business
for select
using (auth_user_id = auth.uid());

alter table stores enable row level security;
create policy sel_stores_same_business
on stores
for select
using (
  exists(
    select 1
    from employees e
    where e.business_id = stores.business_id
      and e.auth_user_id = auth.uid()
      and e.is_active
  )
);

alter table employees enable row level security;
create policy sel_employees_same_business
on employees
for select
using (
  exists(
    select 1
    from employees e
    where e.business_id = employees.business_id
      and e.auth_user_id = auth.uid()
      and e.is_active
  )
);


alter table categories enable row level security;
create policy sel_categories_store
on categories
for select
using (
  exists(
    select 1
    from employees e
    where e.store_id = categories.store_id
      and e.auth_user_id = auth.uid()
      and e.is_active
  )
);


alter table products enable row level security;
create policy sel_products_store
on products
for select
using (
  exists(
    select 1
    from employees e
    where e.store_id = products.store_id
      and e.auth_user_id = auth.uid()
      and e.is_active
  )
);

alter table cash_registers enable row level security;
create policy sel_cash_registers_store
on cash_registers
for select
using (
  exists(
    select 1
    from employees e
    where e.store_id = cash_registers.store_id
      and e.auth_user_id = auth.uid()
      and e.is_active
  )
);


alter table cash_sessions enable row level security;
create policy sel_cash_sessions_store
on cash_sessions
for select
using (
  exists(
    select 1
    from employees e
    where e.store_id = cash_sessions.store_id
      and e.auth_user_id = auth.uid()
      and e.is_active
  )
);


alter table sales enable row level security;
create policy sel_sales_vis
on sales
for select
using (
  app.is_owner_in_store(store_id)
  or app.is_admin_in_store(store_id)
  or exists(
    select 1
    from employees e
    where e.id = sales.employee_id
      and e.auth_user_id = auth.uid()
      and e.role = 'cashier'
      and e.is_active
  )
);

alter table sale_items enable row level security;
create policy sel_sale_items_store
on sale_items
for select
using (
  exists(
    select 1
    from employees e
    where e.store_id = sale_items.store_id
      and e.auth_user_id = auth.uid()
      and e.is_active
  )
);


alter table stock_items enable row level security;
create policy sel_stock_items_store
on stock_items
for select
using (
  exists(
    select 1
    from employees e
    where e.store_id = stock_items.store_id
      and e.auth_user_id = auth.uid()
      and e.is_active
  )
);

alter table stock_movements enable row level security;
create policy sel_stock_movs_store
on stock_movements
for select
using (
  exists(
    select 1
    from employees e
    where e.store_id = stock_movements.store_id
      and e.auth_user_id = auth.uid()
      and e.is_active
  )
);


alter table subscriptions enable row level security;
create policy sel_subscriptions_owner
on subscriptions
for select
using (app.is_owner_in_store(stores.id));

