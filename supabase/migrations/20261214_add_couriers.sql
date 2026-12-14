-- Migration: Add internal couriers table and courier assignment columns on orders
-- Jalankan SQL ini di Supabase SQL Editor untuk mengaktifkan penyimpanan kurir di database.

create table if not exists public.couriers (
  id uuid primary key default gen_random_uuid(),
  nama_kurir text not null,
  no_hp text not null,
  area_tugas text,
  aktif boolean not null default true,
  created_at timestamptz not null default now()
);

alter table public.orders
  add column if not exists kurir_id uuid references public.couriers(id) on delete set null,
  add column if not exists kurir_nama text,
  add column if not exists kurir_no_hp text,
  add column if not exists kurir_ditugaskan_at timestamptz;

alter table public.couriers enable row level security;

drop policy if exists "Admin dapat mengelola kurir" on public.couriers;
create policy "Admin dapat mengelola kurir"
  on public.couriers
  for all
  to authenticated
  using (
    exists (
      select 1 from public.users
      where users.id = auth.uid() and users.role = 'admin'
    )
  )
  with check (
    exists (
      select 1 from public.users
      where users.id = auth.uid() and users.role = 'admin'
    )
  );

-- Contoh data awal kurir internal (opsional, bisa diubah/dihapus dari menu Kelola Kurir)
insert into public.couriers (nama_kurir, no_hp, area_tugas, aktif)
select v.nama_kurir, v.no_hp, v.area_tugas, v.aktif
from (
  values
    ('Kurir Andi (Surabaya Timur)', '081234567801', 'Sukolilo, Mulyorejo, Gubeng', true),
    ('Kurir Budi (Surabaya Pusat/Selatan)', '081234567802', 'Wonokromo, Tegalsari, Ketintang', true),
    ('Kurir Citra (Surabaya Barat/Utara)', '081234567803', 'Lakarsantri, Sambikerep, Wiyung', true)
) as v(nama_kurir, no_hp, area_tugas, aktif)
where not exists (select 1 from public.couriers);
