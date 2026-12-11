-- YESMAN BAKERY — rate limit bucket behavior and permissions
begin;
create extension if not exists pgtap with schema extensions;
select plan(14);

select ok(to_regclass('public.rate_limit_buckets') is not null, 'rate limit table exists');
select ok((select relrowsecurity from pg_class where oid='public.rate_limit_buckets'::regclass), 'RLS is enabled');
select ok(not has_table_privilege('anon','public.rate_limit_buckets','SELECT'), 'anon cannot read buckets');
select ok(not has_table_privilege('authenticated','public.rate_limit_buckets','SELECT'), 'authenticated cannot read buckets');
select ok(has_table_privilege('service_role','public.rate_limit_buckets','SELECT'), 'service role can read buckets');
select ok(not has_function_privilege('anon','public.consume_rate_limit(text,integer,integer)','EXECUTE'), 'anon cannot consume rate limits');
select ok(not has_function_privilege('authenticated','public.consume_rate_limit(text,integer,integer)','EXECUTE'), 'authenticated cannot consume rate limits');
select ok(has_function_privilege('service_role','public.consume_rate_limit(text,integer,integer)','EXECUTE'), 'service role can consume rate limits');

select is(
  (select allowed from public.consume_rate_limit(repeat('a',64), 2, 60)),
  true,
  'first request is allowed'
);
select is(
  (select remaining from public.consume_rate_limit(repeat('a',64), 2, 60)),
  0,
  'second request uses final available slot'
);
select is(
  (select allowed from public.consume_rate_limit(repeat('a',64), 2, 60)),
  false,
  'request above limit is rejected'
);
select is(
  (select allowed from public.consume_rate_limit(repeat('b',64), 2, 60)),
  true,
  'independent scope has an independent limit'
);

select throws_ok($$
  select * from public.consume_rate_limit('bad-hash', 2, 60);
$$, '22023', null, 'malformed scope hash is rejected');

select throws_ok($$
  select * from public.consume_rate_limit(repeat('c',64), null, 60);
$$, '22023', null, 'null request limit is rejected');

select * from finish();
rollback;
