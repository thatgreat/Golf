-- Chạy một lần trong Supabase > SQL Editor. Chạy lại cũng an toàn.

-- Tiến độ học: mỗi tài khoản một dòng, chỉ chủ tài khoản đọc và ghi được
create table if not exists public.progress (
  user_id uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  data jsonb not null check (jsonb_typeof(data) = 'object' and pg_column_size(data) < 500000)
);
alter table public.progress enable row level security;
revoke all on public.progress from anon, authenticated;
grant select, insert, update on public.progress to authenticated;

drop policy if exists "Doc tien do cua minh" on public.progress;
drop policy if exists "Tao tien do cua minh" on public.progress;
drop policy if exists "Sua tien do cua minh" on public.progress;
create policy "Doc tien do cua minh" on public.progress for select to authenticated using ((select auth.uid()) = user_id);
create policy "Tao tien do cua minh" on public.progress for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "Sua tien do cua minh" on public.progress for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

-- Người dùng tự xóa tài khoản (App Store bắt buộc); tiến độ bị xóa theo
create or replace function public.delete_own_account() returns void
language sql security definer set search_path = '' as $$
  delete from auth.users where id = (select auth.uid());
$$;
revoke execute on function public.delete_own_account() from public, anon;
grant execute on function public.delete_own_account() to authenticated;
