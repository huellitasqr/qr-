-- Ejecutar una vez desde SQL Editor del proyecto existente.
-- No elimina registros ni fotos. Revisa las políticas existentes.
begin;
alter table public.qr_profiles enable row level security;
revoke all on public.qr_profiles from anon, public;
grant select, insert, update, delete on public.qr_profiles to authenticated;
drop policy if exists "Owner access" on public.qr_profiles;
create policy "Owner access" on public.qr_profiles for all to authenticated
using (auth.uid()=owner_id) with check (auth.uid()=owner_id);

create or replace function public.get_public_profile(profile_id uuid)
returns table (
 id uuid,category text,name text,species text,breed text,age text,
 description text,contact_name text,phone text,whatsapp text,city text,lost boolean
)
language sql stable security definer set search_path = ''
as $$
 select p.id,p.category,p.name,p.species,p.breed,p.age,p.description,
 p.contact_name,p.phone,p.whatsapp,p.city,p.lost
 from public.qr_profiles p where p.id=profile_id and p.is_public=true;
$$;
revoke all on function public.get_public_profile(uuid) from public;
grant execute on function public.get_public_profile(uuid) to anon,authenticated;

update storage.buckets set public=false,file_size_limit=5242880,
allowed_mime_types=array['image/jpeg','image/png','image/webp']
where id='profile-photos';

drop policy if exists "Manage own photos" on storage.objects;
create policy "Manage own photos" on storage.objects for all to authenticated
using (bucket_id='profile-photos' and (storage.foldername(name))[1]=auth.uid()::text)
with check (bucket_id='profile-photos' and (storage.foldername(name))[1]=auth.uid()::text);

-- Solo el servidor puede resolver la ruta de una foto pública.
-- Exige que la ruta esté bajo la carpeta de su propietario.
create or replace function public.get_public_photo_path(profile_id uuid)
returns text language sql stable security definer set search_path=''
as $$
 select p.photo_url
 from public.qr_profiles p
 where p.id=profile_id and p.is_public=true
 and p.photo_url like p.owner_id::text || '/%'
 and p.photo_url ~ '^[0-9a-f-]{36}/[0-9a-f-]{36}\.(jpg|png|webp)$'
$$;
revoke all on function public.get_public_photo_path(uuid) from public,anon,authenticated;
grant execute on function public.get_public_photo_path(uuid) to service_role;
commit;

-- Revisar: deben existir solamente las políticas previstas para qr_profiles
-- y ninguna otra política debe abrir el bucket profile-photos al público.
select schemaname,tablename,policyname,roles,cmd,qual,with_check
from pg_policies
where (schemaname='public' and tablename='qr_profiles')
or (schemaname='storage' and tablename='objects');
