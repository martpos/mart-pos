drop trigger if exists tg_touch_stores on stores;
create trigger tg_touch_stores
before update on stores
for each row
execute function app.touch_updated_at();

drop trigger if exists tg_touch_employees on employees;
create trigger tg_touch_employees
before update on employees
for each row
execute function app.touch_updated_at();

drop trigger if exists tg_touch_products on products;
create trigger tg_touch_products
before update on products
for each row
execute function app.touch_updated_at();

drop trigger if exists tg_touch_cash_registers on cash_registers;
create trigger tg_touch_cash_registers
before update on cash_registers
for each row
execute function app.touch_updated_at();

drop trigger if exists tg_touch_cash_sessions on cash_sessions;
create trigger tg_touch_cash_sessions
before update on cash_sessions
for each row
execute function app.touch_updated_at();

drop trigger if exists tg_touch_sales on sales;
create trigger tg_touch_sales
before update on sales
for each row
execute function app.touch_updated_at();

drop trigger if exists tg_apply_stock_movement on stock_movements;
create trigger tg_apply_stock_movement
after insert on stock_movements
for each row
execute function app.apply_stock_movement();

create or replace function log_subscription_change()
returns trigger as $$
begin
  if old.plan_id is distinct from new.plan_id or old.status is distinct from new.status then

    new.last_plan_id := old.plan_id;
    new.last_status := old.status;

    if new.status = 'free' and old.status in ('active','trialing') then
      new.last_canceled_at := now();
    end if;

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
$$ language plpgsql;

drop trigger if exists tr_log_subscription_change on subscriptions;
create trigger tr_log_subscription_change
before update on subscriptions
for each row
execute function log_subscription_change();

create or replace function handle_monthly_plan_change()
returns trigger as $$
declare
  current_month int := extract(month from now());
  current_year int := extract(year from now());
begin
  if new.provider_price_id is distinct from old.provider_price_id then
    if old.last_change_month = current_month and old.last_change_year = current_year then
      new.monthly_changes := coalesce(old.monthly_changes, 0) + 1;
    else
      new.monthly_changes := 1;
      new.last_change_month := current_month;
      new.last_change_year := current_year;
    end if;

    new.last_changed_at := now();
  end if;

  new.updated_at := now();
  return new;
end;
$$ language plpgsql;



drop trigger if exists trg_handle_monthly_plan_change on subscriptions;
create trigger trg_handle_monthly_plan_change
before update on subscriptions
for each row
when (new.provider_price_id is distinct from old.provider_price_id)
execute function handle_monthly_plan_change();


