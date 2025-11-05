create extension if not exists "uuid-ossp";

do $$
begin
  if not exists (select 1 from pg_type where typname = 'employee_role') then
    create type employee_role as enum ('owner','admin','cashier');
  end if;

  if not exists (select 1 from pg_type where typname = 'product_status') then
    create type product_status as enum ('active','inactive');
  end if;

  if not exists (select 1 from pg_type where typname = 'cash_session_status') then
    create type cash_session_status as enum ('open','closed');
  end if;

  if not exists (select 1 from pg_type where typname = 'sale_status') then
    create type sale_status as enum ('draft','completed','canceled', 'returned');
  end if;

  if not exists (select 1 from pg_type where typname = 'movement_type') then
    create type movement_type as enum ('in','out','adjust');
  end if;

  if not exists (select 1 from pg_type where typname = 'payment_method') then
    create type payment_method as enum ('cash','card','mixed');
  end if;
end$$;
