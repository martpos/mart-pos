-- Canonical RPC: create credit-note draft from a validated invoice.

drop function if exists public.fiscal_create_credit_note_draft(uuid, uuid, text, public.fiscal_env);

create or replace function public.fiscal_create_credit_note_draft(
  p_store_id uuid,
  p_electronic_invoice_id uuid,
  p_correction_concept_code text,
  p_environment public.fiscal_env default 'sandbox'
) returns uuid
language plpgsql
security definer
set search_path = 'public', 'extensions', 'pg_temp'
as $$
declare
  v_invoice public.electronic_invoices;
  v_range public.store_numbering_ranges;
  v_note_id uuid;
  v_reference_code text;
  v_idx integer := 0;
  r_item public.electronic_invoice_items;
begin
  if p_store_id is null
     or p_electronic_invoice_id is null
     or p_correction_concept_code is null then
    raise exception 'BAD_REQUEST';
  end if;

  set local row_security = off;

  select *
    into v_invoice
  from public.electronic_invoices
  where id = p_electronic_invoice_id
    and store_id = p_store_id
  limit 1;

  if not found then
    raise exception 'FISCAL_INVOICE_NOT_FOUND';
  end if;

  if v_invoice.status <> 'validated' then
    raise exception 'FISCAL_INVOICE_NOT_VALIDATED';
  end if;

  v_range := public.fiscal_get_active_numbering_range(
    p_store_id,
    p_environment,
    '22'
  );

  v_reference_code := 'NC-' || p_electronic_invoice_id::text || '-' || extract(epoch from now())::bigint::text;

  insert into public.electronic_credit_notes (
    store_id,
    electronic_invoice_id,
    provider,
    environment,
    status,
    numbering_range_id,
    correction_concept_code,
    customization_id,
    bill_id,
    reference_code,
    payment_method_code,
    issue_date,
    customer_snapshot,
    company_snapshot,
    totals_snapshot
  )
  values (
    p_store_id,
    p_electronic_invoice_id,
    'factus',
    p_environment,
    'draft',
    v_range.factus_numbering_range_id,
    p_correction_concept_code,
    '20',
    v_invoice.factus_bill_id,
    v_reference_code,
    coalesce(v_invoice.payment_method_code, '10'),
    current_date,
    v_invoice.customer_snapshot,
    v_invoice.company_snapshot,
    v_invoice.totals_snapshot
  )
  returning id into v_note_id;

  for r_item in
    select *
    from public.electronic_invoice_items
    where electronic_invoice_id = p_electronic_invoice_id
    order by line_index
  loop
    v_idx := v_idx + 1;

    insert into public.electronic_credit_note_items (
      electronic_credit_note_id,
      electronic_invoice_item_id,
      line_index,
      quantity,
      unit_measure_id,
      price,
      discount_rate,
      discount_amount,
      tax_rate,
      tax_amount,
      total_amount,
      description,
      code_reference,
      standard_code_id,
      standard_code,
      is_excluded,
      tribute_id,
      withholding_taxes,
      raw_payload
    )
    values (
      v_note_id,
      r_item.id,
      v_idx,
      r_item.quantity,
      r_item.unit_measure_id,
      r_item.price,
      r_item.discount_rate,
      r_item.discount_amount,
      r_item.tax_rate,
      r_item.tax_amount,
      r_item.total_amount,
      r_item.description,
      r_item.code_reference,
      r_item.standard_code_id,
      r_item.standard_code,
      r_item.is_excluded,
      r_item.tribute_id,
      r_item.withholding_taxes,
      r_item.raw_payload
    );
  end loop;

  return v_note_id;
end;
$$;

revoke all on function public.fiscal_create_credit_note_draft(uuid, uuid, text, public.fiscal_env) from public;
grant execute on function public.fiscal_create_credit_note_draft(uuid, uuid, text, public.fiscal_env) to service_role;
-- Canonical RPC: create invoice draft from an existing sale and freeze invoice lines.

drop function if exists public.fiscal_create_invoice_draft(uuid, uuid, public.fiscal_env);

create or replace function public.fiscal_create_invoice_draft(
  p_store_id uuid,
  p_sale_id uuid,
  p_environment public.fiscal_env default 'sandbox'
) returns uuid
language plpgsql
security definer
set search_path = 'public', 'extensions', 'pg_temp'
as $$
declare
  v_sale public.sales;
  v_customer public.customers;
  v_profile public.store_fiscal_profiles;
  v_range public.store_numbering_ranges;
  v_invoice_id uuid;
  v_reference_code text;
  v_idx integer := 0;
  v_line_extension_amount numeric(14,4);
  v_total_amount numeric(14,4);
  r_item record;
begin
  if p_store_id is null or p_sale_id is null then
    raise exception 'BAD_REQUEST';
  end if;

  set local row_security = off;

  select s.*
    into v_sale
  from public.sales s
  where s.id = p_sale_id
    and s.store_id = p_store_id
  limit 1;

  if not found then
    raise exception 'FISCAL_SALE_NOT_FOUND';
  end if;

  if exists (
    select 1
    from public.electronic_invoices ei
    where ei.sale_id = p_sale_id
  ) then
    raise exception 'FISCAL_INVOICE_ALREADY_EXISTS_FOR_SALE';
  end if;

  select *
    into v_profile
  from public.store_fiscal_profiles
  where store_id = p_store_id
    and environment = p_environment
    and enabled = true
  limit 1;

  if not found then
    raise exception 'FISCAL_PROFILE_NOT_FOUND';
  end if;

  if v_sale.customer_id is not null then
    select *
      into v_customer
    from public.customers c
    where c.id = v_sale.customer_id
      and c.store_id = p_store_id
    limit 1;
  end if;

  v_range := public.fiscal_get_active_numbering_range(
    p_store_id,
    p_environment,
    '21'
  );

  v_reference_code := 'SALE-' || p_sale_id::text;

  insert into public.electronic_invoices (
    store_id,
    sale_id,
    provider,
    environment,
    status,
    numbering_range_id,
    document_code,
    operation_type,
    reference_code,
    issue_date,
    payment_form,
    payment_method_code,
    customer_snapshot,
    company_snapshot,
    totals_snapshot,
    sale_snapshot
  )
  values (
    p_store_id,
    p_sale_id,
    'factus',
    p_environment,
    'draft',
    v_range.factus_numbering_range_id,
    '01',
    '10',
    v_reference_code,
    current_date,
    '1',
    '10',
    jsonb_build_object(
      'id', v_customer.id,
      'identification', coalesce(v_customer.document_number, v_customer.document_id, '222222222222'),
      'dv', v_customer.dv,
      'company', coalesce(v_customer.legal_name, v_customer.full_name, ''),
      'trade_name', coalesce(v_customer.trade_name, ''),
      'names', coalesce(v_customer.legal_name, v_customer.full_name, 'Consumidor final'),
      'address', coalesce(v_customer.address, 'NA'),
      'email', coalesce(v_customer.billing_email, v_customer.email, v_profile.email, 'na@example.com'),
      'phone', coalesce(v_customer.billing_phone, v_customer.phone, v_profile.phone, '0000000000'),
      'legal_organization_id', coalesce(v_customer.organization_type_id, 2),
      'tribute_id', coalesce(v_customer.tribute_id, 21),
      'identification_document_id',
        coalesce(
          case
            when v_customer.document_type_code ~ '^[0-9]+$' then v_customer.document_type_code::integer
            else null
          end,
          3
        ),
      'municipality_id', coalesce(v_customer.municipality_id, v_profile.municipality_id)
    ),
    jsonb_build_object(
      'store_id', v_profile.store_id,
      'legal_name', v_profile.legal_name,
      'commercial_name', v_profile.commercial_name,
      'nit', v_profile.nit,
      'dv', v_profile.dv,
      'email', v_profile.email,
      'phone', v_profile.phone,
      'address', v_profile.address,
      'municipality_id', v_profile.municipality_id,
      'tribute_id', v_profile.tribute_id,
      'organization_type_id', v_profile.organization_type_id,
      'identification_document_id', v_profile.identification_document_id,
      'responsibilities', v_profile.responsibilities
    ),
    jsonb_build_object(
      'subtotal', v_sale.subtotal,
      'tax_total', v_sale.tax_total,
      'discount_total', v_sale.discount_total,
      'total', v_sale.grand_total
    ),
    to_jsonb(v_sale)
  )
  returning id into v_invoice_id;

  for r_item in
    select
      si.*,
      p.name as product_name,
      p.sku as product_sku,
      p.tax as product_tax
    from public.sale_items si
    left join public.products p on p.id = si.product_id
    where si.sale_id = p_sale_id
    order by si.created_at, si.id
  loop
    v_idx := v_idx + 1;

    v_line_extension_amount := (r_item.quantity * r_item.unit_price) - coalesce(r_item.discount_amount, 0);
    v_total_amount := v_line_extension_amount + coalesce(r_item.tax_amount, 0);

    insert into public.electronic_invoice_items (
      electronic_invoice_id,
      sale_item_id,
      product_id,
      line_index,
      quantity,
      unit_measure_id,
      price,
      discount_rate,
      discount_amount,
      tax_rate,
      tax_amount,
      line_extension_amount,
      total_amount,
      description,
      code_reference,
      standard_code_id,
      standard_code,
      is_excluded,
      tribute_id,
      raw_payload
    )
    values (
      v_invoice_id,
      r_item.id,
      r_item.product_id,
      v_idx,
      r_item.quantity,
      70,
      r_item.unit_price,
      0,
      coalesce(r_item.discount_amount, 0),
      coalesce(r_item.product_tax, 0),
      coalesce(r_item.tax_amount, 0),
      coalesce(v_line_extension_amount, 0),
      coalesce(v_total_amount, 0),
      coalesce(r_item.name, r_item.product_name, 'Item'),
      coalesce(r_item.product_sku, 'SKU-' || v_idx::text),
      1,
      null,
      false,
      case when coalesce(r_item.tax_amount, 0) > 0 then 18 else 21 end,
      to_jsonb(r_item)
    );
  end loop;

  insert into public.electronic_invoice_events (
    electronic_invoice_id,
    event_type,
    status_before,
    status_after,
    message
  )
  values (
    v_invoice_id,
    'draft_created',
    null,
    'draft',
    'Invoice draft created from sale'
  );

  return v_invoice_id;
end;
$$;

revoke all on function public.fiscal_create_invoice_draft(uuid, uuid, public.fiscal_env) from public;
grant execute on function public.fiscal_create_invoice_draft(uuid, uuid, public.fiscal_env) to service_role;
-- Canonical RPC: fetch active numbering range for store/environment/document type.

drop function if exists public.fiscal_get_active_numbering_range(uuid, public.fiscal_env, text);

create or replace function public.fiscal_get_active_numbering_range(
  p_store_id uuid,
  p_environment public.fiscal_env,
  p_document_type_code text
) returns public.store_numbering_ranges
language plpgsql
security definer
set search_path = 'public', 'extensions', 'pg_temp'
as $$
declare
  v_row public.store_numbering_ranges;
begin
  if p_store_id is null or p_environment is null or p_document_type_code is null then
    raise exception 'BAD_REQUEST';
  end if;

  set local row_security = off;

  select *
    into v_row
  from public.store_numbering_ranges
  where store_id = p_store_id
    and environment = p_environment
    and document_type_code = p_document_type_code
    and is_active = true
  order by valid_until nulls last, created_at desc
  limit 1;

  if not found then
    raise exception 'FISCAL_NUMBERING_RANGE_NOT_FOUND';
  end if;

  return v_row;
end;
$$;

revoke all on function public.fiscal_get_active_numbering_range(uuid, public.fiscal_env, text) from public;
grant execute on function public.fiscal_get_active_numbering_range(uuid, public.fiscal_env, text) to service_role;
-- Canonical RPC: mark credit note as failed in Factus flow.

drop function if exists public.fiscal_mark_credit_note_failed(uuid, text, text, jsonb);

create or replace function public.fiscal_mark_credit_note_failed(
  p_credit_note_id uuid,
  p_error_code text,
  p_error_message text,
  p_response_payload jsonb default null
) returns void
language plpgsql
security definer
set search_path = 'public', 'extensions', 'pg_temp'
as $$
begin
  if p_credit_note_id is null then
    raise exception 'BAD_REQUEST';
  end if;

  set local row_security = off;

  update public.electronic_credit_notes
  set
    status = 'failed',
    error_code = p_error_code,
    error_message = p_error_message,
    response_payload = coalesce(p_response_payload, response_payload)
  where id = p_credit_note_id;

  if not found then
    raise exception 'FISCAL_CREDIT_NOTE_NOT_FOUND';
  end if;
end;
$$;

revoke all on function public.fiscal_mark_credit_note_failed(uuid, text, text, jsonb) from public;
grant execute on function public.fiscal_mark_credit_note_failed(uuid, text, text, jsonb) to service_role;
-- Canonical RPC: mark credit note as submitted to Factus.

drop function if exists public.fiscal_mark_credit_note_submitted(uuid, jsonb);

create or replace function public.fiscal_mark_credit_note_submitted(
  p_credit_note_id uuid,
  p_request_payload jsonb
) returns void
language plpgsql
security definer
set search_path = 'public', 'extensions', 'pg_temp'
as $$
begin
  if p_credit_note_id is null then
    raise exception 'BAD_REQUEST';
  end if;

  set local row_security = off;

  update public.electronic_credit_notes
  set
    status = 'submitted',
    request_payload = p_request_payload,
    attempt_count = attempt_count + 1,
    last_attempt_at = now()
  where id = p_credit_note_id;

  if not found then
    raise exception 'FISCAL_CREDIT_NOTE_NOT_FOUND';
  end if;
end;
$$;

revoke all on function public.fiscal_mark_credit_note_submitted(uuid, jsonb) from public;
grant execute on function public.fiscal_mark_credit_note_submitted(uuid, jsonb) to service_role;
-- Canonical RPC: mark credit note as validated by Factus.

drop function if exists public.fiscal_mark_credit_note_validated(uuid, jsonb, bigint, text, text, text, text);

create or replace function public.fiscal_mark_credit_note_validated(
  p_credit_note_id uuid,
  p_response_payload jsonb,
  p_factus_credit_note_id bigint,
  p_credit_note_number text,
  p_cude text,
  p_pdf_url text default null,
  p_xml_url text default null
) returns void
language plpgsql
security definer
set search_path = 'public', 'extensions', 'pg_temp'
as $$
begin
  if p_credit_note_id is null then
    raise exception 'BAD_REQUEST';
  end if;

  set local row_security = off;

  update public.electronic_credit_notes
  set
    status = 'validated',
    response_payload = p_response_payload,
    factus_credit_note_id = p_factus_credit_note_id,
    credit_note_number = p_credit_note_number,
    cude = p_cude,
    pdf_url = coalesce(p_pdf_url, pdf_url),
    xml_url = coalesce(p_xml_url, xml_url),
    validated_at = now(),
    error_code = null,
    error_message = null
  where id = p_credit_note_id;

  if not found then
    raise exception 'FISCAL_CREDIT_NOTE_NOT_FOUND';
  end if;
end;
$$;

revoke all on function public.fiscal_mark_credit_note_validated(uuid, jsonb, bigint, text, text, text, text) from public;
grant execute on function public.fiscal_mark_credit_note_validated(uuid, jsonb, bigint, text, text, text, text) to service_role;
-- Canonical RPC: mark invoice as failed in Factus flow.

drop function if exists public.fiscal_mark_invoice_failed(uuid, text, text, jsonb);

create or replace function public.fiscal_mark_invoice_failed(
  p_invoice_id uuid,
  p_error_code text,
  p_error_message text,
  p_response_payload jsonb default null
) returns void
language plpgsql
security definer
set search_path = 'public', 'extensions', 'pg_temp'
as $$
declare
  v_prev public.fiscal_doc_status;
begin
  if p_invoice_id is null then
    raise exception 'BAD_REQUEST';
  end if;

  set local row_security = off;

  select status
    into v_prev
  from public.electronic_invoices
  where id = p_invoice_id
  limit 1;

  if not found then
    raise exception 'FISCAL_INVOICE_NOT_FOUND';
  end if;

  update public.electronic_invoices
  set
    status = 'failed',
    error_code = p_error_code,
    error_message = p_error_message,
    response_payload = coalesce(p_response_payload, response_payload)
  where id = p_invoice_id;

  insert into public.electronic_invoice_events (
    electronic_invoice_id,
    event_type,
    status_before,
    status_after,
    response_payload,
    message
  )
  values (
    p_invoice_id,
    'factus_error',
    v_prev,
    'failed',
    p_response_payload,
    p_error_message
  );
end;
$$;

revoke all on function public.fiscal_mark_invoice_failed(uuid, text, text, jsonb) from public;
grant execute on function public.fiscal_mark_invoice_failed(uuid, text, text, jsonb) to service_role;
-- Canonical RPC: mark invoice as submitted to Factus.

drop function if exists public.fiscal_mark_invoice_submitted(uuid, jsonb);

create or replace function public.fiscal_mark_invoice_submitted(
  p_invoice_id uuid,
  p_request_payload jsonb
) returns void
language plpgsql
security definer
set search_path = 'public', 'extensions', 'pg_temp'
as $$
declare
  v_prev public.fiscal_doc_status;
begin
  if p_invoice_id is null then
    raise exception 'BAD_REQUEST';
  end if;

  set local row_security = off;

  select status
    into v_prev
  from public.electronic_invoices
  where id = p_invoice_id
  limit 1;

  if not found then
    raise exception 'FISCAL_INVOICE_NOT_FOUND';
  end if;

  update public.electronic_invoices
  set
    status = 'submitted',
    request_payload = p_request_payload,
    attempt_count = attempt_count + 1,
    last_attempt_at = now()
  where id = p_invoice_id;

  insert into public.electronic_invoice_events (
    electronic_invoice_id,
    event_type,
    status_before,
    status_after,
    request_payload,
    message
  )
  values (
    p_invoice_id,
    'submitted_to_factus',
    v_prev,
    'submitted',
    p_request_payload,
    'Invoice submitted to Factus'
  );
end;
$$;

revoke all on function public.fiscal_mark_invoice_submitted(uuid, jsonb) from public;
grant execute on function public.fiscal_mark_invoice_submitted(uuid, jsonb) to service_role;
-- Canonical RPC: mark invoice as validated by Factus.

drop function if exists public.fiscal_mark_invoice_validated(uuid, jsonb, bigint, text, text, text, text);

create or replace function public.fiscal_mark_invoice_validated(
  p_invoice_id uuid,
  p_response_payload jsonb,
  p_factus_bill_id bigint,
  p_invoice_number text,
  p_cufe text,
  p_pdf_url text default null,
  p_xml_url text default null
) returns void
language plpgsql
security definer
set search_path = 'public', 'extensions', 'pg_temp'
as $$
declare
  v_prev public.fiscal_doc_status;
begin
  if p_invoice_id is null then
    raise exception 'BAD_REQUEST';
  end if;

  set local row_security = off;

  select status
    into v_prev
  from public.electronic_invoices
  where id = p_invoice_id
  limit 1;

  if not found then
    raise exception 'FISCAL_INVOICE_NOT_FOUND';
  end if;

  update public.electronic_invoices
  set
    status = 'validated',
    response_payload = p_response_payload,
    factus_bill_id = p_factus_bill_id,
    invoice_number = p_invoice_number,
    cufe = p_cufe,
    pdf_url = coalesce(p_pdf_url, pdf_url),
    xml_url = coalesce(p_xml_url, xml_url),
    validated_at = now(),
    issue_date = coalesce(issue_date, current_date),
    error_code = null,
    error_message = null
  where id = p_invoice_id;

  insert into public.electronic_invoice_events (
    electronic_invoice_id,
    event_type,
    status_before,
    status_after,
    response_payload,
    message
  )
  values (
    p_invoice_id,
    'validated_by_factus',
    v_prev,
    'validated',
    p_response_payload,
    'Invoice validated'
  );
end;
$$;

revoke all on function public.fiscal_mark_invoice_validated(uuid, jsonb, bigint, text, text, text, text) from public;
grant execute on function public.fiscal_mark_invoice_validated(uuid, jsonb, bigint, text, text, text, text) to service_role;
-- Canonical table definitions: Colombia fiscal module for Factus integration.

create table if not exists public.store_fiscal_profiles (
  id uuid primary key default extensions.uuid_generate_v4(),
  store_id uuid not null unique,
  provider public.fiscal_provider not null default 'factus',
  country_code text not null default 'CO',
  environment public.fiscal_env not null default 'sandbox',
  legal_name text not null,
  commercial_name text,
  nit text not null,
  dv text,
  email text,
  phone text,
  address text not null,
  municipality_id integer not null,
  tribute_id integer not null,
  organization_type_id integer not null,
  identification_document_id integer not null,
  responsibilities jsonb not null default '[]'::jsonb,
  enabled boolean not null default true,
  sandbox_enabled boolean not null default true,
  production_enabled boolean not null default false,
  settings jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint store_fiscal_profiles_store_id_fkey
    foreign key (store_id) references public.stores(id) on delete cascade
);

create index if not exists idx_store_fiscal_profiles_store_id
  on public.store_fiscal_profiles(store_id);

create table if not exists public.store_numbering_ranges (
  id uuid primary key default extensions.uuid_generate_v4(),
  store_id uuid not null,
  provider public.fiscal_provider not null default 'factus',
  environment public.fiscal_env not null,
  factus_numbering_range_id bigint not null,
  document_type_code text not null,
  prefix text,
  from_number bigint,
  to_number bigint,
  current_number bigint,
  resolution_number text,
  technical_key text,
  valid_from date,
  valid_until date,
  is_active boolean not null default true,
  raw_data jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint store_numbering_ranges_store_id_fkey
    foreign key (store_id) references public.stores(id) on delete cascade,
  constraint store_numbering_ranges_store_env_range_key
    unique (store_id, environment, factus_numbering_range_id)
);

create index if not exists idx_store_numbering_ranges_store_doc
  on public.store_numbering_ranges(store_id, environment, document_type_code, is_active);

create table if not exists public.electronic_invoices (
  id uuid primary key default extensions.uuid_generate_v4(),
  store_id uuid not null,
  sale_id uuid not null unique,
  provider public.fiscal_provider not null default 'factus',
  environment public.fiscal_env not null,
  status public.fiscal_doc_status not null default 'draft',
  factus_bill_id bigint,
  numbering_range_id bigint,
  document_code text not null default '01',
  operation_type text not null default '10',
  reference_code text not null,
  invoice_number text,
  cufe text,
  payment_form text,
  payment_due_date date,
  payment_method_code text,
  issue_date date,
  validated_at timestamptz,
  last_attempt_at timestamptz,
  attempt_count integer not null default 0,
  customer_snapshot jsonb not null,
  company_snapshot jsonb not null,
  totals_snapshot jsonb not null default '{}'::jsonb,
  sale_snapshot jsonb not null default '{}'::jsonb,
  request_payload jsonb,
  response_payload jsonb,
  pdf_url text,
  xml_url text,
  dian_status text,
  error_code text,
  error_message text,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint electronic_invoices_store_id_fkey
    foreign key (store_id) references public.stores(id) on delete cascade,
  constraint electronic_invoices_sale_id_fkey
    foreign key (sale_id) references public.sales(id) on delete restrict,
  constraint electronic_invoices_store_env_reference_key
    unique (store_id, environment, reference_code)
);

create index if not exists idx_electronic_invoices_store_status
  on public.electronic_invoices(store_id, status, created_at desc);

create index if not exists idx_electronic_invoices_factus_bill_id
  on public.electronic_invoices(factus_bill_id);

create index if not exists idx_electronic_invoices_invoice_number
  on public.electronic_invoices(invoice_number);

create table if not exists public.electronic_invoice_items (
  id uuid primary key default extensions.uuid_generate_v4(),
  electronic_invoice_id uuid not null,
  sale_item_id uuid,
  product_id uuid,
  line_index integer not null,
  quantity numeric(14,4) not null,
  unit_measure_id integer not null,
  price numeric(14,4) not null,
  discount_rate numeric(8,4) not null default 0,
  discount_amount numeric(14,4) not null default 0,
  tax_rate numeric(8,4) not null default 0,
  tax_amount numeric(14,4) not null default 0,
  line_extension_amount numeric(14,4) not null default 0,
  total_amount numeric(14,4) not null default 0,
  description text not null,
  code_reference text not null,
  standard_code_id integer not null default 1,
  standard_code text,
  is_excluded boolean not null default false,
  tribute_id integer not null default 21,
  withholding_taxes jsonb not null default '[]'::jsonb,
  raw_payload jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  constraint electronic_invoice_items_invoice_id_fkey
    foreign key (electronic_invoice_id) references public.electronic_invoices(id) on delete cascade,
  constraint electronic_invoice_items_sale_item_id_fkey
    foreign key (sale_item_id) references public.sale_items(id) on delete set null,
  constraint electronic_invoice_items_product_id_fkey
    foreign key (product_id) references public.products(id) on delete set null,
  constraint electronic_invoice_items_invoice_line_key
    unique (electronic_invoice_id, line_index)
);

create index if not exists idx_electronic_invoice_items_invoice_id
  on public.electronic_invoice_items(electronic_invoice_id);

create table if not exists public.electronic_invoice_events (
  id uuid primary key default extensions.uuid_generate_v4(),
  electronic_invoice_id uuid not null,
  event_type text not null,
  status_before public.fiscal_doc_status,
  status_after public.fiscal_doc_status,
  request_payload jsonb,
  response_payload jsonb,
  message text,
  created_at timestamptz not null default now(),
  constraint electronic_invoice_events_invoice_id_fkey
    foreign key (electronic_invoice_id) references public.electronic_invoices(id) on delete cascade
);

create index if not exists idx_electronic_invoice_events_invoice_id
  on public.electronic_invoice_events(electronic_invoice_id, created_at desc);

create table if not exists public.electronic_credit_notes (
  id uuid primary key default extensions.uuid_generate_v4(),
  store_id uuid not null,
  electronic_invoice_id uuid not null,
  provider public.fiscal_provider not null default 'factus',
  environment public.fiscal_env not null,
  status public.fiscal_doc_status not null default 'draft',
  factus_credit_note_id bigint,
  numbering_range_id bigint,
  correction_concept_code text not null,
  customization_id text not null default '20',
  bill_id bigint,
  reference_code text not null,
  credit_note_number text,
  cude text,
  payment_method_code text,
  issue_date date,
  validated_at timestamptz,
  last_attempt_at timestamptz,
  attempt_count integer not null default 0,
  customer_snapshot jsonb not null,
  company_snapshot jsonb not null,
  totals_snapshot jsonb not null default '{}'::jsonb,
  request_payload jsonb,
  response_payload jsonb,
  pdf_url text,
  xml_url text,
  error_code text,
  error_message text,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint electronic_credit_notes_store_id_fkey
    foreign key (store_id) references public.stores(id) on delete cascade,
  constraint electronic_credit_notes_invoice_id_fkey
    foreign key (electronic_invoice_id) references public.electronic_invoices(id) on delete restrict,
  constraint electronic_credit_notes_store_env_reference_key
    unique (store_id, environment, reference_code)
);

create index if not exists idx_electronic_credit_notes_invoice_id
  on public.electronic_credit_notes(electronic_invoice_id);

create table if not exists public.electronic_credit_note_items (
  id uuid primary key default extensions.uuid_generate_v4(),
  electronic_credit_note_id uuid not null,
  electronic_invoice_item_id uuid,
  line_index integer not null,
  quantity numeric(14,4) not null,
  unit_measure_id integer not null,
  price numeric(14,4) not null,
  discount_rate numeric(8,4) not null default 0,
  discount_amount numeric(14,4) not null default 0,
  tax_rate numeric(8,4) not null default 0,
  tax_amount numeric(14,4) not null default 0,
  total_amount numeric(14,4) not null default 0,
  description text not null,
  code_reference text not null,
  standard_code_id integer not null default 1,
  standard_code text,
  is_excluded boolean not null default false,
  tribute_id integer not null default 21,
  withholding_taxes jsonb not null default '[]'::jsonb,
  raw_payload jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  constraint electronic_credit_note_items_credit_note_id_fkey
    foreign key (electronic_credit_note_id) references public.electronic_credit_notes(id) on delete cascade,
  constraint electronic_credit_note_items_invoice_item_id_fkey
    foreign key (electronic_invoice_item_id) references public.electronic_invoice_items(id) on delete set null,
  constraint electronic_credit_note_items_note_line_key
    unique (electronic_credit_note_id, line_index)
);

create index if not exists idx_electronic_credit_note_items_note_id
  on public.electronic_credit_note_items(electronic_credit_note_id);

create table if not exists public.factus_api_tokens (
  id uuid primary key default extensions.uuid_generate_v4(),
  store_id uuid not null,
  environment public.fiscal_env not null,
  access_token text,
  refresh_token text,
  expires_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint factus_api_tokens_store_id_fkey
    foreign key (store_id) references public.stores(id) on delete cascade,
  constraint factus_api_tokens_store_environment_key
    unique (store_id, environment)
);

create table if not exists public.fe_municipalities (
  id integer primary key,
  name text not null,
  department text,
  code text,
  raw_data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

create table if not exists public.fe_tributes (
  id integer primary key,
  code text not null,
  name text not null,
  raw_data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

create table if not exists public.fe_measure_units (
  id integer primary key,
  code text,
  name text not null,
  raw_data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

create table if not exists public.fe_reference_codes (
  category text not null,
  code text not null,
  name text not null,
  raw_data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now(),
  primary key (category, code)
);
-- Canonical enum definitions: fiscal module.

do $$
begin
  if not exists (select 1 from pg_type where typname = 'fiscal_env') then
    create type public.fiscal_env as enum ('sandbox', 'production');
  end if;

  if not exists (select 1 from pg_type where typname = 'fiscal_doc_status') then
    create type public.fiscal_doc_status as enum (
      'draft',
      'queued',
      'submitted',
      'validated',
      'rejected',
      'failed',
      'cancelled'
    );
  end if;

  if not exists (select 1 from pg_type where typname = 'fiscal_provider') then
    create type public.fiscal_provider as enum ('factus');
  end if;
end;
$$;
-- Canonical table definition: store customers.

create table if not exists public.customers (
  id uuid primary key default extensions.uuid_generate_v4(),
  store_id uuid not null,
  business_id uuid not null,
  full_name text not null,
  phone text not null,
  email text,
  document_id text,
  legal_name text,
  trade_name text,
  billing_email text,
  billing_phone text,
  document_type_code text,
  document_number text,
  dv text,
  municipality_id integer,
  organization_type_id integer,
  tribute_id integer,
  fiscal_responsibilities jsonb not null default '[]'::jsonb,
  is_fiscal_complete boolean not null default false,
  address text,
  notes text,
  is_active boolean not null default true,
  created_by_employee_id uuid,
  updated_by_employee_id uuid,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint customers_full_name_check check (btrim(full_name) <> ''),
  constraint customers_phone_check check (btrim(phone) <> ''),
  constraint customers_document_type_code_not_blank check (
    document_type_code is null or btrim(document_type_code) <> ''
  ),
  constraint customers_document_number_not_blank check (
    document_number is null or btrim(document_number) <> ''
  ),
  constraint customers_store_phone_key unique (store_id, phone),
  constraint customers_store_email_key unique nulls not distinct (store_id, email),
  constraint customers_business_id_fkey
    foreign key (business_id) references public.business(id) on delete cascade,
  constraint customers_store_id_fkey
    foreign key (store_id) references public.stores(id) on delete cascade,
  constraint customers_created_by_employee_id_fkey
    foreign key (created_by_employee_id) references public.employees(id),
  constraint customers_updated_by_employee_id_fkey
    foreign key (updated_by_employee_id) references public.employees(id)
);

create index if not exists idx_customers_store_created_at
  on public.customers(store_id, created_at desc);

create index if not exists idx_customers_store_is_active
  on public.customers(store_id, is_active);

create index if not exists idx_customers_store_full_name
  on public.customers(store_id, lower(full_name));

create index if not exists idx_customers_store_document_number
  on public.customers(store_id, document_number)
  where document_number is not null;

create index if not exists idx_customers_store_is_fiscal_complete
  on public.customers(store_id, is_fiscal_complete);

create index if not exists idx_customers_store_fiscal_name
  on public.customers(store_id, lower(coalesce(legal_name, full_name)));
