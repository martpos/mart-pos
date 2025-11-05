create schema if not exists "app";

create type "public"."cash_session_status" as enum ('open', 'closed');

create type "public"."employee_role" as enum ('owner', 'admin', 'cashier');

create type "public"."movement_type" as enum ('in', 'out', 'adjust');

create type "public"."payment_method" as enum ('cash', 'card', 'mixed');

create type "public"."product_status" as enum ('active', 'inactive');

create type "public"."sale_status" as enum ('draft', 'completed', 'canceled', 'returned');


  create table "public"."business" (
    "id" uuid not null default extensions.uuid_generate_v4(),
    "auth_user_id" uuid not null,
    "created_at" timestamp with time zone not null default now()
      );


alter table "public"."business" enable row level security;


  create table "public"."cash_registers" (
    "id" uuid not null default extensions.uuid_generate_v4(),
    "store_id" uuid not null,
    "name" text not null,
    "is_active" boolean not null default true,
    "pin_hash" text,
    "created_at" timestamp with time zone not null default now(),
    "updated_at" timestamp with time zone not null default now()
      );


alter table "public"."cash_registers" enable row level security;


  create table "public"."cash_sessions" (
    "id" uuid not null default extensions.uuid_generate_v4(),
    "store_id" uuid not null,
    "cash_register_id" uuid not null,
    "opened_by_employee_id" uuid not null,
    "closed_by_employee_id" uuid,
    "opened_at" timestamp with time zone not null default now(),
    "closed_at" timestamp with time zone,
    "opening_cash" numeric(12,2) not null default 0,
    "closing_cash" numeric(12,2),
    "status" public.cash_session_status not null default 'open'::public.cash_session_status,
    "notes" text,
    "created_at" timestamp with time zone not null default now(),
    "updated_at" timestamp with time zone not null default now()
      );


alter table "public"."cash_sessions" enable row level security;


  create table "public"."categories" (
    "id" uuid not null default extensions.uuid_generate_v4(),
    "store_id" uuid not null,
    "name" text not null,
    "is_active" boolean not null default true,
    "created_at" timestamp with time zone not null default now(),
    "updated_at" timestamp with time zone not null default now()
      );


alter table "public"."categories" enable row level security;


  create table "public"."employees" (
    "id" uuid not null default extensions.uuid_generate_v4(),
    "store_id" uuid not null,
    "business_id" uuid not null,
    "auth_user_id" uuid,
    "full_name" text not null,
    "email" text,
    "role" public.employee_role not null,
    "phone_number" text,
    "second_phone_number" text,
    "photo_url" text,
    "is_active" boolean not null default true,
    "last_login_at" timestamp with time zone,
    "requieres_pin_cash_register" boolean not null default false,
    "created_at" timestamp with time zone not null default now(),
    "updated_at" timestamp with time zone not null default now()
      );


alter table "public"."employees" enable row level security;


  create table "public"."plans" (
    "id" uuid not null default extensions.uuid_generate_v4(),
    "name" text not null,
    "description" text,
    "monthly_price" numeric not null default 0,
    "yearly_price" numeric,
    "stripe_product_id_prod" text,
    "stripe_price_id_prod" text,
    "stripe_yearly_price_id_prod" text,
    "stripe_product_id_test" text,
    "stripe_price_id_test" text,
    "stripe_yearly_price_id_test" text,
    "max_stores" integer,
    "max_cash_registers" integer,
    "max_employees" integer,
    "max_categories" integer,
    "max_products" integer,
    "max_stock_movements" integer,
    "max_sales_per_month" integer,
    "support_level" text,
    "employee_photo" boolean default false,
    "product_image" boolean default false,
    "employee_cards" boolean default false,
    "watermark_free_receipts" boolean default false,
    "created_at" timestamp with time zone default now()
      );


alter table "public"."plans" enable row level security;


  create table "public"."products" (
    "id" uuid not null default extensions.uuid_generate_v4(),
    "store_id" uuid not null,
    "category_id" uuid,
    "name" text not null,
    "sku" text,
    "price" numeric(12,2) not null default 0,
    "cost_price" numeric(12,2),
    "tax" numeric(8,2) not null default 0.00,
    "status" public.product_status not null default 'active'::public.product_status,
    "barcode" text,
    "created_at" timestamp with time zone not null default now(),
    "updated_at" timestamp with time zone not null default now()
      );


alter table "public"."products" enable row level security;


  create table "public"."sale_items" (
    "id" uuid not null default extensions.uuid_generate_v4(),
    "sale_id" uuid not null,
    "store_id" uuid not null,
    "product_id" uuid,
    "employee_id" uuid not null,
    "name" text not null,
    "quantity" numeric(14,3) not null,
    "unit_price" numeric(14,2) not null,
    "discount_amount" numeric(14,2) not null default 0,
    "tax_amount" numeric(14,2) not null default 0,
    "created_at" timestamp with time zone not null default now()
      );


alter table "public"."sale_items" enable row level security;


  create table "public"."sales" (
    "id" uuid not null default extensions.uuid_generate_v4(),
    "business_id" uuid not null,
    "store_id" uuid not null,
    "cash_register_id" uuid not null,
    "cash_session_id" uuid not null,
    "employee_id" uuid not null,
    "status" public.sale_status not null default 'draft'::public.sale_status,
    "is_refund" boolean not null default false,
    "subtotal" numeric(14,2) not null default 0,
    "discount_total" numeric(14,2) not null default 0,
    "tax_total" numeric(14,2) not null default 0,
    "grand_total" numeric(14,2) not null default 0,
    "currency_code" text not null default 'USD'::text,
    "payment_method" public.payment_method,
    "payment_amount" numeric(14,2),
    "paid_at" timestamp with time zone,
    "receipt_format" text,
    "email_recipient" text,
    "notes" text,
    "created_at" timestamp with time zone not null default now(),
    "updated_at" timestamp with time zone not null default now()
      );


alter table "public"."sales" enable row level security;


  create table "public"."stock_items" (
    "id" uuid not null default extensions.uuid_generate_v4(),
    "store_id" uuid not null,
    "product_id" uuid not null,
    "on_hand" numeric(14,3) not null default 0,
    "updated_at" timestamp with time zone not null default now()
      );


alter table "public"."stock_items" enable row level security;


  create table "public"."stock_movements" (
    "id" uuid not null default extensions.uuid_generate_v4(),
    "store_id" uuid not null,
    "product_id" uuid not null,
    "date" timestamp with time zone not null default now(),
    "type" public.movement_type not null,
    "quantity" numeric(14,3) not null,
    "unit_cost" numeric(14,3),
    "reason" text,
    "ref_table" text,
    "ref_id" uuid,
    "created_by" uuid not null,
    "created_at" timestamp with time zone not null default now()
      );


alter table "public"."stock_movements" enable row level security;


  create table "public"."stores" (
    "id" uuid not null default extensions.uuid_generate_v4(),
    "business_id" uuid not null,
    "name" text not null,
    "legal_name" text,
    "tax_id" text,
    "address" text,
    "phone" text,
    "logo_url" text,
    "default_tax" numeric(8,2) not null default 0.00,
    "country" text default 'US'::text,
    "city" text,
    "currency_code" text not null default 'USD'::text,
    "is_active" boolean not null default true,
    "created_at" timestamp with time zone not null default now(),
    "updated_at" timestamp with time zone not null default now()
      );


alter table "public"."stores" enable row level security;


  create table "public"."subscription_history" (
    "business_id" uuid not null,
    "provider_customer_id" text,
    "old_plan_id" uuid,
    "new_plan_id" uuid,
    "change_type" text not null,
    "changed_at" timestamp with time zone not null default now()
      );


alter table "public"."subscription_history" enable row level security;


  create table "public"."subscriptions" (
    "id" uuid not null default extensions.uuid_generate_v4(),
    "business_id" uuid not null,
    "provider" text not null,
    "provider_customer_id" text,
    "provider_subscription_id" text,
    "provider_subscription_item_id" text,
    "provider_price_id" text,
    "provider_product_id" text,
    "status" text not null,
    "trial_start" timestamp with time zone,
    "trial_end" timestamp with time zone,
    "current_period_start" timestamp with time zone,
    "current_period_end" timestamp with time zone,
    "canceled_at" timestamp with time zone,
    "created_at" timestamp with time zone not null default now(),
    "updated_at" timestamp with time zone default now(),
    "plan_id" uuid,
    "last_plan_id" uuid,
    "last_status" text,
    "last_canceled_at" timestamp with time zone,
    "monthly_changes" integer not null default 0,
    "last_change_month" integer not null default EXTRACT(month FROM now()),
    "last_change_year" integer not null default EXTRACT(year FROM now()),
    "last_changed_at" timestamp with time zone
      );


alter table "public"."subscriptions" enable row level security;

CREATE UNIQUE INDEX business_pkey ON public.business USING btree (id);

CREATE UNIQUE INDEX cash_registers_pkey ON public.cash_registers USING btree (id);

CREATE UNIQUE INDEX cash_sessions_pkey ON public.cash_sessions USING btree (id);

CREATE UNIQUE INDEX categories_pkey ON public.categories USING btree (id);

CREATE UNIQUE INDEX employees_pkey ON public.employees USING btree (id);

CREATE UNIQUE INDEX plans_name_key ON public.plans USING btree (name);

CREATE UNIQUE INDEX plans_pkey ON public.plans USING btree (id);

CREATE UNIQUE INDEX plans_stripe_price_id_prod_key ON public.plans USING btree (stripe_price_id_prod);

CREATE UNIQUE INDEX plans_stripe_price_id_test_key ON public.plans USING btree (stripe_price_id_test);

CREATE UNIQUE INDEX plans_stripe_product_id_prod_key ON public.plans USING btree (stripe_product_id_prod);

CREATE UNIQUE INDEX plans_stripe_product_id_test_key ON public.plans USING btree (stripe_product_id_test);

CREATE UNIQUE INDEX plans_stripe_yearly_price_id_prod_key ON public.plans USING btree (stripe_yearly_price_id_prod);

CREATE UNIQUE INDEX plans_stripe_yearly_price_id_test_key ON public.plans USING btree (stripe_yearly_price_id_test);

CREATE UNIQUE INDEX products_pkey ON public.products USING btree (id);

CREATE UNIQUE INDEX sale_items_pkey ON public.sale_items USING btree (id);

CREATE UNIQUE INDEX sales_pkey ON public.sales USING btree (id);

CREATE UNIQUE INDEX stock_items_pkey ON public.stock_items USING btree (id);

CREATE UNIQUE INDEX stock_movements_pkey ON public.stock_movements USING btree (id);

CREATE UNIQUE INDEX stores_pkey ON public.stores USING btree (id);

CREATE UNIQUE INDEX subscription_history_pkey ON public.subscription_history USING btree (business_id);

CREATE UNIQUE INDEX subscriptions_business_id_key ON public.subscriptions USING btree (business_id);

CREATE UNIQUE INDEX subscriptions_pkey ON public.subscriptions USING btree (id);

CREATE UNIQUE INDEX uq_business_per_user ON public.business USING btree (auth_user_id);

CREATE UNIQUE INDEX uq_employee_user_business ON public.employees USING btree (auth_user_id, business_id);

CREATE UNIQUE INDEX uq_open_session_open_only ON public.cash_sessions USING btree (cash_register_id) WHERE (status = 'open'::public.cash_session_status);

CREATE UNIQUE INDEX uq_products_barcode ON public.products USING btree (store_id, barcode);

CREATE UNIQUE INDEX uq_products_sku ON public.products USING btree (store_id, sku);

CREATE UNIQUE INDEX uq_stock ON public.stock_items USING btree (store_id, product_id);

alter table "public"."business" add constraint "business_pkey" PRIMARY KEY using index "business_pkey";

alter table "public"."cash_registers" add constraint "cash_registers_pkey" PRIMARY KEY using index "cash_registers_pkey";

alter table "public"."cash_sessions" add constraint "cash_sessions_pkey" PRIMARY KEY using index "cash_sessions_pkey";

alter table "public"."categories" add constraint "categories_pkey" PRIMARY KEY using index "categories_pkey";

alter table "public"."employees" add constraint "employees_pkey" PRIMARY KEY using index "employees_pkey";

alter table "public"."plans" add constraint "plans_pkey" PRIMARY KEY using index "plans_pkey";

alter table "public"."products" add constraint "products_pkey" PRIMARY KEY using index "products_pkey";

alter table "public"."sale_items" add constraint "sale_items_pkey" PRIMARY KEY using index "sale_items_pkey";

alter table "public"."sales" add constraint "sales_pkey" PRIMARY KEY using index "sales_pkey";

alter table "public"."stock_items" add constraint "stock_items_pkey" PRIMARY KEY using index "stock_items_pkey";

alter table "public"."stock_movements" add constraint "stock_movements_pkey" PRIMARY KEY using index "stock_movements_pkey";

alter table "public"."stores" add constraint "stores_pkey" PRIMARY KEY using index "stores_pkey";

alter table "public"."subscription_history" add constraint "subscription_history_pkey" PRIMARY KEY using index "subscription_history_pkey";

alter table "public"."subscriptions" add constraint "subscriptions_pkey" PRIMARY KEY using index "subscriptions_pkey";

alter table "public"."business" add constraint "uq_business_per_user" UNIQUE using index "uq_business_per_user";

alter table "public"."cash_registers" add constraint "cash_registers_store_id_fkey" FOREIGN KEY (store_id) REFERENCES public.stores(id) ON DELETE CASCADE not valid;

alter table "public"."cash_registers" validate constraint "cash_registers_store_id_fkey";

alter table "public"."cash_sessions" add constraint "cash_sessions_cash_register_id_fkey" FOREIGN KEY (cash_register_id) REFERENCES public.cash_registers(id) ON DELETE CASCADE not valid;

alter table "public"."cash_sessions" validate constraint "cash_sessions_cash_register_id_fkey";

alter table "public"."cash_sessions" add constraint "cash_sessions_closed_by_employee_id_fkey" FOREIGN KEY (closed_by_employee_id) REFERENCES public.employees(id) not valid;

alter table "public"."cash_sessions" validate constraint "cash_sessions_closed_by_employee_id_fkey";

alter table "public"."cash_sessions" add constraint "cash_sessions_opened_by_employee_id_fkey" FOREIGN KEY (opened_by_employee_id) REFERENCES public.employees(id) not valid;

alter table "public"."cash_sessions" validate constraint "cash_sessions_opened_by_employee_id_fkey";

alter table "public"."cash_sessions" add constraint "cash_sessions_store_id_fkey" FOREIGN KEY (store_id) REFERENCES public.stores(id) ON DELETE CASCADE not valid;

alter table "public"."cash_sessions" validate constraint "cash_sessions_store_id_fkey";

alter table "public"."categories" add constraint "categories_store_id_fkey" FOREIGN KEY (store_id) REFERENCES public.stores(id) ON DELETE CASCADE not valid;

alter table "public"."categories" validate constraint "categories_store_id_fkey";

alter table "public"."employees" add constraint "employees_business_id_fkey" FOREIGN KEY (business_id) REFERENCES public.business(id) ON DELETE CASCADE not valid;

alter table "public"."employees" validate constraint "employees_business_id_fkey";

alter table "public"."employees" add constraint "employees_store_id_fkey" FOREIGN KEY (store_id) REFERENCES public.stores(id) ON DELETE CASCADE not valid;

alter table "public"."employees" validate constraint "employees_store_id_fkey";

alter table "public"."employees" add constraint "uq_employee_user_business" UNIQUE using index "uq_employee_user_business";

alter table "public"."plans" add constraint "plans_name_key" UNIQUE using index "plans_name_key";

alter table "public"."plans" add constraint "plans_stripe_price_id_prod_key" UNIQUE using index "plans_stripe_price_id_prod_key";

alter table "public"."plans" add constraint "plans_stripe_price_id_test_key" UNIQUE using index "plans_stripe_price_id_test_key";

alter table "public"."plans" add constraint "plans_stripe_product_id_prod_key" UNIQUE using index "plans_stripe_product_id_prod_key";

alter table "public"."plans" add constraint "plans_stripe_product_id_test_key" UNIQUE using index "plans_stripe_product_id_test_key";

alter table "public"."plans" add constraint "plans_stripe_yearly_price_id_prod_key" UNIQUE using index "plans_stripe_yearly_price_id_prod_key";

alter table "public"."plans" add constraint "plans_stripe_yearly_price_id_test_key" UNIQUE using index "plans_stripe_yearly_price_id_test_key";

alter table "public"."products" add constraint "products_category_id_fkey" FOREIGN KEY (category_id) REFERENCES public.categories(id) ON DELETE SET NULL not valid;

alter table "public"."products" validate constraint "products_category_id_fkey";

alter table "public"."products" add constraint "products_store_id_fkey" FOREIGN KEY (store_id) REFERENCES public.stores(id) ON DELETE CASCADE not valid;

alter table "public"."products" validate constraint "products_store_id_fkey";

alter table "public"."products" add constraint "uq_products_barcode" UNIQUE using index "uq_products_barcode";

alter table "public"."products" add constraint "uq_products_sku" UNIQUE using index "uq_products_sku";

alter table "public"."sale_items" add constraint "sale_items_employee_id_fkey" FOREIGN KEY (employee_id) REFERENCES public.employees(id) not valid;

alter table "public"."sale_items" validate constraint "sale_items_employee_id_fkey";

alter table "public"."sale_items" add constraint "sale_items_product_id_fkey" FOREIGN KEY (product_id) REFERENCES public.products(id) not valid;

alter table "public"."sale_items" validate constraint "sale_items_product_id_fkey";

alter table "public"."sale_items" add constraint "sale_items_quantity_check" CHECK ((quantity > (0)::numeric)) not valid;

alter table "public"."sale_items" validate constraint "sale_items_quantity_check";

alter table "public"."sale_items" add constraint "sale_items_sale_id_fkey" FOREIGN KEY (sale_id) REFERENCES public.sales(id) ON DELETE CASCADE not valid;

alter table "public"."sale_items" validate constraint "sale_items_sale_id_fkey";

alter table "public"."sale_items" add constraint "sale_items_store_id_fkey" FOREIGN KEY (store_id) REFERENCES public.stores(id) ON DELETE CASCADE not valid;

alter table "public"."sale_items" validate constraint "sale_items_store_id_fkey";

alter table "public"."sales" add constraint "sales_business_id_fkey" FOREIGN KEY (business_id) REFERENCES public.business(id) ON DELETE CASCADE not valid;

alter table "public"."sales" validate constraint "sales_business_id_fkey";

alter table "public"."sales" add constraint "sales_cash_register_id_fkey" FOREIGN KEY (cash_register_id) REFERENCES public.cash_registers(id) not valid;

alter table "public"."sales" validate constraint "sales_cash_register_id_fkey";

alter table "public"."sales" add constraint "sales_cash_session_id_fkey" FOREIGN KEY (cash_session_id) REFERENCES public.cash_sessions(id) not valid;

alter table "public"."sales" validate constraint "sales_cash_session_id_fkey";

alter table "public"."sales" add constraint "sales_employee_id_fkey" FOREIGN KEY (employee_id) REFERENCES public.employees(id) not valid;

alter table "public"."sales" validate constraint "sales_employee_id_fkey";

alter table "public"."sales" add constraint "sales_receipt_format_check" CHECK ((receipt_format = ANY (ARRAY['ticket'::text, 'pdf'::text]))) not valid;

alter table "public"."sales" validate constraint "sales_receipt_format_check";

alter table "public"."sales" add constraint "sales_store_id_fkey" FOREIGN KEY (store_id) REFERENCES public.stores(id) ON DELETE CASCADE not valid;

alter table "public"."sales" validate constraint "sales_store_id_fkey";

alter table "public"."stock_items" add constraint "stock_items_product_id_fkey" FOREIGN KEY (product_id) REFERENCES public.products(id) ON DELETE CASCADE not valid;

alter table "public"."stock_items" validate constraint "stock_items_product_id_fkey";

alter table "public"."stock_items" add constraint "stock_items_store_id_fkey" FOREIGN KEY (store_id) REFERENCES public.stores(id) ON DELETE CASCADE not valid;

alter table "public"."stock_items" validate constraint "stock_items_store_id_fkey";

alter table "public"."stock_items" add constraint "uq_stock" UNIQUE using index "uq_stock";

alter table "public"."stock_movements" add constraint "stock_movements_created_by_fkey" FOREIGN KEY (created_by) REFERENCES public.employees(id) not valid;

alter table "public"."stock_movements" validate constraint "stock_movements_created_by_fkey";

alter table "public"."stock_movements" add constraint "stock_movements_product_id_fkey" FOREIGN KEY (product_id) REFERENCES public.products(id) ON DELETE CASCADE not valid;

alter table "public"."stock_movements" validate constraint "stock_movements_product_id_fkey";

alter table "public"."stock_movements" add constraint "stock_movements_store_id_fkey" FOREIGN KEY (store_id) REFERENCES public.stores(id) ON DELETE CASCADE not valid;

alter table "public"."stock_movements" validate constraint "stock_movements_store_id_fkey";

alter table "public"."stores" add constraint "stores_business_id_fkey" FOREIGN KEY (business_id) REFERENCES public.business(id) ON DELETE CASCADE not valid;

alter table "public"."stores" validate constraint "stores_business_id_fkey";

alter table "public"."subscription_history" add constraint "subscription_history_business_id_fkey" FOREIGN KEY (business_id) REFERENCES public.business(id) ON DELETE CASCADE not valid;

alter table "public"."subscription_history" validate constraint "subscription_history_business_id_fkey";

alter table "public"."subscription_history" add constraint "subscription_history_change_type_check" CHECK ((change_type = ANY (ARRAY['upgrade'::text, 'downgrade'::text, 'cancel'::text, 'trial_end'::text, 'reactivation'::text]))) not valid;

alter table "public"."subscription_history" validate constraint "subscription_history_change_type_check";

alter table "public"."subscription_history" add constraint "subscription_history_new_plan_id_fkey" FOREIGN KEY (new_plan_id) REFERENCES public.plans(id) not valid;

alter table "public"."subscription_history" validate constraint "subscription_history_new_plan_id_fkey";

alter table "public"."subscription_history" add constraint "subscription_history_old_plan_id_fkey" FOREIGN KEY (old_plan_id) REFERENCES public.plans(id) not valid;

alter table "public"."subscription_history" validate constraint "subscription_history_old_plan_id_fkey";

alter table "public"."subscriptions" add constraint "subscriptions_business_id_fkey" FOREIGN KEY (business_id) REFERENCES public.business(id) ON DELETE CASCADE not valid;

alter table "public"."subscriptions" validate constraint "subscriptions_business_id_fkey";

alter table "public"."subscriptions" add constraint "subscriptions_business_id_key" UNIQUE using index "subscriptions_business_id_key";

alter table "public"."subscriptions" add constraint "subscriptions_last_plan_id_fkey" FOREIGN KEY (last_plan_id) REFERENCES public.plans(id) not valid;

alter table "public"."subscriptions" validate constraint "subscriptions_last_plan_id_fkey";

alter table "public"."subscriptions" add constraint "subscriptions_plan_id_fkey" FOREIGN KEY (plan_id) REFERENCES public.plans(id) not valid;

alter table "public"."subscriptions" validate constraint "subscriptions_plan_id_fkey";

alter table "public"."subscriptions" add constraint "subscriptions_status_check" CHECK ((status = ANY (ARRAY['trialing'::text, 'active'::text, 'past_due'::text, 'canceled'::text, 'incomplete'::text, 'incomplete_expired'::text, 'unpaid'::text, 'free'::text]))) not valid;

alter table "public"."subscriptions" validate constraint "subscriptions_status_check";

set check_function_bodies = off;

CREATE OR REPLACE FUNCTION app.add_stock(p_store uuid, p_product uuid, p_qty numeric, p_cost numeric DEFAULT NULL::numeric)
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
AS $function$
declare
  v_emp employees;
  v_id uuid;
begin
  select * into v_emp from app.current_employee();
  if v_emp.id is null or v_emp.store_id <> p_store then
    raise exception 'Not allowed: different store';
  end if;
  if not (v_emp.role = 'owner' or v_emp.role = 'admin') then
    raise exception 'Only owner/admin can add stock';
  end if;

  insert into stock_movements (store_id, product_id, type, quantity, unit_cost, reason, created_by)
  values (p_store, p_product, 'in', p_qty, p_cost, 'manual_add', v_emp.id)
  returning id into v_id;
  return v_id;
end;
$function$
;

CREATE OR REPLACE FUNCTION app.apply_stock_movement()
 RETURNS trigger
 LANGUAGE plpgsql
AS $function$
begin
  -- Asegurar que el producto tenga un registro en stock_items
  insert into stock_items (store_id, product_id, on_hand)
  values (new.store_id, new.product_id, 0)
  on conflict (store_id, product_id) do nothing;

  -- Aplicar movimiento según el tipo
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
$function$
;

CREATE OR REPLACE FUNCTION app.cancel_sale(p_sale_id uuid)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
AS $function$
declare
  v_sale sales;
begin
  select * into v_sale from sales where id = p_sale_id;
  if v_sale.id is null then
    raise exception 'Sale not found';
  end if;

  if not ( app.is_owner(v_sale.business_id) or app.is_admin_in_store(v_sale.store_id) ) then
    raise exception 'Only owner/admin can cancel sales';
  end if;

  if v_sale.status = 'canceled' then
    return;
  end if;

  update sales set status = 'canceled' where id = p_sale_id;

  -- restituir stock (movimiento adjust con +qty)
  insert into stock_movements (store_id, product_id, type, quantity, reason, ref_table, ref_id, created_by)
  select si.store_id, si.product_id, 'adjust', si.quantity, 'sale_cancel', 'sales', p_sale_id, v_sale.employee_id
  from sale_items si
  where si.sale_id = p_sale_id;
end;
$function$
;

CREATE OR REPLACE FUNCTION app.close_cash_session(p_session_id uuid, p_closing_cash numeric)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
AS $function$
declare
  v_store uuid;
  v_emp employees;
begin
  select store_id into v_store from cash_sessions where id = p_session_id and status = 'open';
  if v_store is null then
    raise exception 'Session not found or already closed';
  end if;

  select * into v_emp from app.current_employee();
  if v_emp.id is null or v_emp.store_id <> v_store then
    raise exception 'You are not an employee of this store';
  end if;

  update cash_sessions
     set status = 'closed',
         closing_cash = coalesce(p_closing_cash,0),
         closed_at = now(),
         closed_by_employee_id = v_emp.id
   where id = p_session_id;
end;
$function$
;

CREATE OR REPLACE FUNCTION app.create_business(p_business_name text, p_store_name text)
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'extensions', 'pg_temp'
AS $function$
declare
  v_uid uuid := auth.uid();
  v_business_id uuid;
  v_store_id uuid;
  v_employee_id uuid;
  v_register_id uuid;
  v_exists_employee boolean;
  v_exists_business boolean;
begin
  if v_uid is null then
    raise exception 'Not authenticated';
  end if;

  -- No tener otro business
  select exists(select 1 from business b where b.auth_user_id = v_uid) into v_exists_business;
  if v_exists_business then
    raise exception 'User already owns a business';
  end if;

  -- No ser empleado activo de ningún business
  select exists(select 1 from employees e where e.auth_user_id = v_uid and e.is_active = true)
    into v_exists_employee;
  if v_exists_employee then
    raise exception 'User is already an employee of a business';
  end if;

  -- Crear business (USD y 0% por defecto se aplican en store)
  insert into business (auth_user_id, name)
  values (v_uid, coalesce(p_business_name,'My Business'))
  returning id into v_business_id;

  -- Store principal
  insert into stores (business_id, name, default_tax, currency_code, country, is_active)
  values (v_business_id, coalesce(p_store_name,'Main Store'), 0.00, 'USD', 'US', true)
  returning id into v_store_id;

  -- Owner employee
  insert into employees (store_id, business_id, auth_user_id, full_name, role, is_active)
  values (v_store_id, v_business_id, v_uid, 'Owner', 'owner', true)
  returning id into v_employee_id;

  -- Caja inicial
  insert into cash_registers (store_id, name, is_active)
  values (v_store_id, 'Main Register', true)
  returning id into v_register_id;

  return v_business_id;
end;
$function$
;

CREATE OR REPLACE FUNCTION app.create_sale(p_store_id uuid, p_cash_session_id uuid, p_items jsonb, p_method public.payment_method, p_amount numeric)
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
AS $function$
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
  -- Validar empleado del store
  select * into v_emp from app.current_employee();
  if v_emp.id is null or v_emp.store_id <> p_store_id or v_emp.is_active = false then
    raise exception 'Not allowed';
  end if;

  -- Sesión abierta y caja pertenece al store
  select s.id as id, s.status, s.store_id, s.cash_register_id
    into v_sess
  from cash_sessions s
  where s.id = p_cash_session_id and s.status = 'open';
  if v_sess.id is null or v_sess.store_id <> p_store_id then
    raise exception 'Cash session not open in this store';
  end if;

  -- Business del store
  select business_id into v_business from stores where id = p_store_id;

  -- Calcular totales e insertar venta
  for v_item in select * from jsonb_array_elements(coalesce(p_items,'[]'::jsonb)) loop
    v_pid := (v_item->>'product_id')::uuid;
    v_qty := coalesce((v_item->>'qty')::numeric, 0);
    v_price := coalesce((v_item->>'unit_price')::numeric, 0);
    v_disc := coalesce((v_item->>'discount')::numeric, 0);
    v_taxamount := coalesce((v_item->>'tax')::numeric, 0);
    v_pname := nullif(v_item->>'name','');

    if v_qty <= 0 then
      raise exception 'Invalid qty';
    end if;

    v_subtotal := v_subtotal + (v_qty * v_price);
    v_discount := v_discount + v_disc;
    v_tax := v_tax + v_taxamount;
  end loop;

  v_total := v_subtotal - v_discount + v_tax;

  insert into sales (
    business_id, store_id, cash_register_id, cash_session_id, employee_id,
    status, subtotal, discount_total, tax_total, grand_total,
    currency_code, payment_method, payment_amount, paid_at
  ) values (
    v_business, p_store_id, v_sess.cash_register_id, p_cash_session_id, v_emp.id,
    'completed', v_subtotal, v_discount, v_tax, v_total,
    'USD', p_method, p_amount, now()
  )
  returning id into v_sale;

  -- Items + movimientos de stock (salida)
  for v_item in select * from jsonb_array_elements(coalesce(p_items,'[]'::jsonb)) loop
    v_pid := (v_item->>'product_id')::uuid;
    v_qty := coalesce((v_item->>'qty')::numeric, 0);
    v_price := coalesce((v_item->>'unit_price')::numeric, 0);
    v_disc := coalesce((v_item->>'discount')::numeric, 0);
    v_taxamount := coalesce((v_item->>'tax')::numeric, 0);
    v_pname := nullif(v_item->>'name','');

    insert into sale_items (sale_id, store_id, product_id, employee_id, name, quantity, unit_price, discount_amount, tax_amount)
    values (v_sale, p_store_id, v_pid, v_emp.id, coalesce(v_pname,(select name from products where id = v_pid)), v_qty, v_price, v_disc, v_taxamount);

    -- movimiento de stock (out)
    insert into stock_movements (store_id, product_id, type, quantity, reason, ref_table, ref_id, created_by)
    values (p_store_id, v_pid, 'out', v_qty, 'sale', 'sales', v_sale, v_emp.id);
  end loop;

  return v_sale;
end;
$function$
;

CREATE OR REPLACE FUNCTION app.create_store(p_business_id uuid, p_name text, p_default_tax numeric DEFAULT 0.00, p_currency_code text DEFAULT 'USD'::text, p_country text DEFAULT 'US'::text, p_city text DEFAULT NULL::text)
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
AS $function$
declare
  v_store_id uuid;
begin
  if not app.is_owner(p_business_id) then
    raise exception 'Only owner can create stores';
  end if;

  insert into stores (business_id, name, default_tax, currency_code, country, city, is_active)
  values (p_business_id, p_name, coalesce(p_default_tax,0.00), coalesce(p_currency_code,'USD'), coalesce(p_country,'US'), p_city, true)
  returning id into v_store_id;

  -- Opcional: crear caja inicial para el nuevo store
  insert into cash_registers (store_id, name, is_active)
  values (v_store_id, 'Register 1', true);

  return v_store_id;
end;
$function$
;

CREATE OR REPLACE FUNCTION app.current_employee()
 RETURNS public.employees
 LANGUAGE sql
 STABLE
AS $function$
  select e.*
  from employees e
  where e.auth_user_id = auth.uid()
    and e.is_active = true
  limit 1;
$function$
;

CREATE OR REPLACE FUNCTION app.current_employee_in_store(p_store_id uuid)
 RETURNS public.employees
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'extensions', 'pg_temp'
AS $function$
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

  -- 🏬 Obtener la tienda
  select * into v_store
  from stores s
  where s.id = p_store_id
  limit 1;

  if not found then
    raise exception 'Store not found';
  end if;

  -- 👤 Buscar si el usuario es empleado de la tienda
  select * into v_emp
  from employees e
  where e.auth_user_id = v_uid
    and e.store_id = p_store_id
  limit 1;

  -- ⚠️ Si está inactivo → error
  if found and not v_emp.is_active then
    raise exception 'EMPLOYEE_DEACTIVATED';
  end if;

  -- 👑 Si no es empleado, verificar si es owner del negocio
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
$function$
;

CREATE OR REPLACE FUNCTION app.deactivate_employee(p_employee_id uuid)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
AS $function$
declare
  v_business uuid;
begin
  select business_id into v_business from employees where id = p_employee_id;
  if v_business is null then
    raise exception 'Employee not found';
  end if;
  if not app.is_owner(v_business) then
    raise exception 'Only owner can deactivate employees';
  end if;

  update employees
     set is_active = false
   where id = p_employee_id;
end;
$function$
;

CREATE OR REPLACE FUNCTION app.get_or_create_stripe_customer()
 RETURNS TABLE(business_id uuid, user_id uuid, user_email text, provider_customer_id text)
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'extensions', 'pg_temp'
AS $function$
declare
  v_uid uuid := auth.uid();
  v_owner boolean := false;
begin
  if v_uid is null then
    raise exception 'Not authenticated';
  end if;

  set local row_security = off;

  -- 🧭 Verificar si el usuario es dueño de un negocio
  select exists(select 1 from business where auth_user_id = v_uid)
  into v_owner;

  if not v_owner then
    -- 🔍 Si no es dueño, buscar el negocio en el que trabaja
    return query
    with emp as (
      select
        e.business_id,
        u.id as user_id,
        u.email as user_email
      from employees e
      join auth.users u on u.id = v_uid
      where e.auth_user_id = v_uid
      limit 1
    ),
    sub as (
      select
        s.provider_customer_id,
        s.business_id
      from subscriptions s
      join emp on emp.business_id = s.business_id
      order by s.created_at desc
      limit 1
    )
    select
      emp.business_id,
      emp.user_id,
      emp.user_email,
      sub.provider_customer_id
    from emp
    left join sub on emp.business_id = sub.business_id;
  else
    -- 🧭 Si es dueño del negocio
    return query
    with biz as (
      select
        b.id as business_id,
        b.auth_user_id as user_id,
        u.email as user_email
      from business b
      join auth.users u on u.id = b.auth_user_id
      where b.auth_user_id = v_uid
      limit 1
    ),
    sub as (
      select
        s.provider_customer_id,
        s.business_id
      from subscriptions s
      join biz on biz.business_id = s.business_id
      order by s.created_at desc
      limit 1
    )
    select
      biz.business_id,
      biz.user_id,
      biz.user_email,
      sub.provider_customer_id
    from biz
    left join sub on biz.business_id = sub.business_id;
  end if;
end;
$function$
;

CREATE OR REPLACE FUNCTION app.get_or_create_stripe_customer(p_business_id uuid)
 RETURNS text
 LANGUAGE plpgsql
 SECURITY DEFINER
AS $function$
declare
  v_customer_id text;
  v_email text;
  v_business_name text;
  v_subscription_id uuid;
begin
  -- 1️⃣ Buscar si ya hay un customer asociado en subscriptions
  select provider_customer_id, id
  into v_customer_id, v_subscription_id
  from subscriptions
  where business_id = p_business_id
  order by created_at desc
  limit 1;

  if v_customer_id is not null then
    return v_customer_id;
  end if;

  -- 2️⃣ Obtener información del negocio (para crear el cliente en Stripe)
  select b.name, u.email
  into v_business_name, v_email
  from business b
  join auth.users u on u.id = b.auth_user_id
  where b.id = p_business_id;

  -- 3️⃣ Llamar a la función Edge Function o REST API que crea el cliente en Stripe
  -- ⚠️ Aquí Supabase no puede hacer la llamada directamente a Stripe (sin extensión HTTP)
  -- Por eso deberás llamar a este RPC desde tu backend (Next.js),
  -- y tu backend creará el cliente con Stripe y luego hará el siguiente UPDATE ↓

  raise notice '❗Debe crear el cliente en Stripe desde el backend (Next.js) y luego actualizar subscriptions.provider_customer_id.';

  return null;
end;
$function$
;

CREATE OR REPLACE FUNCTION app.get_subscription_customer()
 RETURNS TABLE(business_id uuid, provider_customer_id text)
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'extensions', 'pg_temp'
AS $function$
declare
  v_uid uuid := auth.uid();
  v_business_id uuid;
begin
  if v_uid is null then
    raise exception 'Not authenticated';
  end if;

  set local row_security = off;

  -- 🏢 1️⃣ Obtener el negocio asociado al usuario
  select b.id
  into v_business_id
  from business b
  where b.auth_user_id = v_uid
  limit 1;

  if not found then
    raise exception 'No business found for this user';
  end if;

  -- 💳 2️⃣ Obtener su suscripción más reciente
  return query
  select
    s.business_id,
    s.provider_customer_id
  from subscriptions s
  where s.business_id = v_business_id
  order by s.created_at desc
  limit 1;
end;
$function$
;

CREATE OR REPLACE FUNCTION app.invite_employee(p_store_id uuid, p_email text, p_role public.employee_role, p_full_name text DEFAULT 'Employee'::text)
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
AS $function$
declare
  v_business uuid;
  v_emp_id uuid;
begin
  -- Solo owner del business del store
  select business_id into v_business from stores where id = p_store_id;
  if v_business is null then
    raise exception 'Store not found';
  end if;
  if not app.is_owner(v_business) then
    raise exception 'Only owner can invite employees';
  end if;

  -- Crea fila "placeholder" sin auth_user_id aún (se completará cuando acepte)
  insert into employees (store_id, business_id, auth_user_id, full_name, email, role, is_active)
  values (p_store_id, v_business, null, p_full_name, p_email, p_role, true)
  returning id into v_emp_id;

  return v_emp_id;
end;
$function$
;

CREATE OR REPLACE FUNCTION app.is_admin_in_store(p_store uuid)
 RETURNS boolean
 LANGUAGE sql
 STABLE
AS $function$
  select exists(
    select 1
    from employees e
    where e.store_id = p_store
      and e.auth_user_id = auth.uid()
      and e.role = 'admin'
      and e.is_active
  );
$function$
;

CREATE OR REPLACE FUNCTION app.is_cashier_in_store(p_store uuid)
 RETURNS boolean
 LANGUAGE sql
 STABLE
AS $function$
  select exists(
    select 1
    from employees e
    where e.store_id = p_store
      and e.auth_user_id = auth.uid()
      and e.role = 'cashier'
      and e.is_active
  );
$function$
;

CREATE OR REPLACE FUNCTION app.is_owner(p_business uuid)
 RETURNS boolean
 LANGUAGE sql
 STABLE
AS $function$
  select exists(
    -- Caso 1: el usuario es el creador del negocio
    select 1 from business b
    where b.id = p_business
      and b.auth_user_id = auth.uid()
  )
  or exists(
    -- Caso 2: el usuario es empleado owner activo
    select 1 from employees e
    where e.business_id = p_business
      and e.auth_user_id = auth.uid()
      and e.role = 'owner'
      and e.is_active
  );
$function$
;

CREATE OR REPLACE FUNCTION app.is_owner_in_store(p_store uuid)
 RETURNS boolean
 LANGUAGE sql
 STABLE
AS $function$
  select exists(
    select 1
    from employees e
    where e.store_id = p_store
      and e.auth_user_id = auth.uid()
      and e.role = 'owner'
      and e.is_active
  );
$function$
;

CREATE OR REPLACE FUNCTION app.nmnmcreate_business(p_business_name text, p_store_name text)
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'extensions', 'pg_temp'
AS $function$
declare
  v_uid uuid := auth.uid();
  v_business_id uuid;
  v_store_id uuid;
  v_employee_id uuid;
  v_register_id uuid;
  v_exists_employee boolean;
  v_exists_business boolean;
begin
  if v_uid is null then
    raise exception 'Not authenticated';
  end if;

  -- No tener otro business
  select exists(select 1 from business b where b.auth_user_id = v_uid) into v_exists_business;
  if v_exists_business then
    raise exception 'User already owns a business';
  end if;

  -- No ser empleado activo de ningún business
  select exists(select 1 from employees e where e.auth_user_id = v_uid and e.is_active = true)
    into v_exists_employee;
  if v_exists_employee then
    raise exception 'User is already an employee of a business';
  end if;

  -- Crear business (USD y 0% por defecto se aplican en store)
  insert into business (auth_user_id, name)
  values (v_uid, coalesce(p_business_name,'My Business'))
  returning id into v_business_id;

  -- Store principal
  insert into stores (business_id, name, default_tax, currency_code, country, is_active)
  values (v_business_id, coalesce(p_store_name,'Main Store'), 0.00, 'USD', 'US', true)
  returning id into v_store_id;

  -- Owner employee
  insert into employees (store_id, business_id, auth_user_id, full_name, role, is_active)
  values (v_store_id, v_business_id, v_uid, 'Owner', 'owner', true)
  returning id into v_employee_id;

  -- Caja inicial
  insert into cash_registers (store_id, name, is_active)
  values (v_store_id, 'Main Register', true)
  returning id into v_register_id;

  return v_business_id;
end;
$function$
;

CREATE OR REPLACE FUNCTION app.open_cash_session(p_cash_register_id uuid, p_opening_cash numeric)
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
AS $function$
declare
  v_store uuid;
  v_session uuid;
  v_emp employees;
begin
  select store_id into v_store from cash_registers where id = p_cash_register_id and is_active = true;
  if v_store is null then
    raise exception 'Cash register not found or inactive';
  end if;

  select * into v_emp from app.current_employee();
  if v_emp.id is null or v_emp.store_id <> v_store then
    raise exception 'You are not an employee of this store';
  end if;

  if not (v_emp.role = 'owner' or v_emp.role = 'admin' or v_emp.role = 'cashier') then
    raise exception 'Not allowed';
  end if;

  -- Si ya hay sesión abierta en esa caja, falla por constraint uq_open_session
  insert into cash_sessions (store_id, cash_register_id, opened_by_employee_id, opening_cash, status)
  values (v_store, p_cash_register_id, v_emp.id, coalesce(p_opening_cash,0), 'open')
  returning id into v_session;

  return v_session;
end;
$function$
;

CREATE OR REPLACE FUNCTION app.remove_stock(p_store uuid, p_product uuid, p_qty numeric, p_reason text)
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
AS $function$
declare
  v_emp employees;
  v_id uuid;
begin
  select * into v_emp from app.current_employee();
  if v_emp.id is null or v_emp.store_id <> p_store then
    raise exception 'Not allowed: different store';
  end if;
  if not (v_emp.role = 'owner' or v_emp.role = 'admin') then
    raise exception 'Only owner/admin can remove stock';
  end if;

  insert into stock_movements (store_id, product_id, type, quantity, unit_cost, reason, created_by)
  values (p_store, p_product, 'out', p_qty, null, coalesce(p_reason,'manual_remove'), v_emp.id)
  returning id into v_id;
  return v_id;
end;
$function$
;

CREATE OR REPLACE FUNCTION app.touch_updated_at()
 RETURNS trigger
 LANGUAGE plpgsql
AS $function$
begin
  new.updated_at := now();
  return new;
end;
$function$
;

CREATE OR REPLACE FUNCTION app.update_employee_role(p_employee_id uuid, p_role public.employee_role)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
AS $function$
declare
  v_business uuid;
begin
  select business_id into v_business from employees where id = p_employee_id;
  if v_business is null then
    raise exception 'Employee not found';
  end if;
  if not app.is_owner(v_business) then
    raise exception 'Only owner can update roles';
  end if;

  update employees set role = p_role where id = p_employee_id;
end;
$function$
;

CREATE OR REPLACE FUNCTION public.accept_invitation(p_store_id uuid, p_role public.employee_role, p_full_name text DEFAULT 'Empleado'::text)
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'extensions', 'pg_temp'
AS $function$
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

  -- 🏬 Verificar la tienda
  select * into v_store from stores where id = p_store_id limit 1;
  if not found then
    raise exception 'STORE_NOT_FOUND: La tienda no existe';
  end if;

  if not v_store.is_active then
    raise exception 'STORE_INACTIVE: No se puede aceptar invitación en una tienda inactiva';
  end if;

  -- 🏢 Obtener el negocio asociado
  select * into v_business
  from business b
  where b.id = v_store.business_id
  limit 1;

  if v_business.id is null then
    raise exception 'BUSINESS_NOT_FOUND: No se encontró el negocio asociado a la tienda';
  end if;

  -- 📧 Obtener el correo del usuario autenticado
  select email into v_email from auth.users where id = v_uid;
  if v_email is null then
    raise exception 'EMAIL_NOT_FOUND: No se pudo obtener el correo del usuario autenticado';
  end if;

  -- 🔎 Verificar si ya existe empleado con ese correo
  select exists(
    select 1 from employees
    where store_id = p_store_id
      and lower(email) = lower(v_email)
  ) into v_exists_same_store;

  if v_exists_same_store then
    raise exception 'EMPLOYEE_EXISTS: Ya existe un empleado con este correo en esta tienda';
  end if;

  -- 💳 Obtener la suscripción activa del negocio directamente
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

  -- 📦 Obtener el plan correspondiente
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

  -- 📊 Contar empleados activos
  select count(*) into v_total_employees
  from employees e
  where e.business_id = v_store.business_id
    and e.is_active = true;

  if v_total_employees >= v_max_employees then
    raise exception 'PLAN_LIMIT_REACHED: Se alcanzó el límite máximo de empleados permitidos (%).', v_max_employees;
  end if;

  -- ✅ Crear empleado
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
$function$
;

CREATE OR REPLACE FUNCTION public.add_product_stock(p_product_id uuid, p_store_id uuid, p_cash_register_id uuid, p_units integer DEFAULT 3, p_pin text DEFAULT NULL::text)
 RETURNS json
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'extensions', 'pg_temp'
AS $function$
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

  -- 🏪 Validar tienda
  select * into v_store from stores where id = p_store_id;
  if not found then
    raise exception 'STORE_NOT_FOUND';
  end if;
  if not v_store.is_active then
    raise exception 'STORE_DEACTIVATED';
  end if;

  -- 👤 Obtener empleado actual y validar acceso
  v_self := app.current_employee_in_store(p_store_id);
  if v_self.id is null then
    raise exception 'EMPLOYEE_NOT_FOUND';
  end if;
  if not v_self.is_active then
    raise exception 'EMPLOYEE_INACTIVE';
  end if;

  -- 🧾 Validar producto
  select * into v_product from products where id = p_product_id and store_id = p_store_id;
  if not found then
    raise exception 'PRODUCT_NOT_FOUND';
  end if;

  -- 💰 Validar caja registradora
  select * into v_register from cash_registers where id = p_cash_register_id;
  if not found then
    raise exception 'REGISTER_NOT_FOUND';
  end if;

  -- 🔐 Validar PIN si el empleado lo requiere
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

  -- 📦 Registrar el movimiento de stock (usando la función oficial)
  v_movement_id := add_stock(p_store_id, p_product_id, p_units, null);

  -- 📊 Obtener stock actualizado
  v_new_stock := get_stock(p_store_id, p_product_id);

  -- ✅ Retornar JSON estructurado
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
$function$
;

CREATE OR REPLACE FUNCTION public.add_stock(p_store uuid, p_product uuid, p_qty numeric, p_cost numeric DEFAULT NULL::numeric)
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'extensions', 'pg_temp'
AS $function$
declare
  v_emp employees;
  v_id uuid;
begin
  -- 👤 Obtener empleado actual dentro de la tienda
  v_emp := app.current_employee_in_store(p_store);

  if v_emp.id is null then
    raise exception 'ACCESS_DENIED: Employee not found in store';
  end if;

  -- 📥 Registrar movimiento de entrada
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
$function$
;

CREATE OR REPLACE FUNCTION public.cancel_sale(p_sale_id uuid)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
AS $function$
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
$function$
;

CREATE OR REPLACE FUNCTION public.change_cash_register_pin(p_cash_register_id uuid, p_new_pin text)
 RETURNS public.cash_registers
 LANGUAGE plpgsql
 SECURITY DEFINER
AS $function$
declare
  v_self employees;
  v_register cash_registers;
  v_store stores;
begin
  set local row_security = off;

  -- Buscar la caja
  select * into v_register from cash_registers where id = p_cash_register_id;
  if not found then
    raise exception 'CASH_REGISTER_NOT_FOUND';
  end if;

  -- Verificar que la tienda esté activa
  select * into v_store from stores where id = v_register.store_id;
  if not v_store.is_active then
    raise exception 'STORE_INACTIVE';
  end if;

  -- Verificar que la caja esté activa
  if not v_register.is_active then
    raise exception 'CASH_REGISTER_INACTIVE: cannot change PIN of inactive register';
  end if;

  -- Validar permisos del usuario actual
  v_self := app.current_employee_in_store(v_store.id);
  if v_self.role not in ('owner', 'admin') then
    raise exception 'ACCESS_DENIED';
  end if;
  if v_self.role = 'admin' and not v_self.is_active then
    raise exception 'ADMIN_INACTIVE';
  end if;

  -- 🔐 Actualizar el hash del PIN correctamente
  update cash_registers
  set pin_hash = crypt(p_new_pin, gen_salt('bf')),
      updated_at = now()
  where id = p_cash_register_id
  returning * into v_register;

  return v_register;
end;
$function$
;

CREATE OR REPLACE FUNCTION public.check_employee_exists_with_role(p_store_id uuid, p_email text)
 RETURNS TABLE(already_exists boolean, existing_role public.employee_role, current_user_role public.employee_role)
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'extensions', 'pg_temp'
AS $function$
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

  -- 🏬 Obtener la tienda
  select * into v_store
  from stores
  where id = p_store_id
  limit 1;

  if not found then
    raise exception 'STORE_NOT_FOUND: La tienda no existe';
  end if;

  -- 👑 Verificar si el usuario actual es dueño del negocio de la tienda
  select * into v_business
  from business b
  where b.id = v_store.business_id
    and b.auth_user_id = v_uid
  limit 1;

  if v_business.id is null then
    -- 👤 Si no es dueño, verificar si es empleado activo del store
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

  -- 💳 Obtener el plan actual del negocio propietario
  v_plan := get_current_plan(p_store_id);
  v_max_employees := (v_plan->>'max_employees')::int;

  if v_max_employees is null or v_max_employees <= 0 then
    raise exception 'PLAN_INVALID: El plan actual no define un límite de empleados válido';
  end if;

  -- 📊 Contar empleados activos del negocio
  select count(*) into v_total_employees
  from employees e
  where e.business_id = v_store.business_id
    and e.is_active = true;

  -- 🚫 Validar límite
  if v_total_employees >= v_max_employees then
    raise exception 'PLAN_LIMIT_REACHED: Has alcanzado el límite máximo de empleados permitidos (%).', v_max_employees;
  end if;

  -- ✅ Retornar información de existencia y roles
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
$function$
;

CREATE OR REPLACE FUNCTION public.check_user_business_status()
 RETURNS json
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'extensions', 'pg_temp'
AS $function$
declare
  v_uid uuid := auth.uid();
  v_business_id uuid;
  v_employee_id uuid;
begin
  if v_uid is null then
    raise exception 'Not authenticated';
  end if;

  -- Buscar si tiene un negocio propio
  select id into v_business_id
  from business
  where auth_user_id = v_uid
  limit 1;

  -- Buscar si es empleado activo
  select id into v_employee_id
  from employees
  where auth_user_id = v_uid
    and is_active = true
  limit 1;

  return json_build_object(
    'has_business', v_business_id is not null,
    'has_employee', v_employee_id is not null,
    'business_id', v_business_id,
    'employee_id', v_employee_id
  );
end;
$function$
;

CREATE OR REPLACE FUNCTION public.close_cash_register(p_cash_register_id uuid)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
AS $function$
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
$function$
;

CREATE OR REPLACE FUNCTION public.close_cash_session(p_session_id uuid, p_closing_cash numeric, p_pin text DEFAULT NULL::text)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'app', 'extensions', 'pg_temp'
AS $function$
declare
  v_store uuid;
  v_emp employees;
  v_session cash_sessions;
  v_register cash_registers;
begin
  set local row_security = off;

  -- 🧾 1️⃣ Buscar la sesión abierta por ID
  select * into v_session
  from public.cash_sessions
  where id = p_session_id
    and status = 'open'; -- 🔍 Asegurarse de que esté abierta

  if not found then
    raise exception 'SESSION_NOT_FOUND: Session not found or already closed';
  end if;

  -- 🏦 2️⃣ Obtener la caja asociada
  select * into v_register
  from public.cash_registers
  where id = v_session.cash_register_id;

  if not found then
    raise exception 'REGISTER_NOT_FOUND: Cash register not found';
  end if;

  v_store := v_register.store_id;

  -- 👤 3️⃣ Verificar empleado actual en la tienda
  select * into v_emp
  from app.current_employee_in_store(v_store);

  if v_emp.id is null then
    raise exception 'UNAUTHORIZED: Employee not found or not part of this store';
  end if;

  -- 🔐 4️⃣ Validar PIN si aplica
  if v_emp.requieres_pin_cash_register and v_register.pin_hash is not null then
    if p_pin is null then
      raise exception 'PIN_REQUIRED: A PIN is required to close this cash register';
    end if;

    if crypt(p_pin, v_register.pin_hash) <> v_register.pin_hash then
      raise exception 'INVALID_PIN: Incorrect PIN provided';
    end if;
  end if;

  -- 🔒 5️⃣ Cerrar la sesión (solo si sigue abierta)
  update public.cash_sessions
  set
    status = 'closed',
    closed_at = now(),
    closed_by_employee_id = v_emp.id,
    closing_cash = coalesce(p_closing_cash, 0)
  where id = p_session_id
    and status = 'open'; -- 💡 evita doble cierre

  if not found then
    raise exception 'SESSION_ALREADY_CLOSED: Session was already closed';
  end if;

end;
$function$
;

CREATE OR REPLACE FUNCTION public.create_business(p_store_name text DEFAULT 'Sucursal Principal'::text, p_register_name text DEFAULT 'Caja Principal'::text)
 RETURNS json
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'extensions', 'pg_temp'
AS $function$
declare
  v_uid uuid := auth.uid();
  v_email text;
  v_business_id uuid;
  v_store_id uuid;
  v_employee_id uuid;
  v_register_id uuid;
  v_exists_employee boolean;
  v_exists_business boolean;
  v_free_plan_id uuid;
  v_subscription_id uuid;
begin
  if v_uid is null then
    raise exception 'Not authenticated';
  end if;

  set local row_security = off;

  select email into v_email from auth.users where id = v_uid;
  if v_email is null then
    raise exception 'Email not found for authenticated user';
  end if;

  -- 🚫 Evitar que un usuario tenga más de un negocio
  select exists(select 1 from business where auth_user_id = v_uid)
  into v_exists_business;
  if v_exists_business then
    raise exception 'User already owns a business';
  end if;

  -- 🚫 Evitar que el usuario ya sea empleado en otro negocio
  select exists(select 1 from employees where auth_user_id = v_uid and is_active = true)
  into v_exists_employee;
  if v_exists_employee then
    raise exception 'User is already an employee of another business';
  end if;

  -- 🏢 Crear negocio
  insert into business (auth_user_id, created_at)
  values (v_uid, now())
  returning id into v_business_id;

  -- 🏬 Crear store principal
  insert into stores (business_id, name, default_tax, currency_code, country, is_active, created_at)
  values (
    v_business_id,
    coalesce(p_store_name, 'Sucursal Principal'),
    0.00,
    'USD',
    'US',
    true,
    now()
  )
  returning id into v_store_id;

  -- 👤 Crear empleado owner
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
    v_store_id,
    v_business_id,
    v_uid,
    'Owner',
    v_email,
    'owner',
    true,
    now()
  )
  returning id into v_employee_id;

  -- 💵 Crear caja principal
  insert into cash_registers (store_id, name, is_active, created_at)
  values (
    v_store_id,
    coalesce(p_register_name, 'Caja Principal'),
    true,
    now()
  )
  returning id into v_register_id;

  -- 💳 Buscar plan FREE
  select id
  into v_free_plan_id
  from plans
  where lower(name) = 'free'
  limit 1;

  if v_free_plan_id is null then
    raise exception 'Free plan not found in plans table';
  end if;

  -- 🧾 Crear suscripción FREE inicial
  insert into subscriptions (
    business_id,
    provider,
    status,
    plan_id,
    current_period_start,
    current_period_end,
    created_at
  )
  values (
    v_business_id,
    'internal',
    'free',
    v_free_plan_id,
    now(),
    now() + interval '100 years', -- Free no expira
    now()
  )
  returning id into v_subscription_id;

  -- 📦 Retornar resumen completo
  return json_build_object(
    'business_id', v_business_id,
    'store_id', v_store_id,
    'employee_id', v_employee_id,
    'register_id', v_register_id,
    'subscription_id', v_subscription_id,
    'plan', 'Free'
  );
end;
$function$
;

CREATE OR REPLACE FUNCTION public.create_business(p_store_name text DEFAULT 'Sucursal Principal'::text, p_register_name text DEFAULT 'Caja Principal'::text, p_employee_name text DEFAULT 'Owner'::text)
 RETURNS json
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'extensions', 'pg_temp'
AS $function$
declare
  v_uid uuid := auth.uid();
  v_email text;
  v_business_id uuid;
  v_store_id uuid;
  v_employee_id uuid;
  v_register_id uuid;
  v_exists_employee boolean;
  v_exists_business boolean;
  v_free_plan_id uuid;
  v_subscription_id uuid;
begin
  if v_uid is null then
    raise exception 'Not authenticated';
  end if;

  set local row_security = off;

  select email into v_email from auth.users where id = v_uid;
  if v_email is null then
    raise exception 'Email not found for authenticated user';
  end if;

  -- 🚫 Evitar que un usuario tenga más de un negocio
  select exists(select 1 from business where auth_user_id = v_uid)
  into v_exists_business;
  if v_exists_business then
    raise exception 'User already owns a business';
  end if;

  -- 🚫 Evitar que el usuario ya sea empleado en otro negocio
  select exists(select 1 from employees where auth_user_id = v_uid and is_active = true)
  into v_exists_employee;
  if v_exists_employee then
    raise exception 'User is already an employee of another business';
  end if;

  -- 🏢 Crear negocio
  insert into business (auth_user_id, created_at)
  values (v_uid, now())
  returning id into v_business_id;

  -- 🏬 Crear store principal
  insert into stores (business_id, name, default_tax, currency_code, country, is_active, created_at)
  values (
    v_business_id,
    coalesce(p_store_name, 'Sucursal Principal'),
    0.00,
    'USD',
    'US',
    true,
    now()
  )
  returning id into v_store_id;

  -- 👤 Crear empleado owner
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
    v_store_id,
    v_business_id,
    v_uid,
    coalesce(p_employee_name, 'Owner'),
    v_email,
    'owner',
    true,
    now()
  )
  returning id into v_employee_id;

  -- 💵 Crear caja principal
  insert into cash_registers (store_id, name, is_active, created_at)
  values (
    v_store_id,
    coalesce(p_register_name, 'Caja Principal'),
    true,
    now()
  )
  returning id into v_register_id;

  -- 💳 Buscar plan FREE
  select id
  into v_free_plan_id
  from plans
  where name = 'free'
  limit 1;

  if v_free_plan_id is null then
    raise exception 'Free plan not found in plans table';
  end if;

  -- 🧾 Crear suscripción FREE inicial
  insert into subscriptions (
    business_id,
    provider,
    status,
    plan_id,
    current_period_start,
    current_period_end,
    created_at
  )
  values (
    v_business_id,
    'internal',
    'free',
    v_free_plan_id,
    now(),
    now() + interval '100 years', -- Free no expira
    now()
  )
  returning id into v_subscription_id;

  -- 📦 Retornar resumen completo
  return json_build_object(
    'business_id', v_business_id,
    'store_id', v_store_id,
    'employee_id', v_employee_id,
    'register_id', v_register_id,
    'subscription_id', v_subscription_id,
    'plan', 'Free'
  );
end;
$function$
;

CREATE OR REPLACE FUNCTION public.create_cash_register(p_store_id uuid, p_name text, p_pin text)
 RETURNS public.cash_registers
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'extensions', 'pg_temp'
AS $function$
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

  -- 🏬 Obtener la tienda
  select * into v_store from stores where id = p_store_id limit 1;

  if not found then
    raise exception 'STORE_NOT_FOUND';
  end if;

  if not v_store.is_active then
    raise exception 'STORE_INACTIVE: Cannot create cash register in inactive store';
  end if;

  -- 🧑 Verificar si el usuario es dueño del negocio de la tienda
  select * into v_business
  from business b
  where b.id = v_store.business_id
    and b.auth_user_id = v_uid
  limit 1;

  if v_business.id is null then
    -- 👤 No es dueño, verificar si es empleado activo de esta tienda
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

  -- 💳 Obtener el plan actual del negocio propietario de la tienda
  v_plan := get_current_plan(p_store_id);
  v_max_registers := (v_plan->>'max_cash_registers')::int;

  if v_max_registers is null or v_max_registers <= 0 then
    raise exception 'PLAN_INVALID: El plan actual no define un límite de cajas registradoras válido';
  end if;

  -- 📊 Contar cajas registradoras activas del negocio
  select count(*) into v_total_registers
  from cash_registers cr
  join stores s on s.id = cr.store_id
  where s.business_id = v_store.business_id
    and cr.is_active = true;

  -- 🚫 Validar límite
  if v_total_registers >= v_max_registers then
    raise exception 'PLAN_LIMIT_REACHED: Has alcanzado el límite máximo de cajas registradoras permitidas (%).', v_max_registers;
  end if;

  -- ✅ Crear nueva caja registradora
  insert into cash_registers (store_id, name, pin_hash, is_active)
  values (
    p_store_id,
    p_name,
    crypt(p_pin, gen_salt('bf')), -- Cifra el PIN
    true
  )
  returning * into v_new;

  return v_new;
end;
$function$
;

CREATE OR REPLACE FUNCTION public.create_product(p_store_id uuid, p_name text, p_sku text DEFAULT NULL::text, p_price numeric DEFAULT 0, p_cost_price numeric DEFAULT NULL::numeric, p_tax numeric DEFAULT 0, p_category_id uuid DEFAULT NULL::uuid)
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'extensions', 'pg_temp'
AS $function$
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

  -- 🏬 Obtener la tienda
  select * into v_store from stores where id = p_store_id limit 1;
  if not found then
    raise exception 'STORE_NOT_FOUND';
  end if;

  if not v_store.is_active then
    raise exception 'STORE_INACTIVE: Cannot create product in inactive store';
  end if;

  -- 🧑 Buscar si el usuario es dueño del negocio de la tienda
  select * into v_business
  from business b
  where b.id = v_store.business_id
    and b.auth_user_id = v_uid
  limit 1;

  if v_business.id is null then
    -- 👤 No es dueño, buscar como empleado activo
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

  -- 💳 Obtener plan del negocio propietario de la tienda
  v_plan := get_current_plan(p_store_id);
  v_max_products := (v_plan->>'max_products')::int;

  if v_max_products is null or v_max_products <= 0 then
    raise exception 'PLAN_INVALID: No se encontró límite de productos en el plan actual';
  end if;

  -- 📊 Contar productos del negocio
  select count(*) into v_total_products
  from products p
  join stores s on s.id = p.store_id
  where s.business_id = v_store.business_id;

  -- 🚫 Validar límite
  if v_total_products >= v_max_products then
    raise exception 'PLAN_LIMIT_REACHED: Has alcanzado el límite máximo de productos (%).', v_max_products;
  end if;

  -- ✅ Crear producto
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
$function$
;

CREATE OR REPLACE FUNCTION public.create_sale(p_store_id uuid, p_cash_session_id uuid, p_items jsonb, p_method public.payment_method, p_amount numeric)
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'extensions', 'pg_temp'
AS $function$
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

  -- 👤 Obtener empleado actual validando acceso al store
  v_emp := app.current_employee_in_store(p_store_id);

  -- ⚠️ Validar estado activo
  if not v_emp.is_active then
    raise exception 'EMPLOYEE_INACTIVE';
  end if;

  -- 💵 Verificar sesión de caja abierta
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

  -- 🏢 Obtener el negocio asociado a la tienda
  select business_id into v_business
  from stores
  where id = p_store_id
  limit 1;

  if not found then
    raise exception 'STORE_NOT_FOUND';
  end if;

  -- 🧮 Calcular totales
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

  -- 🧾 Crear la venta principal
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

  -- 📦 Crear los ítems y registrar movimiento de stock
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
$function$
;

CREATE OR REPLACE FUNCTION public.create_store(p_business_id uuid, p_name text, p_default_tax numeric DEFAULT 0.00, p_currency_code text DEFAULT 'USD'::text, p_country text DEFAULT 'US'::text, p_city text DEFAULT NULL::text)
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
AS $function$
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
$function$
;

CREATE OR REPLACE FUNCTION public.current_employee_in_store(p_store_id uuid)
 RETURNS public.employees
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'extensions', 'pg_temp'
AS $function$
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

  -- 🏬 Obtener la tienda
  select * into v_store
  from stores s
  where s.id = p_store_id
  limit 1;

  if not found then
    raise exception 'Store not found';
  end if;

  -- 👤 Buscar si el usuario es empleado de la tienda
  select * into v_emp
  from employees e
  where e.auth_user_id = v_uid
    and e.store_id = p_store_id
  limit 1;

  -- ⚠️ Si está inactivo → error
  if found and not v_emp.is_active then
    raise exception 'EMPLOYEE_DEACTIVATED';
  end if;

  -- 👑 Si no es empleado, verificar si es owner del negocio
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
$function$
;

CREATE OR REPLACE FUNCTION public.deactivate_employee(p_employee_id uuid)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
AS $function$
declare
  v_business uuid;
begin
  select business_id into v_business from employees where id = p_employee_id;
  if v_business is null then
    raise exception 'Employee not found';
  end if;
  if not app.is_owner(v_business) then
    raise exception 'Only owner can deactivate employees';
  end if;

  update employees set is_active = false where id = p_employee_id;
end;
$function$
;

CREATE OR REPLACE FUNCTION public.delete_cash_register(p_cash_register_id uuid)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
AS $function$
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
$function$
;

CREATE OR REPLACE FUNCTION public.delete_product(p_product_id uuid)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'extensions', 'pg_temp'
AS $function$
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
$function$
;

CREATE OR REPLACE FUNCTION public.edit_cash_register(p_cash_register_id uuid, p_name text)
 RETURNS public.cash_registers
 LANGUAGE plpgsql
 SECURITY DEFINER
AS $function$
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
$function$
;

CREATE OR REPLACE FUNCTION public.edit_product(p_product_id uuid, p_name text DEFAULT NULL::text, p_sku text DEFAULT NULL::text, p_category_id uuid DEFAULT NULL::uuid, p_price numeric DEFAULT NULL::numeric, p_cost_price numeric DEFAULT NULL::numeric, p_barcode text DEFAULT NULL::text, p_tax numeric DEFAULT NULL::numeric)
 RETURNS json
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'extensions', 'pg_temp'
AS $function$
declare
  v_prod products;
  v_store stores;
  v_self employees;
  v_updated int := 0;
begin
  set local row_security = off;

  -- 🔎 Verificar que exista el producto
  select * into v_prod from products where id = p_product_id;
  if not found then
    return json_build_object('status', 'error', 'message', 'PRODUCT_NOT_FOUND');
  end if;

  -- 🔎 Validar tienda
  select * into v_store from stores where id = v_prod.store_id;
  if not found then
    return json_build_object('status', 'error', 'message', 'STORE_NOT_FOUND');
  end if;

  if not v_store.is_active then
    return json_build_object('status', 'error', 'message', 'STORE_INACTIVE');
  end if;

  -- 🔒 Validar permisos del usuario
  v_self := app.current_employee_in_store(v_store.id);
  if v_self.role not in ('owner', 'admin') or not v_self.is_active then
    return json_build_object('status', 'error', 'message', 'ACCESS_DENIED');
  end if;

  -- ✏️ Actualizar producto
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

  -- ✅ Éxito
  return json_build_object(
    'status', 'success',
    'message', 'Producto actualizado correctamente',
    'product_id', p_product_id
  );
end;
$function$
;

CREATE OR REPLACE FUNCTION public.edit_store(p_store_id uuid, p_name text DEFAULT NULL::text, p_address text DEFAULT NULL::text, p_phone text DEFAULT NULL::text, p_logo_url text DEFAULT NULL::text, p_legal_name text DEFAULT NULL::text, p_default_tax numeric DEFAULT NULL::numeric, p_currency_code text DEFAULT NULL::text)
 RETURNS json
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'extensions', 'pg_temp'
AS $function$
declare
  v_self employees;
  v_store stores;
  v_updated stores;
begin
  set local row_security = off;

  -- 🧩 Obtener contexto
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

  -- Actualización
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
$function$
;

CREATE OR REPLACE FUNCTION public.enforce_employee_limit(p_business_id uuid)
 RETURNS json
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'extensions', 'pg_temp'
AS $function$
declare
  v_plan json;
  v_max_employees int;
  v_total int;
  v_disabled int := 0;
begin
  set local row_security = off;

  -- 💳 Obtener plan actual sin auth.uid
  v_plan := get_current_plan_for_business(p_business_id);
  v_max_employees := (v_plan->>'max_employees')::int;

  if v_max_employees is null or v_max_employees <= 0 then
    v_max_employees := 1; -- fallback mínimo
  end if;

  select count(*) into v_total
  from employees
  where business_id = p_business_id
    and is_active = true;

  raise notice '👥 total activos = %, límite = %', v_total, v_max_employees;

  if v_total > v_max_employees then
    -- 🔥 Desactivar los más recientes que excedan el límite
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
$function$
;

CREATE OR REPLACE FUNCTION public.get_active_subscription()
 RETURNS TABLE(subscription_id uuid, plan_id uuid, plan_name text, monthly_price numeric, yearly_price numeric, status text, current_period_start timestamp with time zone, current_period_end timestamp with time zone, trial_start timestamp with time zone, trial_end timestamp with time zone, canceled_at timestamp with time zone, support_level text)
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'extensions', 'pg_temp'
AS $function$
declare
  v_uid uuid := auth.uid();
  v_business_id uuid;
  v_is_owner boolean := false;
  v_emp employees;
begin
  ------------------------------------------------------------------
  -- 🧠 Validar autenticación
  ------------------------------------------------------------------
  if v_uid is null then
    raise exception 'NOT_AUTHENTICATED';
  end if;

  set local row_security = off;

  ------------------------------------------------------------------
  -- 🧩 Obtener negocio asociado (dueño o empleado)
  ------------------------------------------------------------------
  select b.id into v_business_id
  from business b
  where b.auth_user_id = v_uid
  limit 1;

  if v_business_id is not null then
    v_is_owner := true;
  else
    select e.* into v_emp
    from employees e
    where e.auth_user_id = v_uid
      and e.is_active = true
    limit 1;

    if v_emp.business_id is null then
      raise exception 'EMPLOYEE_NOT_FOUND';
    end if;

    v_business_id := v_emp.business_id;
  end if;

  if not v_is_owner then
    raise exception 'ACCESS_DENIED: Solo el dueño puede ver su suscripción.';
  end if;

  ------------------------------------------------------------------
  -- 📦 Retornar suscripción activa más reciente
  ------------------------------------------------------------------
  return query
  select
    s.id as subscription_id,
    p.id as plan_id,
    p.name as plan_name,
    p.monthly_price,
    p.yearly_price,
    s.status,
    s.current_period_start,
    s.current_period_end,
    s.trial_start,
    s.trial_end,
    s.canceled_at,
    p.support_level
  from subscriptions s
  join plans p on s.plan_id = p.id
  where s.business_id = v_business_id
  order by s.current_period_end desc
  limit 1;

end;
$function$
;

CREATE OR REPLACE FUNCTION public.get_cash_registers_by_employee(p_store_id uuid)
 RETURNS TABLE(id uuid, name text, is_active boolean, store_id uuid, created_at timestamp with time zone)
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'app', 'extensions', 'pg_temp'
AS $function$
declare
  v_emp employees;
begin
  -- 👤 Validar empleado autenticado
  select * into v_emp
  from app.current_employee_in_store(p_store_id);

  if v_emp.id is null then
    raise exception 'UNAUTHORIZED: empleado no encontrado o sin permisos';
  end if;

  -- 💵 Devolver solo las cajas activas de esa tienda
  return query
  select
    c.id,
    c.name,
    c.is_active,
    c.store_id,
    c.created_at
  from public.cash_registers c
  where c.store_id = v_emp.store_id
    and c.is_active = true   -- 🔹 Solo cajas activas
  order by c.created_at asc;
end;
$function$
;

CREATE OR REPLACE FUNCTION public.get_current_plan(p_store_id uuid)
 RETURNS json
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'extensions', 'pg_temp'
AS $function$
declare
  v_uid uuid := auth.uid();
  v_store stores;
  v_business business;
  v_emp employees;
  v_sub record;
  v_plan record;
  v_business_id uuid;
begin
  if v_uid is null then
    raise exception 'NOT_AUTHENTICATED: No se pudo obtener el usuario autenticado';
  end if;

  set local row_security = off;

  select * into v_store from stores where id = p_store_id limit 1;

  if not found then
    raise exception 'STORE_NOT_FOUND: No se encontró la tienda especificada';
  end if;

  v_business_id := v_store.business_id;

  select * into v_business
  from business b
  where b.id = v_business_id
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
      raise exception 'ACCESS_DENIED: No tienes permisos para ver el plan de este negocio';
    end if;
  end if;

  select *
  into v_sub
  from subscriptions s
  where s.business_id = v_business_id
    and s.status in ('active', 'trialing', 'past_due', 'free')
  order by s.created_at desc
  limit 1;

  if not found then
    raise exception 'NO_SUBSCRIPTION: No se encontró una suscripción activa para este negocio';
  end if;

  select *
  into v_plan
  from plans p
  where p.id = (v_sub.plan_id)::uuid
  limit 1;

  if not found then
    raise exception 'PLAN_NOT_FOUND: No se encontró el plan asociado a la suscripción';
  end if;

  return json_build_object(
    'id', v_plan.id,
    'name', v_plan.name,
    'description', v_plan.description,
    'monthly_price', v_plan.monthly_price,
    'yearly_price', v_plan.yearly_price,
    'max_stores', v_plan.max_stores,
    'max_cash_registers', v_plan.max_cash_registers,
    'max_employees', v_plan.max_employees,
    'max_categories', v_plan.max_categories,
    'max_products', v_plan.max_products,
    'max_stock_movements', v_plan.max_stock_movements,
    'max_sales_per_month', v_plan.max_sales_per_month,
    'support_level', v_plan.support_level,
    'employee_photo', v_plan.employee_photo,
    'product_image', v_plan.product_image,
    'employee_cards', v_plan.employee_cards,
    'watermark_free_receipts', v_plan.watermark_free_receipts,
    'created_at', v_plan.created_at
  );
end;
$function$
;

CREATE OR REPLACE FUNCTION public.get_current_plan_for_business(p_business_id uuid)
 RETURNS json
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'extensions', 'pg_temp'
AS $function$
declare
  v_sub record;
  v_plan record;
begin
  set local row_security = off;

  -- 🧠 Obtener la suscripción activa del negocio
  select *
  into v_sub
  from subscriptions s
  where s.business_id = p_business_id
    and s.status in ('active', 'trialing', 'past_due', 'free')
  order by s.created_at desc
  limit 1;

  if not found then
    raise exception 'NO_SUBSCRIPTION: No se encontró una suscripción activa para este negocio';
  end if;

  -- 💳 Obtener el plan asociado
  select *
  into v_plan
  from plans p
  where p.id = (v_sub.plan_id)::uuid
  limit 1;

  if not found then
    raise exception 'PLAN_NOT_FOUND: No se encontró el plan asociado a la suscripción';
  end if;

  return json_build_object(
    'id', v_plan.id,
    'name', v_plan.name,
    'max_stores', v_plan.max_stores,
    'max_cash_registers', v_plan.max_cash_registers,
    'max_employees', v_plan.max_employees,
    'max_categories', v_plan.max_categories,
    'max_products', v_plan.max_products,
    'max_stock_movements', v_plan.max_stock_movements,
    'max_sales_per_month', v_plan.max_sales_per_month,
    'employee_photo', v_plan.employee_photo,
    'product_image', v_plan.product_image,
    'employee_cards', v_plan.employee_cards,
    'watermark_free_receipts', v_plan.watermark_free_receipts
  );
end;
$function$
;

CREATE OR REPLACE FUNCTION public.get_employee_for_edit(p_employee_id uuid)
 RETURNS json
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'extensions', 'pg_temp'
AS $function$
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
$function$
;

CREATE OR REPLACE FUNCTION public.get_monthly_plan_changes(p_business_id uuid)
 RETURNS integer
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
  changes_count int;
  start_of_month timestamptz;
begin
  -- 🗓 Primer día del mes actual
  start_of_month := date_trunc('month', now());

  select count(*) into changes_count
  from subscription_history
  where business_id = p_business_id
    and changed_at >= start_of_month
    and change_type in ('upgrade', 'downgrade', 'plan_change');

  return changes_count;
end;
$function$
;

CREATE OR REPLACE FUNCTION public.get_monthly_sales_comparison(p_store_id uuid)
 RETURNS json
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'extensions', 'pg_temp'
AS $function$
declare
  -- Date periods
  v_current_start timestamptz := date_trunc('month', now());
  v_current_end timestamptz := (date_trunc('month', now()) + interval '1 month') - interval '1 second';
  v_prev_start timestamptz := date_trunc('month', now() - interval '1 month');
  v_prev_end timestamptz := date_trunc('month', now()) - interval '1 second';

  -- Current totals
  v_total_sales numeric := 0;
  v_products_sold numeric := 0;
  v_profit numeric := 0;
  v_best record;

  -- Previous totals
  v_prev_total_sales numeric := 0;
  v_prev_products_sold numeric := 0;
  v_prev_profit numeric := 0;

  -- Percentage differences
  v_sales_change numeric := 0;
  v_products_change numeric := 0;
  v_profit_change numeric := 0;
begin
  set local row_security = off;

  -- 💰 Total sales this month
  select coalesce(sum(grand_total),0)
  into v_total_sales
  from sales
  where store_id = p_store_id
    and status = 'completed'
    and created_at between v_current_start and v_current_end;

  -- 💰 Total sales last month
  select coalesce(sum(grand_total),0)
  into v_prev_total_sales
  from sales
  where store_id = p_store_id
    and status = 'completed'
    and created_at between v_prev_start and v_prev_end;

  -- 📦 Products sold this month
  select coalesce(sum(si.quantity),0)
  into v_products_sold
  from sale_items si
  join sales s on s.id = si.sale_id
  where s.store_id = p_store_id
    and s.status = 'completed'
    and s.created_at between v_current_start and v_current_end;

  -- 📦 Products sold last month
  select coalesce(sum(si.quantity),0)
  into v_prev_products_sold
  from sale_items si
  join sales s on s.id = si.sale_id
  where s.store_id = p_store_id
    and s.status = 'completed'
    and s.created_at between v_prev_start and v_prev_end;

  -- 🏷 Best-selling product this month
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

  -- 💸 Profit this month
  select coalesce(sum((si.unit_price - coalesce(p.cost_price,0)) * si.quantity),0)
  into v_profit
  from sale_items si
  join products p on p.id = si.product_id
  join sales s on s.id = si.sale_id
  where s.store_id = p_store_id
    and s.status = 'completed'
    and s.created_at between v_current_start and v_current_end;

  -- 💸 Profit last month
  select coalesce(sum((si.unit_price - coalesce(p.cost_price,0)) * si.quantity),0)
  into v_prev_profit
  from sale_items si
  join products p on p.id = si.product_id
  join sales s on s.id = si.sale_id
  where s.store_id = p_store_id
    and s.status = 'completed'
    and s.created_at between v_prev_start and v_prev_end;

  -- 📈 Calculate percentage changes
  v_sales_change := case when v_prev_total_sales > 0 then ((v_total_sales - v_prev_total_sales) / v_prev_total_sales) * 100 else 0 end;
  v_products_change := case when v_prev_products_sold > 0 then ((v_products_sold - v_prev_products_sold) / v_prev_products_sold) * 100 else 0 end;
  v_profit_change := case when v_prev_profit > 0 then ((v_profit - v_prev_profit) / v_prev_profit) * 100 else 0 end;

  -- 📋 Return summary JSON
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
$function$
;

CREATE OR REPLACE FUNCTION public.get_open_cash_session(p_store_id uuid, p_cash_register_id uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'app', 'extensions', 'pg_temp'
AS $function$
declare
  v_emp employees;
  v_register cash_registers;
  v_session record;
begin
  set local row_security = off;

  -- 1️⃣ Validar empleado autenticado en la tienda
  select * into v_emp
  from app.current_employee_in_store(p_store_id);

  if v_emp.id is null then
    raise exception 'UNAUTHORIZED: employee not found or not part of this store';
  end if;

  if not v_emp.is_active then
    raise exception 'EMPLOYEE_INACTIVE: employee is inactive';
  end if;

  -- 2️⃣ Validar caja
  select * into v_register
  from public.cash_registers
  where id = p_cash_register_id
    and store_id = p_store_id
    and is_active = true;

  if not found then
    raise exception 'CASH_REGISTER_NOT_FOUND: cash register does not exist or inactive';
  end if;

  -- 3️⃣ Obtener la sesión abierta (si existe)
  select cs.*, e.full_name as opened_by_name, e.role as opened_by_role
  into v_session
  from public.cash_sessions cs
  join public.employees e on e.id = cs.opened_by_employee_id
  where cs.cash_register_id = p_cash_register_id
    and cs.status = 'open'
  order by cs.opened_at desc
  limit 1;

  -- 4️⃣ Si no hay sesión abierta, devolver JSON vacío con estado
  if not found then
    return jsonb_build_object(
      'status', 'no_open_session',
      'message', 'No open session found for this cash register',
      'cash_register_id', p_cash_register_id,
      'store_id', p_store_id
    );
  end if;

  -- 5️⃣ Retornar sesión abierta con detalles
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
$function$
;

CREATE OR REPLACE FUNCTION public.get_or_create_stripe_customer()
 RETURNS TABLE(business_id uuid, user_id uuid, user_email text, provider_customer_id text)
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'extensions', 'pg_temp'
AS $function$
declare
  v_uid uuid := auth.uid();
  v_owner boolean := false;
begin
  if v_uid is null then
    raise exception 'Not authenticated';
  end if;

  set local row_security = off;

  -- 🧭 Verificar si el usuario es dueño del negocio
  select exists(select 1 from business where auth_user_id = v_uid)
  into v_owner;

  if not v_owner then
    return query
    with emp as (
      select e.business_id, u.id as user_id, u.email::text as user_email
      from employees e
      join auth.users u on u.id = v_uid
      where e.auth_user_id = v_uid
      limit 1
    ),
    sub as (
      select s.provider_customer_id, s.business_id
      from subscriptions s
      join emp on emp.business_id = s.business_id
      order by s.created_at desc
      limit 1
    )
    select emp.business_id, emp.user_id, emp.user_email, sub.provider_customer_id
    from emp
    left join sub on emp.business_id = sub.business_id;
  else
    return query
    with biz as (
      select b.id as business_id, b.auth_user_id as user_id, u.email::text as user_email
      from business b
      join auth.users u on u.id = b.auth_user_id
      where b.auth_user_id = v_uid
      limit 1
    ),
    sub as (
      select s.provider_customer_id, s.business_id
      from subscriptions s
      join biz on biz.business_id = s.business_id
      order by s.created_at desc
      limit 1
    )
    select biz.business_id, biz.user_id, biz.user_email, sub.provider_customer_id
    from biz
    left join sub on biz.business_id = sub.business_id;
  end if;
end;
$function$
;

CREATE OR REPLACE FUNCTION public.get_or_create_stripe_customer(p_business_id uuid)
 RETURNS text
 LANGUAGE plpgsql
 SECURITY DEFINER
AS $function$
declare
  v_customer_id text;
  v_email text;
  v_business_name text;
  v_subscription_id uuid;
begin
  -- 1️⃣ Buscar si ya hay un customer asociado en subscriptions
  select provider_customer_id, id
  into v_customer_id, v_subscription_id
  from subscriptions
  where business_id = p_business_id
  order by created_at desc
  limit 1;

  if v_customer_id is not null then
    return v_customer_id;
  end if;

  -- 2️⃣ Obtener información del negocio (para crear el cliente en Stripe)
  select b.name, u.email
  into v_business_name, v_email
  from business b
  join auth.users u on u.id = b.auth_user_id
  where b.id = p_business_id;

  -- 3️⃣ Llamar a la función Edge Function o REST API que crea el cliente en Stripe
  -- ⚠️ Aquí Supabase no puede hacer la llamada directamente a Stripe (sin extensión HTTP)
  -- Por eso deberás llamar a este RPC desde tu backend (Next.js),
  -- y tu backend creará el cliente con Stripe y luego hará el siguiente UPDATE ↓

  raise notice '❗Debe crear el cliente en Stripe desde el backend (Next.js) y luego actualizar subscriptions.provider_customer_id.';

  return null;
end;
$function$
;

CREATE OR REPLACE FUNCTION public.get_plan_by_price_id(p_price_id text)
 RETURNS TABLE(id uuid, name text, monthly_price numeric, yearly_price numeric, stripe_product_id text, stripe_price_id text, stripe_yearly_price_id text)
 LANGUAGE sql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  select
    id,
    name,
    monthly_price,
    yearly_price,
    stripe_product_id,
    stripe_price_id,
    stripe_yearly_price_id
  from plans
  where stripe_price_id = p_price_id
     or stripe_yearly_price_id = p_price_id
  limit 1;
$function$
;

CREATE OR REPLACE FUNCTION public.get_plan_by_price_id(p_price_id text, use_test_mode boolean DEFAULT false)
 RETURNS TABLE(id uuid, name text, monthly_price numeric, yearly_price numeric, stripe_product_id text, stripe_price_id text, stripe_yearly_price_id text, employee_photo boolean, product_image boolean, employee_cards boolean, watermark_free_receipts boolean)
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
begin
  if use_test_mode then
    return query
      select
        p.id,
        p.name,
        p.monthly_price,
        p.yearly_price,
        p.stripe_product_id_test as stripe_product_id,
        p.stripe_price_id_test as stripe_price_id,
        p.stripe_yearly_price_id_test as stripe_yearly_price_id,
        p.employee_photo,
        p.product_image,
        p.employee_cards,
        p.watermark_free_receipts
      from plans p
      where p.stripe_price_id_test = p_price_id
         or p.stripe_yearly_price_id_test = p_price_id
      limit 1;
  else
    return query
      select
        p.id,
        p.name,
        p.monthly_price,
        p.yearly_price,
        p.stripe_product_id_prod as stripe_product_id,
        p.stripe_price_id_prod as stripe_price_id,
        p.stripe_yearly_price_id_prod as stripe_yearly_price_id,
        p.employee_photo,
        p.product_image,
        p.employee_cards,
        p.watermark_free_receipts
      from plans p
      where p.stripe_price_id_prod = p_price_id
         or p.stripe_yearly_price_id_prod = p_price_id
      limit 1;
  end if;
end;
$function$
;

CREATE OR REPLACE FUNCTION public.get_plan_usage(p_store_id uuid DEFAULT NULL::uuid)
 RETURNS json
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'extensions', 'pg_temp'
AS $function$
declare
  v_uid uuid := auth.uid();
  v_business_id uuid;
  v_usage json;
  v_month_start timestamptz := date_trunc('month', now());
begin
  if v_uid is null then
    raise exception 'NOT_AUTHENTICATED: Usuario no autenticado';
  end if;

  set local row_security = off;

  -- 🏢 Obtener el negocio principal (del owner o empleado)
  if p_store_id is null then
    select id into v_business_id
    from business
    where auth_user_id = v_uid
    limit 1;

    if v_business_id is null then
      select business_id into v_business_id
      from employees
      where auth_user_id = v_uid
        and is_active = true
      limit 1;
    end if;

    if v_business_id is null then
      raise exception 'BUSINESS_NOT_FOUND: No se pudo determinar el negocio del usuario actual';
    end if;
  else
    -- 🏬 Si se pasa p_store_id, obtener el business_id de esa tienda
    select s.business_id into v_business_id
    from stores s
    where s.id = p_store_id
    limit 1;

    if v_business_id is null then
      raise exception 'STORE_NOT_FOUND: No se encontró la tienda especificada';
    end if;
  end if;

  -- 📊 Construir JSON de uso
  v_usage := json_build_object(
    'stores', (
      select count(*) from stores s where s.business_id = v_business_id
    ),
    'cashRegisters', (
      select count(*)
      from cash_registers cr
      join stores s on s.id = cr.store_id
      where s.business_id = v_business_id
        and (p_store_id is null or s.id = p_store_id)
        and cr.is_active = true
    ),
    'employees', (
      select count(*)
      from employees e
      where e.business_id = v_business_id
        and (p_store_id is null or e.store_id = p_store_id)
        and e.is_active = true
    ),
    'categories', (
      select count(*)
      from categories c
      join stores s on s.id = c.store_id
      where s.business_id = v_business_id
        and (p_store_id is null or s.id = p_store_id)
    ),
    'products', (
      select count(*)
      from products p
      join stores s on s.id = p.store_id
      where s.business_id = v_business_id
        and (p_store_id is null or s.id = p_store_id)
    ),
    'stockMovements', (
      select count(*)
      from stock_movements sm
      join stores s on s.id = sm.store_id
      where s.business_id = v_business_id
        and (p_store_id is null or s.id = p_store_id)
    ),
    'monthlySales', (
      select coalesce(sum(sa.grand_total), 0)
      from sales sa
      where sa.business_id = v_business_id
        and (p_store_id is null or sa.store_id = p_store_id)
        and sa.created_at >= v_month_start
    )
  );

  return v_usage;
end;
$function$
;

CREATE OR REPLACE FUNCTION public.get_pos_context(p_store_id uuid, p_cash_register_id uuid DEFAULT NULL::uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'app', 'extensions', 'pg_temp'
AS $function$
declare
  v_store record;
  v_emp record;
  v_registers jsonb;
  v_active_register record;
  v_open_session jsonb;
begin
  -- 🏬 1️⃣ Obtener tiendas del usuario actual
  -- Usamos directamente la función existente get_user_stores()
  select jsonb_agg(to_jsonb(s)) -> 0 into v_store
  from public.get_user_stores() s
  where s.id = p_store_id;

  if v_store is null then
    raise exception 'STORE_NOT_FOUND: La tienda no existe o no pertenece al usuario actual';
  end if;

  -- 👤 2️⃣ Empleado actual en la tienda (usa función existente)
  select * into v_emp
  from public.current_employee_in_store(p_store_id);

  if v_emp.id is null then
    raise exception 'UNAUTHORIZED: Empleado no encontrado o no autorizado en esta tienda';
  end if;

  -- 💵 3️⃣ Cajas del empleado (usa función existente)
  select jsonb_agg(to_jsonb(c)) into v_registers
  from public.get_cash_registers_by_employee(p_store_id) c;

  if v_registers is null then
    v_registers := '[]'::jsonb;
  end if;

  -- 🧭 4️⃣ Caja activa (si se proporcionó)
  if p_cash_register_id is not null then
    select to_jsonb(r.*) into v_active_register
    from jsonb_to_recordset(v_registers) as r(id uuid, name text, store_id uuid, is_active boolean, created_at timestamptz)
    where r.id = p_cash_register_id;

    -- 🔓 5️⃣ Sesión abierta (usa función existente)
    begin
      select public.get_open_cash_session(p_store_id, p_cash_register_id)
      into v_open_session;
    exception when others then
      v_open_session := '{}'::jsonb;
    end;
  end if;

  -- 🧾 6️⃣ Retornar todo el contexto
  return jsonb_build_object(
    'store', v_store,
    'employee', to_jsonb(v_emp),
    'registers', v_registers,
    'active_register', v_active_register,
    'open_session', coalesce(v_open_session, '{}'::jsonb)
  );
end;
$function$
;

CREATE OR REPLACE FUNCTION public.get_recent_sales(p_store_id uuid)
 RETURNS TABLE(sale_id uuid, employee_id uuid, employee_name text, total numeric, payment_method public.payment_method, paid_at timestamp with time zone, status public.sale_status)
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'app', 'extensions', 'pg_temp'
AS $function$
declare
  v_self employees;
  v_store stores;
begin
  set local row_security = off;

  -- 🔎 Obtener empleado actual y validar acceso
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

  -- 📅 Limitar al día actual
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
$function$
;

CREATE OR REPLACE FUNCTION public.get_sale_by_id(p_sale_id uuid)
 RETURNS json
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'extensions', 'pg_temp'
AS $function$
declare
  v_sale sales;
  v_store_id uuid;
  v_emp employees;
  v_register cash_registers;
  v_items jsonb;
begin
  set local row_security = off;

  -- 🔍 Buscar la venta
  select * into v_sale
  from sales
  where id = p_sale_id
  limit 1;

  if not found then
    raise exception 'SALE_NOT_FOUND';
  end if;

  v_store_id := v_sale.store_id;

  -- 👤 Obtener y validar el empleado actual
  v_emp := app.current_employee_in_store(v_store_id);

  -- ===============================
  -- 🔒 Validaciones de acceso
  -- ===============================
  if v_emp.role = 'owner' then
    -- 🔹 Si es owner, validar que la venta pertenezca al mismo negocio
    if v_emp.business_id <> v_sale.business_id then
      raise exception 'ACCESS_DENIED: Owner from another business';
    end if;
  else
    -- 🔹 Si es admin o cajero, validar que la venta pertenezca al mismo store
    if v_emp.store_id <> v_sale.store_id then
      raise exception 'ACCESS_DENIED: Employee not in this store';
    end if;
  end if;

  -- 💵 Obtener información de la caja
  select * into v_register
  from cash_registers
  where id = v_sale.cash_register_id
  limit 1;

  -- 📦 Obtener ítems de la venta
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

  -- 🧾 Retornar la venta completa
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
$function$
;

CREATE OR REPLACE FUNCTION public.get_sales_history(p_store_id uuid, p_start_date timestamp with time zone DEFAULT NULL::timestamp with time zone, p_end_date timestamp with time zone DEFAULT NULL::timestamp with time zone, p_status public.sale_status DEFAULT NULL::public.sale_status, p_employee_id uuid DEFAULT NULL::uuid)
 RETURNS TABLE(sale_id uuid, created_at timestamp with time zone, employee_name text, payment_method public.payment_method, subtotal numeric, discount numeric, tax numeric, total numeric, status public.sale_status)
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'extensions', 'pg_temp'
AS $function$
begin
  return query
  select 
    s.id as sale_id,
    s.created_at,
    e.full_name as employee_name,
    s.payment_method,
    s.subtotal,
    s.discount_total,
    s.tax_total,
    s.grand_total,
    s.status
  from sales s
  join employees e on e.id = s.employee_id
  where s.store_id = p_store_id
    and (p_start_date is null or s.created_at >= p_start_date)
    and (p_end_date is null or s.created_at <= p_end_date)
    and (p_status is null or s.status = p_status)
    and (p_employee_id is null or s.employee_id = p_employee_id)
  order by s.created_at desc;
end;
$function$
;

CREATE OR REPLACE FUNCTION public.get_sales_history(p_store_id uuid, p_start_date timestamp with time zone DEFAULT NULL::timestamp with time zone, p_end_date timestamp with time zone DEFAULT NULL::timestamp with time zone, p_status public.sale_status DEFAULT NULL::public.sale_status, p_employee_id uuid DEFAULT NULL::uuid, p_limit integer DEFAULT 20, p_offset integer DEFAULT 1, p_sale_id uuid DEFAULT NULL::uuid)
 RETURNS TABLE(sale_id uuid, store_id uuid, cash_register_id uuid, cash_register_name text, created_at timestamp with time zone, employee_name text, payment_method public.payment_method, subtotal numeric, discount numeric, tax numeric, total numeric, status public.sale_status, total_count bigint)
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'extensions', 'pg_temp'
AS $function$
declare
  v_emp employees;
begin
  -- ⛔ Validación de acceso
  v_emp := app.current_employee_in_store(p_store_id);

  if v_emp.role not in ('owner', 'admin') then
    raise exception 'Access denied: solo los administradores o propietarios pueden ver el historial de ventas';
  end if;

  -- ✅ Retornar historial con nombre de caja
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
$function$
;

CREATE OR REPLACE FUNCTION public.get_sales_trend(p_store_id uuid, p_range text DEFAULT '30d'::text)
 RETURNS TABLE(period text, total_sales numeric)
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'extensions', 'pg_temp'
AS $function$
declare
  v_start timestamptz;
  v_end timestamptz := now();
  v_group_by text;
begin
  set local row_security = off;

  -- 🕒 Determine range and grouping granularity
  if p_range = '3m' then
    v_start := date_trunc('day', now() - interval '3 months');
    v_group_by := 'day';
  elsif p_range = '30d' then
    v_start := date_trunc('day', now() - interval '30 days');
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
    v_start := date_trunc('day', now() - interval '30 days');
    v_group_by := 'day';
  end if;

  -- 📊 Aggregate total sales by the chosen granularity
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
$function$
;

CREATE OR REPLACE FUNCTION public.get_stock(p_store uuid, p_product uuid)
 RETURNS numeric
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'extensions', 'pg_temp'
AS $function$
declare
  v_self employees;
  v_stock numeric;
begin
  -- 🔒 Validar empleado
  v_self := app.current_employee_in_store(p_store);
  if v_self.id is null then
    raise exception 'ACCESS_DENIED: employee not found in store';
  end if;

  -- 🧮 Consultar stock actual
  select on_hand into v_stock
  from stock_items
  where store_id = p_store
    and product_id = p_product;

  return coalesce(v_stock, 0);
end;
$function$
;

CREATE OR REPLACE FUNCTION public.get_stock_movements(p_store_id uuid, p_type text DEFAULT NULL::text, p_from_date timestamp with time zone DEFAULT NULL::timestamp with time zone, p_to_date timestamp with time zone DEFAULT NULL::timestamp with time zone, p_product_id uuid DEFAULT NULL::uuid, p_min_qty numeric DEFAULT NULL::numeric, p_max_qty numeric DEFAULT NULL::numeric)
 RETURNS TABLE(id uuid, store_id uuid, product_id uuid, date timestamp with time zone, type public.movement_type, quantity numeric, unit_cost numeric, reason text, ref_table text, ref_id uuid, created_by uuid, created_at timestamp with time zone)
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'extensions', 'pg_temp'
AS $function$
declare
  v_self employees;
begin
  set local row_security = off;

  -- 👤 Validar empleado actual
  v_self := app.current_employee_in_store(p_store_id);

  if v_self.role not in ('owner', 'admin') then
    raise exception 'ACCESS_DENIED: Only owner or admin can view stock movements';
  end if;

  if not v_self.is_active then
    raise exception 'Employee is inactive';
  end if;

  return query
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
  order by sm.date desc;
end;
$function$
;

CREATE OR REPLACE FUNCTION public.get_stock_movements(p_store_id uuid, p_type text DEFAULT NULL::text, p_from_date timestamp with time zone DEFAULT NULL::timestamp with time zone, p_to_date timestamp with time zone DEFAULT NULL::timestamp with time zone, p_product_id uuid DEFAULT NULL::uuid, p_min_qty numeric DEFAULT NULL::numeric, p_max_qty numeric DEFAULT NULL::numeric, p_limit integer DEFAULT 10, p_offset integer DEFAULT 0)
 RETURNS TABLE(id uuid, store_id uuid, product_id uuid, date timestamp with time zone, type public.movement_type, quantity numeric, unit_cost numeric, reason text, ref_table text, ref_id uuid, created_by uuid, created_at timestamp with time zone, total_count bigint)
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'extensions', 'pg_temp'
AS $function$
declare
  v_self employees;
begin
  set local row_security = off;

  -- 👤 Validar empleado actual
  v_self := app.current_employee_in_store(p_store_id);

  if v_self.role not in ('owner', 'admin') then
    raise exception 'ACCESS_DENIED: Only owner or admin can view stock movements';
  end if;

  if not v_self.is_active then
    raise exception 'Employee is inactive';
  end if;

  -- 🔢 Consulta paginada + conteo total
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
$function$
;

CREATE OR REPLACE FUNCTION public.get_store_by_id(p_store_id uuid)
 RETURNS json
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'extensions', 'pg_temp'
AS $function$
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
$function$
;

CREATE OR REPLACE FUNCTION public.get_store_cash_registers(p_store_id uuid)
 RETURNS json
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'extensions', 'pg_temp'
AS $function$
declare
  v_self employees;
  v_store stores;
  v_result json;
begin
  set local row_security = off;

  -- 🔍 Obtener empleado actual en la tienda
  v_self := app.current_employee_in_store(p_store_id);

  -- 🔍 Obtener la tienda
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

  -- 🔹 Owner / Admin → ven todos los detalles de las cajas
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

  -- 🔹 Cajero → solo ve cajas activas y puede ver su estado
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
      and c.is_active = true; -- ✅ solo cajas activas

  else
    raise exception 'ACCESS_DENIED';
  end if;

  -- ✅ Devuelve el array JSON de cajas
  return v_result;
end;
$function$
;

CREATE OR REPLACE FUNCTION public.get_store_employees(p_store_id uuid)
 RETURNS TABLE(id uuid, full_name text, email text, role public.employee_role, phone_number text, photo text, is_active boolean, requieres_pin_cash_register boolean, created_at timestamp with time zone)
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'app', 'extensions', 'pg_temp'
AS $function$
declare
  v_self employees;
  v_store stores;
begin
  set local row_security = off;

  -- 🧩 Obtener contexto del empleado actual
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

  -- 👑 OWNER → puede ver todos los empleados con todos los datos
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

  -- 🧑‍💼 ADMIN → puede ver solo empleados activos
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

  -- 💵 CASHIER → puede ver datos limitados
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
$function$
;

CREATE OR REPLACE FUNCTION public.get_store_products(p_store_id uuid, p_search text DEFAULT NULL::text, p_product_id text DEFAULT NULL::text, p_sku text DEFAULT NULL::text, p_status public.product_status DEFAULT NULL::public.product_status, p_limit integer DEFAULT 20, p_offset integer DEFAULT 0)
 RETURNS TABLE(id uuid, store_id uuid, name text, sku text, barcode text, price numeric, cost_price numeric, tax numeric, status public.product_status, category_id uuid, category_name text, on_hand numeric, created_at timestamp with time zone, updated_at timestamp with time zone, total_count bigint)
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'extensions', 'pg_temp'
AS $function$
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
    count(p.id) over() as total_count  -- 👈 ahora calificado (sin ambigüedad)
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
$function$
;

CREATE OR REPLACE FUNCTION public.get_subscription(use_test_mode boolean DEFAULT false)
 RETURNS TABLE(id uuid, business_id uuid, plan_id uuid, plan_name text, stripe_product_id text, stripe_price_id text, provider text, provider_customer_id text, provider_subscription_id text, provider_subscription_item_id text, provider_price_id text, status text, trial_start timestamp with time zone, trial_end timestamp with time zone, current_period_start timestamp with time zone, current_period_end timestamp with time zone, canceled_at timestamp with time zone, created_at timestamp with time zone, updated_at timestamp with time zone, last_plan_id uuid, last_plan_name text, last_status text, last_canceled_at timestamp with time zone, last_change_type text, last_changed_at timestamp with time zone, monthly_changes integer, last_change_month integer, last_change_year integer)
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
begin
  if use_test_mode then
    return query
    select
      s.id,
      s.business_id,
      s.plan_id,
      p.name as plan_name,
      p.stripe_product_id_test as stripe_product_id,
      p.stripe_price_id_test as stripe_price_id,
      s.provider,
      s.provider_customer_id,
      s.provider_subscription_id,
      s.provider_subscription_item_id,
      s.provider_price_id,
      s.status,
      s.trial_start,
      s.trial_end,
      s.current_period_start,
      s.current_period_end,
      s.canceled_at,
      s.created_at,
      s.updated_at,
      s.last_plan_id,
      lp.name as last_plan_name,
      s.last_status,
      s.last_canceled_at,
      sh.change_type as last_change_type,
      sh.changed_at as last_changed_at,
      s.monthly_changes,
      s.last_change_month,
      s.last_change_year
    from subscriptions s
    left join plans p on p.id = s.plan_id
    left join plans lp on lp.id = s.last_plan_id
    left join subscription_history sh on sh.business_id = s.business_id
    join business b on b.id = s.business_id
    where b.auth_user_id = auth.uid()
    order by sh.changed_at desc nulls last, s.updated_at desc
    limit 1;
  else
    return query
    select
      s.id,
      s.business_id,
      s.plan_id,
      p.name as plan_name,
      p.stripe_product_id_prod as stripe_product_id,
      p.stripe_price_id_prod as stripe_price_id,
      s.provider,
      s.provider_customer_id,
      s.provider_subscription_id,
      s.provider_subscription_item_id,
      s.provider_price_id,
      s.status,
      s.trial_start,
      s.trial_end,
      s.current_period_start,
      s.current_period_end,
      s.canceled_at,
      s.created_at,
      s.updated_at,
      s.last_plan_id,
      lp.name as last_plan_name,
      s.last_status,
      s.last_canceled_at,
      sh.change_type as last_change_type,
      sh.changed_at as last_changed_at,
      s.monthly_changes,
      s.last_change_month,
      s.last_change_year
    from subscriptions s
    left join plans p on p.id = s.plan_id
    left join plans lp on lp.id = s.last_plan_id
    left join subscription_history sh on sh.business_id = s.business_id
    join business b on b.id = s.business_id
    where b.auth_user_id = auth.uid()
    order by sh.changed_at desc nulls last, s.updated_at desc
    limit 1;
  end if;
end;
$function$
;

CREATE OR REPLACE FUNCTION public.get_subscription_by_customer(p_provider_customer_id text, use_test_mode boolean DEFAULT false)
 RETURNS TABLE(id uuid, business_id uuid, plan_id uuid, plan_name text, stripe_product_id text, stripe_price_id text, provider text, provider_customer_id text, provider_subscription_id text, provider_subscription_item_id text, provider_price_id text, status text, trial_start timestamp with time zone, trial_end timestamp with time zone, current_period_start timestamp with time zone, current_period_end timestamp with time zone, canceled_at timestamp with time zone, created_at timestamp with time zone, updated_at timestamp with time zone)
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
begin
  if use_test_mode then
    -- 🔹 Modo TEST
    return query
    select
      s.id,
      s.business_id,
      s.plan_id,
      p.name as plan_name,
      p.stripe_product_id_test as stripe_product_id,  -- ✅ usa test
      p.stripe_price_id_test as stripe_price_id,
      s.provider,
      s.provider_customer_id,
      s.provider_subscription_id,
      s.provider_subscription_item_id,
      s.provider_price_id,
      s.status,
      s.trial_start,
      s.trial_end,
      s.current_period_start,
      s.current_period_end,
      s.canceled_at,
      s.created_at,
      s.updated_at
    from subscriptions s
    left join plans p on p.id = s.plan_id
    where s.provider_customer_id = p_provider_customer_id
    order by s.created_at desc
    limit 1;
  else
    -- 🔹 Modo PRODUCCIÓN
    return query
    select
      s.id,
      s.business_id,
      s.plan_id,
      p.name as plan_name,
      p.stripe_product_id_prod as stripe_product_id,  -- ✅ usa prod
      p.stripe_price_id_prod as stripe_price_id,
      s.provider,
      s.provider_customer_id,
      s.provider_subscription_id,
      s.provider_subscription_item_id,
      s.provider_price_id,
      s.status,
      s.trial_start,
      s.trial_end,
      s.current_period_start,
      s.current_period_end,
      s.canceled_at,
      s.created_at,
      s.updated_at
    from subscriptions s
    left join plans p on p.id = s.plan_id
    where s.provider_customer_id = p_provider_customer_id
    order by s.created_at desc
    limit 1;
  end if;
end;
$function$
;

CREATE OR REPLACE FUNCTION public.get_trial_status()
 RETURNS TABLE(business_id uuid, is_trialing boolean, trial_end timestamp with time zone)
 LANGUAGE sql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  select
    s.business_id,
    s.status = 'trialing' as is_trialing,
    s.trial_end
  from subscriptions s
  join business b on b.id = s.business_id
  where b.auth_user_id = auth.uid()
  order by s.created_at desc
  limit 1;
$function$
;

CREATE OR REPLACE FUNCTION public.get_user_stores()
 RETURNS SETOF public.stores
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'extensions', 'pg_temp'
AS $function$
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
    -- 👑 Owner del business
    s.business_id in (
      select b.id from business b where b.auth_user_id = v_uid
    )
    or
    -- 👷 Empleado activo (admin o cashier)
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
$function$
;

CREATE OR REPLACE FUNCTION public.handle_monthly_plan_change()
 RETURNS trigger
 LANGUAGE plpgsql
AS $function$
declare
  current_month int := extract(month from now());
  current_year int := extract(year from now());
begin
  -- 🧠 Solo ejecutar si realmente cambió el plan (provider_price_id)
  if new.provider_price_id is distinct from old.provider_price_id then
    -- 📅 Si es el mismo mes y año, incrementar contador
    if old.last_change_month = current_month and old.last_change_year = current_year then
      new.monthly_changes := coalesce(old.monthly_changes, 0) + 1;
    else
      -- 🆕 Nuevo mes → reiniciar contador y actualizar fecha
      new.monthly_changes := 1;
      new.last_change_month := current_month;
      new.last_change_year := current_year;
    end if;

    -- 🕒 Registrar momento del cambio
    new.last_changed_at := now();
  end if;

  new.updated_at := now();
  return new;
end;
$function$
;

CREATE OR REPLACE FUNCTION public.invite_employee(p_store_id uuid, p_email text, p_role public.employee_role, p_full_name text DEFAULT 'Empleado'::text)
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
AS $function$
declare
  v_business uuid;
  v_emp_id uuid;
begin
  select business_id into v_business from stores where id = p_store_id;
  if v_business is null then
    raise exception 'Store not found';
  end if;

  if not app.is_owner(v_business) then
    raise exception 'Only owner can invite employees';
  end if;

  insert into employees (store_id, business_id, auth_user_id, full_name, email, role, is_active)
  values (p_store_id, v_business, null, p_full_name, p_email, p_role, true)
  returning id into v_emp_id;

  return v_emp_id;
end;
$function$
;

CREATE OR REPLACE FUNCTION public.invite_employee(p_store_id uuid, p_email text, p_role public.employee_role, p_full_name text, p_auth_user_id uuid DEFAULT NULL::uuid)
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'extensions', 'pg_temp'
AS $function$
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

  -- 🏬 Verificar tienda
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

  -- 👑 Verificar si el usuario actual es el dueño del negocio de la tienda
  select * into v_business
  from business b
  where b.id = v_store.business_id
    and b.auth_user_id = v_uid
  limit 1;

  if v_business.id is null then
    raise exception 'ACCESS_DENIED: Solo el dueño del negocio puede invitar empleados';
  end if;

  -- 💳 Obtener el plan actual del negocio propietario
  v_plan := get_current_plan(p_store_id);
  v_max_employees := (v_plan->>'max_employees')::int;

  if v_max_employees is null or v_max_employees <= 0 then
    raise exception 'PLAN_INVALID: El plan actual no define un límite de empleados válido';
  end if;

  -- 📊 Contar empleados activos del negocio
  select count(*) into v_total_employees
  from employees e
  where e.business_id = v_store.business_id
    and e.is_active = true;

  if v_total_employees >= v_max_employees then
    raise exception 'PLAN_LIMIT_REACHED: Has alcanzado el límite máximo de empleados (%).', v_max_employees;
  end if;

  -- 🔎 Verificar duplicados en la tienda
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

  -- ✅ Crear nuevo empleado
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
$function$
;

CREATE OR REPLACE FUNCTION public.log_subscription_change()
 RETURNS trigger
 LANGUAGE plpgsql
AS $function$
begin
  -- Solo actúa si cambió el plan o el estado
  if old.plan_id is distinct from new.plan_id or old.status is distinct from new.status then

    -- 🧠 Actualizar los campos "last_*" directamente sobre NEW (seguro en BEFORE UPDATE)
    new.last_plan_id := old.plan_id;
    new.last_status := old.status;

    if new.status = 'free' and old.status in ('active','trialing') then
      new.last_canceled_at := now();
    end if;

    -- 🧾 Insertar o sobrescribir el único registro en subscription_history
    insert into subscription_history (
      business_id,
      provider_customer_id,
      old_plan_id,
      new_plan_id,
      change_type,
      changed_at
    )
    values (
      new.business_id,
      new.provider_customer_id,
      old.plan_id,
      new.plan_id,
      case
        when new.status = 'free' and old.status in ('active','trialing') then 'cancel'
        when new.status = 'active' and old.status = 'trialing' then 'trial_end'
        when new.plan_id is distinct from old.plan_id and new.status = 'active' then 'upgrade'
        else 'reactivation'
      end,
      now()
    )
    on conflict (business_id) do update
      set old_plan_id = excluded.old_plan_id,
          new_plan_id = excluded.new_plan_id,
          change_type = excluded.change_type,
          changed_at = excluded.changed_at;

  end if;

  return new;
end;
$function$
;

CREATE OR REPLACE FUNCTION public.nmnmcreate_business(p_business_name text, p_store_name text)
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'extensions', 'pg_temp'
AS $function$
declare
  v_uid uuid := auth.uid();
  v_business_id uuid;
  v_store_id uuid;
  v_employee_id uuid;
  v_register_id uuid;
  v_exists_employee boolean;
  v_exists_business boolean;
begin
  if v_uid is null then
    raise exception 'Not authenticated';
  end if;

  -- No tener otro business
  select exists(select 1 from business b where b.auth_user_id = v_uid) into v_exists_business;
  if v_exists_business then
    raise exception 'User already owns a business';
  end if;

  -- No ser empleado activo de ningún business
  select exists(select 1 from employees e where e.auth_user_id = v_uid and e.is_active = true)
    into v_exists_employee;
  if v_exists_employee then
    raise exception 'User is already an employee of a business';
  end if;

  -- Crear business (USD y 0% por defecto se aplican en store)
  insert into business (auth_user_id, name)
  values (v_uid, coalesce(p_business_name,'My Business'))
  returning id into v_business_id;

  -- Store principal
  insert into stores (business_id, name, default_tax, currency_code, country, is_active)
  values (v_business_id, coalesce(p_store_name,'Main Store'), 0.00, 'USD', 'US', true)
  returning id into v_store_id;

  -- Owner employee
  insert into employees (store_id, business_id, auth_user_id, full_name, role, is_active)
  values (v_store_id, v_business_id, v_uid, 'Owner', 'owner', true)
  returning id into v_employee_id;

  -- Caja inicial
  insert into cash_registers (store_id, name, is_active)
  values (v_store_id, 'Main Register', true)
  returning id into v_register_id;

  return v_business_id;
end;
$function$
;

CREATE OR REPLACE FUNCTION public.open_cash_register(p_cash_register_id uuid)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
AS $function$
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
$function$
;

CREATE OR REPLACE FUNCTION public.open_cash_session(p_cash_register_id uuid, p_opening_cash numeric)
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
AS $function$
declare
  v_store uuid;
  v_session uuid;
  v_emp employees;
begin
  -- 🔍 Obtener la tienda asociada a la caja
  select store_id
  into v_store
  from cash_registers
  where id = p_cash_register_id
    and is_active = true;

  if v_store is null then
    raise exception 'Cash register not found or inactive';
  end if;

  -- 👤 Verificar empleado actual
  select * into v_emp
  from app.current_employee();

  if v_emp.id is null or v_emp.store_id <> v_store then
    raise exception 'You are not an employee of this store';
  end if;

  -- 🧾 Crear nueva sesión de caja
  insert into cash_sessions (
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
$function$
;

CREATE OR REPLACE FUNCTION public.open_cash_session(p_cash_register_id uuid, p_opening_cash numeric, p_pin text DEFAULT NULL::text)
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'app', 'extensions', 'pg_temp'
AS $function$
declare
  v_store uuid;
  v_session uuid;
  v_emp employees;
  v_register cash_registers;
begin
  set local row_security = off;

  -- 🔍 Obtener caja y su tienda
  select *
  into v_register
  from public.cash_registers
  where id = p_cash_register_id
    and is_active = true;

  if not found then
    raise exception 'CASH_REGISTER_NOT_FOUND: Cash register not found or inactive';
  end if;

  v_store := v_register.store_id;

  -- 👤 Obtener empleado actual en el contexto de la tienda
  select * into v_emp
  from app.current_employee_in_store(v_store);

  if v_emp.id is null then
    raise exception 'UNAUTHORIZED: Employee not found or not part of this store';
  end if;

  if not v_emp.is_active then
    raise exception 'EMPLOYEE_INACTIVE: Employee is inactive';
  end if;

  -- 🔐 Validar PIN si el empleado lo requiere y la caja tiene PIN
  if v_emp.requieres_pin_cash_register and v_register.pin_hash is not null then
    if p_pin is null then
      raise exception 'PIN_REQUIRED: This employee must provide a cash register PIN';
    end if;

    if not crypt(p_pin, v_register.pin_hash) = v_register.pin_hash then
      raise exception 'INVALID_PIN: Incorrect PIN provided';
    end if;
  end if;

  -- 💵 Evitar duplicar sesión abierta
  if exists (
    select 1
    from public.cash_sessions
    where cash_register_id = p_cash_register_id
      and status = 'open'
  ) then
    raise exception 'SESSION_ALREADY_OPEN: There is already an open session for this register';
  end if;

  -- 🧾 Crear nueva sesión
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
$function$
;

CREATE OR REPLACE FUNCTION public.print_sale_receipt(p_sale_id uuid, p_format text DEFAULT 'ticket'::text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
AS $function$
declare
  v_sale record;
  v_items jsonb := '[]'::jsonb;
  v_store record;
  v_emp record;
  v_result jsonb;
begin
  -- ✅ Obtener la venta principal
  select s.*, e.full_name as employee_name
  into v_sale
  from sales s
  left join employees e on e.id = s.employee_id
  where s.id = p_sale_id;

  if v_sale.id is null then
    raise exception 'Sale not found';
  end if;

  -- ✅ Obtener tienda
  select * into v_store from stores where id = v_sale.store_id;

  -- ✅ Obtener ítems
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

  -- ✅ Armar respuesta JSON sin business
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
$function$
;

CREATE OR REPLACE FUNCTION public.record_stripe_trial(p_business_id uuid, p_provider_subscription_id text, p_provider_customer_id text, p_trial_start timestamp with time zone, p_trial_end timestamp with time zone)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
begin
  update subscriptions
  set
    provider = 'stripe',
    provider_customer_id = p_provider_customer_id,
    provider_subscription_id = p_provider_subscription_id,
    status = 'trialing',
    trial_start = p_trial_start,
    trial_end = p_trial_end,
    current_period_start = p_trial_start,
    current_period_end = p_trial_end,
    updated_at = now()
  where business_id = p_business_id;

  raise notice 'Trial registrado con Stripe. business_id=%, trial_end=%', p_business_id, p_trial_end;
end;
$function$
;

CREATE OR REPLACE FUNCTION public.record_stripe_trial(p_provider_subscription_id text, p_provider_customer_id text, p_trial_start timestamp with time zone, p_trial_end timestamp with time zone)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
  v_business_id uuid;
begin
  -- 🧭 Intentar buscar el negocio por el customer_id
  select business_id
  into v_business_id
  from subscriptions
  where provider_customer_id = p_provider_customer_id
  order by created_at desc
  limit 1;

  -- Si no se encuentra por customer_id, intentar por subscription_id
  if v_business_id is null then
    select business_id
    into v_business_id
    from subscriptions
    where provider_subscription_id = p_provider_subscription_id
    order by created_at desc
    limit 1;
  end if;

  -- Validar resultado
  if v_business_id is null then
    raise notice '⚠️ No se encontró business_id para el cliente % ni para la suscripción %',
      p_provider_customer_id, p_provider_subscription_id;
    return;
  end if;

  -- 🧾 Actualizar la suscripción existente
  update subscriptions
  set
    provider = 'stripe',
    provider_customer_id = p_provider_customer_id,
    provider_subscription_id = p_provider_subscription_id,
    status = 'trialing',
    trial_start = p_trial_start,
    trial_end = p_trial_end,
    current_period_start = p_trial_start,
    current_period_end = p_trial_end,
    updated_at = now()
  where business_id = v_business_id;

  raise notice 'Trial registrado con Stripe. business_id=%, trial_end=%', v_business_id, p_trial_end;
end;
$function$
;

CREATE OR REPLACE FUNCTION public.remove_stock(p_store uuid, p_product uuid, p_qty numeric, p_reason text DEFAULT NULL::text)
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'extensions', 'pg_temp'
AS $function$
declare
  v_emp employees;
  v_id uuid;
begin
  -- 👤 Obtener empleado actual dentro de la tienda
  v_emp := app.current_employee_in_store(p_store);

  if v_emp.id is null then
    raise exception 'ACCESS_DENIED: Employee not found in store';
  end if;

  if not (v_emp.role = 'owner' or v_emp.role = 'admin') then
    raise exception 'ACCESS_DENIED: Only owner/admin can remove stock';
  end if;

  -- 📤 Registrar movimiento de salida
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
$function$
;

CREATE OR REPLACE FUNCTION public.search_products(p_store_id uuid, p_query text)
 RETURNS SETOF public.products
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'extensions', 'pg_temp'
AS $function$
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
    -- Si no hay término de búsqueda, devolver los primeros 50 productos activos
    return query
      select * from products
      where store_id = p_store_id
        and (v_self.role = 'owner' or status = 'active')
      order by created_at desc
      limit 50;
  else
    -- Búsqueda flexible: nombre, SKU o barcode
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
$function$
;

CREATE OR REPLACE FUNCTION public.search_products(p_store_id uuid, p_term text, p_mode text DEFAULT 'search'::text)
 RETURNS TABLE(id uuid, name text, sku text, price numeric, tax numeric, barcode text, category text, on_hand numeric)
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'extensions', 'pg_temp'
AS $function$
declare
  v_plan json;
  v_max_products int;
begin
  -- 🧠 Obtener el plan del negocio de la tienda
  v_plan := get_current_plan(p_store_id);
  v_max_products := (v_plan->>'max_products')::int;

  if v_max_products is null or v_max_products <= 0 then
    v_max_products := 100; -- fallback preventivo
  end if;

  -- 📦 Modo SCAN: búsqueda exacta por código de barras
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
    -- 🔍 Modo SEARCH: búsqueda flexible (nombre, SKU o código)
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
$function$
;

CREATE OR REPLACE FUNCTION public.set_subscription_status(p_provider_subscription_id text, p_status text)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
begin
  update subscriptions
  set status = p_status,
      updated_at = now()
  where provider_subscription_id = p_provider_subscription_id;

  if not found then
    raise notice '⚠️ No se encontró subscription_id % para actualizar.', p_provider_subscription_id;
  end if;
end;
$function$
;

CREATE OR REPLACE FUNCTION public.start_free_trial()
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'extensions', 'pg_temp'
AS $function$
declare
  v_uid uuid := auth.uid();
  v_business_id uuid;
  v_sub subscriptions;
  v_current_plan_name text;
  v_pro_plan record;
begin
  if v_uid is null then
    raise exception 'NOT_AUTHENTICATED';
  end if;

  set local row_security = off;

  select b.id into v_business_id from business b where b.auth_user_id = v_uid limit 1;

  if v_business_id is null then
    raise exception 'BUSINESS_NOT_FOUND';
  end if;

  select * into v_sub from subscriptions where business_id = v_business_id limit 1;

  if not found then
    raise exception 'SUBSCRIPTION_NOT_FOUND';
  end if;

  if v_sub.plan_id is null then
    v_current_plan_name := 'Free';
  else
    select p.name into v_current_plan_name from plans p where p.id = v_sub.plan_id limit 1;
    if v_current_plan_name is null then
      raise exception 'PLAN_REF_NOT_FOUND';
    end if;
    if lower(v_current_plan_name) <> 'free' then
      raise exception 'Solo el plan Free puede iniciar trial';
    end if;
  end if;

  if v_sub.trial_start is not null or v_sub.trial_end is not null then
    raise exception 'Ya usó un periodo de prueba.';
  end if;

  select * into v_pro_plan from plans where lower(name) = 'pro' limit 1;
  if not found then
    raise exception 'PLAN_PRO_NOT_FOUND';
  end if;

  update subscriptions
  set
    provider = 'internal',
    plan_id = v_pro_plan.id,
    provider_product_id = v_pro_plan.stripe_product_id,
    provider_price_id = v_pro_plan.stripe_price_id,
    status = 'trialing',
    trial_start = now(),
    trial_end = now() + interval '7 days',
    current_period_start = now(),
    current_period_end = now() + interval '7 days',
    updated_at = now()
  where id = v_sub.id;

  raise notice 'Trial Pro activado para el negocio % hasta %', v_business_id, now() + interval '7 days';
end;
$function$
;

CREATE OR REPLACE FUNCTION public.toggle_cash_register_status(p_cash_register_id uuid, p_active boolean)
 RETURNS public.cash_registers
 LANGUAGE plpgsql
 SECURITY DEFINER
AS $function$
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
  set is_active = p_active,
      updated_at = now()
  where id = p_cash_register_id
  returning * into v_register;

  return v_register;
end;
$function$
;

CREATE OR REPLACE FUNCTION public.toggle_employee_status(p_employee_id uuid)
 RETURNS json
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'extensions', 'pg_temp'
AS $function$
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
$function$
;

CREATE OR REPLACE FUNCTION public.toggle_product_status(p_product_id uuid, p_active boolean)
 RETURNS json
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'extensions', 'pg_temp'
AS $function$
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
$function$
;

CREATE OR REPLACE FUNCTION public.toggle_store_active(p_store_id uuid, p_active boolean)
 RETURNS json
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'extensions', 'pg_temp'
AS $function$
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
$function$
;

CREATE OR REPLACE FUNCTION public.update_employee_data(p_employee_id uuid, p_full_name text, p_phone text, p_second_phone text, p_requieres_pin boolean)
 RETURNS json
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'extensions', 'pg_temp'
AS $function$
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
$function$
;

CREATE OR REPLACE FUNCTION public.update_employee_role(p_employee_id uuid, p_role public.employee_role)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'extensions', 'pg_temp'
AS $function$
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
$function$
;

CREATE OR REPLACE FUNCTION public.update_product_info(p_product_id uuid, p_name text DEFAULT NULL::text, p_sku text DEFAULT NULL::text, p_category_id uuid DEFAULT NULL::uuid, p_price numeric DEFAULT NULL::numeric, p_cost_price numeric DEFAULT NULL::numeric, p_barcode text DEFAULT NULL::text, p_tax numeric DEFAULT NULL::numeric)
 RETURNS TABLE(id uuid, name text, sku text, category_id uuid, price numeric, cost_price numeric, barcode text, tax numeric, status public.product_status, updated_at timestamp with time zone)
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'extensions', 'pg_temp'
AS $function$
declare
  v_prod products;
  v_store stores;
  v_self employees;
begin
  set local row_security = off;

  -- Validar producto
  select * into v_prod from products where id = p_product_id;
  if not found then
    raise exception 'PRODUCT_NOT_FOUND';
  end if;

  -- Validar tienda
  select * into v_store from stores where id = v_prod.store_id;
  if not found then
    raise exception 'STORE_NOT_FOUND';
  end if;

  if not v_store.is_active then
    raise exception 'STORE_INACTIVE: Cannot edit product of inactive store';
  end if;

  -- Validar permisos
  v_self := app.current_employee_in_store(v_store.id);
  if v_self.role not in ('owner', 'admin') or not v_self.is_active then
    raise exception 'ACCESS_DENIED: Only active owner/admin can edit products';
  end if;

  -- Actualizar producto y devolver fila
  return query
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
  where id = p_product_id
  returning
    id, name, sku, category_id, price, cost_price, barcode, tax, status, updated_at;
end;
$function$
;

CREATE OR REPLACE FUNCTION public.update_sale_status_secure(p_store_id uuid, p_sale_id uuid, p_new_status public.sale_status, p_cash_register_id uuid, p_pin text DEFAULT NULL::text)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'extensions', 'pg_temp'
AS $function$
declare
  v_emp employees;
  v_sale sales;
  v_register cash_registers;
begin
  -- Obtener empleado autenticado en la tienda
  v_emp := app.current_employee_in_store(p_store_id);

  -- Verificar rol permitido
  if v_emp.role not in ('owner', 'admin', 'cashier') then
    raise exception 'Access denied: solo propietarios, administradores o cajeros pueden realizar esta acción';
  end if;

  -- Obtener la venta
  select * into v_sale
  from sales s
  where s.id = p_sale_id
    and s.store_id = p_store_id;

  if not found then
    raise exception 'Venta no encontrada';
  end if;

  -- Validar que no esté ya en el nuevo estado
  if v_sale.status = p_new_status then
    raise exception 'La venta ya tiene el estado %', p_new_status;
  end if;

  -- Validar la caja registradora
  select * into v_register
  from cash_registers cr
  where cr.id = p_cash_register_id
    and cr.store_id = p_store_id;

  if not found then
    raise exception 'Caja registradora no encontrada o no pertenece a esta tienda';
  end if;

  -- Validar PIN si se requiere
  if v_emp.requieres_pin_cash_register then
    if p_pin is null or length(trim(p_pin)) = 0 then
      raise exception 'Debe proporcionar un PIN para realizar esta acción';
    end if;

    if v_register.pin_hash is null then
      raise exception 'Esta caja no tiene un PIN configurado';
    end if;

    -- Validar el PIN usando crypt
    if not (crypt(p_pin, v_register.pin_hash) = v_register.pin_hash) then
      raise exception 'PIN incorrecto';
    end if;
  end if;

  -- Actualizar el estado de la venta
  update sales
  set status = p_new_status,
      updated_at = now()
  where id = p_sale_id;

end;
$function$
;

CREATE OR REPLACE FUNCTION public.update_subscription_status(p_provider_subscription_id text, p_status text DEFAULT 'canceled'::text, p_plan_id uuid DEFAULT NULL::uuid)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
begin
  update subscriptions
  set 
    status = p_status,
    plan_id = p_plan_id,
    canceled_at = case when p_status = 'canceled' then now() else canceled_at end,
    updated_at = now()
  where provider_subscription_id = p_provider_subscription_id;
end;
$function$
;

CREATE OR REPLACE FUNCTION public.upsert_stripe_subscription(p_provider text, p_provider_customer_id text, p_status text, p_business_id uuid DEFAULT NULL::uuid)
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'extensions', 'pg_temp'
AS $function$
declare
  v_business_id uuid;
  v_subscription_id uuid;
begin
  -- 1️⃣ Determinar el negocio asociado
  if p_business_id is not null then
    v_business_id := p_business_id;
  else
    select b.id
    into v_business_id
    from business b
    where b.auth_user_id = auth.uid()
    limit 1;

    if v_business_id is null then
      raise exception 'No se encontró un negocio asociado al usuario actual.';
    end if;
  end if;

  -- 2️⃣ Hacer UPSERT de la suscripción
  insert into subscriptions (
    business_id,
    provider,
    provider_customer_id,
    status,
    created_at,
    updated_at
  )
  values (
    v_business_id,
    p_provider,
    p_provider_customer_id,
    p_status,
    now(),
    now()
  )
  on conflict (business_id) do update
    set provider_customer_id = excluded.provider_customer_id,
        provider = excluded.provider,
        status = excluded.status,
        updated_at = now()
  returning id into v_subscription_id;

  -- 3️⃣ Retornar el id de la suscripción
  return v_subscription_id;
end;
$function$
;

CREATE OR REPLACE FUNCTION public.upsert_subscription_stripe(p_current_period_end timestamp with time zone, p_current_period_start timestamp with time zone, p_plan_id uuid, p_provider text, p_provider_customer_id text, p_provider_price_id text, p_provider_product_id text, p_provider_subscription_id text, p_provider_subscription_item_id text, p_status text, p_trial_start timestamp with time zone DEFAULT NULL::timestamp with time zone, p_trial_end timestamp with time zone DEFAULT NULL::timestamp with time zone, p_canceled_at timestamp with time zone DEFAULT NULL::timestamp with time zone, p_business_id uuid DEFAULT NULL::uuid)
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
  v_subscription_id uuid;
begin
  if p_business_id is null then
    raise exception '❌ Se requiere business_id para crear la suscripción.';
  end if;

  select id
  into v_subscription_id
  from subscriptions
  where business_id = p_business_id
  limit 1;

  if found then
    update subscriptions
    set
      provider_subscription_id = p_provider_subscription_id,
      provider_subscription_item_id = p_provider_subscription_item_id,
      provider_price_id = p_provider_price_id,
      provider_product_id = p_provider_product_id,
      status = p_status,
      trial_start = coalesce(p_trial_start, subscriptions.trial_start),
      trial_end   = coalesce(p_trial_end, subscriptions.trial_end),
      current_period_start = p_current_period_start,
      current_period_end   = p_current_period_end,
      canceled_at          = p_canceled_at,
      plan_id              = p_plan_id,
      updated_at           = now()
    where business_id = p_business_id
    returning id into v_subscription_id;

    raise notice '🔄 Suscripción actualizada: business_id=%, status=%',
      p_business_id, p_status;
  else
    insert into subscriptions (
      business_id,
      provider,
      provider_customer_id,
      provider_subscription_id,
      provider_subscription_item_id,
      provider_price_id,
      provider_product_id,
      status,
      trial_start,
      trial_end,
      current_period_start,
      current_period_end,
      canceled_at,
      plan_id,
      created_at
    )
    values (
      p_business_id,
      p_provider,
      p_provider_customer_id,
      p_provider_subscription_id,
      p_provider_subscription_item_id,
      p_provider_price_id,
      p_provider_product_id,
      p_status,
      p_trial_start,
      p_trial_end,
      p_current_period_start,
      p_current_period_end,
      p_canceled_at,
      p_plan_id,
      now()
    )
    returning id into v_subscription_id;

    raise notice '🆕 Nueva suscripción creada: business_id=%, status=%',
      p_business_id, p_status;
  end if;

  return v_subscription_id;
end;
$function$
;

grant delete on table "public"."business" to "anon";

grant insert on table "public"."business" to "anon";

grant references on table "public"."business" to "anon";

grant select on table "public"."business" to "anon";

grant trigger on table "public"."business" to "anon";

grant truncate on table "public"."business" to "anon";

grant update on table "public"."business" to "anon";

grant delete on table "public"."business" to "authenticated";

grant insert on table "public"."business" to "authenticated";

grant references on table "public"."business" to "authenticated";

grant select on table "public"."business" to "authenticated";

grant trigger on table "public"."business" to "authenticated";

grant truncate on table "public"."business" to "authenticated";

grant update on table "public"."business" to "authenticated";

grant delete on table "public"."business" to "service_role";

grant insert on table "public"."business" to "service_role";

grant references on table "public"."business" to "service_role";

grant select on table "public"."business" to "service_role";

grant trigger on table "public"."business" to "service_role";

grant truncate on table "public"."business" to "service_role";

grant update on table "public"."business" to "service_role";

grant delete on table "public"."cash_registers" to "anon";

grant insert on table "public"."cash_registers" to "anon";

grant references on table "public"."cash_registers" to "anon";

grant select on table "public"."cash_registers" to "anon";

grant trigger on table "public"."cash_registers" to "anon";

grant truncate on table "public"."cash_registers" to "anon";

grant update on table "public"."cash_registers" to "anon";

grant delete on table "public"."cash_registers" to "authenticated";

grant insert on table "public"."cash_registers" to "authenticated";

grant references on table "public"."cash_registers" to "authenticated";

grant select on table "public"."cash_registers" to "authenticated";

grant trigger on table "public"."cash_registers" to "authenticated";

grant truncate on table "public"."cash_registers" to "authenticated";

grant update on table "public"."cash_registers" to "authenticated";

grant delete on table "public"."cash_registers" to "service_role";

grant insert on table "public"."cash_registers" to "service_role";

grant references on table "public"."cash_registers" to "service_role";

grant select on table "public"."cash_registers" to "service_role";

grant trigger on table "public"."cash_registers" to "service_role";

grant truncate on table "public"."cash_registers" to "service_role";

grant update on table "public"."cash_registers" to "service_role";

grant delete on table "public"."cash_sessions" to "anon";

grant insert on table "public"."cash_sessions" to "anon";

grant references on table "public"."cash_sessions" to "anon";

grant select on table "public"."cash_sessions" to "anon";

grant trigger on table "public"."cash_sessions" to "anon";

grant truncate on table "public"."cash_sessions" to "anon";

grant update on table "public"."cash_sessions" to "anon";

grant delete on table "public"."cash_sessions" to "authenticated";

grant insert on table "public"."cash_sessions" to "authenticated";

grant references on table "public"."cash_sessions" to "authenticated";

grant select on table "public"."cash_sessions" to "authenticated";

grant trigger on table "public"."cash_sessions" to "authenticated";

grant truncate on table "public"."cash_sessions" to "authenticated";

grant update on table "public"."cash_sessions" to "authenticated";

grant delete on table "public"."cash_sessions" to "service_role";

grant insert on table "public"."cash_sessions" to "service_role";

grant references on table "public"."cash_sessions" to "service_role";

grant select on table "public"."cash_sessions" to "service_role";

grant trigger on table "public"."cash_sessions" to "service_role";

grant truncate on table "public"."cash_sessions" to "service_role";

grant update on table "public"."cash_sessions" to "service_role";

grant delete on table "public"."categories" to "anon";

grant insert on table "public"."categories" to "anon";

grant references on table "public"."categories" to "anon";

grant select on table "public"."categories" to "anon";

grant trigger on table "public"."categories" to "anon";

grant truncate on table "public"."categories" to "anon";

grant update on table "public"."categories" to "anon";

grant delete on table "public"."categories" to "authenticated";

grant insert on table "public"."categories" to "authenticated";

grant references on table "public"."categories" to "authenticated";

grant select on table "public"."categories" to "authenticated";

grant trigger on table "public"."categories" to "authenticated";

grant truncate on table "public"."categories" to "authenticated";

grant update on table "public"."categories" to "authenticated";

grant delete on table "public"."categories" to "service_role";

grant insert on table "public"."categories" to "service_role";

grant references on table "public"."categories" to "service_role";

grant select on table "public"."categories" to "service_role";

grant trigger on table "public"."categories" to "service_role";

grant truncate on table "public"."categories" to "service_role";

grant update on table "public"."categories" to "service_role";

grant delete on table "public"."employees" to "anon";

grant insert on table "public"."employees" to "anon";

grant references on table "public"."employees" to "anon";

grant select on table "public"."employees" to "anon";

grant trigger on table "public"."employees" to "anon";

grant truncate on table "public"."employees" to "anon";

grant update on table "public"."employees" to "anon";

grant delete on table "public"."employees" to "authenticated";

grant insert on table "public"."employees" to "authenticated";

grant references on table "public"."employees" to "authenticated";

grant select on table "public"."employees" to "authenticated";

grant trigger on table "public"."employees" to "authenticated";

grant truncate on table "public"."employees" to "authenticated";

grant update on table "public"."employees" to "authenticated";

grant delete on table "public"."employees" to "service_role";

grant insert on table "public"."employees" to "service_role";

grant references on table "public"."employees" to "service_role";

grant select on table "public"."employees" to "service_role";

grant trigger on table "public"."employees" to "service_role";

grant truncate on table "public"."employees" to "service_role";

grant update on table "public"."employees" to "service_role";

grant delete on table "public"."plans" to "anon";

grant insert on table "public"."plans" to "anon";

grant references on table "public"."plans" to "anon";

grant select on table "public"."plans" to "anon";

grant trigger on table "public"."plans" to "anon";

grant truncate on table "public"."plans" to "anon";

grant update on table "public"."plans" to "anon";

grant delete on table "public"."plans" to "authenticated";

grant insert on table "public"."plans" to "authenticated";

grant references on table "public"."plans" to "authenticated";

grant select on table "public"."plans" to "authenticated";

grant trigger on table "public"."plans" to "authenticated";

grant truncate on table "public"."plans" to "authenticated";

grant update on table "public"."plans" to "authenticated";

grant delete on table "public"."plans" to "service_role";

grant insert on table "public"."plans" to "service_role";

grant references on table "public"."plans" to "service_role";

grant select on table "public"."plans" to "service_role";

grant trigger on table "public"."plans" to "service_role";

grant truncate on table "public"."plans" to "service_role";

grant update on table "public"."plans" to "service_role";

grant delete on table "public"."products" to "anon";

grant insert on table "public"."products" to "anon";

grant references on table "public"."products" to "anon";

grant select on table "public"."products" to "anon";

grant trigger on table "public"."products" to "anon";

grant truncate on table "public"."products" to "anon";

grant update on table "public"."products" to "anon";

grant delete on table "public"."products" to "authenticated";

grant insert on table "public"."products" to "authenticated";

grant references on table "public"."products" to "authenticated";

grant select on table "public"."products" to "authenticated";

grant trigger on table "public"."products" to "authenticated";

grant truncate on table "public"."products" to "authenticated";

grant update on table "public"."products" to "authenticated";

grant delete on table "public"."products" to "service_role";

grant insert on table "public"."products" to "service_role";

grant references on table "public"."products" to "service_role";

grant select on table "public"."products" to "service_role";

grant trigger on table "public"."products" to "service_role";

grant truncate on table "public"."products" to "service_role";

grant update on table "public"."products" to "service_role";

grant delete on table "public"."sale_items" to "anon";

grant insert on table "public"."sale_items" to "anon";

grant references on table "public"."sale_items" to "anon";

grant select on table "public"."sale_items" to "anon";

grant trigger on table "public"."sale_items" to "anon";

grant truncate on table "public"."sale_items" to "anon";

grant update on table "public"."sale_items" to "anon";

grant delete on table "public"."sale_items" to "authenticated";

grant insert on table "public"."sale_items" to "authenticated";

grant references on table "public"."sale_items" to "authenticated";

grant select on table "public"."sale_items" to "authenticated";

grant trigger on table "public"."sale_items" to "authenticated";

grant truncate on table "public"."sale_items" to "authenticated";

grant update on table "public"."sale_items" to "authenticated";

grant delete on table "public"."sale_items" to "service_role";

grant insert on table "public"."sale_items" to "service_role";

grant references on table "public"."sale_items" to "service_role";

grant select on table "public"."sale_items" to "service_role";

grant trigger on table "public"."sale_items" to "service_role";

grant truncate on table "public"."sale_items" to "service_role";

grant update on table "public"."sale_items" to "service_role";

grant delete on table "public"."sales" to "anon";

grant insert on table "public"."sales" to "anon";

grant references on table "public"."sales" to "anon";

grant select on table "public"."sales" to "anon";

grant trigger on table "public"."sales" to "anon";

grant truncate on table "public"."sales" to "anon";

grant update on table "public"."sales" to "anon";

grant delete on table "public"."sales" to "authenticated";

grant insert on table "public"."sales" to "authenticated";

grant references on table "public"."sales" to "authenticated";

grant select on table "public"."sales" to "authenticated";

grant trigger on table "public"."sales" to "authenticated";

grant truncate on table "public"."sales" to "authenticated";

grant update on table "public"."sales" to "authenticated";

grant delete on table "public"."sales" to "service_role";

grant insert on table "public"."sales" to "service_role";

grant references on table "public"."sales" to "service_role";

grant select on table "public"."sales" to "service_role";

grant trigger on table "public"."sales" to "service_role";

grant truncate on table "public"."sales" to "service_role";

grant update on table "public"."sales" to "service_role";

grant delete on table "public"."stock_items" to "anon";

grant insert on table "public"."stock_items" to "anon";

grant references on table "public"."stock_items" to "anon";

grant select on table "public"."stock_items" to "anon";

grant trigger on table "public"."stock_items" to "anon";

grant truncate on table "public"."stock_items" to "anon";

grant update on table "public"."stock_items" to "anon";

grant delete on table "public"."stock_items" to "authenticated";

grant insert on table "public"."stock_items" to "authenticated";

grant references on table "public"."stock_items" to "authenticated";

grant select on table "public"."stock_items" to "authenticated";

grant trigger on table "public"."stock_items" to "authenticated";

grant truncate on table "public"."stock_items" to "authenticated";

grant update on table "public"."stock_items" to "authenticated";

grant delete on table "public"."stock_items" to "service_role";

grant insert on table "public"."stock_items" to "service_role";

grant references on table "public"."stock_items" to "service_role";

grant select on table "public"."stock_items" to "service_role";

grant trigger on table "public"."stock_items" to "service_role";

grant truncate on table "public"."stock_items" to "service_role";

grant update on table "public"."stock_items" to "service_role";

grant delete on table "public"."stock_movements" to "anon";

grant insert on table "public"."stock_movements" to "anon";

grant references on table "public"."stock_movements" to "anon";

grant select on table "public"."stock_movements" to "anon";

grant trigger on table "public"."stock_movements" to "anon";

grant truncate on table "public"."stock_movements" to "anon";

grant update on table "public"."stock_movements" to "anon";

grant delete on table "public"."stock_movements" to "authenticated";

grant insert on table "public"."stock_movements" to "authenticated";

grant references on table "public"."stock_movements" to "authenticated";

grant select on table "public"."stock_movements" to "authenticated";

grant trigger on table "public"."stock_movements" to "authenticated";

grant truncate on table "public"."stock_movements" to "authenticated";

grant update on table "public"."stock_movements" to "authenticated";

grant delete on table "public"."stock_movements" to "service_role";

grant insert on table "public"."stock_movements" to "service_role";

grant references on table "public"."stock_movements" to "service_role";

grant select on table "public"."stock_movements" to "service_role";

grant trigger on table "public"."stock_movements" to "service_role";

grant truncate on table "public"."stock_movements" to "service_role";

grant update on table "public"."stock_movements" to "service_role";

grant delete on table "public"."stores" to "anon";

grant insert on table "public"."stores" to "anon";

grant references on table "public"."stores" to "anon";

grant select on table "public"."stores" to "anon";

grant trigger on table "public"."stores" to "anon";

grant truncate on table "public"."stores" to "anon";

grant update on table "public"."stores" to "anon";

grant delete on table "public"."stores" to "authenticated";

grant insert on table "public"."stores" to "authenticated";

grant references on table "public"."stores" to "authenticated";

grant select on table "public"."stores" to "authenticated";

grant trigger on table "public"."stores" to "authenticated";

grant truncate on table "public"."stores" to "authenticated";

grant update on table "public"."stores" to "authenticated";

grant delete on table "public"."stores" to "service_role";

grant insert on table "public"."stores" to "service_role";

grant references on table "public"."stores" to "service_role";

grant select on table "public"."stores" to "service_role";

grant trigger on table "public"."stores" to "service_role";

grant truncate on table "public"."stores" to "service_role";

grant update on table "public"."stores" to "service_role";

grant delete on table "public"."subscription_history" to "anon";

grant insert on table "public"."subscription_history" to "anon";

grant references on table "public"."subscription_history" to "anon";

grant select on table "public"."subscription_history" to "anon";

grant trigger on table "public"."subscription_history" to "anon";

grant truncate on table "public"."subscription_history" to "anon";

grant update on table "public"."subscription_history" to "anon";

grant delete on table "public"."subscription_history" to "authenticated";

grant insert on table "public"."subscription_history" to "authenticated";

grant references on table "public"."subscription_history" to "authenticated";

grant select on table "public"."subscription_history" to "authenticated";

grant trigger on table "public"."subscription_history" to "authenticated";

grant truncate on table "public"."subscription_history" to "authenticated";

grant update on table "public"."subscription_history" to "authenticated";

grant delete on table "public"."subscription_history" to "service_role";

grant insert on table "public"."subscription_history" to "service_role";

grant references on table "public"."subscription_history" to "service_role";

grant select on table "public"."subscription_history" to "service_role";

grant trigger on table "public"."subscription_history" to "service_role";

grant truncate on table "public"."subscription_history" to "service_role";

grant update on table "public"."subscription_history" to "service_role";

grant delete on table "public"."subscriptions" to "anon";

grant insert on table "public"."subscriptions" to "anon";

grant references on table "public"."subscriptions" to "anon";

grant select on table "public"."subscriptions" to "anon";

grant trigger on table "public"."subscriptions" to "anon";

grant truncate on table "public"."subscriptions" to "anon";

grant update on table "public"."subscriptions" to "anon";

grant delete on table "public"."subscriptions" to "authenticated";

grant insert on table "public"."subscriptions" to "authenticated";

grant references on table "public"."subscriptions" to "authenticated";

grant select on table "public"."subscriptions" to "authenticated";

grant trigger on table "public"."subscriptions" to "authenticated";

grant truncate on table "public"."subscriptions" to "authenticated";

grant update on table "public"."subscriptions" to "authenticated";

grant delete on table "public"."subscriptions" to "service_role";

grant insert on table "public"."subscriptions" to "service_role";

grant references on table "public"."subscriptions" to "service_role";

grant select on table "public"."subscriptions" to "service_role";

grant trigger on table "public"."subscriptions" to "service_role";

grant truncate on table "public"."subscriptions" to "service_role";

grant update on table "public"."subscriptions" to "service_role";


  create policy "sel_business_owner"
  on "public"."business"
  as permissive
  for select
  to public
using ((auth_user_id = auth.uid()));



  create policy "sel_cash_registers_store"
  on "public"."cash_registers"
  as permissive
  for select
  to public
using ((EXISTS ( SELECT 1
   FROM public.employees e
  WHERE ((e.store_id = cash_registers.store_id) AND (e.auth_user_id = auth.uid()) AND e.is_active))));



  create policy "sel_cash_sessions_store"
  on "public"."cash_sessions"
  as permissive
  for select
  to public
using ((EXISTS ( SELECT 1
   FROM public.employees e
  WHERE ((e.store_id = cash_sessions.store_id) AND (e.auth_user_id = auth.uid()) AND e.is_active))));



  create policy "sel_categories_store"
  on "public"."categories"
  as permissive
  for select
  to public
using ((EXISTS ( SELECT 1
   FROM public.employees e
  WHERE ((e.store_id = categories.store_id) AND (e.auth_user_id = auth.uid()) AND e.is_active))));



  create policy "sel_employees_same_business"
  on "public"."employees"
  as permissive
  for select
  to public
using ((EXISTS ( SELECT 1
   FROM public.employees e
  WHERE ((e.business_id = employees.business_id) AND (e.auth_user_id = auth.uid()) AND e.is_active))));



  create policy "sel_products_store"
  on "public"."products"
  as permissive
  for select
  to public
using ((EXISTS ( SELECT 1
   FROM public.employees e
  WHERE ((e.store_id = products.store_id) AND (e.auth_user_id = auth.uid()) AND e.is_active))));



  create policy "sel_sale_items_store"
  on "public"."sale_items"
  as permissive
  for select
  to public
using ((EXISTS ( SELECT 1
   FROM public.employees e
  WHERE ((e.store_id = sale_items.store_id) AND (e.auth_user_id = auth.uid()) AND e.is_active))));



  create policy "sel_stock_items_store"
  on "public"."stock_items"
  as permissive
  for select
  to public
using ((EXISTS ( SELECT 1
   FROM public.employees e
  WHERE ((e.store_id = stock_items.store_id) AND (e.auth_user_id = auth.uid()) AND e.is_active))));



  create policy "sel_stock_movs_store"
  on "public"."stock_movements"
  as permissive
  for select
  to public
using ((EXISTS ( SELECT 1
   FROM public.employees e
  WHERE ((e.store_id = stock_movements.store_id) AND (e.auth_user_id = auth.uid()) AND e.is_active))));



  create policy "sel_stores_same_business"
  on "public"."stores"
  as permissive
  for select
  to public
using ((EXISTS ( SELECT 1
   FROM public.employees e
  WHERE ((e.business_id = stores.business_id) AND (e.auth_user_id = auth.uid()) AND e.is_active))));


CREATE TRIGGER tg_touch_cash_registers BEFORE UPDATE ON public.cash_registers FOR EACH ROW EXECUTE FUNCTION app.touch_updated_at();

CREATE TRIGGER tg_touch_cash_sessions BEFORE UPDATE ON public.cash_sessions FOR EACH ROW EXECUTE FUNCTION app.touch_updated_at();

CREATE TRIGGER tg_touch_employees BEFORE UPDATE ON public.employees FOR EACH ROW EXECUTE FUNCTION app.touch_updated_at();

CREATE TRIGGER tg_touch_products BEFORE UPDATE ON public.products FOR EACH ROW EXECUTE FUNCTION app.touch_updated_at();

CREATE TRIGGER tg_touch_sales BEFORE UPDATE ON public.sales FOR EACH ROW EXECUTE FUNCTION app.touch_updated_at();

CREATE TRIGGER tg_apply_stock_movement AFTER INSERT ON public.stock_movements FOR EACH ROW EXECUTE FUNCTION app.apply_stock_movement();

CREATE TRIGGER tg_touch_stores BEFORE UPDATE ON public.stores FOR EACH ROW EXECUTE FUNCTION app.touch_updated_at();

CREATE TRIGGER tr_log_subscription_change BEFORE UPDATE ON public.subscriptions FOR EACH ROW EXECUTE FUNCTION public.log_subscription_change();

CREATE TRIGGER trg_handle_monthly_plan_change BEFORE UPDATE ON public.subscriptions FOR EACH ROW WHEN ((new.provider_price_id IS DISTINCT FROM old.provider_price_id)) EXECUTE FUNCTION public.handle_monthly_plan_change();


