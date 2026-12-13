-- PROcess — hesap silme (App Store 5.1.1(v): uygulama içinden silme zorunlu)
-- Giriş yapmış kullanıcı yalnız KENDİ auth kaydını siler. service_role
-- istemciye hiç gitmez; yetki security definer fonksiyonda kalır.
create or replace function public.delete_account()
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if auth.uid() is null then
    raise exception 'not authenticated';
  end if;
  delete from auth.users where id = auth.uid();
end;
$$;

revoke all on function public.delete_account() from public, anon;
grant execute on function public.delete_account() to authenticated;
