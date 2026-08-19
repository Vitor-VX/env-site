alter table public.envelope_submissions
  add column if not exists message text,
  add column if not exists sender text;

create index if not exists envelope_submissions_customer_email_idx
  on public.envelope_submissions (customer_email);

create index if not exists envelope_submissions_payment_status_idx
  on public.envelope_submissions (payment_status);