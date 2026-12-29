-- Prueba transaccional (no conserva los registros de prueba).
-- Requiere al menos un usuario creado en Authentication.
-- Ejecutar como postgres en SQL Editor, DESPUÉS de 01-configuracion.sql.
begin;
do $$
declare uid uuid;
begin
 select id into uid from auth.users limit 1;
 if uid is null then raise exception 'Primero crea tu usuario en Authentication'; end if;
 perform set_config('huellaqr.test_owner',uid::text,true);
 insert into public.qr_profiles(id,owner_id,name,is_public,photo_url)
 values ('a1000000-0000-4000-8000-000000000001',uid,'TEST privado',false,uid::text||'/a1000000-0000-4000-8000-000000000003.jpg'),
 ('a1000000-0000-4000-8000-000000000002',uid,'TEST público',true,uid::text||'/a1000000-0000-4000-8000-000000000003.jpg');
end $$;
set local role anon;
do $$
begin
 if exists(select 1 from public.get_public_profile('a1000000-0000-4000-8000-000000000001')) then raise exception 'FALLO: perfil privado visible'; end if;
 if not exists(select 1 from public.get_public_profile('a1000000-0000-4000-8000-000000000002')) then raise exception 'FALLO: perfil público invisible'; end if;
 if has_table_privilege(current_user,'public.qr_profiles','SELECT') then raise exception 'FALLO: listado anónimo permitido'; end if;
 if has_function_privilege(current_user,'public.get_public_photo_path(uuid)','EXECUTE') then raise exception 'FALLO: ruta privada accesible'; end if;
end $$;
reset role;
set local role authenticated;
select set_config('request.jwt.claim.sub','a1000000-0000-4000-8000-000000000099',true);
do $$
begin
 if exists(select 1 from public.qr_profiles where id in ('a1000000-0000-4000-8000-000000000001','a1000000-0000-4000-8000-000000000002')) then raise exception 'FALLO: otro usuario ve registros ajenos'; end if;
 update public.qr_profiles set name='INTRUSO' where id='a1000000-0000-4000-8000-000000000002';
 if found then raise exception 'FALLO: otro usuario edita registros ajenos'; end if;
end $$;
select set_config('request.jwt.claim.sub',current_setting('huellaqr.test_owner'),true);
do $$
begin
 if not exists(select 1 from public.qr_profiles where id='a1000000-0000-4000-8000-000000000001') then raise exception 'FALLO: dueño no ve su registro'; end if;
end $$;
reset role;
set local role service_role;
do $$
begin
 if public.get_public_photo_path('a1000000-0000-4000-8000-000000000001') is not null then raise exception 'FALLO: foto privada accesible'; end if;
 if public.get_public_photo_path('a1000000-0000-4000-8000-000000000002') is null then raise exception 'FALLO: foto pública invisible'; end if;
end $$;
reset role;
rollback;
select 'Pruebas SQL completadas: sin cambios persistentes' as resultado;
