
drop table if exists business cascade;
create table business (
  id uuid primary key default uuid_generate_v4(),
  auth_user_id uuid not null,
  created_at timestamptz not null default now(),
  constraint uq_business_per_user unique (auth_user_id)
);

drop table if exists stores cascade;
create table stores (
  id uuid primary key default uuid_generate_v4(),
  business_id uuid not null references business(id) on delete cascade,
  name text not null,
  legal_name text,
  tax_id text,
  address text,
  phone text,
  logo_url text,
  default_tax numeric(8,2) not null default 0.00,
  country text default 'US',
  city text,
  currency_code text not null default 'USD',
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop table if exists employees cascade;
create table employees (
  id uuid primary key default uuid_generate_v4(),
  store_id uuid not null references stores(id) on delete cascade,
  business_id uuid not null references business(id) on delete cascade,
  auth_user_id uuid,
  full_name text not null,
  email text,
  role employee_role not null,
  phone_number text,
  second_phone_number text,
  photo_url text,
  is_active boolean not null default true,
  last_login_at timestamptz,
  requieres_pin_cash_register boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint uq_employee_user_business unique (auth_user_id, business_id)
);


drop table if exists categories cascade;
create table categories (
  id uuid primary key default uuid_generate_v4(),
  store_id uuid not null references stores(id) on delete cascade,
  name text not null,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);


drop table if exists products cascade;
create table products (
  id uuid primary key default uuid_generate_v4(),
  store_id uuid not null references stores(id) on delete cascade,
  category_id uuid references categories(id) on delete set null,
  name text not null,
  sku text,
  price numeric(12,2) not null default 0,
  cost_price numeric(12,2),
  tax numeric(8,2) not null default 0.00,
  status product_status not null default 'active',
  barcode text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint uq_products_sku unique (store_id, sku),
  constraint uq_products_barcode unique (store_id, barcode)
);


drop table if exists cash_registers cascade;
create table cash_registers (
  id uuid primary key default uuid_generate_v4(),
  store_id uuid not null references stores(id) on delete cascade,
  name text not null,
  is_active boolean not null default true,
  pin_hash text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);


drop table if exists cash_sessions cascade;
create table cash_sessions (
  id uuid primary key default uuid_generate_v4(),
  store_id uuid not null references stores(id) on delete cascade,
  cash_register_id uuid not null references cash_registers(id) on delete cascade,
  opened_by_employee_id uuid not null references employees(id),
  closed_by_employee_id uuid references employees(id),
  opened_at timestamptz not null default now(),
  closed_at timestamptz,
  opening_cash numeric(12,2) not null default 0,
  closing_cash numeric(12,2),
  status cash_session_status not null default 'open',
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint uq_open_session unique (cash_register_id, status)
);


drop table if exists sales cascade;
create table sales (
  id uuid primary key default uuid_generate_v4(),
  business_id uuid not null references business(id) on delete cascade,
  store_id uuid not null references stores(id) on delete cascade,
  cash_register_id uuid not null references cash_registers(id),
  cash_session_id uuid not null references cash_sessions(id),
  employee_id uuid not null references employees(id),
  status sale_status not null default 'draft',
  is_refund boolean not null default false,
  subtotal numeric(14,2) not null default 0,
  discount_total numeric(14,2) not null default 0,
  tax_total numeric(14,2) not null default 0,
  grand_total numeric(14,2) not null default 0,
  currency_code text not null default 'USD',
  payment_method payment_method,
  payment_amount numeric(14,2),
  paid_at timestamptz,
  receipt_format text check (receipt_format in ('ticket','pdf')),
  email_recipient text,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop table if exists sale_items cascade;
create table sale_items (
  id uuid primary key default uuid_generate_v4(),
  sale_id uuid not null references sales(id) on delete cascade,
  store_id uuid not null references stores(id) on delete cascade,
  product_id uuid references products(id),
  employee_id uuid not null references employees(id),
  name text not null,
  quantity numeric(14,3) not null check (quantity > 0),
  unit_price numeric(14,2) not null,
  discount_amount numeric(14,2) not null default 0,
  tax_amount numeric(14,2) not null default 0,
  created_at timestamptz not null default now()
);


drop table if exists stock_items cascade;
create table stock_items (
  id uuid primary key default uuid_generate_v4(),
  store_id uuid not null references stores(id) on delete cascade,
  product_id uuid not null references products(id) on delete cascade,
  on_hand numeric(14,3) not null default 0,
  updated_at timestamptz not null default now(),
  constraint uq_stock unique (store_id, product_id)
);


drop table if exists stock_movements cascade;
create table stock_movements (
  id uuid primary key default uuid_generate_v4(),
  store_id uuid not null references stores(id) on delete cascade,
  product_id uuid not null references products(id) on delete cascade,
  date timestamptz not null default now(),
  type movement_type not null,
  quantity numeric(14,3) not null,
  unit_cost numeric(14,3),
  reason text,
  ref_table text,
  ref_id uuid,
  created_by uuid not null references employees(id),
  created_at timestamptz not null default now()
);


drop table if exists subscriptions cascade;
create table subscriptions (
  id uuid primary key default uuid_generate_v4(),
  business_id uuid not null references business(id) on delete cascade,
  provider text not null,
  provider_customer_id text,
  provider_subscription_id text,
  provider_subscription_item_id text,
  provider_price_id text,
  provider_product_id text,
  status text not null check (
    status in (
      'trialing',
      'active',
      'past_due',
      'canceled',
      'incomplete',
      'incomplete_expired',
      'unpaid',
      'free'
    )
  ),
  trial_start timestamptz,
  trial_end timestamptz,
  current_period_start timestamptz,
  current_period_end timestamptz,
  canceled_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz default now(),
  plan_id uuid references plans(id),
  last_plan_id uuid references plans(id),
  last_status text,
  last_canceled_at timestamptz,
  unique (business_id)
);


drop table if exists subscription_history cascade;
create table subscription_history (
  business_id uuid primary key references business(id) on delete cascade,
  provider_customer_id text,
  old_plan_id uuid references plans(id),
  new_plan_id uuid references plans(id),
  change_type text not null check (
    change_type in ('upgrade', 'downgrade', 'cancel', 'trial_end', 'reactivation')
  ),
  changed_at timestamptz not null default now()
);
