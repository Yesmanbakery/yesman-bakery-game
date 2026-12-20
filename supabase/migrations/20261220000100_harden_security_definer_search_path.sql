-- YESMAN BAKERY — harden SECURITY DEFINER function search paths
-- All application relations and helper calls in these functions are schema-qualified.

begin;

alter function public.apply_coin_transaction_internal(uuid, text, bigint, text, uuid, text)
  set search_path = '';

alter function public.initialize_player_wallet(uuid)
  set search_path = '';

alter function public.apply_coin_transaction(uuid, text, bigint, text, uuid, text)
  set search_path = '';

alter function public.initialize_player_inventory(uuid)
  set search_path = '';

commit;
